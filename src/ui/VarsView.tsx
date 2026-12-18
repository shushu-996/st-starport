import { SearchField } from './SearchField';
/**
 * 变量与实时台账工作台：
 * - 同时支持 MVU 楼层变量树（含 Zod / VWD 二元组无损可视化编辑）、聊天 / 角色 / 全局四作用域变量管理，
 *   以及柏宝书（ST-BaiBai-Book）与龙血玄黄·数据库剧情台账；
 * - 内置 MVU 副 API 一键配置面板（联动星港 API 保险箱 / 星绘副 API）、MVU 多源双开冲突一键修复、
 *   楼层急救（重算本楼 / 副 API 重解析 / 上一楼还原 / 向后重演）与聊天级 SL 变量快照。
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { CurrentLine } from './current/Line';
import { backCurrent, openCurrent, type VariablesDetail } from './current/navigation';
import { confirmDiscard, registerCardLocalGuard } from './pages/CardLocalNav';
import './current/dataViews.css';
import { describeNpcAffinity } from '../core/ecosystem';
import { detectVarValueKind, parseTypedVarInput, type VarValueKind } from '../core/mvu';
import { matchSearch } from '../core/text';
import { flattenVars, formatValue, type Leaf, type VarChange } from '../core/vars';
import { confirmText, ctx, toast } from '../st/st';
import {
  canOpenAcuVisualizer,
  openAcuVisualizer,
  readAcuFullLedger,
  readBaiBaiBookFullLedger,
  subscribeAcuDatabase,
  subscribeBaiBaiBook,
  type AcuParsedLedger,
  type BaiBaiBookViewData,
} from '../tools/ecosystem';
import { currentChat } from '../tools/flow/capture';
import { thTick } from '../tools/scripts/th';
import {
  applyChatMvuSnapshotToFloor,
  captureVariableTarget,
  deleteChatMvuSnapshot,
  deleteScopeVarAtPath,
  fixMvuScriptHealth,
  getMvuRuntimeStatus,
  inspectMvuScriptHealth,
  listChatMvuSnapshots,
  mvuSettingsTick,
  readMvuSettings,
  readScopeVarTree,
  reparseMvuFloorMessage,
  replaceScopeTreeJson,
  replayMvuFromFloorToLatest,
  restoreFloorFromPreviousMvu,
  retryMvuExtraModelOnLatestFloor,
  saveChatMvuSnapshot,
  writeScopeVarAtPath,
  type MvuEditScope,
} from '../tools/vars/mvuControl';
import {
  chatLocalVars,
  collectFloors,
  findReferences,
  floorDiffs,
  loadTextSources,
  varsTick,
  wholeTreeReaders,
  type TextSource,
} from '../tools/vars/vars';
import { Empty } from './common';
import { MvuApiConfigCard } from './MvuApiConfigCard';

interface Row {
  path: string;
  /** Path without the group prefix. */
  name: string;
  value: unknown;
  desc?: string;
  change?: VarChange;
}

interface Group {
  key: string;
  rows: Row[];
  changed: number;
}


const SCOPE_TABS: Array<{ id: MvuEditScope; label: string; tip: string }> = [
  { id: 'message', label: '楼层 MVU', tip: '每条消息各自的 MVU stat_data 快照（支持回溯与顺延修改）' },
  { id: 'chat', label: '聊天', tip: '当前聊天存档级变量（/setvar 或 MVU 镜像变量）' },
  { id: 'character', label: '角色', tip: '绑定在当前角色卡上的跨聊天持久变量' },
  { id: 'global', label: '全局', tip: '所有角色卡共用的酒馆全局变量' },
];

function serializeDraftValue(val: unknown, kind: VarValueKind): string {
  if (kind === 'string') return String(val ?? '');
  if (kind === 'number') return String(typeof val === 'number' ? val : 0);
  if (kind === 'boolean') return val ? 'true' : 'false';
  try {
    return JSON.stringify(val ?? null, null, 2);
  } catch {
    return String(val ?? '');
  }
}

function buildGroups(leaves: Leaf[], changes: VarChange[]): Group[] {
  const byPath = new Map(changes.map((c) => [c.path, c]));
  const groups = new Map<string, Group>();
  const add = (path: string, r: Omit<Row, 'name'>) => {
    const dot = path.indexOf('.');
    const key = dot > 0 ? path.slice(0, dot) : '';
    const g = groups.get(key) ?? { key, rows: [], changed: 0 };
    g.rows.push({ ...r, name: dot > 0 ? path.slice(dot + 1) : path });
    if (r.change) g.changed++;
    groups.set(key, g);
  };
  for (const l of leaves) add(l.path, { path: l.path, value: l.value, desc: l.desc, change: byPath.get(l.path) });
  // Removed this turn: still listed (greyed) so it doesn't silently vanish.
  for (const c of changes) if (c.kind === 'removed') add(c.path, { path: c.path, value: undefined, desc: c.desc, change: c });
  // Ungrouped first, then groups in their original order.
  return [...groups.values()].sort((a, b) => Number(!!a.key) - Number(!!b.key));
}

async function confirmVariableWrite(
  scope: MvuEditScope, floor: number | null, stillHere: () => boolean,
  title: string, text: string, ok: string, throughLatest = false,
) {
  try {
    const unchanged = captureVariableTarget(scope, floor, throughLatest);
    if (!await confirmText(title, text, ok)) return false;
    if (stillHere() && unchanged()) return true;
    toast('warning', '聊天、目标楼层或变量已变化，请重新确认。');
  } catch (error) {
    toast('warning', (error as Error).message || '无法核对变量，已取消操作。');
  }
  return false;
}

