import { closePanelThen } from '../Panel';
import { closeSheet, requestedDrawerRow, requestedPluginFocus } from '../views';
import { drawerRowRef } from '../drawerRowRef';
import { useCardLocal } from './CardLocalNav';
/**
 * 星航台 › 扩展页（方案 B 高密度单行清单）：
 * - 顶部单行星港版本条（星港 vX.Y.Z + 查重 + 检查更新 + 有更新时立即更新）
 * - 条件主题蓝浅底横幅（新版本 / 重复插件体检，零暖黄色）
 * - 已安装扩展主卡片（🔍 搜索 + 整理 + ＋ 安装弹窗 + 全部/启用中/可更新 + 分类筛选弹层 + 单行列表 + 详情弹窗 + 批量操作栏）
 * - 扩展分类与备注复用 `sourceFor('plugin', id)`（服务端 `ctx().extensionSettings.starmap_tools.pluginInfo` 持久化，跨端同步）
 */
import { signal, useComputed } from '@preact/signals';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { scanOverlappingPlugins } from '../../core/pluginOverlap';
import { searchKey } from '../../core/text';
import { IS_PRIVATE_EDITION, privateGalleryAddon } from '../../privateSlot';
import { openNativeDrawerFromSheet, extButtonHandlers, extDrawers } from '../../shell/drawers';
import { loaded, settings, toast } from '../../st/st';
import { installedExtensions, type ExtInfo } from '../../tools/cards/cards';
import { installPlugin } from '../../tools/importer';
import {
  collectInstalledPluginEvidence,
  ensurePluginsProbed,
  getProbedPluginSummary,
  pluginProbeTick,
  pluginProbing,
} from '../../tools/pluginProbe';
import { setSeries, sourceFor, sourcesTick, updateSource } from '../../tools/sources';
import {
  askUpdate,
  batchDeletePlugins,
  batchSetPluginsEnabled,
  checkForUpdate,
  checkPluginUpdates,
  checkingUpdate,
  deletePlugin,
  installedId,
  installedVersion,
  newVersion,
  pluginChecks,
  pluginStates,
  updatePlugins,
} from '../../tools/update';
import { ActionFeedback, NavRow, RetryButton, TaskProgress, Toggle } from '../common';
import { FoldSection } from './setupParts';
import { DuplicatePluginScanner } from '../DuplicatePluginScanner';
import {
  RspChevron,
  RspExpandableSearch,
  RspGroupPickerModal,
  RspImeInput,
  RspModal,
  RspSearchBtn,
  type GroupOption,
  RspBatchCheck,
} from './rspShared';

type PluginFilter = 'all' | 'enabled' | 'updatable';
const UNCATEGORIZED_KEY = '__UNCATEGORIZED__';

import { additionalSettings, hostLinkAvailable, hostSettingsLinks, settingsPanels, findPluginPanels, mountPluginPanel, uniquePanelOwner, type PluginPanel, type SettingsPanel } from '../../core/pluginPanel';
import './pluginDetail.css';

function LivePluginSettings({ panel, onUnavailable }: { panel: PluginPanel; onUnavailable: () => void }) {
  const slot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const restore = slot.current && mountPluginPanel(slot.current, panel);
    if (!restore) { onUnavailable(); return; }
    return restore;
  }, [panel]);
  return <div class="stm-plugin-slot" ref={slot} />;
}

function openNativeSettings(panel?: PluginPanel) {
  openNativeDrawerFromSheet('extensions');
  if (!panel) return;
  const { drawer, body } = panel;
  setTimeout(() => {
    if (!drawer.isConnected) return;
    if (getComputedStyle(body).display === 'none') drawer.querySelector<HTMLElement>(':scope > .inline-drawer-toggle')?.click();
    drawer.scrollIntoView({ block: 'center' });
  }, 350);
}

