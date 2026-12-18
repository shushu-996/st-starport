/**
 * 星航台 › 扩展页「同类与重复插件体检」卡片（自适应三层实证版）：
 * - 自动读取本地插件的 `manifest.json`（仓库地址与拦截器）、`README.md`（真实自我介绍）及 `style.css` / 入口 `.js` 前段（真实 DOM/接口特征）；
 * - 即使在朋友的陌生插件环境下，也能抓出同源魔改双装与真实布局/下拉框/染色冲突，且绝不看名字瞎猜误伤；
 * - 清理前弹出明确方式选择：「仅关闭停用（保留文件与配置）」或「彻底卸载删除（从服务器删除插件目录）」。
 */
import { useEffect, useMemo, useState } from 'preact/hooks';
import { scanOverlappingPlugins, type OverlapTier, type PluginOverlapFinding } from '../core/pluginOverlap';
import { IS_PRIVATE_EDITION } from '../privateSlot';
import { APP_NAME, confirmText, ctx, loaded, saveSettings, settings, stModule, toast } from '../st/st';
import {
  collectInstalledPluginEvidence,
  ensurePluginsProbed,
  pluginProbeTick,
  pluginProbing,
} from '../tools/pluginProbe';
import { installedId } from '../tools/update';
import { Tag } from './common';
import { Section } from './pages/parts';

const TIER_META: Record<OverlapTier, { badge: string; tone: 'bad' | 'warn' | 'accent' }> = {
  'built-in': { badge: '星港已内置', tone: 'accent' },
  conflict: { badge: '同类撞车', tone: 'bad' },
  replaceable: { badge: '功能可替代', tone: 'warn' },
};

function isGlobalExt(id: string): boolean {
  return loaded.extensions?.extensionTypes?.[`third-party/${id}`] === 'global';
}

