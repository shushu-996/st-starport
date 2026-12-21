import { exportBatch } from '../../tools/batchArchive';
import { RuleImportButton } from './RuleImportButton';
import { requestedDrawerRow } from '../views';
import { drawerRowRef } from '../drawerRowRef';
import { useCardLocal } from './CardLocalNav';
/**
 * 全局工具箱 › 脚本：酒馆助手脚本轻量化管理台。
 *
 * - L2 分段：「全局」 | 「预设自带」 | 「角色卡自带」。
 * - 主卡片：标题 + 运行中计数 + 🔍 搜索 + 整理；总开关 AllowRow；文件夹筛选弹层 + 酒馆脚本编辑器 ↗；
 *   蓝色可折叠「● 运行中」+ 灰色可折叠「已停用」；点击脚本弹窗编辑完整脚本内容/文件夹/简介与删除；
 *   整理模式支持分段独立全选、↑↓ 排序与底部批量开启/停用。
 * - 保留导出：AllowRow、NodeRows、ScriptGroupSection、PresetScriptsSection（供预设详情与角色卡详情页复用）。
 */
import { signal } from '@preact/signals';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { ensurePresetReady } from '../../st/presetSlots';
import { searchKey } from '../../core/text';
import { askText, confirmText, toast } from '../../st/st';
import { archiveVersion } from '../../tools/cards/cards';
import { charsTick } from '../../shell/characters';
import { frontendTick, guessFrontend } from '../../tools/scripts/frontend';
import {
  appendGroupScripts,
  batchSetScriptsEnabled,
  cardGroup,
  cardsWithScripts,
  countRunning,
  countScripts,
  createScriptInGroup,
  currentGroups,
  deleteScriptInGroup, deleteScriptsInGroup, moveScriptsToFolder, readScriptTree,
  moveScriptInGroup,
  oaiPresets,
  presetGroup,
  presetsWithScripts,
  readFullScriptContent,
  setGroupAllowed,
  setNodeEnabled,
  thInstalled,
  thTick,
  updateScriptDetails,
  type ThFolder,
  type ThGroup,
  type ThScript,
} from '../../tools/scripts/th';
import { openNativeExtensionSection } from '../../shell/drawers';
import { ActionFeedback, Empty, NavRow, Tag, Toggle } from '../common';
import { openScriptManager } from './GlobalPage';
import { CollapsibleSectionCard, ImeSearchInput } from './LibraryWorkbench';
import { Section } from './parts';
import { scopeSegment, ScopePage, ScopeRows, useScopeData } from './scope';
import {
  RspChevron,
  RspExpandableSearch,
  RspGroupPickerModal,
  RspImeInput,
  RspModal,
  RspSearchBtn,
  RspStatusBar,
  useRspToggleFeedback,
  type GroupOption,
  type RspToggleFeedback,
  RspBatchCheck,
} from './rspShared';

const KIND_TITLE = (g: ThGroup) =>
  g.kind === 'global' ? '全局脚本' : g.kind === 'preset' ? `正在用的预设：${g.label}` : `正在聊的角色卡：${g.label}`;
const KIND_HINT = (g: ThGroup) =>
  g.kind === 'global'
    ? '酒馆助手（JS-Slash-Runner）的脚本，装了酒馆助手才会运行 · 所有聊天都运行'
    : g.kind === 'preset'
      ? '使用此预设时运行'
      : '与这个角色聊天时运行';

interface FlatScriptEntry {
  script: ThScript;
  folder?: ThFolder;
  /** 实际是否正在运行（组允许 && 所属文件夹开启 && 脚本开启） */
  running: boolean;
  /** 在所在列表中的索引与总长（用于 ↑ ↓ 排序边界） */
  siblingIdx: number;
  siblingTotal: number;
}

function flattenGroupScripts(g: ThGroup): FlatScriptEntry[] {
  const out: FlatScriptEntry[] = [];
  const rootScripts = g.nodes.filter((n): n is ThScript => n.type === 'script');
  let rootCursor = 0;
  for (const node of g.nodes) {
    if (node.type === 'folder') {
      const len = node.scripts.length;
      node.scripts.forEach((script, idx) => {
        out.push({
          script,
          folder: node,
          running: g.allowed && node.enabled && script.enabled,
          siblingIdx: idx,
          siblingTotal: len,
        });
      });
    } else {
      out.push({
        script: node,
        running: g.allowed && node.enabled,
        siblingIdx: rootCursor++,
        siblingTotal: rootScripts.length,
      });
    }
  }
  return out;
}

/** 灰字：可能有前端 · 按钮「…」 · 脚本简介。前两样放最前面，简介再长也能看到。 */
function scriptSub(s: ThScript, frontend: boolean): string {
  const b = s.buttons;
  const btn = b.length ? `按钮${b.slice(0, 3).map((x) => `「${x}」`).join('')}${b.length > 3 ? ` 等 ${b.length} 个` : ''}` : '';
  return [frontend ? '可能有前端' : '', btn, s.info].filter(Boolean).join(' · ');
}