/** Git 链接安装扩展弹窗 */
function InstallPluginModal({ onClose }: { onClose: () => void }) {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const ok = /^https?:\/\/\S+$/i.test(url.trim());

  const submit = async () => {
    if (!ok || busy) return;
    setBusy(true);
    try {
      if (await installPlugin(url.trim())) {
        onClose();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <RspModal
      title="安装新扩展"
      busy={busy}
      onClose={onClose}
      footer={
        <div class="stm-rsp-ed-foot" style={{ justifyContent: 'flex-end' }}>
          <button type="button" class="stm-rsp-btn soft" disabled={busy} onClick={onClose}>
            取消
          </button>
          <button type="button" class="stm-rsp-btn primary" disabled={!ok || busy} onClick={() => void submit()}>
            {busy ? '正在安装…' : '安装扩展'}
          </button>
        </div>
      }
    >
      <p class="stm-rsp-modal-tip">粘贴扩展的 Git 仓库链接，由酒馆原生接口拉取安装。</p>
      <label class="stm-rsp-field">
        <span>Git 仓库地址</span>
        <RspImeInput
          value={url}
          onCommit={setUrl}
          placeholder="例如 https://github.com/作者/插件名"
          autoFocus
        />
      </label>
    </RspModal>
  );
}

/** 扩展详情编辑弹窗（分类、备注、拉取更新、打开设置、卸载） */
function PluginDetailModal({
  ext,
  categories,
  updatable,
  updating,
  onClose,
}: {
  ext: ExtInfo;
  categories: GroupOption[];
  updatable: boolean;
  updating: boolean;
  onClose: () => void;
}) {
  const src = sourceFor('plugin', ext.id);
  const [category, setCategory] = useState(src.series);
  const [notes, setNotes] = useState(src.notes);
  const [catPickerOpen, setCatPickerOpen] = useState(false);
  const local = useCardLocal();

  const selfId = installedId()?.replace(/^third-party\//, '');
  const isSelf = Boolean(selfId && selfId === ext.id);

  const target = useMemo(() => {
    if (local || !ext.enabled) return null;
    const installed = installedExtensions();
    const matches = findPluginPanels(ext.id, isSelf, installed);
    if (matches.length) {
      const panel = matches.length === 1 ? matches[0] : null;
      return { panel, native: () => openNativeSettings(panel ?? undefined) };
    }
    const own = extDrawers.value.filter(x => x.content && uniquePanelOwner(x.label, installed) === ext.id);
    return own.length === 1 ? { panel: null, native: () => extButtonHandlers(own[0]).onClick() } : null;
  }, [ext.id, ext.enabled, isSelf, local]);
  const [unavailable, setUnavailable] = useState(false);
  const [notesTab, setNotesTab] = useState(false);
  const panel = unavailable ? null : target?.panel;
  const showingSettings = !!panel && !notesTab;
  const header = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!panel) return;
    const previous = document.activeElement;
    header.current?.querySelector<HTMLElement>('button[aria-pressed=true]')?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [panel]);

  const save = () => {
    updateSource('plugin', ext.id, { series: category.trim(), notes });
    toast('success', `已保存「${ext.name}」的分类与备注`);
    onClose();
  };

  return (
    <>
      <RspModal
        title={ext.name}
        onClose={onClose}
        pluginHeader={panel && (
          <div class="stm-plugin-header" ref={header}>
            <small>{[ext.version && 'v' + ext.version, src.author].filter(Boolean).join('　·　')}</small>
            <div data-stn-part="segments" class="stm-plugin-seg" role="group" aria-label="扩展详情">
              <button type="button" aria-pressed={showingSettings} onClick={() => setNotesTab(false)}>插件设置</button>
              <button type="button" aria-pressed={notesTab} onClick={() => setNotesTab(true)}>分类与备注</button>
            </div>
          </div>
        )}
        footer={showingSettings ? (
          <div class="stm-rsp-ed-foot">
            <small class="stm-plugin-note">{isSelf ? '开关即时生效' : '按插件自己的方式保存'}</small>
            <button type="button" class="stm-rsp-btn primary" onClick={onClose}>{isSelf ? '完成' : '关闭'}</button>
          </div>
        ) : (
          <div class="stm-rsp-ed-foot">
            <div class="stm-rsp-ed-left">
              {updatable && (
                <button
                  type="button"
                  class="stm-rsp-btn accent-soft"
                  disabled={updating}
                  onClick={() => {
                    onClose();
                    void updatePlugins([ext]);
                  }}
                >
                  {updating ? '更新中…' : '拉取更新'}
                </button>
              )}
              {!isSelf && (
                <button data-stn-intent="delete"
                  type="button"
                  class="stm-rsp-btn danger"
                  onClick={() => {
                    onClose();
                    void deletePlugin(ext.id, ext.name);
                  }}
                >
                  卸载
                </button>
              )}
            </div>
            <button data-stn-intent="save" type="button" class="stm-rsp-btn primary" onClick={save}>
              保存
            </button>
          </div>
        )}
      >
        {showingSettings && panel ? <LivePluginSettings panel={panel} onUnavailable={() => setUnavailable(true)} /> : <>
          <div class="stm-rsp-detail-meta">
            <span>目录：{ext.id}</span>
            {pluginChecks.value.get(ext.id) === 'failed' && (
              <ActionFeedback tone="error" text="未查到更新状态" onRetry={() => checkPluginUpdates([ext.id], true)} />
            )}
            {pluginChecks.value.get(ext.id) === 'checking' && <ActionFeedback tone="loading" text="正在检查更新…" />}
            {pluginChecks.value.get(ext.id) === 'local' && <span>本地安装，不支持在线更新</span>}
            {!panel && ext.version && <span>版本：v{ext.version}</span>}
            {!panel && src.author && <span>作者：{src.author}</span>}
            {!panel && target && (
              <button
                type="button"
                class="stm-rsp-link-btn"
                onClick={() => {
                  onClose();
                  requestAnimationFrame(target.native);
                }}
              >
                打开原生设置 ↗
              </button>
            )}
          </div>

          <div class="stm-rsp-field">
            <span>自定义分类</span>
            <div class="stm-rsp-inline-row">
              <RspImeInput value={category} onCommit={setCategory} placeholder="输入分类名称，或右侧选择已有分类" />
              <button type="button" class="stm-rsp-btn soft stm-inline-chev-btn" onClick={() => setCatPickerOpen(true)}>
                <span>选分类</span>
                <RspChevron size={12} />
              </button>
            </div>
          </div>

          <label class="stm-rsp-field">
            <span>个人备注</span>
            <textarea
              class="stm-rsp-textarea"
              rows={3}
              placeholder="记录用途、快捷键或注意事项（自动同步到服务端）"
              value={notes}
              onInput={(e) => setNotes((e.currentTarget as HTMLTextAreaElement).value)}
            />
          </label>
        </>}
      </RspModal>

      {catPickerOpen && (
        <RspGroupPickerModal
          title="选择或新建分类"
          options={categories}
          selected={category}
          emptyOption={{ value: '', label: '清除分类' }}
          allowCreate
          createPlaceholder="搜索已有分类或输入新分类名…"
          onSelect={(val) => setCategory(val)}
          onClose={() => setCatPickerOpen(false)}
        />
      )}
    </>
  );
}

function SelfCheckLabel() {
  const id = installedId()?.replace(/^third-party\//, '') ?? '';
  const status = pluginChecks.value.get(id);
  const state = pluginStates.value[id];
  if (state === 'updated') return <>已安装，刷新后生效</>;
  if (state === 'updating') return <>正在更新星港…</>;
  if (status === 'current') return <><span class="stm-rsp-ver-dot" aria-hidden="true" />已是最新版本</>;
  if (status === 'checking') return <>正在检查星港更新…</>;
  if (status === 'failed') return <>未查到，点上方重试</>;
  if (status === 'local') return <>本地安装，无法在线更新</>;
  return <>尚未检查星港更新</>;
}

// 跨筛选和页面重开共用一把锁，避免同一批扩展被重复提交。
const updatingAll = signal(false);

async function updateAllAvailable(fresh: ExtInfo[]): Promise<void> {
  if (updatingAll.peek() || !fresh.length) return;
  updatingAll.value = true;
  try {
    await updatePlugins(fresh);
  } finally {
    updatingAll.value = false;
  }
}

/** 进度单独订阅，普通的「已是最新」结果不需要重绘整个扩展清单。 */
function PluginCheckRow({ list, fresh }: { list: ExtInfo[]; fresh: ExtInfo[] }) {
  const updating = updatingAll.value;
  const checks = pluginChecks.value;
  const ids = list.map(({ id }) => id);
  const pending = ids.filter((id) => !checks.has(id) || checks.get(id) === 'checking').length;
  const failed = ids.filter((id) => checks.get(id) === 'failed');
  if (!ids.length) return null;
  return (
    <div class="stm-rsp-check-row" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '8px', padding: '2px 0' }}>
      {pending ? <TaskProgress label={failed.length ? `检查扩展 · ${failed.length} 个未查到` : '检查扩展'}
        done={ids.length - pending} total={ids.length} /> :
        <span class="stm-rsp-count-plain" role="status">{failed.length ? `${failed.length} 个未查到` : '扩展检查完成'}</span>}
      <div data-stn-part="tools" class="stm-rsp-head-acts" style={{ marginInlineStart: 'auto', flexWrap: 'wrap', maxWidth: '100%' }}>
        {!pending && (failed.length > 0 ? (
          <RetryButton onRetry={() => checkPluginUpdates(failed, true)} label="重试失败项" disabled={updating} />
        ) : (
          <button type="button" class="stm-rsp-link-btn" disabled={updating} onClick={() => checkPluginUpdates(ids, true)}>重新检查</button>
        ))}
        {(fresh.length > 0 || updating) && (
          <button
            type="button"
            class="stm-rsp-btn accent-soft"
            title={`更新全部 ${fresh.length} 个可更新扩展，不受当前筛选限制`}
            disabled={updating}
            onClick={() => void updateAllAvailable(fresh)}
          >
            {updating ? '更新中…' : `全部更新 (${fresh.length})`}
          </button>
        )}
      </div>
    </div>
  );
}

