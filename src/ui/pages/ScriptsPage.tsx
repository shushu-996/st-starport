/**
 * 全局工具箱 › 脚本：酒馆助手的脚本在这里开关。
 *
 * 三个分段「全局 / 预设自带 / 角色卡自带」。全局：全局脚本。预设自带、角色卡自带：正在用的预设、正在聊的卡的脚本直接展开，
 * 最上面一个「允许运行」，下面是文件夹和脚本，各自一个开关；再下面列出其他带脚本的预设 / 卡，点进去是详情（详情里也有同一块）。
 * 编辑脚本内容、新建、导入还是去酒馆助手（「编辑脚本 ↗」）。
 */
import { signal } from '@preact/signals';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { cardGroup, presetGroup, countRunning, countScripts, currentGroups, presetsWithScripts, cardsWithScripts, setGroupAllowed, setNodeEnabled, thInstalled, thTick, type ThFolder, type ThGroup, type ThScript } from '../../tools/scripts/th';
import { frontendTick, guessFrontend } from '../../tools/scripts/frontend';
import { Empty, NavRow, Tag, Toggle } from '../common';
import { openScriptManager } from './GlobalPage';
import { Section } from './parts';
import { scopeSegment, ScopePage, ScopeRows, useScopeData } from './scope';
import { archiveVersion } from '../../tools/cards/cards';
import { charsTick } from '../../shell/characters';
import { GLOBAL_TAB_LABELS, openDetail } from '../views';
import { CollapsibleSectionCard } from './LibraryWorkbench';

const KIND_TITLE = (g: ThGroup) => (g.kind === 'global' ? '全局脚本' : g.kind === 'preset' ? `正在用的预设：${g.label}` : `正在聊的角色卡：${g.label}`);
const KIND_HINT = (g: ThGroup) => (g.kind === 'global' ? '酒馆助手（JS-Slash-Runner）的脚本，装了酒馆助手才会运行 · 所有聊天都运行' : g.kind === 'preset' ? '使用此预设时运行' : '与这个角色聊天时运行');

/**
 * 一行：图标、名字（下面一行灰字），行尾一个开关。不能改的（别的卡）开关是灰的。
 * 脚本作者常把整段说明写进简介，手机上一条能占满一屏：灰字最多两行，写不下时右边一个箭头，点了展开 / 收起。
 */
function CheckLine({ icon, name, sub, checked, dim, disabled, nested, onChange, fold }: {
  icon: string; name: string; sub?: string; checked: boolean; dim?: boolean; disabled?: boolean; nested?: boolean; onChange: (v: boolean) => void;
  /** 文件夹：右边一个箭头，收起 / 展开里面的脚本 */
  fold?: { open: boolean; onToggle: () => void };
}) {
  const [open, setOpen] = useState(false);
  // 用字数直接判断要不要给展开箭头，避免几十行脚本在挂载时逐行读取 scrollHeight 触发浏览器同步重排卡死
  const long = Boolean(sub && (sub.length > 68 || sub.includes('\n')));
  return (
    <div class={`stn-script-row ${dim ? 'off' : ''} ${nested ? 'nested' : ''} ${disabled ? 'disabled' : ''}`}>
      <i class={`fa-solid ${icon} fa-fw stn-script-icon`} aria-hidden="true" />
      <span class="stn-check-text"><span>{name}</span>{sub && <small class={open ? '' : 'stn-clamp2'}>{sub}</small>}</span>
      {fold && (
        <button type="button" class="stn-script-more" aria-expanded={fold.open} aria-label={fold.open ? `收起「${name}」` : `展开「${name}」`} title={fold.open ? '收起文件夹' : '展开文件夹'}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); fold.onToggle(); }}>
          <i class={`fa-solid ${fold.open ? 'fa-chevron-up' : 'fa-chevron-down'}`} />
        </button>
      )}
      {!fold && (long || open) && (
        <button type="button" class="stn-script-more" aria-expanded={open} aria-label={open ? '收起说明' : '展开说明'} title={open ? '收起说明' : '展开说明'}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(!open); }}>
          <i class={`fa-solid ${open ? 'fa-chevron-up' : 'fa-chevron-down'}`} />
        </button>
      )}
      <Toggle checked={checked} disabled={disabled} onChange={onChange} title={`开 / 关「${name}」`} />
    </div>
  );
}

/** 灰字：可能有前端 · 按钮「…」 · 脚本简介。前两样放最前面，简介再长也能看到。 */
function scriptSub(s: ThScript, frontend: boolean): string {
  const b = s.buttons;
  const btn = b.length ? `按钮${b.slice(0, 3).map((x) => `「${x}」`).join('')}${b.length > 3 ? ` 等 ${b.length} 个` : ''}` : '';
  return [frontend ? '可能有前端' : '', btn, s.info].filter(Boolean).join(' · ');
}