/** 「允许运行」是酒馆助手自己的安全开关：预设、角色卡里的脚本要玩家允许一次才跑。 */
const ALLOW: Record<ThGroup['kind'], [string, string]> = {
  global: ['允许全局脚本运行', '关掉后，全局脚本都不运行。'],
  preset: ['允许这个预设的脚本运行', '预设里的脚本是作者写的代码，酒馆助手要你允许后才会运行。'],
  character: ['允许这张卡的脚本运行', '角色卡里的脚本是作者写的代码，酒馆助手要你允许后才会运行。'],
};

/** 一组脚本最上面的「允许运行」：保留导出供外部详情页复用。 */
export function AllowRow({ g, hint }: { g: ThGroup; hint?: string }) {
  return (
    <div class={`stm-rsp-master ${g.allowed ? '' : 'off'}`}>
      <div>
        <b>{ALLOW[g.kind][0]}</b>
        <small>{hint ?? (g.allowed ? '总开关已开启' : ALLOW[g.kind][1])}</small>
      </div>
      <Toggle checked={g.allowed} onChange={(v) => { void setGroupAllowed(g, v); }} title={ALLOW[g.kind][0]} />
    </div>
  );
}

// ------------------------------------ 兼容导出：详情页复用（NodeRows / ScriptGroupSection / PresetScriptsSection） ---