function UnverifiedTag({ id }: { id: string }) {
  const failed = useComputed(() => pluginChecks.value.get(id) === 'failed');
  return failed.value ? <span class="stm-rsp-grp-tag">未查到</span> : null;
}

function EmptyPlugins({ updatable }: { updatable: boolean }) {
  const checking = updatable && [...pluginChecks.value.values()].includes('checking');
  return <div class="stm-rsp-empty">{checking ? '正在检查，发现更新后会显示在这里' : '当前筛选下暂无扩展'}</div>;
}

export function PluginsPage() {
  const local = useCardLocal();
  void pluginProbeTick.value;
  void sourcesTick.value;

  const curVer = installedVersion();
  const states = pluginStates.value;
  const selfState = states[installedId()?.replace(/^third-party\//, '') ?? ''];
  const latest = selfState === 'updating' ? null : newVersion.value;
  const checking = checkingUpdate.value;
  const probing = pluginProbing.value;

  const list = useMemo(
    () => installedExtensions().sort((x, y) => Number(y.enabled) - Number(x.enabled) || x.name.localeCompare(y.name, 'zh-Hans-CN')),
    [loaded.extensions?.extensionNames?.length, (settings() && 0)],
  );

  const [want, setWant] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<PluginFilter>('all');
  const [catFilter, setCatFilter] = useState('ALL');
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const [batchMode, setBatchMode] = useState(false);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const reveal = local ? null : requestedDrawerRow.value;
  useEffect(() => {
    if (reveal?.tab !== 'plugins') return;
    setFilter('all');
    setCatFilter('ALL');
    setSearchOpen(false);
    setQ('');
  }, [reveal]);

  const [showDupPanel, setShowDupPanel] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [catPickerOpen, setCatPickerOpen] = useState(false);
  const [batchCatOpen, setBatchCatOpen] = useState(false);
  const [detailExt, setDetailExt] = useState<ExtInfo | null>(null);

  const [extraPanel, setExtraPanel] = useState<SettingsPanel | null>(null);
  const focus = local ? null : requestedPluginFocus.value;
  const privateAddon = IS_PRIVATE_EDITION ? privateGalleryAddon.value : null;
  const panels = useMemo(() => local ? [] : settingsPanels(list), [local, list, focus, searchOpen]);
  const extras = useMemo(() => [
    ...(local ? [] : hostSettingsLinks()),
    ...(privateAddon ? [{ kind: 'private' as const, title: privateAddon.label, keywords: '图库投递 Discord Webhook 跨设备同步', open: privateAddon.open }] : []),
    ...additionalSettings(panels).map(panel => ({ kind: 'panel' as const, title: panel.title, keywords: '', panel })),
  ], [local, panels, privateAddon]);

  useEffect(() => {
    if (!focus || requestedPluginFocus.peek() !== focus) return;
    requestedPluginFocus.value = null;
    const { target } = focus;
    if (!target) { setSearchOpen(true); return; }
    if (typeof target === 'object' && !(target instanceof HTMLElement) && 'pluginId' in target) {
      setExtraPanel(null);
      setDetailExt(list.find(ext => ext.id === target.pluginId) ?? null);
      return;
    }
    const node = typeof target === 'string' ? document.querySelector(target) : target;
    const match = node && panels.find(p => p.drawer.contains(node) || node.contains(p.drawer));
    setDetailExt(null);
    if (match) setExtraPanel(match);
    else openNativeSettings();
  }, [focus, panels, list]);

  useEffect(() => {
    checkPluginUpdates(list.map((e) => e.id));
    // 先让版本查询发出；后台查重需要并行读多个文件，不要抢占首批连接。
    const timer = window.setTimeout(() => { void ensurePluginsProbed(false); }, 200);
    return () => window.clearTimeout(timer);
  }, [list]);

  const ignoredList: string[] = settings().ignoredOverlapPlugins ?? [];
  const dupFindings = useMemo(
    () =>
      scanOverlappingPlugins(collectInstalledPluginEvidence(), {
        selfId: installedId() || 'st-starport',
        isPrivateEdition: IS_PRIVATE_EDITION,
        ignoredIds: ignoredList,
      }),
    [pluginProbeTick.value, ignoredList.join(',')],
  );
  const activeDupCount = dupFindings.filter((f) => f.enabled).length;

  const fresh = useMemo(() => list.filter((e) => states[e.id] === 'new'), [list, states]);
  const updated = useMemo(() => list.filter((e) => states[e.id] === 'updated'), [list, states]);
  const changed = useMemo(() => list.filter((e) => e.id in want && want[e.id] !== e.enabled), [list, want]);

  const categoryOptions = useMemo<GroupOption[]>(() => {
    const counts = new Map<string, number>();
    for (const e of list) {
      const cat = sourceFor('plugin', e.id).series;
      if (cat) counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-Hans-CN'))
      .map(([cat, count]) => ({ value: cat, label: cat, count }));
  }, [list, sourcesTick.value]);

  const uncategorizedCount = useMemo(
    () => list.filter((e) => !sourceFor('plugin', e.id).series).length,
    [list, sourcesTick.value],
  );

  const qKey = searchKey(q);
  const otherSettings = batchMode || filter === 'updatable' || catFilter !== 'ALL' ? []
    : extras.filter(p => !qKey || searchKey(p.title + p.keywords).includes(qKey));
  const shown = useMemo(() => {
    return list.filter((e) => {
      const on = e.id in want ? want[e.id] : e.enabled;
      if (filter === 'enabled' && !on) return false;
      if (filter === 'updatable' && states[e.id] !== 'new') return false;
      const src = sourceFor('plugin', e.id);
      if (catFilter !== 'ALL') {
        if (catFilter === UNCATEGORIZED_KEY) {
          if (src.series) return false;
        } else if (src.series !== catFilter) {
          return false;
        }
      }
      if (!qKey) return true;
      const summary = getProbedPluginSummary(e.id);
      return searchKey(`${e.name} ${e.id} ${src.series} ${src.notes} ${summary}`).includes(qKey);
    });
  }, [list, want, filter, states, catFilter, qKey, sourcesTick.value, pluginProbeTick.value]);

  const pickedSet = useMemo(() => new Set(pickedIds), [pickedIds]);
  const pickedExts = useMemo(() => list.filter((e) => pickedSet.has(e.id)), [list, pickedSet]);
  const allShownPicked = shown.length > 0 && shown.every((e) => pickedSet.has(e.id));

  const togglePick = (id: string) => {
    setPickedIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const applyStaged = async () => {
    if (!changed.length) {
      location.reload();
      return;
    }
    const ext = loaded.extensions;
    setBusy(true);
    try {
      for (const e of changed) {
        const name = `third-party/${e.id}`;
        if (want[e.id]) await ext?.enableExtension?.(name, false);
        else await ext?.disableExtension?.(name, false);
      }
      // 酒馆的启用和停用接口已经逐项等待设置写入。
      location.reload();
    } finally {
      setBusy(false);
    }
  };

  const requirePicked = (): boolean => {
    if (!pickedExts.length) {
      toast('info', '请先勾选至少一个扩展');
      return false;
    }
    return true;
  };

  const catTriggerLabel =
    catFilter === 'ALL' ? '全部' : catFilter === UNCATEGORIZED_KEY ? '未分类' : catFilter;

  return (
    <div class="stn-page stm-rsp-plugins-page">
      {/* 顶部星港版本状态卡（图 3 风格） */}
      <section data-stn-part="card" class="stm-rsp-ver-card">
        <div class="stm-rsp-ver-top">
          <div class="stm-rsp-ver-left">
            <span data-stn-part="badge" class="stm-rsp-ver-badge" aria-hidden="true">✦</span>
            <b>星港</b>
            <span data-stn-part="badge" class="stm-rsp-ver-pill">v{curVer || '?'}</span>
          </div>
          <div data-stn-part="tools" class="stm-rsp-head-acts">
            <button
              type="button"
              class={`stm-rsp-btn ${showDupPanel || activeDupCount > 0 ? 'accent-soft' : 'soft'}`}
              disabled={probing}
              onClick={() => {
                setShowDupPanel((v) => !v);
                void ensurePluginsProbed(true);
              }}
            >
              {probing ? '查重中…' : activeDupCount > 0 ? `查重 (${activeDupCount})` : '查重'}
            </button>
            <button data-stn-intent="check"
              type="button"
              class="stm-rsp-btn soft"
              title="仅检查星港自身的更新"
              disabled={checking || selfState === 'updating' || selfState === 'updated'}
              onClick={() => void checkForUpdate(true)}
            >
              {checking ? '检查中…' : '检查更新'}
            </button>
          </div>
        </div>
        <div class="stm-rsp-ver-subbar">
          {latest ? (
            <button type="button" class="stm-rsp-ver-status is-update" onClick={() => void askUpdate(latest)}>
              <span class="stm-rsp-ver-dot is-update" aria-hidden="true" />
              <span>{latest.version} · 立即更新</span>
            </button>
          ) : (
            <span class="stm-rsp-ver-status">
              <SelfCheckLabel />
            </span>
          )}
          {!local && <button type="button" class="stm-rsp-link-btn" onClick={() => openNativeDrawerFromSheet('extensions')}>
            原生扩展面板 ↗
          </button>}
        </div>
      </section>

      {/* 条件主题蓝浅底横幅：重复/重叠插件体检 */}
      {!showDupPanel && activeDupCount > 0 && (
        <div class="stm-rsp-accent-banner">
          <div class="stm-rsp-banner-left">
            <span class="stm-rsp-sec-dot" aria-hidden="true" />
            <span>检测到 {activeDupCount} 个与星港重叠或同类的运行中扩展，可按需停用或清理</span>
          </div>
          <button type="button" class="stm-rsp-link-btn" onClick={() => setShowDupPanel(true)}>
            查看
          </button>
        </div>
      )}

      {showDupPanel && <DuplicatePluginScanner />}

      {/* 已安装扩展主卡片（高密度单行清单） */}
      <section data-stn-part="card" class="stm-rsp-card">
        <div class="stm-rsp-card-head">
          <div class="stm-rsp-card-title">
            <strong>已安装扩展</strong>
            <span class="stm-rsp-count-plain">{list.length} 个</span>
          </div>
          <div data-stn-part="tools" class="stm-rsp-head-acts">
            <RspSearchBtn
              active={searchOpen || Boolean(q)}
              title="搜索已安装扩展"
              onClick={() => {
                if (searchOpen && !q) setSearchOpen(false);
                else setSearchOpen((v) => !v);
              }}
            />
            <button data-stn-intent="organize"
              type="button"
              class={`stm-rsp-btn ${batchMode ? 'primary' : 'soft'}`}
              disabled={!list.length}
              onClick={() => {
                setBatchMode((v) => !v);
                setPickedIds([]);
              }}
            >
              {batchMode ? '完成' : '整理'}
            </button>
            <button type="button" class="stm-rsp-btn primary" onClick={() => setInstallOpen(true)}>
              ＋ 安装
            </button>
          </div>
        </div>

        {(searchOpen || Boolean(q)) && (
          <RspExpandableSearch
            value={q}
            onSearch={setQ}
            placeholder="搜索扩展、设置、分类或备注…"
            focusOnMount={searchOpen && !q}
          />
        )}

        <div class="stm-rsp-filter-row">
          <div data-stn-part="segments" class="stm-rsp-scope-seg" role="tablist" aria-label="扩展状态筛选">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              class={filter === 'all' ? 'on' : ''}
              onClick={() => setFilter('all')}
            >
              全部
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'enabled'}
              class={filter === 'enabled' ? 'on' : ''}
              onClick={() => setFilter('enabled')}
            >
              启用中
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'updatable'}
              class={filter === 'updatable' ? 'on' : ''}
              onClick={() => setFilter('updatable')}
            >
              可更新{fresh.length > 0 ? ` ${fresh.length}` : ''}
            </button>
          </div>

          <div data-stn-part="tools" class="stm-rsp-head-acts">
            <button data-stn-part="filter"
              type="button"
              class={`stm-rsp-grp-trigger ${catFilter !== 'ALL' ? 'on' : ''}`}
              onClick={() => setCatPickerOpen(true)}
            >
              <span>分类：{catTriggerLabel}</span>
              <RspChevron size={12} />
            </button>
          </div>
        </div>

        <PluginCheckRow list={list} fresh={fresh} />

        {batchMode && (
          <div data-stn-part="tools" data-stn-frame="none" class="stm-rsp-batch-top">
            <span>已选 {pickedExts.length} 个扩展</span>
            <div data-stn-part="tools" class="stm-rsp-head-acts">
              <button
                type="button"
                class="stm-rsp-link-btn"
                onClick={() => setPickedIds(allShownPicked ? [] : shown.map((e) => e.id))}
              >
                {allShownPicked ? '取消全选' : '全选当前'}
              </button>
              {pickedExts.length > 0 && (
                <button type="button" class="stm-rsp-link-btn muted" onClick={() => setPickedIds([])}>
                  清空
                </button>
              )}
            </div>
          </div>
        )}

        {!shown.length ? (
          !otherSettings.length && <EmptyPlugins updatable={filter === 'updatable'} />
        ) : (
          <div class="stm-rsp-list">
            {shown.map((e) => {
              const on = e.id in want ? want[e.id] : e.enabled;
              const st = states[e.id];
              const isUpdatable = st === 'new';
              const src = sourceFor('plugin', e.id);
              const noteLine = src.notes.trim().split(/\r?\n/)[0]?.trim() || getProbedPluginSummary(e.id);
              const pending = (e.id in want && want[e.id] !== e.enabled) || st === 'updated';
              const picked = pickedSet.has(e.id);

              return (
                <div key={e.id} ref={local ? undefined : drawerRowRef('plugins', 'global', '', e.id)} class={`stm-rsp-row ${on ? '' : 'dim'}`}>
                  {batchMode && (
                    <RspBatchCheck checked={picked} label={`勾选 ${e.name}`} onChange={() => togglePick(e.id)} />
                  )}
                  <div
                    class="stm-rsp-row-main"
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.currentTarget.click();
                      }
                    }}
                    onClick={() => {
                      if (batchMode) togglePick(e.id);
                      else setDetailExt(e);
                    }}
                  >
                    <div class="stm-rsp-row-top">
                      <span class={`stm-rsp-row-title ${isUpdatable ? 'updatable' : ''}`}>{e.name}</span>
                      {e.version && <span class="stm-rsp-ver-tag">v{e.version}</span>}
                      {src.series && <span class="stm-rsp-grp-tag">{src.series}</span>}
                      {isUpdatable && <span class="stm-rsp-grp-tag is-accent">可更新</span>}
                      <UnverifiedTag id={e.id} />
                      {st === 'updating' && <span class="stm-rsp-grp-tag is-accent">更新中…</span>}
                      {pending && <span class="stm-rsp-grp-tag is-accent">待刷新</span>}
                    </div>
                    {noteLine && <div class="stm-rsp-row-sub one-line">{noteLine}</div>}
                  </div>
                  {!batchMode && (
                    <Toggle
                      checked={on}
                      onChange={(v) => setWant((cur) => ({ ...cur, [e.id]: v }))}
                      title={`启用或停用「${e.name}」`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 整理模式底部批量操作栏 */}
        {batchMode && (
          <div data-stn-part="action-dock" class="stm-rsp-batch-dock" role="toolbar" aria-label="批量操作扩展">
            <button
              type="button"
              class="stm-rsp-btn soft"
              disabled={busy}
              onClick={() => {
                if (!requirePicked()) return;
                setBusy(true);
                void batchSetPluginsEnabled(pickedExts.map((x) => x.id), true).finally(() => setBusy(false));
              }}
            >
              启用
            </button>
            <button
              type="button"
              class="stm-rsp-btn soft"
              disabled={busy}
              onClick={() => {
                if (!requirePicked()) return;
                setBusy(true);
                void batchSetPluginsEnabled(pickedExts.map((x) => x.id), false).finally(() => setBusy(false));
              }}
            >
              停用
            </button>
            <button
              type="button"
              class="stm-rsp-btn soft"
              disabled={busy}
              onClick={() => {
                if (!requirePicked()) return;
                setBatchCatOpen(true);
              }}
            >
              改分类
            </button>
            <button data-stn-intent="delete"
              type="button"
              class="stm-rsp-btn danger"
              disabled={busy}
              onClick={() => {
                if (!requirePicked()) return;
                setBusy(true);
                void batchDeletePlugins(pickedExts).finally(() => setBusy(false));
              }}
            >
              卸载
            </button>
          </div>
        )}

        {/* 开关变更 / 拉取更新后的底部保存刷新条 */}
        {!batchMode && (changed.length > 0 || updated.length > 0) && (
          <div data-stn-part="action-dock" class="stm-rsp-batch-dock" role="toolbar" aria-label="应用扩展更改">
            <span class="stm-rsp-dock-msg">
              {changed.length ? `已改 ${changed.length} 个扩展开关，刷新后生效` : `${updated.length} 个扩展已更新，刷新后生效`}
            </span>
            <div data-stn-part="tools" class="stm-rsp-head-acts">
              {changed.length > 0 && (
                <button data-stn-intent="undo" type="button" class="stm-rsp-btn soft" disabled={busy} onClick={() => setWant({})}>
                  撤销
                </button>
              )}
              <button data-stn-intent={changed.length ? 'save' : 'refresh'} type="button" class="stm-rsp-btn primary" disabled={busy} onClick={() => void applyStaged()}>
                {busy ? '保存中…' : changed.length ? '保存并刷新' : '立即刷新'}
              </button>
            </div>
          </div>
        )}
      </section>

      {otherSettings.length > 0 && (
        <FoldSection key={qKey ? 'search' : 'browse'} title="其他设置" summary={`${otherSettings.length} 项`} defaultOpen={!!qKey}>
          {otherSettings.map((item, index) => (
            <NavRow key={index} title={item.title} external={item.kind !== 'panel'}
              sub={item.kind === 'workbench' ? '在工作台中打开' : item.kind === 'private' ? '星绘 › 图库投递' : undefined}
              onClick={() => {
                if (item.kind === 'panel') { setExtraPanel(item.panel); return; }
                if (item.kind === 'private') { item.open(); return; }
                if (!hostLinkAvailable(item.button)) {
                  toast('warning', '此入口已不可用，请重新打开扩展页。');
                  return;
                }
                // The inspector uses a native modal. The workbench is a separate layer below StarPort.
                if (item.kind === 'inspector') { item.button.click(); return; }
                if (changed.length) { toast('info', '请先保存或撤销扩展开关的改动，再打开工作台。'); return; }
                closePanelThen(() => { closeSheet(); item.button.click(); });
              }} />
          ))}
        </FoldSection>
      )}
      {extraPanel && <RspModal title={extraPanel.title} onClose={() => setExtraPanel(null)}>
        <LivePluginSettings panel={extraPanel} onUnavailable={() => {
          setExtraPanel(null);
          requestAnimationFrame(() => openNativeSettings(extraPanel));
        }} />
      </RspModal>}

      {installOpen && <InstallPluginModal onClose={() => setInstallOpen(false)} />}

      {catPickerOpen && (
        <RspGroupPickerModal
          title="按分类筛选扩展"
          options={categoryOptions}
          selected={catFilter}
          allOption={{ value: 'ALL', label: '全部分类', count: list.length }}
          emptyOption={uncategorizedCount > 0 ? { value: UNCATEGORIZED_KEY, label: '未分类', count: uncategorizedCount } : undefined}
          searchPlaceholder="搜索分类名称…"
          onSelect={(val) => setCatFilter(val)}
          onClose={() => setCatPickerOpen(false)}
        />
      )}

      {batchCatOpen && (
        <RspGroupPickerModal
          title={`为 ${pickedExts.length} 个扩展设置分类`}
          options={categoryOptions}
          selected=""
          emptyOption={{ value: '', label: '清除分类' }}
          allowCreate
          createPlaceholder="搜索已有分类或输入新分类名…"
          onSelect={(val) => {
            setSeries('plugin', pickedExts.map((x) => x.id), val);
            toast('success', val ? `已将 ${pickedExts.length} 个扩展归入「${val}」` : `已清除 ${pickedExts.length} 个扩展的分类`);
          }}
          onClose={() => setBatchCatOpen(false)}
        />
      )}

      {detailExt && (
        <PluginDetailModal
          ext={detailExt}
          categories={categoryOptions}
          updatable={states[detailExt.id] === 'new'}
          updating={states[detailExt.id] === 'updating'}
          onClose={() => setDetailExt(null)}
        />
      )}
    </div>
  );
}