export function DuplicatePluginScanner() {
  const [ignoredTick, setIgnoredTick] = useState(0);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [pendingTargets, setPendingTargets] = useState<PluginOverlapFinding[] | null>(null);
  const [busyMode, setBusyMode] = useState<'disable' | 'delete' | null>(null);
  const [expanded, setExpanded] = useState(false);

  const probeVer = pluginProbeTick.value;
  const isProbing = pluginProbing.value;

  useEffect(() => {
    void ensurePluginsProbed(false);
  }, []);

  const ignoredList: string[] = settings().ignoredOverlapPlugins ?? [];

  const findings = useMemo(() => {
    void ignoredTick;
    void probeVer;
    return scanOverlappingPlugins(collectInstalledPluginEvidence(), {
      selfId: installedId() || 'st-starport',
      isPrivateEdition: IS_PRIVATE_EDITION,
      ignoredIds: ignoredList,
    });
  }, [ignoredTick, probeVer, ignoredList.join(',')]);

  if (findings.length === 0 && !isProbing && ignoredList.length === 0) return null;

  const activeCount = findings.filter((f) => f.enabled).length;
  const builtInActive = findings.filter((f) => f.tier === 'built-in' && f.enabled);

  const isChecked = (f: PluginOverlapFinding): boolean => {
    if (f.id in selectedIds) return selectedIds[f.id];
    // 默认仅预勾选「星港已完整内置且仍在运行」的无损项，其余交由用户核对自述后手动勾选
    return f.tier === 'built-in' && f.enabled;
  };

  const checkedItems = findings.filter(isChecked);
  const visibleItems = expanded ? findings : findings.slice(0, 5);

  const ignoreItem = (id: string) => {
    const s = settings();
    const cur = new Set(s.ignoredOverlapPlugins ?? []);
    cur.add(id);
    s.ignoredOverlapPlugins = [...cur];
    saveSettings();
    setIgnoredTick((t) => t + 1);
  };

  const restoreIgnored = () => {
    const s = settings();
    delete s.ignoredOverlapPlugins;
    saveSettings();
    setIgnoredTick((t) => t + 1);
  };

  const executeDisable = async (targets: PluginOverlapFinding[]) => {
    const activeOnes = targets.filter((t) => t.enabled);
    if (activeOnes.length === 0) {
      toast('info', '所选插件原本就是关闭状态，无需重复停用（若想移除文件可选「彻底卸载删除」）。');
      setPendingTargets(null);
      return;
    }
    setBusyMode('disable');
    try {
      const extMod = loaded.extensions;
      for (const item of activeOnes) {
        const fullName = `third-party/${item.id}`;
        if (typeof extMod?.disableExtension === 'function') {
          await extMod.disableExtension(fullName, false);
        } else {
          const es = ctx().extensionSettings;
          es.disabledExtensions ??= [];
          if (!es.disabledExtensions.includes(fullName)) es.disabledExtensions.push(fullName);
        }
      }
      const mainScript = await stModule('/script.js');
      if (typeof mainScript?.saveSettings === 'function') await mainScript.saveSettings();
      else saveSettings();

      setPendingTargets(null);
      if (
        await confirmText(
          `已停用 ${activeOnes.length} 个同类插件`,
          `插件文件与历史设置均已完整保留在本地，随时可在下方「已安装」重新打开。\n\n刷新页面后停用正式生效，现在刷新吗？`,
          '立即刷新',
          '稍后手动刷新',
        )
      ) {
        location.reload();
      }
    } catch (e) {
      toast('error', `停用失败：${(e as Error).message}`);
    } finally {
      setBusyMode(null);
    }
  };

  const executeDelete = async (targets: PluginOverlapFinding[]) => {
    const extMod = loaded.extensions;
    if (!extMod?.deleteExtension) {
      toast('warning', '当前酒馆版本不支持脚本卸载接口，请改选「仅关闭停用」或在原生管理扩展面板卸载。');
      return;
    }
    const isAdmin = (await stModule('/scripts/user.js'))?.isAdmin?.() !== false;
    const blockedGlobals = !isAdmin ? targets.filter((t) => isGlobalExt(t.id)) : [];
    if (blockedGlobals.length > 0) {
      toast(
        'error',
        `「${blockedGlobals.map((b) => b.name).join('、')}」是为所有用户安装的全局插件，当前账号无管理员卸载权限；请选择「仅关闭停用」。`,
        APP_NAME,
        { timeOut: 9000 },
      );
      return;
    }

    const names = targets.map((t) => `「${t.name}」`).join('、');
    const really = await confirmText(
      `确认永久卸载 ${targets.length} 个插件？`,
      `即将从服务器删除 ${names} 的插件文件夹，删除后无法恢复（如果只是怕冲突，选「仅关闭停用」就够了）。确定继续卸载吗？`,
      '确认卸载删除',
      '返回重选',
    );
    if (!really) return;

    setBusyMode('delete');
    let deletedCount = 0;
    try {
      for (const item of targets) {
        const ok = await extMod.deleteExtension(`/${item.id}`, false);
        if (ok !== false) deletedCount++;
      }
      setPendingTargets(null);
      if (deletedCount > 0) {
        if (
          await confirmText(
            `已卸载 ${deletedCount} 个插件`,
            '刷新页面后彻底移除残留脚本，现在刷新吗？',
            '立即刷新',
            '稍后',
          )
        ) {
          location.reload();
        }
      }
    } catch (e) {
      toast('error', `卸载过程中出错：${(e as Error).message}`);
    } finally {
      setBusyMode(null);
    }
  };

  const hintText = isProbing
    ? '正在本地扫描已装插件的仓库指纹、真实 CSS/JS 改动点与 README 自述（0 联网、0 Token）…'
    : findings.length === 0
      ? '已核验全部本地插件源码与仓库指纹，未发现未处理的同类冲突插件。'
      : activeCount > 0
        ? `基于仓库指纹与真实代码特征，识别到 ${findings.length} 个重叠插件（其中 ${activeCount} 个正在运行${builtInActive.length ? `，含 ${builtInActive.length} 个星港已完整内置` : ''}）。已附带各插件自带说明供核对。`
        : `识别到 ${findings.length} 个已停用的同类旧插件，可继续保留备用或按需卸载释放空间。`;

  return (
    <Section
      title="同类与重复插件体检"
      hint={hintText}
      actions={
        <>
          <button
            type="button"
            class="stm-ghost-pill"
            disabled={isProbing}
            onClick={() => void ensurePluginsProbed(true)}
            title="重新读取本地所有插件的 manifest、README 与样式脚本特征"
          >
            <i class={`fa-solid fa-magnifying-glass ${isProbing ? 'fa-fade' : ''}`} aria-hidden="true" />{' '}
            {isProbing ? '扫描中…' : '重扫特征'}
          </button>
          {ignoredList.length > 0 && (
            <button type="button" class="stm-ghost-pill" onClick={restoreIgnored} title="恢复之前点过忽略的插件提示">
              恢复已忽略 ({ignoredList.length})
            </button>
          )}
          {checkedItems.length > 0 && (
            <button
              type="button"
              class="stm-ghost-pill primary"
              onClick={() => setPendingTargets(checkedItems)}
            >
              <i class="fa-solid fa-broom" aria-hidden="true" /> 清理已勾选 ({checkedItems.length})…
            </button>
          )}
        </>
      }
    >
      {pendingTargets && pendingTargets.length > 0 && (
        <div
          style={{
            padding: '12px 14px',
            marginBottom: '10px',
            borderRadius: '10px',
            background: 'color-mix(in srgb, var(--stnd-accent, #5b8def) 10%, var(--stnd-bg2, rgba(255,255,255,0.05)))',
            border: '1px solid color-mix(in srgb, var(--stnd-accent, #5b8def) 38%, transparent)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ fontWeight: 600, fontSize: '13.5px' }}>
            请选择对 {pendingTargets.map((t) => `「${t.name}」`).join('、')} 的处理方式：
          </div>
          <small class="stn-muted">
            • <b>仅关闭停用（推荐）</b>：只取消启用不删文件，原有配置与数据完好保留，以后随时能重新打开；
            <br />• <b>彻底卸载删除</b>：从服务器硬盘删掉插件文件夹，适合确定以后再也不用的旧插件。
          </small>
          <div class="stn-row" style={{ gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
            <button
              type="button"
              class="stn-btn stn-btn-primary stn-btn-small"
              disabled={busyMode !== null}
              onClick={() => void executeDisable(pendingTargets)}
            >
              <i class="fa-solid fa-power-off" aria-hidden="true" />{' '}
              {busyMode === 'disable' ? '正在停用…' : '仅关闭停用（推荐）'}
            </button>
            <button data-stn-intent="delete"
              type="button"
              class="stn-btn stn-btn-danger stn-btn-small"
              disabled={busyMode !== null}
              onClick={() => void executeDelete(pendingTargets)}
            >
              <i class="fa-solid fa-trash-can" aria-hidden="true" />{' '}
              {busyMode === 'delete' ? '正在卸载…' : '彻底卸载删除…'}
            </button>
            <button
              type="button"
              class="stn-btn stn-btn-small"
              disabled={busyMode !== null}
              onClick={() => setPendingTargets(null)}
            >
              取消
            </button>
          </div>
        </div>
      )}

      {findings.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {visibleItems.map((item) => {
            const meta = TIER_META[item.tier];
            const checked = isChecked(item);
            return (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: 'var(--stnd-bg2, rgba(255, 255, 255, 0.035))',
                  border: '1px solid var(--stnd-hairline, rgba(255, 255, 255, 0.08))',
                  opacity: item.enabled ? 1 : 0.72,
                }}
              >
                <input data-stn-part="check"
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    setSelectedIds({
                      ...selectedIds,
                      [item.id]: (e.currentTarget as HTMLInputElement).checked,
                    })
                  }
                  style={{ marginTop: '3px', cursor: 'pointer' }}
                  aria-label={`勾选 ${item.name}`}
                />
                <div style={{ flex: '1 1 0%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                    <b style={{ fontSize: '13.5px' }}>{item.name}</b>
                    <small class="stn-muted">({item.id})</small>
                    <Tag tone={meta.tone}>{meta.badge}</Tag>
                    <Tag>{item.enabled ? '正在运行' : '已关闭'}</Tag>
                  </div>
                  {item.readmeSummary && (
                    <small style={{ fontSize: '12px', opacity: 0.88, lineHeight: '1.4' }}>
                      插件自述：{item.readmeSummary}
                    </small>
                  )}
                  <small class="stn-muted" style={{ lineHeight: '1.45' }}>
                    {item.reason}
                    {item.peerDuplicates && item.peerDuplicates.length > 0 && (
                      <>（同赛道还装了：{item.peerDuplicates.join('、')}）</>
                    )}
                  </small>
                  <small style={{ fontSize: '11.5px', opacity: 0.76 }}>
                    识别依据：{item.evidence} · 星港对应入口：<b>{item.starportEntry}</b>
                  </small>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                  <button
                    type="button"
                    class="stn-btn stn-btn-small"
                    onClick={() => setPendingTargets([item])}
                    title={`选择关闭或卸载「${item.name}」`}
                  >
                    清理…
                  </button>
                  <button
                    type="button"
                    class="stn-btn stn-btn-small"
                    onClick={() => ignoreItem(item.id)}
                    title="保留此插件，不再提示重叠"
                  >
                    忽略
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {findings.length > 5 && (
        <div style={{ marginTop: '8px' }}>
          <button type="button" class="stm-ghost-pill" onClick={() => setExpanded(!expanded)}>
            {expanded ? '收起列表' : `展开查看全部 ${findings.length} 项重叠插件`}
          </button>
        </div>
      )}
    </Section>
  );
}