/** 文件夹展开 / 收起，按「组 + 文件夹」记住。没点过的：里面超过 5 个脚本就先收起来。 */
const folderOpen = signal<Record<string, boolean>>({});
const FOLD_OVER = 5;

function ScriptLine({ script, group, folder }: { script: ThScript; group: ThGroup; folder?: ThFolder }) {
  const [frontend, setFrontend] = useState(false);
  const scanVersion = frontendTick.value;
  // The check is only for a hint. Let the row and its toggle paint before reading script text.
  useEffect(() => {
    setFrontend(guessFrontend(script.id, script.content) === true);
  }, [script.id, script.content, scanVersion]);
  return <CheckLine nested={!!folder} icon="fa-code" name={script.name} sub={scriptSub(script, frontend)}
    checked={script.enabled} dim={!group.allowed || folder?.enabled === false || !script.enabled} disabled={!group.editable}
    onChange={(v) => { void setNodeEnabled(group, script.id, v); }} />;
}

export function NodeRows({ g }: { g: ThGroup }) {
  const openState = folderOpen.value;
  const folderKey = (id: string) => `${g.kind}:${g.key}:${id}`;
  const rows = useMemo(() => {
    const visible: { node: ThScript | ThFolder; folder?: ThFolder }[] = [];
    for (const node of g.nodes) {
      visible.push({ node });
      if (node.type === 'folder' && (openState[folderKey(node.id)] ?? node.scripts.length <= FOLD_OVER)) {
        for (const script of node.scripts) visible.push({ node: script, folder: node });
      }
    }
    return visible;
  }, [g.nodes, g.kind, g.key, openState]);
  return <div class="stn-script-list">
    <ScopeRows items={rows} empty="没有脚本。" render={({ node, folder }) => {
      if (node.type === 'script') return <ScriptLine key={node.id} script={node} group={g} folder={folder} />;
      const k = folderKey(node.id);
      const open = openState[k] ?? node.scripts.length <= FOLD_OVER;
      const fold = node.scripts.length ? { open, onToggle: () => { folderOpen.value = { ...folderOpen.value, [k]: !open }; } } : undefined;
      return <CheckLine key={node.id} icon={open ? 'fa-folder-open' : 'fa-folder'} name={node.name}
        sub={`文件夹 · ${node.scripts.length} 个脚本`} checked={node.enabled} dim={!g.allowed || !node.enabled} disabled={!g.editable}
        onChange={(v) => { void setNodeEnabled(g, node.id, v); }} fold={fold} />;
    }} />
  </div>;
}

/** 「允许运行」是酒馆助手自己的安全开关：预设、角色卡里的脚本要玩家允许一次才跑。 */
const ALLOW: Record<ThGroup['kind'], [string, string]> = {
  global: ['允许全局脚本运行', '关掉后，全局脚本都不运行。'],
  preset: ['允许这个预设的脚本运行', '预设里的脚本是作者写的代码，酒馆助手要你允许后才会运行。'],
  character: ['允许这张卡的脚本运行', '角色卡里的脚本是作者写的代码，酒馆助手要你允许后才会运行。'],
};

/** 一组脚本最上面的「允许运行」：一行字 + 开关，和下面每个脚本的开关同一个样子。 */
export function AllowRow({ g }: { g: ThGroup }) {
  return (
    <div class="stn-switch-row stn-script-allow">
      <div class="stn-switch-text"><span>{ALLOW[g.kind][0]}</span><small>{ALLOW[g.kind][1]}</small></div>
      <Toggle checked={g.allowed} onChange={(v) => { void setGroupAllowed(g, v); }} title={ALLOW[g.kind][0]} />
    </div>
  );
}

/** 一组脚本：最上面「允许运行」，下面是文件夹和脚本；右上角「编辑脚本 ↗」去酒馆助手。预设详情、角色档案里也用这一块。 */
export function ScriptGroupSection({ g, title, hint }: { g: ThGroup; title?: string; hint?: string }) {
  const total = countScripts(g.nodes);
  const running = countRunning(g.nodes, g.allowed);
  return (
    <Section title={title ?? KIND_TITLE(g)} hint={hint ?? `${KIND_HINT(g)}${total ? ` · ${running} / ${total} 个在运行` : ''}`} actions={
      // 别的卡：酒馆助手只能编辑正在聊的卡，所以不放「编辑」
      g.editable ? <button type="button" class="stn-btn stn-btn-small" title="在酒馆助手里编辑、新建或导入脚本" onClick={openScriptManager}>编辑脚本 <i class="fa-solid fa-arrow-up-right-from-square" /></button> : undefined
    }>
      {total === 0 ? <small class="stn-muted">没有脚本。</small> : <>
        <AllowRow g={g} />
        {!g.editable && <small class="stn-muted">打开这张角色卡后，可开关单个脚本。</small>}
        <NodeRows g={g} />
      </>}
    </Section>
  );
}