function VarRow({
  r,
  sources,
  scope,
  floorIdx,
  isHistoricalFloor,
}: {
  r: Row;
  sources: TextSource[] | null;
  scope: MvuEditScope;
  floorIdx: number | null;
  isHistoricalFloor: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [propagate, setPropagate] = useState(true);
  const [forceRawJson, setForceRawJson] = useState(false);
  const [newArrItem, setNewArrItem] = useState('');

  const kind = useMemo(() => detectVarValueKind(r.value), [r.value]);
  const [draft, setDraft] = useState(() => serializeDraftValue(r.value, kind));

  useEffect(() => {
    if (open) {
      setDraft(serializeDraftValue(r.value, detectVarValueKind(r.value)));
    }
  }, [r.value, open]);

  const refs = useMemo(() => (open && sources ? findReferences(r.path, sources) : []), [open, r.path, sources]);
  const ch = r.change;
  const removed = ch?.kind === 'removed';
  const isStringArray = Array.isArray(r.value) && r.value.every((x) => typeof x === 'string');

  const commitValue = async (nextVal: unknown, successHint?: string) => {
    setSaving(true);
    try {
      const res = await writeScopeVarAtPath({
        scope,
        floorIdx,
        path: r.path,
        value: nextVal,
        propagateForward: scope === 'message' && isHistoricalFloor && propagate,
      });
      toast(
        'success',
        successHint ||
          (res.updatedFloors > 1
            ? `已更新「${r.name}」并顺延同步至后续共 ${res.updatedFloors} 层`
            : `已保存「${r.name}」`),
      );
    } catch (err) {
      toast('warning', (err as Error)?.message || '保存变量失败');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    try {
      const parsed = parseTypedVarInput(draft, kind);
      await commitValue(parsed);
    } catch (err) {
      toast('warning', (err as Error)?.message || '输入格式有误');
    }
  };

  const handleStepNumber = (delta: number) => {
    const base = Number.isFinite(Number(draft)) ? Number(draft) : typeof r.value === 'number' ? r.value : 0;
    const stepped = Number((base + delta).toFixed(6));
    setDraft(String(stepped));
  };

  const handleDelete = async (button: HTMLButtonElement) => {
    const ok = await confirmVariableWrite(scope, floorIdx, () => button.isConnected,
      '删除变量', `确定删除变量「${r.path}」吗？`, '确认删除', scope === 'message' && isHistoricalFloor && propagate);
    if (!ok) return;
    setSaving(true);
    try {
      const res = await deleteScopeVarAtPath({
        scope,
        floorIdx,
        path: r.path,
        propagateForward: scope === 'message' && isHistoricalFloor && propagate,
      });
      toast(
        'info',
        res.updatedFloors > 1 ? `已删除「${r.name}」（同步清理 ${res.updatedFloors} 层）` : `已删除「${r.name}」`,
      );
    } catch (err) {
      toast('warning', (err as Error)?.message || '删除失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div class={`stn-vrow ${ch ? 'changed' : ''} ${removed ? 'removed' : ''} ${open ? 'open' : ''}`}>
      <button type="button" class="stn-vrow-main" aria-expanded={open} onClick={() => setOpen(!open)} title={r.desc || r.path}>
        <span class="stn-vrow-mark" />
        <span class="stn-vrow-name">{r.name}</span>
        <span class="stn-vrow-value">{removed ? '已删除' : formatValue(r.value, open ? 2000 : 80)}</span>
        <i aria-hidden="true" class={'fa-solid fa-chevron-' + (open ? 'down' : 'right')} />
      </button>
      {ch && !removed && (
        <div class="stn-vrow-was">{ch.kind === 'added' ? '本轮新加的' : <>原来 {formatValue(ch.before, 80)}</>}</div>
      )}
      {removed && <div class="stn-vrow-was">原来 {formatValue(ch!.before, 80)}</div>}

      {open && (
        <div class="stn-vrow-detail">
          {r.desc && <div class="stn-vrow-desc">{r.desc}</div>}

          {/* 可视化安全编辑区 */}
          <div class="stm-mvu-inline-editor">
            {removed ? (
              <div class="stm-mvu-edit-bar">
                <small class="stn-muted">该变量在本轮被移除</small>
                {ch?.before !== undefined && (
                  <button data-stn-intent="reset"
                    type="button"
                    class="stm-ghost-pill primary"
                    disabled={saving}
                    onClick={() => void commitValue(ch.before, `已恢复「${r.name}」的原值`)}
                  >
                    <i class="fa-solid fa-rotate-left" aria-hidden="true" /> 恢复原值
                  </button>
                )}
              </div>
            ) : kind === 'number' ? (
              <div class="stm-mvu-num-editor">
                <div class="stm-mvu-step-row">
                  {[-10, -1, 1, 10].map((d) => (
                    <button
                      key={d}
                      type="button"
                      class="stm-mvu-step-btn"
                      disabled={saving}
                      onClick={() => handleStepNumber(d)}
                    >
                      {d > 0 ? `+${d}` : d}
                    </button>
                  ))}
                  <input
                    type="number"
                    step="any"
                    class="text_pole stm-mvu-num-input"
                    value={draft}
                    onInput={(e) => setDraft((e.currentTarget as HTMLInputElement).value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleSaveDraft();
                      }
                    }}
                  />
                  <button data-stn-intent="save"
                    type="button"
                    class="stm-ghost-pill primary"
                    disabled={saving}
                    onClick={() => void handleSaveDraft()}
                  >
                    保存
                  </button>
                  <button data-stn-intent="delete" data-stn-part="icon"
                    type="button"
                    class="stm-ghost-pill"
                    disabled={saving}
                    title="删除此变量"
                    onClick={e => void handleDelete(e.currentTarget)}
                  >
                    <i class="fa-solid fa-trash-can" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : kind === 'boolean' ? (
              <div class="stm-mvu-edit-bar">
                <button
                  type="button"
                  class={`stm-pill ${r.value ? 'active' : ''}`}
                  disabled={saving}
                  onClick={() => void commitValue(!r.value)}
                >
                  <i class={`fa-solid ${r.value ? 'fa-toggle-on' : 'fa-toggle-off'}`} aria-hidden="true" />{' '}
                  {r.value ? '当前：开启 (true) · 点击关闭' : '当前：关闭 (false) · 点击开启'}
                </button>
                <button data-stn-intent="delete" data-stn-part="icon"
                  type="button"
                  class="stm-ghost-pill"
                  disabled={saving}
                  title="删除此变量"
                  onClick={e => void handleDelete(e.currentTarget)}
                >
                  <i class="fa-solid fa-trash-can" aria-hidden="true" />
                </button>
              </div>
            ) : kind === 'string' ? (
              <div class="stm-mvu-str-editor">
                {draft.includes('\n') || draft.length > 48 ? (
                  <textarea
                    rows={3}
                    class="text_pole stm-mvu-textarea"
                    value={draft}
                    onInput={(e) => setDraft((e.currentTarget as HTMLTextAreaElement).value)}
                  />
                ) : (
                  <input
                    type="text"
                    class="text_pole"
                    value={draft}
                    onInput={(e) => setDraft((e.currentTarget as HTMLInputElement).value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleSaveDraft();
                      }
                    }}
                  />
                )}
                <div class="stm-mvu-edit-actions">
                  <button data-stn-intent="save"
                    type="button"
                    class="stm-ghost-pill primary"
                    disabled={saving}
                    onClick={() => void handleSaveDraft()}
                  >
                    保存修改
                  </button>
                  <button data-stn-intent="delete"
                    type="button"
                    class="stm-ghost-pill"
                    disabled={saving}
                    title="删除此变量"
                    onClick={e => void handleDelete(e.currentTarget)}
                  >
                    <i class="fa-solid fa-trash-can" aria-hidden="true" /> 删除
                  </button>
                </div>
              </div>
            ) : isStringArray && !forceRawJson ? (
              <div class="stm-mvu-arr-editor">
                <div class="stm-folder-pills">
                  {(r.value as string[]).map((item, idx) => (
                    <span key={`${item}_${idx}`} class="stm-mvu-arr-chip">
                      <span>{item}</span>
                      <button data-stn-intent="remove" data-stn-part="icon"
                        type="button"
                        disabled={saving}
                        title="移除此项"
                        onClick={() => {
                          const next = (r.value as string[]).filter((_, i) => i !== idx);
                          void commitValue(next);
                        }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {!(r.value as string[]).length && <small class="stn-muted">当前列表为空</small>}
                </div>
                <div class="stm-mvu-arr-add">
                  <input
                    type="text"
                    class="text_pole"
                    placeholder="输入新条目名称…"
                    value={newArrItem}
                    onInput={(e) => setNewArrItem((e.currentTarget as HTMLInputElement).value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newArrItem.trim()) {
                        e.preventDefault();
                        const val = newArrItem.trim();
                        setNewArrItem('');
                        void commitValue([...(r.value as string[]), val]);
                      }
                    }}
                  />
                  <button data-stn-intent="create"
                    type="button"
                    class="stm-ghost-pill primary"
                    disabled={saving || !newArrItem.trim()}
                    onClick={() => {
                      const val = newArrItem.trim();
                      if (!val) return;
                      setNewArrItem('');
                      void commitValue([...(r.value as string[]), val]);
                    }}
                  >
                    + 添加
                  </button>
                  <button type="button" class="stn-linkbtn" onClick={() => setForceRawJson(true)}>
                    JSON
                  </button>
                  <button data-stn-intent="delete" data-stn-part="icon"
                    type="button"
                    class="stm-ghost-pill"
                    disabled={saving}
                    title="删除此变量"
                    onClick={e => void handleDelete(e.currentTarget)}
                  >
                    <i class="fa-solid fa-trash-can" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <div class="stm-mvu-str-editor">
                <textarea
                  rows={4}
                  class="text_pole stm-mvu-textarea mono"
                  value={draft}
                  onInput={(e) => setDraft((e.currentTarget as HTMLTextAreaElement).value)}
                />
                <div class="stm-mvu-edit-actions">
                  {isStringArray && (
                    <button type="button" class="stn-linkbtn" onClick={() => setForceRawJson(false)}>
                      切回标签视图
                    </button>
                  )}
                  <button data-stn-intent="save"
                    type="button"
                    class="stm-ghost-pill primary"
                    disabled={saving}
                    onClick={() => void handleSaveDraft()}
                  >
                    校验并保存 JSON
                  </button>
                  <button data-stn-intent="delete"
                    type="button"
                    class="stm-ghost-pill"
                    disabled={saving}
                    onClick={e => void handleDelete(e.currentTarget)}
                  >
                    <i class="fa-solid fa-trash-can" aria-hidden="true" /> 删除
                  </button>
                </div>
              </div>
            )}

            {scope === 'message' && isHistoricalFloor && !removed && (
              <label class="stm-mvu-check" style={{ marginTop: '4px' }}>
                <input data-stn-part="check"
                  type="checkbox"
                  checked={propagate}
                  onChange={(e) => setPropagate((e.currentTarget as HTMLInputElement).checked)}
                />
                <span>同时顺延同步后续楼层（防止下一楼旧快照盖回旧值）</span>
              </label>
            )}
          </div>

          <div class="stn-vrow-path">{r.path}</div>
          {scope === 'message' && (
            sources === null ? (
              <small class="stn-muted">正在查找用到它的地方…</small>
            ) : refs.length ? (
              <div class="stn-vrow-refs">
                <small class="stn-muted">用到它的：</small>
                {refs.slice(0, 8).map((x, i) => (
                  <span key={i} class="stn-vrow-ref" title={`里面写了「${x.term}」`}>
                    {x.source.label}
                  </span>
                ))}
                {refs.length > 8 && <small class="stn-muted">等 {refs.length} 处</small>}
              </div>
            ) : (
              <small class="stn-muted">世界书和预设里没有直接写到它。</small>
            )
          )}
        </div>
      )}
    </div>
  );
}

function GroupBlock({
  g,
  sources,
  onlyChanged,
  scope,
  floorIdx,
  isHistoricalFloor,
}: {
  g: Group;
  sources: TextSource[] | null;
  onlyChanged: boolean;
  scope: MvuEditScope;
  floorIdx: number | null;
  isHistoricalFloor: boolean;
}) {
  const rows = onlyChanged ? g.rows.filter((r) => r.change) : g.rows;
  if (!rows.length) return null;
  return (
    <section class="stn-vgroup">
      {g.key && (
        <h4 class="stn-vgroup-title">
          {g.key}
          {g.changed > 0 && <span class="stn-vgroup-badge">{g.changed} 项变了</span>}
        </h4>
      )}
      <div class="stn-vgroup-body">
        {rows.map((r) => (
          <VarRow
            key={r.path}
            r={r}
            sources={sources}
            scope={scope}
            floorIdx={floorIdx}
            isHistoricalFloor={isHistoricalFloor}
          />
        ))}
      </div>
    </section>
  );
}

function filterGroups(groups: Group[], q: string): Group[] {
  if (!q.trim()) return groups;
  return groups
    .map((g) => ({ ...g, rows: g.rows.filter((r) => matchSearch(q, r.path, formatValue(r.value, 400), r.desc)) }))
    .filter((g) => g.rows.length);
}

function DataSearch({ value, set, placeholder }: { value: string; set: (s: string) => void; placeholder: string }) {
  return <label data-stn-part="search-box" class="stm-current-search">
    <i class="fa-solid fa-magnifying-glass" aria-hidden="true" />
    <SearchField type="search" value={value} aria-label={placeholder} placeholder={placeholder}
      onSearch={set} />
    {value && <button data-stn-part="icon" type="button" aria-label="清空搜索" class="stm-current-icon" onClick={() => set('')}><i class="fa-solid fa-xmark" /></button>}
  </label>;
}

type RecordField = [string, string | undefined];
interface LedgerEntry {
  key: string;
  name: string;
  summary?: string;
  fields: RecordField[];
}

function LedgerFields({ fields }: { fields: RecordField[] }) {
  return <dl class="stm-data-fields">{fields.map(([title, text], index) => text && (
    <div key={index}><dt>{title}</dt><dd>{text}</dd></div>
  ))}</dl>;
}

function LedgerGroup({ title, rows }: { title: string; rows: LedgerEntry[] }) {
  if (!rows.length) return null;
  return <>
    <div class="stm-current-section"><b>{title}</b><span>{rows.length} 项</span></div>
    <div class="stm-current-box">
      {rows.map(row => {
        const more = row.fields.some(([, value]) => value);
        return <details class="stm-data-record" key={row.key}>
          <summary><span>{row.name}</span><small>{row.summary}</small><i class="fa-solid fa-chevron-right" aria-hidden="true" /></summary>
          {more ? <LedgerFields fields={row.fields} /> : <p class="stm-data-note">{row.summary || '暂无其他记录。'}</p>}
        </details>;
      })}
    </div>
  </>;
}

function TableRows({ table }: { table: AcuParsedLedger['sheets'][number] }) {
  const [limit, setLimit] = useState(12);
  const rows = table.rows;
  return <>
    {rows.slice(0, limit).map((row, i) =>
      <LedgerFields key={i} fields={row.map((text, idx) => [table.headers[idx] || '第 ' + (idx + 1) + ' 列', text])} />)}
    {rows.length > limit && <button type="button" class="stm-data-link" onClick={() => setLimit(limit + 12)}>再看 {Math.min(rows.length - limit, 12)} 行</button>}
  </>;
}

/** 龙血读取实时表，柏宝书能回看单楼快照。两份台账只切换显示，不会合并或替换数据。 */
function Ledger({ book, acu, floorPicker }: {
  book: BaiBaiBookViewData | null; acu: AcuParsedLedger | null; floorPicker: ComponentChildren;
}) {
  const [mode, setMode] = useState<'book' | 'acu'>(book ? 'book' : 'acu');
  const [q, setQ] = useState('');
  const [opened, setOpened] = useState<string | null>(null);
  const source = (mode === 'book' && book) || !acu ? book : null;
  const db = !source ? acu : null;
  const scene = source || db;
  const canOpen = canOpenAcuVisualizer();
  const launch = canOpen && <button type="button" onClick={() => {
    if (!openAcuVisualizer()) toast('warning', '龙血面板未能打开，请在数据库插件里查看。');
  }}>打开龙血面板 ↗</button>;
  if (!scene) return <div class="stm-data stn-vars">
    {canOpen
      ? <div class="stm-current-section"><b>龙血玄黄 · 实时数据库</b>{launch}</div>
      : floorPicker}
    <div class="stm-current-box stm-data-empty">{canOpen ? '当前聊天还没有读到表格记录。' : '当前对话还没有剧情台账。'}</div>
  </div>;
  const matches = (row: LedgerEntry) => !q.trim() || matchSearch(q, row.name, row.summary, ...row.fields.map(([, text]) => text));
  const main = scene.protagonist;
  const summary: LedgerEntry = {
    key: 'main', name: '主角状态', summary: db?.protagonist?.name || main?.identity || scene.location || scene.time,
    fields: [['时间', scene.time], ['地点', scene.location], ['天气', db?.weather], ['姓名', db?.protagonist?.name],
      ['身份', main?.identity], ['性别', main?.gender], ['当前穿着', main?.outfit], ['状态', main?.condition], ['外貌特征', main?.appearance]],
  };
  const protagonist = summary.fields.some(([, v]) => v) && matches(summary) ? [summary] : [];
  const actors = (source
    ? [...source.npcs].sort((a,b) => Number(b.important) - Number(a.important)).map<LedgerEntry>(n => {
        const inner = describeNpcAffinity('inner', n.affinityInner);
        const outer = describeNpcAffinity('outer', n.affinityOuter);
        return {
          key: n.id, name: n.name, summary: inner?.text || outer?.text || n.relation || n.title,
          fields: [['备注', n.important ? '关键人物' : ''], ['称呼', n.title], ['关系', n.relation], ['性别', n.gender],
            ['内心', inner?.text], ['态度', outer?.text], ['好感备注', n.affinityNote], ['位置', n.location],
            ['穿着', n.outfit], ['状态', n.condition], ['介绍', n.desc]],
        };
      })
    : (db?.npcs ?? []).map<LedgerEntry>(n => ({
        key: n.id, name: n.name, summary: n.attitude || n.relation || n.identity,
        fields: [['关系', n.relation], ['身份', n.identity], ['性别', n.gender], ['态度', n.attitude], ['位置', n.location],
          ['穿着', n.outfit], ['状态', n.condition], ['外貌', n.appearance]],
      }))).filter(matches);
  const items = scene.items.map<LedgerEntry>(it => {
    const place = 'carried' in it ? it.carried ? '随身携带' : it.location : it.status;
    const qty = it.qty != null ? String(it.qty) : '';
    return { key: it.id, name: it.name, summary: place || (qty ? '×' + qty : it.desc),
      fields: [['数量', qty], ['位置或状态', place], ['说明', it.desc]] };
  }).filter(matches);
  const tracked = source ? [...flattenVars(source.vars).values()].map<LedgerEntry>(l => ({
    key: l.path, name: l.path, summary: formatValue(l.value, 120),
    fields: [['当前值', formatValue(l.value, 2000)], ['说明', l.desc]],
  })).filter(matches) : [];
  const tables = (db?.sheets ?? []).map(table =>
    !q.trim() || matchSearch(q, table.name, ...table.headers) ? table
      : { ...table, rows: table.rows.filter(row => matchSearch(q, ...row)) }
  ).filter(table => table.rows.length > 0);
  return <div class="stm-data stn-vars">
    {book && acu && <div data-stn-part="segments" class="stm-data-seg" role="tablist" aria-label="台账来源">
      <button type="button" role="tab" aria-selected={mode === 'book'} onClick={() => setMode('book')}>柏宝书</button>
      <button type="button" role="tab" aria-selected={mode === 'acu'} onClick={() => setMode('acu')}>龙血玄黄</button>
    </div>}
    <div class="stm-current-section"><b>{source ? '柏宝书' : '龙血玄黄 · 实时数据库'}</b>
      {(db || !acu) && launch}
    </div>
    {source && floorPicker}
    <DataSearch value={q} set={setQ} placeholder={source ? '搜索人物、物品或变量' : '搜索人物、物品或数据表'} />
    <LedgerGroup title="主角与场景" rows={protagonist} />
    <LedgerGroup title="登场人物与好感" rows={actors} />
    <LedgerGroup title="物品与位置" rows={items} />
    <LedgerGroup title="柏宝书变量" rows={tracked} />
    {tables.length > 0 && <>
      <div class="stm-current-section"><b>{q.trim() ? '匹配的数据表' : '全部数据表'}</b><span>{tables.length} 张</span></div>
      <div class="stm-current-box">
        {tables.map(t => <div class="stm-data-table" key={t.key}>
          <button type="button" class="stm-current-line" aria-expanded={opened === t.key}
            onClick={() => setOpened(opened === t.key ? null : t.key)}>
            <span class="stm-current-label">{t.name}<small>{t.headers.join(' · ')}</small></span>
            <span class="stm-current-value">{t.rows.length} 行</span>
            <i class={'fa-solid fa-chevron-' + (opened === t.key ? 'down' : 'right')} aria-hidden="true" />
          </button>
          {opened === t.key && <TableRows key={q} table={t} />}
        </div>)}
      </div>
    </>}
    {![protagonist, actors, items, tracked, tables].some(rows => rows.length) && <Empty>没有找到匹配的记录。</Empty>}
  </div>;
}
export function VarsView({ initialTool, detail }: { initialTool?: 'aid' | 'ledger'; detail?: VariablesDetail } = {}) {
  const tick = varsTick.value;
  void thTick.value;
  void mvuSettingsTick.value;
  const chatId = currentChat.value;

  const [bookTick, setBookTick] = useState(0);
  useEffect(() => subscribeBaiBaiBook(() => setBookTick((v) => v + 1)), []);
  useEffect(() => subscribeAcuDatabase(() => setBookTick((v) => v + 1)), []);

  const [scope, setScope] = useState<MvuEditScope>(detail?.scope ?? 'message');
  const drawer = detail?.view ?? initialTool;
  const [busyAction, setBusyAction] = useState<string | null>(null);

  // 新增变量表单状态
  const [addPath, setAddPath] = useState('');
  const [addKind, setAddKind] = useState<VarValueKind>('number');
  const [addValue, setAddValue] = useState('0');
  const [addPropagate, setAddPropagate] = useState(true);

  // 整树 JSON 编辑状态
  const [rawJsonDraft, setRawJsonDraft] = useState('');

  // SL 快照备注输入
  const [snapNote, setSnapNote] = useState('');

  const floors = useMemo(() => collectFloors(), [tick, chatId]);
  const diffs = useMemo(() => floorDiffs(floors), [floors]);
  const [selected, setSelected] = useState<number | null>(detail?.floor ?? null);
  const priorChat = useRef(chatId);
  useLayoutEffect(() => {
    if (priorChat.current === chatId) return;
    priorChat.current = chatId;
    setSelected(null);
    setOnlyChanged(false);
    setQ('');
  }, [chatId]);

  const [sources, setSources] = useState<TextSource[] | null>(null);
  const [q, setQ] = useState('');
  const [onlyChanged, setOnlyChanged] = useState(false);
  const local = chatLocalVars();

  useEffect(() => {
    let alive = true;
    loadTextSources().then((s) => { if (alive) setSources(s); }).catch(() => setSources([]));
    return () => { alive = false; };
  }, [chatId, floors.length]);

  const chatLen = Array.isArray(ctx().chat) ? ctx().chat.length : 0;
  const editing = drawer === 'add' || drawer === 'json';
  const chosen = editing ? detail?.floor : selected;
  const current = diffs.find((d) => d.floor.index === chosen) ?? diffs[diffs.length - 1];
  const latest = current ? current === diffs[diffs.length - 1] : chosen == null || chosen >= chatLen - 1;
  const activeFloor = current ? current.floor.index : chosen ?? (chatLen > 0 ? chatLen - 1 : null);

  const book = useMemo(() => readBaiBaiBookFullLedger(activeFloor), [activeFloor, tick, chatId, bookTick]);
  const hasBook = Boolean(
    book && (
      book.time ||
      book.location ||
      book.protagonist ||
      book.npcs.length > 0 ||
      book.items.length > 0 ||
      Object.keys(book.vars).length > 0
    ),
  );
  const acu = useMemo(() => readAcuFullLedger(), [tick, chatId, bookTick]);
  const hasAcu = Boolean(acu && acu.sheets.some((s) => s.rows.length > 0));

  const mvuCfg = readMvuSettings();
  const mvuRuntime = getMvuRuntimeStatus();
  const scriptHealth = inspectMvuScriptHealth();
  const snapshots = listChatMvuSnapshots();

  // 非楼层作用域（聊天 / 角色 / 全局）变量读取
  const altScopeData = useMemo(
    () => (scope === 'message' ? null : readScopeVarTree(scope, null)),
    [scope, tick, chatId],
  );

  const activeLeaves = useMemo(() => {
    if (scope === 'message') {
      return current ? [...flattenVars(current.floor.statData ?? current.floor.vars).values()] : [];
    }
    return altScopeData ? [...flattenVars(altScopeData.tree).values()] : [];
  }, [scope, current, altScopeData]);

  const changes = scope === 'message' && current?.prev ? current.changes : [];
  const groups = useMemo(() => buildGroups(activeLeaves, changes), [activeLeaves, changes]);
  const shown = filterGroups(groups, q);

  const messageScope = scope === 'message';
  const editable = messageScope ? activeFloor != null && activeFloor >= 0 && activeFloor < chatLen : !!altScopeData?.supported;
  const sameTarget = detail?.chat === chatId && detail.scope === scope && (!messageScope || detail.floor === activeFloor);
  const rawStart = useRef('');
  const leaving = useRef(false);
  useLayoutEffect(() => {
    leaving.current = false;
    if (drawer === 'json' && editable && sameTarget) {
      rawStart.current = JSON.stringify(readScopeVarTree(scope, activeFloor).tree, null, 2);
      setRawJsonDraft(rawStart.current);
    }
    if (drawer === 'add') {
      setAddPath('');
      setAddKind('number');
      setAddValue('0');
      setAddPropagate(true);
    }
  }, [detail, chatId]);
  useLayoutEffect(() => {
    if (!editing && !busyAction) return;
    return registerCardLocalGuard(() => {
      if (leaving.current) return true;
      if (busyAction) return false;
      const dirty = drawer === 'json' ? rawJsonDraft !== rawStart.current : !!addPath.trim() || addValue !== '0';
      return !dirty || confirmDiscard('变量');
    });
  }, [editing, drawer, rawJsonDraft, addPath, addValue, busyAction, detail, chatId]);
  const finish = () => { leaving.current = true; backCurrent(); };

  const handleFixScriptHealth = async (keepId?: string) => {
    setBusyAction('fix-script');
    try {
      const msg = await fixMvuScriptHealth(keepId);
      toast('success', msg);
    } catch (err) {
      toast('warning', (err as Error)?.message || '修复脚本失败');
    } finally {
      setBusyAction(null);
    }
  };

  const handleAddVariable = async () => {
    const cleanPath = addPath.trim();
    if (!cleanPath) {
      toast('warning', '请填写变量路径（如 主角.金币 或 好感度）');
      return;
    }
    setBusyAction('add-var');
    try {
      const parsed = parseTypedVarInput(addValue, addKind);
      const res = await writeScopeVarAtPath({
        scope,
        floorIdx: activeFloor,
        path: cleanPath,
        value: parsed,
        propagateForward: scope === 'message' && !latest && addPropagate,
      });
      toast(
        'success',
        res.updatedFloors > 1
          ? `已新增/写入「${cleanPath}」并同步后续 ${res.updatedFloors} 层`
          : `已写入变量「${cleanPath}」`,
      );
      setAddPath('');
      finish();
    } catch (err) {
      toast('warning', (err as Error)?.message || '新增变量失败');
    } finally {
      setBusyAction(null);
    }
  };

  // 酒馆确认期间消息仍可能到达、切换或重刷。不要把一份旧答复用到新楼层。
  const targetVersion = useRef(0);
  useLayoutEffect(() => () => { targetVersion.current++; }, [detail, chatId, activeFloor, scope, rawJsonDraft]);
  const confirmWrite = (title: string, text: string, ok: string, floor: number | null, targetScope: MvuEditScope = 'message', throughLatest = false) => {
    const version = targetVersion.current;
    return confirmVariableWrite(targetScope, floor,
      () => targetVersion.current === version && currentChat.peek() === chatId, title, text, ok, throughLatest);
  };

  const handleSaveRawJson = async () => {
    setBusyAction('save-json');
    try {
      try { JSON.parse(rawJsonDraft); }
      catch { throw new Error('JSON 格式有误，请检查。'); }
      const target = messageScope ? floorLabel : scopeLabel;
      if (!await confirmWrite('写入变量？', '将用这份 JSON 替换' + target + '的全部变量。', '替换并写入', activeFloor, scope)) return;
      await replaceScopeTreeJson({
        scope,
        floorIdx: activeFloor,
        jsonText: rawJsonDraft,
      });
      toast('success', '整树变量 JSON 已校验并保存生效');
      finish();
    } catch (err) {
      toast('warning', (err as Error)?.message || 'JSON 格式有误');
    } finally {
      setBusyAction(null);
    }
  };

  const runAidAction = async (key: string, fn: () => Promise<string>) => {
    const message: Record<string, string> = {
      reparse: '重算' + floorLabel + '的变量？这会覆盖这一楼的变量。',
      extra: '使用副 API 重新解析最新楼层？这会更新变量，可能产生费用。',
      'restore-prev': '要用上一楼的变量覆盖' + floorLabel + '吗？',
      replay: '从' + floorLabel + '重演到最新楼？这会更新后续楼层的变量。',
    };
    setBusyAction(key);
    try {
      const floor = key === 'extra' ? chatLen - 1 : activeFloor;
      if (message[key] && !await confirmWrite('执行变量急救？', message[key] + '建议先保存快照。', '继续', floor, 'message', key === 'replay')) return;
      const msg = await fn();
      toast('success', msg);
    } catch (err) {
      toast('warning', (err as Error)?.message || '执行失败');
    } finally {
      setBusyAction(null);
    }
  };

  const readers = sources ? wholeTreeReaders(sources) : [];
  const nChanged = changes.length;
  const subApiShortBadge = mvuCfg.更新方式 === '额外模型解析'
    ? mvuCfg.额外模型解析配置.模型来源 === '与插头相同' ? '跟随主连接'
      : mvuCfg.额外模型解析配置.模型来源 === '更多' ? '更多来源' : '独立副 API'
    : '主模型更新';
  const open = (view: VariablesDetail['view']) => openCurrent({ id: 'varsDetail', view, chat: chatId, scope, floor: activeFloor });
  const scopeLabel = SCOPE_TABS.find(t => t.id === scope)!.label;
  const floorLabel = activeFloor == null ? '暂无楼层' : '第 ' + activeFloor + ' 楼';
  const showingOnlyChanges = onlyChanged && nChanged > 0 && messageScope;
  const liveTables = acu?.sheets.filter(s => s.rows.length).length ?? 0;
  const ledgerCount = [hasBook && book && `人物 ${book.npcs.length} · 物品 ${book.items.length}`,
    hasAcu && acu && (hasBook ? `${liveTables} 张表` : `人物 ${acu.npcs.length} · ${liveTables} 张表`)].filter(Boolean).join(' · ');
  const options = diffs.length ? [...diffs].reverse().map((d, i) => ({
    floor: d.floor.index, text: (i === 0 ? '最新 · ' : '') + `第 ${d.floor.index} 楼` + (d.prev ? '' : ' · 初始值'),
  })) : Array.from({ length: chatLen }, (_, idx) => ({
    floor: chatLen - idx - 1, text: (idx ? '' : '最新 · ') + `第 ${chatLen - idx - 1} 楼`,
  }));
  const floorPicker = <label class="stm-data-select">
    <i class="fa-solid fa-book-open" aria-hidden="true" />
    <span>{drawer === 'aid' ? '目标楼层' : '查看楼层'}</span>
    <select aria-label="查看楼层" value={activeFloor ?? ''} disabled={!options.length} onChange={e => {
      const v = Number(e.currentTarget.value);
      setSelected(v === options[0]?.floor ? null : v);
      setOnlyChanged(false);
    }}>
      {options.length ? options.map(opt => <option key={opt.floor} value={opt.floor}>{opt.text}</option>) : <option value="">暂无楼层</option>}
    </select>
    <i class="fa-solid fa-chevron-down" aria-hidden="true" />
  </label>;
  if (detail && detail.chat !== chatId) return <p class="stm-data-note">当前聊天已切换，请返回重新选择。</p>;
  if (editing && (!editable || !sameTarget)) {
    return <p class="stm-data-note">原来的变量范围已不可用，请返回重新选择。</p>;
  }
  if (drawer === 'ledger') return <Ledger
    book={hasBook ? book : null} acu={hasAcu ? acu : null}
    floorPicker={<div class="stm-current-box">{floorPicker}</div>} />;

  if (drawer) return <div class="stm-data stn-vars">
    {drawer === 'aid' && <div class="stm-current-box">{floorPicker}</div>}
      {drawer === 'api' && (
        <div data-stn-part="card" class="stm-mvu-drawer-card">
          <MvuApiConfigCard compact />
        </div>
      )}

      {drawer === 'aid' && (
        <div data-stn-part="card" class="stm-mvu-drawer-card">
          <div class="stm-mvu-row-between">
            <b>
              <i class="fa-solid fa-kit-medical" aria-hidden="true" /> 楼层急救
            </b>
          </div>

          <div class="stm-mvu-aid-grid">
            <button
              type="button"
              class="stm-mvu-aid-btn"
              disabled={busyAction !== null || activeFloor === null}
              onClick={() =>
                activeFloor !== null &&
                void runAidAction('reparse', async () => {
                  const res = await reparseMvuFloorMessage(activeFloor);
                  return res.changed
                    ? `已重新解析第 ${activeFloor} 楼的变量更新语句`
                    : `第 ${activeFloor} 楼正文中未检测到变量更新语句，已对齐上一楼状态`;
                })
              }
            >
              <b>
                <i class={`fa-solid ${busyAction === 'reparse' ? 'fa-spinner fa-spin' : 'fa-arrows-rotate'}`} /> 重算第 {activeFloor ?? '-'} 楼
              </b>
              <small>按本楼正文重新计算并保存变量。</small>
            </button>

            <button
              type="button"
              class="stm-mvu-aid-btn"
              disabled={busyAction !== null || chatLen === 0 || mvuRuntime.isAnalyzing}
              onClick={() =>
                void runAidAction('extra', async () => {
                  await retryMvuExtraModelOnLatestFloor();
                  return `副 API 已重新解析并写入最新楼（第 ${chatLen - 1} 楼）`;
                })
              }
            >
              <b>
                <i class={`fa-solid ${busyAction === 'extra' || mvuRuntime.isAnalyzing ? 'fa-spinner fa-spin' : 'fa-bolt'}`} /> 让副 API 重新解析最新楼层
              </b>
              <small>使用副模型，可能产生费用。</small>
            </button>

            <button
              type="button"
              class="stm-mvu-aid-btn"
              disabled={busyAction !== null || activeFloor === null || activeFloor <= 0}
              onClick={() =>
                activeFloor !== null &&
                void runAidAction('restore-prev', async () => {
                  const srcIdx = await restoreFloorFromPreviousMvu(activeFloor);
                  return `已从第 ${srcIdx} 楼的变量快照完整还原到第 ${activeFloor} 楼`;
                })
              }
            >
              <b>
                <i class={`fa-solid ${busyAction === 'restore-prev' ? 'fa-spinner fa-spin' : 'fa-clock-rotate-left'}`} /> 从上一楼继承还原
              </b>
              <small>用上一楼的变量覆盖这一楼。</small>
            </button>

            {activeFloor !== null && activeFloor < chatLen - 1 && (
              <button
                type="button"
                class="stm-mvu-aid-btn"
                disabled={busyAction !== null}
                onClick={() =>
                  void runAidAction('replay', async () => {
                    const res = await replayMvuFromFloorToLatest(activeFloor);
                    return `已从第 ${activeFloor} 楼依次向后重演 ${res.replayedFloors} 层直至最新楼`;
                  })
                }
              >
                <b>
                  <i class={`fa-solid ${busyAction === 'replay' ? 'fa-spinner fa-spin' : 'fa-forward-step'}`} /> 从第 {activeFloor} 楼重演至最新
                </b>
                <small>以本楼当前值为起点，重新推演后续每一楼的变化</small>
              </button>
            )}
          </div>

          <div class="stm-mvu-snap-box">
            <span class="stn-field-label">
              <i class="fa-solid fa-bookmark" aria-hidden="true" /> 本聊天存档点
            </span>
            <div class="stm-mvu-snap-create">
              <input
                type="text"
                class="text_pole"
                placeholder={`可选备注（默认：第 ${activeFloor ?? 0} 楼存档）`}
                value={snapNote}
                onInput={(e) => setSnapNote((e.currentTarget as HTMLInputElement).value)}
              />
              <button data-stn-intent="save"
                type="button"
                class="stm-ghost-pill primary"
                disabled={activeFloor === null}
                onClick={() => {
                  try {
                    const rec = saveChatMvuSnapshot(activeFloor, snapNote);
                    setSnapNote('');
                    toast('success', `已存下变量快照「${rec.label}」`);
                  } catch (err) {
                    toast('warning', (err as Error)?.message || '保存快照失败');
                  }
                }}
              >
                <i class="fa-solid fa-camera" aria-hidden="true" /> 保存快照
              </button>
            </div>

            {snapshots.length > 0 ? (
              <div class="stm-mvu-snap-list">
                {snapshots.map((sn) => (
                  <div key={sn.id} class="stm-mvu-snap-item">
                    <div class="stm-mvu-snap-meta">
                      <b>{sn.label}</b>
                      <small class="stn-muted">源第 {sn.floorIndex} 楼 · {Object.keys(sn.statData).length} 个顶层分组</small>
                    </div>
                    <div class="stm-mvu-inline-btns">
                      <button
                        type="button"
                        class="stm-ghost-pill primary"
                        title={`将此存档恢复到第 ${activeFloor ?? chatLen - 1} 楼`}
                        onClick={async () => {
                          const dest = activeFloor ?? chatLen - 1;
                          const ok = await confirmWrite(
                            '读取变量快照',
                            `确定将快照「${sn.label}」覆盖恢复到第 ${dest} 楼吗？`,
                            '确认读档', dest,
                          );
                          if (!ok || !listChatMvuSnapshots().includes(sn)) return;
                          try {
                            const written = await applyChatMvuSnapshotToFloor(sn.id, dest);
                            toast('success', `已将快照「${sn.label}」恢复到第 ${written} 楼`);
                          } catch (err) {
                            toast('warning', (err as Error)?.message || '读档失败');
                          }
                        }}
                      >
                        读档到第 {activeFloor ?? Math.max(0, chatLen - 1)} 楼
                      </button>
                      <button data-stn-intent="delete" data-stn-part="icon"
                        type="button"
                        class="stm-ghost-pill"
                        title="删除此快照"
                        onClick={() => {
                          deleteChatMvuSnapshot(sn.id);
                          toast('info', `已删除快照「${sn.label}」`);
                        }}
                      >
                        <i class="fa-solid fa-trash-can" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <small class="stn-muted">还没有保存过快照。</small>
            )}
          </div>
        </div>
      )}

      {drawer === 'add' && (
        <div data-stn-part="card" class="stm-mvu-drawer-card">
          <div class="stm-mvu-row-between">
            <b>
              <i class="fa-solid fa-plus" aria-hidden="true" /> {scopeLabel} · {messageScope ? floorLabel + ' · ' : ''}新增或覆盖
            </b>
          </div>
          <div class="stm-greet-meta-grid">
            <label class="stn-field">
              <span class="stn-field-label">变量路径（支持点号分组）</span>
              <input
                type="text"
                class="text_pole"
                placeholder="如 主角.金币 或 关系.雪乃.好感度"
                disabled={busyAction !== null}
                value={addPath}
                onInput={(e) => setAddPath((e.currentTarget as HTMLInputElement).value)}
              />
            </label>
            <label class="stn-field">
              <span class="stn-field-label">值类型</span>
              <select
                class="text_pole stn-select"
                disabled={busyAction !== null}
                value={addKind}
                onChange={(e) => {
                  const nextK = (e.currentTarget as HTMLSelectElement).value as VarValueKind;
                  setAddKind(nextK);
                  if (nextK === 'number') setAddValue('0');
                  else if (nextK === 'boolean') setAddValue('true');
                  else if (nextK === 'json') setAddValue('[]');
                  else setAddValue('');
                }}
              >
                <option value="number">数字 (Number)</option>
                <option value="string">文本 (String)</option>
                <option value="boolean">开关 (Boolean)</option>
                <option value="json">数组或对象 (JSON)</option>
              </select>
            </label>
          </div>

          <label class="stn-field">
            <span class="stn-field-label">初始值</span>
            {addKind === 'boolean' ? (
              <select
                class="text_pole stn-select"
                disabled={busyAction !== null}
                value={addValue}
                onChange={(e) => setAddValue((e.currentTarget as HTMLSelectElement).value)}
              >
                <option value="true">开启 (true)</option>
                <option value="false">关闭 (false)</option>
              </select>
            ) : addKind === 'json' ? (
              <textarea
                rows={3}
                class="text_pole stm-mvu-textarea mono"
                placeholder='如 ["铁剑", "药水"] 或 {"等级": 1}'
                disabled={busyAction !== null}
                value={addValue}
                onInput={(e) => setAddValue((e.currentTarget as HTMLTextAreaElement).value)}
              />
            ) : (
              <input
                type={addKind === 'number' ? 'number' : 'text'}
                step="any"
                class="text_pole"
                disabled={busyAction !== null}
                value={addValue}
                onInput={(e) => setAddValue((e.currentTarget as HTMLInputElement).value)}
              />
            )}
          </label>

          {scope === 'message' && !latest && (
            <label class="stm-mvu-check">
              <input data-stn-part="check"
                type="checkbox"
                disabled={busyAction !== null}
                checked={addPropagate}
                onChange={(e) => setAddPropagate((e.currentTarget as HTMLInputElement).checked)}
              />
              <span>同时顺延写入后续所有已初始化楼层</span>
            </label>
          )}

          <div class="stm-mvu-edit-actions">
            <button
              type="button"
              class="stm-ghost-pill primary"
              disabled={busyAction === 'add-var'}
              onClick={() => void handleAddVariable()}
            >
              <i class="fa-solid fa-check" aria-hidden="true" /> 写入变量
            </button>
          </div>
        </div>
      )}

      {drawer === 'json' && (
        <div data-stn-part="card" class="stm-mvu-drawer-card">
          <div class="stm-mvu-row-between">
            <b>
              {'{ }'} 原始 JSON（{SCOPE_TABS.find((x) => x.id === scope)?.label}
              {scope === 'message' && activeFloor !== null ? ` · 第 ${activeFloor} 楼` : ''}）
            </b>
          </div>
          <textarea
            rows={10}
            class="text_pole stm-mvu-textarea mono"
            disabled={busyAction !== null}
            value={rawJsonDraft}
            onInput={(e) => setRawJsonDraft((e.currentTarget as HTMLTextAreaElement).value)}
          />
          <div class="stm-mvu-edit-actions">
            <button type="button" class="stm-ghost-pill" disabled={busyAction !== null} onClick={() => {
              try { setRawJsonDraft(JSON.stringify(JSON.parse(rawJsonDraft), null, 2)); }
              catch { toast('warning', 'JSON 格式有误，请检查。'); }
            }}>整理格式</button>
            <button data-stn-intent="reset" type="button" class="stm-ghost-pill" disabled={busyAction !== null} onClick={() => setRawJsonDraft(rawStart.current)}>恢复原文</button>
            <button data-stn-intent="copy"
              type="button"
              class="stm-ghost-pill"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(rawJsonDraft);
                  toast('success', '已复制 JSON 到剪贴板');
                } catch {
                  toast('info', '请长按文本框全选复制');
                }
              }}
            >
              <i class="fa-solid fa-copy" aria-hidden="true" /> 复制
            </button>
            <button
              type="button"
              class="stm-ghost-pill primary"
              disabled={busyAction === 'save-json'}
              onClick={() => void handleSaveRawJson()}
            >
              <i class="fa-solid fa-floppy-disk" aria-hidden="true" /> 校验并写入
            </button>
          </div>
        </div>
      )}

  </div>;
  const useScope = (next: MvuEditScope) => {
    setScope(next);
    setOnlyChanged(false);
    setQ('');
  };
  const chatVars = flattenVars(local).size;
  return <div class="stm-data stn-vars">
    <div data-stn-part="segments" class="stm-data-seg" role="tablist" aria-label="变量作用域">
      {SCOPE_TABS.map(t => <button key={t.id} type="button" role="tab" title={t.tip}
        aria-selected={scope === t.id} onClick={() => useScope(t.id)}>{t.label}</button>)}
    </div>
    {messageScope && <>
      <div class="stm-current-box">
        {floorPicker}
        <CurrentLine icon="user" label="剧情台账" value={ledgerCount || '暂无记录'} onClick={() => open('ledger')} />
      </div>
      {!latest && <p class="stm-data-note">正在查看{floorLabel}，修改默认同步到后续楼层。
        <button type="button" class="stm-data-link" onClick={() => setSelected(null)}>回到最新</button></p>}
    </>}
    <div class="stm-current-section">
      <b>{messageScope ? '楼层变量' : scopeLabel + '变量'}{activeLeaves.length ? ' · ' + activeLeaves.length : ''}</b>
      <button data-stn-intent="create" type="button" disabled={!editable} onClick={() => open('add')}>＋ 新增</button>
    </div>
    <DataSearch value={q} set={setQ} placeholder="搜索名称、路径或值" />
    {messageScope && <div data-stn-part="segments" class="stm-data-seg stm-data-change" role="tablist" aria-label="变量筛选">
      <button type="button" role="tab" aria-selected={!showingOnlyChanges} onClick={() => setOnlyChanged(false)}>全部</button>
      <button type="button" role="tab" aria-selected={showingOnlyChanges} disabled={!nChanged}
        onClick={() => setOnlyChanged(true)}>仅看变化{nChanged ? ' · ' + nChanged : ''}</button>
    </div>}
    {messageScope && current && readers.length > 0 && (
      <p class="stm-data-note">「{readers.slice(0, 2).map(r => r.label).join('」「')}」
        {readers.length > 2 ? `等 ${readers.length} 处` : ''}会发送全部变量，修改会影响下一轮剧情。</p>
    )}
    {!messageScope && !altScopeData?.supported ? <Empty>{altScopeData?.hint || '当前环境暂不可读取此类变量。'}</Empty>
      : shown.some(g => !showingOnlyChanges || g.rows.some(r => r.change)) ? shown.map(g =>
        <GroupBlock key={[scope, activeFloor, g.key].join(':')} g={g} sources={messageScope ? sources : null}
          onlyChanged={showingOnlyChanges} scope={scope} floorIdx={messageScope ? activeFloor : null} isHistoricalFloor={messageScope && !latest} />)
      : <div class="stm-current-box stm-data-empty">{q.trim() ? '没有符合搜索条件的变量。'
        : messageScope && (hasBook || hasAcu) ? '这一楼没有 MVU 变量。人物和物品在「剧情台账」里。'
          : '还没有' + scopeLabel + '变量。' + (editable ? '点「＋ 新增」就能添加。' : '')}</div>}
    {(messageScope || editable) && <>
    <div class="stm-current-section"><b>管理</b></div>
    <div class="stm-current-box">
      {editable && <CurrentLine icon="code" label="查看或编辑 JSON" onClick={() => open('json')} />}
      {messageScope && <>
        <CurrentLine icon="clock-rotate-left" label="楼层急救与快照"
          value={snapshots.length ? snapshots.length + ' 份快照' : ''} onClick={() => open('aid')} />
        <CurrentLine icon="sliders" label="解析方式与副 API" value={subApiShortBadge} onClick={() => open('api')} />
        {chatVars > 0 && <CurrentLine icon="comments" label="聊天变量" value={chatVars + ' 个'} onClick={() => useScope('chat')} />}
      </>}
    </div>
    </>}
      {/* 1. MVU 脚本未启用或多源双开冲突一键修复条 */}
      {(scriptHealth.state === 'conflict' || scriptHealth.state === 'disabled') && (
        <div class="stm-mvu-health-banner">
          <div class="stm-mvu-health-text">
            <i class="fa-solid fa-triangle-exclamation" aria-hidden="true" />
            <span>{scriptHealth.summary}</span>
          </div>
          <div class="stm-mvu-health-actions">
            <button
              type="button"
              class="stm-ghost-pill primary"
              disabled={busyAction === 'fix-script'}
              onClick={() => void handleFixScriptHealth()}
            >
              <i class={`fa-solid ${busyAction === 'fix-script' ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'}`} aria-hidden="true" />
              {scriptHealth.state === 'conflict' ? '一键去重保留最优源' : '一键开启 MVU 脚本'}
            </button>
          </div>
        </div>
      )}

  </div>;
}