function CheckLine({ icon, name, sub, checked, dim, disabled, nested, onChange, fold }: {
  icon: string; name: string; sub?: string; checked: boolean; dim?: boolean; disabled?: boolean; nested?: boolean; onChange: (v: boolean) => void;
  fold?: { open: boolean; onToggle: () => void };
}) {
  const [open, setOpen] = useState(false);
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

const folderOpen = signal<Record<string, boolean>>({});
const FOLD_OVER = 5;

function ScriptLine({ script, group, folder }: { script: ThScript; group: ThGroup; folder?: ThFolder }) {
  const [frontend, setFrontend] = useState(false);
  const scanVersion = frontendTick.value;
  useEffect(() => {
    setFrontend(guessFrontend(script.id, script.content) === true);
  }, [script.id, script.content, scanVersion]);
  return (
    <CheckLine
      nested={!!folder}
      icon="fa-code"
      name={script.name}
      sub={scriptSub(script, frontend)}
      checked={script.enabled}
      dim={!group.allowed || folder?.enabled === false || !script.enabled}
      disabled={!group.editable}
      onChange={(v) => { void setNodeEnabled(group, script.id, v); }}
    />
  );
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
  return (
    <div class="stn-script-list">
      <ScopeRows
        items={rows}
        empty="没有脚本。"
        render={({ node, folder }) => {
          if (node.type === 'script') return <ScriptLine key={node.id} script={node} group={g} folder={folder} />;
          const k = folderKey(node.id);
          const open = openState[k] ?? node.scripts.length <= FOLD_OVER;
          const fold = node.scripts.length
            ? { open, onToggle: () => { folderOpen.value = { ...folderOpen.value, [k]: !open }; } }
            : undefined;
          return (
            <CheckLine
              key={node.id}
              icon={open ? 'fa-folder-open' : 'fa-folder'}
              name={node.name}
              sub={`文件夹 · ${node.scripts.length} 个脚本`}
              checked={node.enabled}
              dim={!g.allowed || !node.enabled}
              disabled={!g.editable}
              onChange={(v) => { void setNodeEnabled(g, node.id, v); }}
              fold={fold}
            />
          );
        }}
      />
    </div>
  );
}

function ScriptImport({ g, disabled, done,folder }: { g: ThGroup;folder?:string; disabled?: boolean; done?: () => void }) {
  if (!g.editable) return null;
  return <RuleImportButton kind="脚本" disabled={disabled} targets={[
    ...(folder ? [{key:JSON.stringify([g.kind,g.key,folder]),label:'加入文件夹 · '+folder,save:async(rows:Record<string,any>[])=>{
      const ok=await appendGroupScripts(g,rows,folder);
      if(ok)done?.();
      return ok;
    }}] : []),{
    key: g.kind + g.key,
    label: g.kind === 'global' ? '全局脚本' : (g.kind === 'preset' ? '预设 · ' : '角色卡 · ') + g.label,
    save: async rows => {
      const ok = await appendGroupScripts(g, rows);
      if (ok) done?.();
      return ok;
    },
  }]} />;
}

export function ScriptGroupSection({ g, title, hint }: { g: ThGroup; title?: string; hint?: string }) {
  const total = countScripts(g.nodes);
  const running = countRunning(g.nodes, g.allowed);
  return (
    <Section
      title={title ?? KIND_TITLE(g)}
      hint={hint ?? `${KIND_HINT(g)}${total ? ` · ${running} / ${total} 个在运行` : ''}`}
      actions={
        g.editable ? (
          <><ScriptImport g={g} />
          <button type="button" class="stn-btn stn-btn-small" title="在酒馆助手里编辑、新建或导入脚本" onClick={openScriptManager}>
            编辑脚本 <i class="fa-solid fa-arrow-up-right-from-square" />
          </button></>
        ) : undefined
      }
    >
      {total === 0 ? (
        <small class="stn-muted">没有脚本。</small>
      ) : (
        <>
          <AllowRow g={g} />
          {!g.editable && <small class="stn-muted">打开这张角色卡后，可开关单个脚本。</small>}
          <NodeRows g={g} />
        </>
      )}
    </Section>
  );
}

export function PresetScriptsSection({ name }: { name: string }) {
  void thTick.value;
  if (!thInstalled()) return null;
  const g = presetGroup(name);
  const total = countScripts(g.nodes);
  const running = countRunning(g.nodes, g.allowed);
  return (
    <CollapsibleSectionCard
      title="预设自带脚本"
      summary={`已绑定 ${total} 个脚本 · ${running} 个运行中`}
      trailing={
        g.editable ? (
          <><ScriptImport g={g} />
          <button type="button" class="stn-btn stn-btn-small" title="在酒馆助手里编辑脚本" onClick={openScriptManager}>
            编辑 ↗
          </button></>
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

// ------------------------------------------------ 新版脚本弹窗与主卡片 ---

/** 单个脚本编辑 / 新建弹窗（自动读取完整未截断脚本代码，避免破坏前端脚本） */
function ScriptEditModal({
  group,
  script,
  folderName,
  folders,
  isNew = false,
  onClose,
}: {
  group: ThGroup;
  script?: ThScript;
  folderName?: string;
  folders: GroupOption[];
  isNew?: boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState(script?.name ?? '');
  const [folder, setFolder] = useState(folderName ?? '');
  const [info, setInfo] = useState(script?.info ?? '');
  const [content, setContent] = useState(() => (script ? readFullScriptContent(group, script.id) : ''));
  const [folderPickerOpen, setFolderPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const readonly = !group.editable;

  const save = async () => {
    if (readonly) return;
    setSaving(true);
    try {
      const ok = isNew || !script
        ? await createScriptInGroup(group, { name: name.trim() || '新脚本', info, content, folderName: folder.trim(), enabled: true })
        : await updateScriptDetails(group, script.id, { name: name.trim() || '（没有名字）', info, content, folderName: folder.trim() });
      if (ok) {
        toast('success', isNew ? '已新建脚本' : `已保存脚本「${name.trim() || script?.name}」`);
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!script || readonly) return;
    if (!(await confirmText(`删除脚本「${script.name}」？`, '删除后将从该脚本列表中移除，无法撤销。', '删除'))) return;
    setSaving(true);
    try {
      if (await deleteScriptInGroup(group, script.id)) {
        toast('success', `已删除脚本「${script.name}」`);
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <RspModal
        title={isNew ? '新建脚本' : readonly ? '查看脚本（只读）' : '编辑脚本'}
        onClose={onClose}
        wide
        footer={
          readonly ? (
            <div class="stm-rsp-ed-foot" style={{ justifyContent: 'space-between' }}>
              <small class="stn-muted">请先切到此角色卡，再编辑或删除卡内脚本。</small>
              <button type="button" class="stm-rsp-btn soft" onClick={onClose}>
                关闭
              </button>
            </div>
          ) : (
            <div class="stm-rsp-ed-foot">
              <div>
                {!isNew && script && (
                  <button data-stn-intent="delete" type="button" class="stm-rsp-btn danger" disabled={saving} onClick={() => void remove()}>
                    删除
                  </button>
                )}
              </div>
              <button data-stn-intent="save" type="button" class="stm-rsp-btn primary" disabled={saving} onClick={() => void save()}>
                {saving ? '保存中…' : '保存'}
              </button>
            </div>
          )
        }
      >
        <label class="stm-rsp-field">
          <span>脚本名称</span>
          {readonly ? (
            <div class="stm-rsp-readonly">{name || '（没有名字）'}</div>
          ) : (
            <RspImeInput value={name} onCommit={setName} placeholder="输入脚本名称" />
          )}
        </label>

        {!readonly && (
          <div class="stm-rsp-field">
            <span>所属文件夹</span>
            <div class="stm-rsp-inline-row">
              <RspImeInput value={folder} onCommit={setFolder} placeholder="留空放在根目录，或选择已有文件夹" />
              <button type="button" class="stm-rsp-btn soft stm-inline-chev-btn" onClick={() => setFolderPickerOpen(true)}>
                <span>选文件夹</span>
                <RspChevron size={12} />
              </button>
            </div>
          </div>
        )}

        <label class="stm-rsp-field">
          <span>脚本简介</span>
          <textarea
            class="stm-rsp-textarea"
            rows={2}
            readOnly={readonly}
            placeholder="简要说明用途（可选）"
            value={info}
            onInput={(e) => setInfo((e.currentTarget as HTMLTextAreaElement).value)}
          />
        </label>

        <label class="stm-rsp-field">
          <span>脚本内容</span>
          <textarea
            class="stm-rsp-textarea"
            rows={7}
            readOnly={readonly}
            placeholder="在此输入脚本代码…"
            value={content}
            onInput={(e) => setContent((e.currentTarget as HTMLTextAreaElement).value)}
          />
        </label>
      </RspModal>

      {folderPickerOpen && (
        <RspGroupPickerModal
          title="选择或新建文件夹"
          options={folders}
          selected={folder}
          emptyOption={{ value: '', label: '不放文件夹（根目录）' }}
          allowCreate
          createPlaceholder="搜索已有文件夹或输入新文件夹名…"
          onSelect={(val) => setFolder(val)}
          onClose={() => setFolderPickerOpen(false)}
        />
      )}
    </>
  );
}

function ScriptCompactRow({
  entry,
  change,
  group,
  batchMode,
  picked,
  busy,
  onTogglePick,
  onClick,
  onToggleEnabled,
  onMove,
}: {
  entry: FlatScriptEntry;
  change?: RspToggleFeedback;
  group: ThGroup;
  batchMode: boolean;
  picked: boolean;
  busy: boolean;
  onTogglePick: () => void;
  onClick: () => void;
  onToggleEnabled: (v: boolean) => void;
  onMove: (dir: -1 | 1) => void;
}) {
  const { script, folder, running, siblingIdx, siblingTotal } = entry;
  const [frontend, setFrontend] = useState(false);
  const scanVersion = frontendTick.value;
  useEffect(() => {
    setFrontend(guessFrontend(script.id, script.content) === true);
  }, [script.id, script.content, scanVersion]);

  const sub = scriptSub(script, frontend);
  const localScope = useCardLocal();
  const scope = group.kind === 'character' ? 'card' : group.kind;
  return (
    <div ref={localScope ? undefined : drawerRowRef('scripts', scope, group.key, script.id)} class={`stm-rsp-row ${running ? '' : 'dim'} ${change?.leaving ? 'is-leaving' : ''}`}>
      {batchMode && (
        <RspBatchCheck checked={picked} label={`勾选 ${script.name}`} onChange={onTogglePick} />
      )}
      <div class="stm-rsp-row-main" onClick={batchMode ? onTogglePick : onClick}>
        <div class="stm-rsp-row-top">
          <span class="stm-rsp-row-title">{script.name}</span>
          {folder && <span class="stm-rsp-grp-tag">{folder.name}</span>}
        </div>
        {sub && <div class="stm-rsp-row-sub">{sub}</div>}
      </div>
      {batchMode ? (
        <span class="stm-rsp-sort-pair">
          <button data-stn-intent="move" data-stn-part="icon" data-stn-action="tool"
            type="button"
            class="stm-rsp-sort-btn"
            aria-label="上移"
            disabled={busy || !group.editable || siblingIdx <= 0}
            onClick={() => onMove(-1)}
          >
            ↑
          </button>
          <button data-stn-intent="move" data-stn-part="icon" data-stn-action="tool"
            type="button"
            class="stm-rsp-sort-btn"
            aria-label="下移"
            disabled={busy || !group.editable || siblingIdx >= siblingTotal - 1}
            onClick={() => onMove(1)}
          >
            ↓
          </button>
        </span>
      ) : (
        <Toggle
          checked={change?.checked ?? script.enabled}
          disabled={!group.editable || busy}
          onChange={onToggleEnabled}
          title={`开 / 关「${script.name}」`}
        />
      )}
    </div>
  );
}

/** 轻量脚本主卡片（全局 / 正在用的预设 / 正在聊的角色卡） */
export function ScriptsMainCard({ g }: { g: ThGroup }) {
  const local = useCardLocal();
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const [folderFilter, setFolderFilter] = useState('ALL');
  const [folderPickerOpen, setFolderPickerOpen] = useState(false);
  const [activeOpen, setActiveOpen] = useState(true);
  const [inactiveOpen, setInactiveOpen] = useState(false);
  const [batchMode, setBatchMode] = useState(false);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<{ script?: ThScript; folderName?: string; isNew?: boolean } | null>(null);

  const reveal = local ? null : requestedDrawerRow.value;
  useEffect(() => {
    if (reveal?.tab !== 'scripts' || reveal.scope !== 'global' || g.kind !== 'global') return;
    setSearchOpen(false);
    setQ('');
    setFolderFilter('ALL');
    setActiveOpen(true);
    setInactiveOpen(true);
  }, [reveal, g.kind]);
  const flat = useMemo(() => flattenGroupScripts(g), [g.nodes, g.allowed]);
  const total = flat.length;
  const feedback = useRspToggleFeedback();
  const section = (entry: FlatScriptEntry) => feedback.rows.get(entry.script.id)?.section ?? entry.running;
  const runningCount = useMemo(() => flat.filter(section).length, [flat, feedback.rows]);

  const folderOptions = useMemo<GroupOption[]>(() => {
    const out: GroupOption[] = [];
    for (const node of g.nodes) {
      if (node.type === 'folder') {
        out.push({ value: node.name, label: node.name, count: node.scripts.length });
      }
    }
    return out;
  }, [g.nodes]);

  const qKey = searchKey(q);
  const filtered = useMemo(() => {
    return flat.filter((entry) => {
      if (folderFilter !== 'ALL') {
        if ((entry.folder?.name ?? '') !== folderFilter) return false;
      }
      if (!qKey) return true;
      return (
        searchKey(entry.script.name).includes(qKey) ||
        searchKey(entry.script.info).includes(qKey) ||
        searchKey(entry.folder?.name ?? '').includes(qKey)
      );
    });
  }, [flat, folderFilter, qKey]);

  const runningEntries = useMemo(() => filtered.filter(section), [filtered, feedback.rows]);
  const stoppedEntries = useMemo(() => filtered.filter((x) => !section(x)), [filtered, feedback.rows]);
  const effectiveActiveOpen = qKey ? true : activeOpen;
  const effectiveInactiveOpen = qKey ? true : inactiveOpen;

  const pickedSet = useMemo(() => new Set(pickedIds), [pickedIds]);
  const isAllPicked = (list: FlatScriptEntry[]) => list.length > 0 && list.every((e) => pickedSet.has(e.script.id));

  const toggleSectionPick = (list: FlatScriptEntry[], autoExpand?: () => void) => {
    const ids = list.map((e) => e.script.id);
    if (isAllPicked(list)) {
      const drop = new Set(ids);
      setPickedIds((cur) => cur.filter((id) => !drop.has(id)));
    } else {
      autoExpand?.();
      setPickedIds((cur) => [...new Set([...cur, ...ids])]);
    }
  };

  const togglePick = (id: string) => {
    setPickedIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const batchToggle = async (on: boolean) => {
    if (!pickedIds.length) {
      toast('info', '请先勾选至少一个脚本');
      return;
    }
    setBusy(true);
    try {
      if (await batchSetScriptsEnabled(g, pickedIds, on)) {
        toast('success', `已批量${on ? '开启' : '停用'} ${pickedIds.length} 个脚本`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleToggleOne = async (entry: FlatScriptEntry, on: boolean) => {
    const running = on && g.allowed && (!entry.folder || entry.folder.enabled);
    // 复用能报告保存结果的脚本树写入，不悄悄改整个文件夹的开关。
    const ok = await feedback.toggle(entry.script.id, { scope: g.kind, section: entry.running, checked: on, running },
      () => batchSetScriptsEnabled(g, [entry.script.id], on));
    if (ok && on && entry.folder && !entry.folder.enabled) {
      toast('info', `脚本已打开，但所在文件夹「${entry.folder.name}」在酒馆助手中处于停用状态。`);
    }
  };

  const tools = (
    <>
      <RspSearchBtn
        active={searchOpen || Boolean(q)}
        title="搜索脚本"
        onClick={() => {
          if (searchOpen && !q) setSearchOpen(false);
          else setSearchOpen((v) => !v);
        }}
      />
      <ScriptImport g={g} folder={folderFilter==='ALL'?undefined:folderFilter} disabled={busy || feedback.rows.size > 0} done={() => {
        setQ(''); setFolderFilter('ALL'); setInactiveOpen(true);
      }} />
      {g.editable && total > 0 && (
        <button data-stn-intent="organize"
          type="button"
          class={`stm-rsp-btn ${batchMode ? 'primary' : 'soft'}`}
          onClick={() => {
            setBatchMode((v) => !v);
            setPickedIds([]);
          }}
        >
          {batchMode ? '完成' : '整理'}
        </button>
      )}
    </>
  );
  const search = (searchOpen || Boolean(q)) && (
    <RspExpandableSearch
      value={q}
      onSearch={setQ}
      placeholder="搜索脚本名称、简介或文件夹…"
      focusOnMount={searchOpen && !q}
    />
  );
  const scopeHint = g.kind === 'preset'
    ? (g.allowed ? '已开启，使用这个预设的角色都会受影响。' : '使用这个预设的角色都会受影响，仅在信任来源时开启。')
    : g.kind === 'character' && !g.allowed ? '脚本由角色卡作者编写，仅在信任来源时开启。' : undefined;

  return (
    <>
      <section data-stn-part="card" class="stm-rsp-card">
        <div class="stm-rsp-card-head">
          <div class="stm-rsp-card-title">
            {local ? <>
              {g.kind !== 'global' && <span>{g.kind === 'character' ? '当前角色' : '关联预设'}</span>}
              <strong>{g.kind === 'global' ? '影响所有角色' : g.label}</strong>
            </> : <strong>{KIND_TITLE(g)}</strong>}
            <span data-stn-part="badge" class="stm-rsp-count-pill">运行中 {runningCount} / {total}</span>
          </div>
          {!local && <div data-stn-part="tools" class="stm-rsp-head-acts">{tools}</div>}
        </div>

        {!local && search}
        <AllowRow g={g} hint={local ? scopeHint : undefined} />

        <div class="stm-rsp-filter-row">
          {folderOptions.length > 0 ? (
            <button data-stn-part="filter"
              type="button"
              class={`stm-rsp-grp-trigger ${folderFilter !== 'ALL' ? 'on' : ''}`}
              onClick={() => setFolderPickerOpen(true)}
            >
              <span>文件夹：{folderFilter === 'ALL' ? '全部' : folderFilter}</span>
              <RspChevron size={12} />
            </button>
          ) : (
            <span class="stm-rsp-muted-sm">{local ? '脚本列表' : total ? `共 ${total} 个脚本` : '暂无脚本'}</span>
          )}
          <div data-stn-part="tools" class="stm-rsp-head-acts">
            {local && tools}
            {g.editable && (
              <button data-stn-intent="create" type="button" class="stm-rsp-link-btn" data-stn-action="primary" onClick={() => setEditing({ isNew: true, folderName: folderFilter !== 'ALL' ? folderFilter : '' })}>
                ＋ 新建
              </button>
            )}
            {!local && <button type="button" class="stm-rsp-link-btn" onClick={() => openNativeExtensionSection('#tavern_helper')}>
              酒馆脚本编辑器 ↗
            </button>}
          </div>
        </div>

        {local && search}

        {batchMode && (
          <div data-stn-part="tools" data-stn-frame="none" class="stm-rsp-batch-top">
            <span>已选 {pickedIds.length} 个脚本</span>
            <button type="button" class="stm-rsp-link-btn" disabled={busy || !filtered.length} onClick={()=>toggleSectionPick(filtered)}>
              {isAllPicked(filtered)?'取消全选':folderFilter==='ALL'?'全选当前':'全选本组'}
            </button>
            {pickedIds.length > 0 && (
              <button type="button" class="stm-rsp-link-btn muted" onClick={() => setPickedIds([])}>
                清空
              </button>
            )}
          </div>
        )}

        {total === 0 ? (
          <div class="stm-rsp-empty">{local && g.kind === 'character' ? '这张卡暂无脚本' : '暂无脚本'}</div>
        ) : !filtered.length ? (
          <div class="stm-rsp-empty">当前筛选下暂无匹配脚本</div>
        ) : (
          <div class="stm-rsp-sections">
            <RspStatusBar
              active
              label="运行中"
              count={runningEntries.length}
              open={effectiveActiveOpen}
              onToggle={() => setActiveOpen((v) => !v)}
              batchPick={
                batchMode
                  ? {
                      allSelected: isAllPicked(runningEntries),
                      onToggleSelect: () => toggleSectionPick(runningEntries, () => setActiveOpen(true)),
                    }
                  : undefined
              }
            />
            {effectiveActiveOpen && (
              runningEntries.length ? (
                <div class="stm-rsp-list">
                  {runningEntries.map((entry) => (
                    <ScriptCompactRow
                      key={entry.script.id}
                      entry={entry}
                      change={feedback.rows.get(entry.script.id)}
                      group={g}
                      batchMode={batchMode}
                      picked={pickedSet.has(entry.script.id)}
                      busy={busy}
                      onTogglePick={() => togglePick(entry.script.id)}
                      onClick={() => setEditing({ script: entry.script, folderName: entry.folder?.name ?? '' })}
                      onToggleEnabled={(v) => void handleToggleOne(entry, v)}
                      onMove={(dir) => {
                        setBusy(true);
                        void moveScriptInGroup(g, entry.script.id, dir).finally(() => setBusy(false));
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div class="stm-rsp-empty compact">暂无运行中的脚本</div>
              )
            )}

            <RspStatusBar
              active={false}
              label="已停用"
              count={stoppedEntries.length}
              open={effectiveInactiveOpen}
              onToggle={() => setInactiveOpen((v) => !v)}
              batchPick={
                batchMode
                  ? {
                      allSelected: isAllPicked(stoppedEntries),
                      onToggleSelect: () => toggleSectionPick(stoppedEntries, () => setInactiveOpen(true)),
                    }
                  : undefined
              }
            />
            {effectiveInactiveOpen && (
              stoppedEntries.length ? (
                <div class="stm-rsp-list">
                  {stoppedEntries.map((entry) => (
                    <ScriptCompactRow
                      key={entry.script.id}
                      entry={entry}
                      change={feedback.rows.get(entry.script.id)}
                      group={g}
                      batchMode={batchMode}
                      picked={pickedSet.has(entry.script.id)}
                      busy={busy}
                      onTogglePick={() => togglePick(entry.script.id)}
                      onClick={() => setEditing({ script: entry.script, folderName: entry.folder?.name ?? '' })}
                      onToggleEnabled={(v) => void handleToggleOne(entry, v)}
                      onMove={(dir) => {
                        setBusy(true);
                        void moveScriptInGroup(g, entry.script.id, dir).finally(() => setBusy(false));
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div class="stm-rsp-empty compact">暂无已停用的脚本</div>
              )
            )}
          </div>
        )}

        {batchMode && (
          <div data-stn-part="action-dock" class="stm-rsp-batch-dock" role="toolbar" aria-label="批量操作脚本">
            <button data-stn-intent="move" type="button" class="stm-rsp-btn soft" disabled={busy || !pickedIds.length} onClick={async()=>{
              const folder=await askText('输入已有或新建文件夹名，留空移至根目录',folderFilter==='ALL'?'':folderFilter,'移动');
              if(folder===null)return;
              setBusy(true);
              try {
                if(await moveScriptsToFolder(g,pickedIds,folder)){
                  setPickedIds([]);setFolderFilter('ALL');toast('success','已移动所选脚本');
                }
              } finally {setBusy(false);}
            }}>移入文件夹</button>
            <button data-stn-intent="export" type="button" class="stm-rsp-btn soft" disabled={busy || !pickedIds.length} onClick={async () => {
              const nodes = readScriptTree(g).flatMap(n => {
                if(n.type!=='folder') return pickedSet.has(String(n.id)) ? [n] : [];
                const scripts=n.scripts.filter((s:ThScript)=>pickedSet.has(String(s.id)));
                return scripts.length ? [{...n,scripts}] : [];
              });
              setBusy(true);
              try { await exportBatch('脚本', nodes.map(n => ({name:n.name || '脚本', read:()=>n}))); }
              finally { setBusy(false); }
            }}>导出</button>
            <button data-stn-intent="delete" type="button" class="stm-rsp-btn danger" disabled={busy || !pickedIds.length} onClick={async () => {
              setBusy(true);
              try {
                if (!await confirmText('删除所选的 '+pickedIds.length+' 个脚本？','删除无法撤销，建议先导出 ZIP 备份。','确认删除')) return;
                if (await deleteScriptsInGroup(g,pickedIds)) { setPickedIds([]); toast('success','已删除所选脚本'); }
              } finally { setBusy(false); }
            }}>删除</button>
            <button type="button" class="stm-rsp-btn soft" disabled={busy} onClick={() => void batchToggle(true)}>
              批量开启
            </button>
            <button type="button" class="stm-rsp-btn soft" disabled={busy} onClick={() => void batchToggle(false)}>
              批量停用
            </button>
            <button type="button" class="stm-rsp-btn soft" disabled={busy || !pickedIds.length} onClick={() => setPickedIds([])}>
              清空勾选
            </button>
          </div>
        )}
      </section>

      {folderPickerOpen && (
        <RspGroupPickerModal
          title="按文件夹筛选脚本"
          options={folderOptions}
          selected={folderFilter}
          allOption={{ value: 'ALL', label: '全部文件夹', count: total }}
          searchPlaceholder="搜索文件夹名称…"
          onSelect={(val) => setFolderFilter(val)}
          onClose={() => setFolderPickerOpen(false)}
        />
      )}

      {editing && (
        <ScriptEditModal
          group={g}
          script={editing.script}
          folderName={editing.folderName}
          folders={folderOptions}
          isNew={editing.isNew}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

/** 其他含脚本的预设 / 角色卡管理弹窗（总开关 / 搜索 / 开关 / 编辑 / 新建 / 排序） */
function SubScriptsManagerModal(props: { kind: 'preset' | 'card'; targetKey: string; onClose: () => void }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>(props.kind === 'preset' ? 'loading' : 'ready');
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (props.kind !== 'preset') return;
    let alive = true;
    void ensurePresetReady(oaiPresets(), props.targetKey).then(
      () => { if (alive) setStatus('ready'); },
      () => { if (alive) setStatus('failed'); },
    );
    return () => { alive = false; };
  }, [props.kind, props.targetKey, attempt]);
  if (status === 'ready') return <LoadedScriptsManager {...props} />;
  return <RspModal title="预设脚本" onClose={props.onClose}>
    {status === 'loading' ? <ActionFeedback tone="loading" text="正在读取脚本…" />
      : <ActionFeedback tone="error" text="无法读取预设脚本" onRetry={() => { setStatus('loading'); retry(n => n + 1); }} />}
  </RspModal>;
}

function LoadedScriptsManager({
  kind,
  targetKey,
  onClose,
}: {
  kind: 'preset' | 'card';
  targetKey: string;
  onClose: () => void;
}) {
  void thTick.value;
  const g = kind === 'preset' ? presetGroup(targetKey) : cardGroup(targetKey);
  const [q, setQ] = useState('');
  const [sortMode, setSortMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<{ script?: ThScript; folderName?: string; isNew?: boolean } | null>(null);

  if (!g) {
    return (
      <RspModal title="脚本管理" onClose={onClose}>
        <div class="stm-rsp-empty">找不到对应预设或角色卡。</div>
      </RspModal>
    );
  }

  const flat = flattenGroupScripts(g);
  const folderOptions: GroupOption[] = g.nodes
    .filter((n): n is ThFolder => n.type === 'folder')
    .map((f) => ({ value: f.name, label: f.name, count: f.scripts.length }));

  const qKey = searchKey(q);
  const shown = qKey
    ? flat.filter(
        (e) =>
          searchKey(e.script.name).includes(qKey) ||
          searchKey(e.script.info).includes(qKey) ||
          searchKey(e.folder?.name ?? '').includes(qKey),
      )
    : flat;

  return (
    <>
      <RspModal
        title={`${kind === 'preset' ? '预设脚本' : '角色卡脚本'} · ${g.label}`}
        onClose={onClose}
        wide
      >
        <AllowRow g={g} />
        {!g.editable && (
          <p class="stm-rsp-modal-tip">非当前角色卡仅支持授权总开关与查看代码，切到该角色卡后可单条开关、编辑或排序。</p>
        )}

        <div class="stm-rsp-sub-toolbar">
          <ImeSearchInput value={q} onSearch={setQ} placeholder="搜索脚本名称或简介…" />
          <ScriptImport g={g} disabled={busy} done={() => setQ('')} />
          {g.editable && (
            <>
              <button
                type="button"
                class={`stm-rsp-btn ${sortMode ? 'primary' : 'soft'}`}
                disabled={flat.length < 2}
                onClick={() => setSortMode((v) => !v)}
              >
                {sortMode ? '完成排序' : '排序'}
              </button>
              <button data-stn-intent="create" type="button" class="stm-rsp-btn primary" onClick={() => setEditing({ isNew: true })}>
                ＋ 新建
              </button>
            </>
          )}
        </div>

        {!shown.length ? (
          <div class="stm-rsp-empty">{qKey ? '没有匹配的脚本' : '暂无脚本'}</div>
        ) : (
          <div class="stm-rsp-list">
            {shown.map((entry) => (
              <ScriptCompactRow
                key={entry.script.id}
                entry={entry}
                group={g}
                batchMode={sortMode}
                picked={false}
                busy={busy}
                onTogglePick={() => {}}
                onClick={() => setEditing({ script: entry.script, folderName: entry.folder?.name ?? '' })}
                onToggleEnabled={(v) => {
                  setBusy(true);
                  void setNodeEnabled(g, entry.script.id, v).finally(() => setBusy(false));
                }}
                onMove={(dir) => {
                  setBusy(true);
                  void moveScriptInGroup(g, entry.script.id, dir).finally(() => setBusy(false));
                }}
              />
            ))}
          </div>
        )}
      </RspModal>

      {editing && (
        <ScriptEditModal
          group={g}
          script={editing.script}
          folderName={editing.folderName}
          folders={folderOptions}
          isNew={editing.isNew}
          onClose={() => setEditing(null)}
        />
      )}
    </>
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
  const curPresetGroup = useScopeData(installed && seg === 'presets', readCurrentGroup.presets, tick)?.[0];
  const curCardGroup = useScopeData(installed && seg === 'cards', readCurrentGroup.cards, tick)?.[0];
  const presets = useScopeData(installed && seg === 'presets', presetsWithScripts, `${tick}:${archiveVersion.value}`);
  const cards = useScopeData(installed && seg === 'cards', cardsWithScripts, `${tick}:${charsTick.value}`);

  const [otherPresetQ, setOtherPresetQ] = useState('');
  const [otherCardQ, setOtherCardQ] = useState('');
  const [modalTarget, setModalTarget] = useState<{ kind: 'preset' | 'card'; key: string } | null>(null);

  const row = requestedDrawerRow.value;
  useEffect(() => {
    if (row?.tab !== 'scripts' || row.scope === 'global' || requestedDrawerRow.peek() !== row) return;
    setModalTarget({ kind: row.scope, key: row.owner });
  }, [row]);

  const otherPresets = useMemo(() => {
    const base = presets?.filter((p) => p.name !== curPresetGroup?.key);
    if (!base) return undefined;
    const k = searchKey(otherPresetQ);
    return k ? base.filter((p) => searchKey(p.name).includes(k)) : base;
  }, [presets, curPresetGroup?.key, otherPresetQ]);

  const otherCards = useMemo(() => {
    const base = cards?.filter((c) => c.avatar !== curCardGroup?.key);
    if (!base) return undefined;
    const k = searchKey(otherCardQ);
    return k ? base.filter((c) => searchKey(c.name).includes(k)) : base;
  }, [cards, curCardGroup?.key, otherCardQ]);

  if (!installed) {
    return (
      <Empty>
        未安装酒馆助手（JS-Slash-Runner）。
        <br />
        <a href="https://github.com/N0VI028/JS-Slash-Runner" target="_blank" rel="noopener noreferrer">
          查看酒馆助手 ↗
        </a>
      </Empty>
    );
  }

  const group = seg === 'presets' ? curPresetGroup : curCardGroup;
  const count = group ? countScripts(group.nodes) : 0;
  const globalCount = globalGroup ? countScripts(globalGroup.nodes) : undefined;

  return (
    <>
      <ScopePage
        id="scripts"
        nowCount={globalCount}
        presetCount={presets?.length}
        cardCount={cards?.length}
        labels={['全局', '预设自带', '角色卡自带']}
        now={globalGroup ? <ScriptsMainCard g={globalGroup} /> : <ActionFeedback tone="loading" text="正在读取脚本…" />}
        presets={
          <>
            {group && <ScriptsMainCard key={group.kind + ':' + group.key} g={group} />}
            <Section title={group ? '其他预设' : '预设脚本'} hint="点击弹出脚本管理窗口，支持授权、开关、编辑与排序">
              <div style={{ marginBottom: '8px' }}>
                <ImeSearchInput value={otherPresetQ} onSearch={setOtherPresetQ} placeholder="搜索预设…" />
              </div>
              <ScopeRows
                items={otherPresets}
                empty={otherPresetQ ? '没有匹配的预设。' : group ? '没有其他预设。' : '暂无可用预设。'}
                render={(p) => (
                  <NavRow
                    key={p.name}
                    title={p.name}
                    sub={p.count === null ? '点开读取脚本' : p.count + ' 个脚本'}
                    trailing={!p.allowed ? <Tag tone="bad">未允许运行</Tag> : undefined}
                    onClick={() => setModalTarget({ kind: 'preset', key: p.name })}
                  />
                )}
              />
            </Section>
          </>
        }
        cards={
          <>
            {group && <ScriptsMainCard key={group.kind + ':' + group.key} g={group} />}
            <Section title={count ? '其他含脚本的角色卡' : '含脚本的角色卡'} hint="点击弹出脚本管理窗口，可切换运行权限与查看脚本">
              <div style={{ marginBottom: '8px' }}>
                <ImeSearchInput value={otherCardQ} onSearch={setOtherCardQ} placeholder="搜索含脚本的角色卡…" />
              </div>
              <ScopeRows
                items={otherCards}
                empty={otherCardQ ? '没有匹配的角色卡。' : count ? '没有其他含脚本的角色卡。' : '暂无含脚本的角色卡。'}
                render={(c) => (
                  <NavRow
                    key={c.avatar}
                    title={c.name}
                    sub={`${c.count} 个脚本`}
                    trailing={!c.allowed ? <Tag tone="bad">未允许运行</Tag> : undefined}
                    onClick={() => setModalTarget({ kind: 'card', key: c.avatar })}
                  />
                )}
              />
            </Section>
          </>
        }
      />

      {modalTarget && (
        <SubScriptsManagerModal key={modalTarget.kind + modalTarget.key}
          kind={modalTarget.kind}
          targetKey={modalTarget.key}
          onClose={() => setModalTarget(null)}
        />
      )}
    </>
  );
}