const readCurrentGroup = {
  now: () => currentGroups('global'),
  presets: () => currentGroups('preset'),
  cards: () => currentGroups('character'),
};

export function ScriptsPage() {
  const tick = thTick.value;
  const installed = thInstalled();
  const seg = scopeSegment('scripts');
  const globalGroup = useScopeData(installed && seg === 'now', readCurrentGroup.now, tick)?.[0];
  const presetGroup = useScopeData(installed && seg === 'presets', readCurrentGroup.presets, tick)?.[0];
  const cardGroup = useScopeData(installed && seg === 'cards', readCurrentGroup.cards, tick)?.[0];
  const presets = useScopeData(installed && seg === 'presets', presetsWithScripts, `${tick}:${archiveVersion.value}`);
  const cards = useScopeData(installed && seg === 'cards', cardsWithScripts, `${tick}:${charsTick.value}`);
  const otherPresets = useMemo(() => presets?.filter((p) => p.name !== presetGroup?.key), [presets, presetGroup?.key]);
  const otherCards = useMemo(() => cards?.filter((c) => c.avatar !== cardGroup?.key), [cards, cardGroup?.key]);
  if (!installed) {
    return (
      <Empty>
        未安装酒馆助手（JS-Slash-Runner）。
        <br />
        <a href="https://github.com/N0VI028/JS-Slash-Runner" target="_blank" rel="noopener noreferrer">查看酒馆助手 ↗</a>
      </Empty>
    );
  }
  const back = GLOBAL_TAB_LABELS.scripts;
  const group = seg === 'presets' ? presetGroup : cardGroup;
  const count = group ? countScripts(group.nodes) : 0;
  const globalCount = globalGroup ? countScripts(globalGroup.nodes) : undefined;
  const runHint = (g: ThGroup, total: number) => `${total} 个脚本里 ${countRunning(g.nodes, g.allowed)} 个正在运行`;
  const currentSection = group && count > 0 ? <ScriptGroupSection g={group} hint={runHint(group, count)} /> : null;
  return (
    <ScopePage id="scripts" lead="这里管的是酒馆助手脚本。" nowCount={globalCount} presetCount={presets?.length} cardCount={cards?.length}
      now={globalGroup ? <ScriptGroupSection g={globalGroup} hint={globalCount ? `所有聊天都会运行 · ${runHint(globalGroup, globalCount)}` : '所有聊天都会运行'} /> : <Empty>正在读取脚本…</Empty>}
      presets={<>
        {currentSection}
        <Section title={count ? '其他含脚本的预设' : '含脚本的预设'} hint="不用换预设，点进去就能开关">
          <ScopeRows items={otherPresets} empty={count ? '没有其他含脚本的预设。' : '暂无含脚本的预设。'} render={(p) => (
            <NavRow key={p.name} title={p.name} sub={`${p.count} 个脚本`} trailing={!p.allowed ? <Tag tone="bad">未允许运行</Tag> : undefined}
              onClick={() => openDetail({ kind: 'preset', name: p.name }, back, '预设脚本')} />
          )} />
        </Section>
      </>}
      cards={<>
        {currentSection}
        <Section title={count ? '其他含脚本的角色卡' : '含脚本的角色卡'} hint="和对应的角色聊天时运行">
          <ScopeRows items={otherCards} empty={count ? '没有其他含脚本的角色卡。' : '暂无含脚本的角色卡。'} render={(c) => (
            <NavRow key={c.avatar} title={c.name} sub={`${c.count} 个脚本`} trailing={!c.allowed ? <Tag tone="bad">未允许运行</Tag> : undefined}
              onClick={() => openDetail({ kind: 'card', avatar: c.avatar }, back, '脚本')} />
          )} />
        </Section>
      </>}
    />
  );
}

/** 预设详情里用：默认折叠为单行手风琴，展开后才挂载 AllowRow 与脚本列表 DOM。 */
export function PresetScriptsSection({ name }: { name: string }) {
  void thTick.value;
  if (!thInstalled()) return null;
  const g = presetGroup(name);
  const total = countScripts(g.nodes);
  if (!total) return null;
  const running = countRunning(g.nodes, g.allowed);
  return (
    <CollapsibleSectionCard
      title="预设自带脚本"
      summary={`已绑定 ${total} 个脚本 · ${running} 个运行中`}
      trailing={
        g.editable ? (
          <button type="button" class="stn-btn stn-btn-small" title="在酒馆助手里编辑脚本" onClick={openScriptManager}>
            编辑 ↗
          </button>
        ) : undefined
      }
    >
      {() => (
        <>
          <AllowRow g={g} />
          {!g.editable && <small class="stn-muted">切到此预设后，可开关单个脚本。</small>}
          <NodeRows g={g} />
        </>
      )}
    </CollapsibleSectionCard>
  );
}

