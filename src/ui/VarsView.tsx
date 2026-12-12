/**
 * 变量与实时台账工作台：
 * - 同时支持 MVU 楼层变量树（含 Zod / VWD 二元组无损可视化编辑）、聊天 / 角色 / 全局四作用域变量管理，
 *   以及柏宝书（ST-BaiBai-Book）与龙血玄黄·数据库剧情台账；
 * - 内置 MVU 副 API 一键配置面板（联动星港 API 保险箱 / 星绘副 API）、MVU 多源双开冲突一键修复、
 *   楼层急救（重算本楼 / 副 API 重解析 / 上一楼还原 / 向后重演）与聊天级 SL 变量快照。
 */
import { useEffect, useMemo, useState } from 'preact/hooks';
import { describeNpcAffinity } from '../core/ecosystem';
import { detectVarValueKind, parseTypedVarInput, type VarValueKind } from '../core/mvu';
import { matchSearch } from '../core/text';
import { flattenVars, formatValue, type Leaf, type VarChange } from '../core/vars';
import { confirmText, ctx, toast } from '../st/st';
import {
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
import { Empty, Tag } from './common';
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

type ActiveToolDrawer = 'api' | 'aid' | 'add' | 'json' | null;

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

  const handleDelete = async () => {
    const ok = await confirmText('删除变量', `确定删除变量「${r.path}」吗？`, '确认删除');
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
      <button type="button" class="stn-vrow-main" onClick={() => setOpen(!open)} title={r.desc || r.path}>
        <span class="stn-vrow-mark" />
        <span class="stn-vrow-name">{r.name}</span>
        <span class="stn-vrow-value">{removed ? '已删除' : formatValue(r.value, open ? 2000 : 80)}</span>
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
                  <button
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
                  <button
                    type="button"
                    class="stm-ghost-pill primary"
                    disabled={saving}
                    onClick={() => void handleSaveDraft()}
                  >
                    保存
                  </button>
                  <button
                    type="button"
                    class="stm-ghost-pill"
                    disabled={saving}
                    title="删除此变量"
                    onClick={() => void handleDelete()}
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
                <button
                  type="button"
                  class="stm-ghost-pill"
                  disabled={saving}
                  title="删除此变量"
                  onClick={() => void handleDelete()}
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
                  <button
                    type="button"
                    class="stm-ghost-pill primary"
                    disabled={saving}
                    onClick={() => void handleSaveDraft()}
                  >
                    保存修改
                  </button>
                  <button
                    type="button"
                    class="stm-ghost-pill"
                    disabled={saving}
                    title="删除此变量"
                    onClick={() => void handleDelete()}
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
                      <button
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
                  <button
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
                  <button
                    type="button"
                    class="stm-ghost-pill"
                    disabled={saving}
                    title="删除此变量"
                    onClick={() => void handleDelete()}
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
                  <button
                    type="button"
                    class="stm-ghost-pill primary"
                    disabled={saving}
                    onClick={() => void handleSaveDraft()}
                  >
                    校验并保存 JSON
                  </button>
                  <button
                    type="button"
                    class="stm-ghost-pill"
                    disabled={saving}
                    onClick={() => void handleDelete()}
                  >
                    <i class="fa-solid fa-trash-can" aria-hidden="true" /> 删除
                  </button>
                </div>
              </div>
            )}

            {scope === 'message' && isHistoricalFloor && !removed && (
              <label class="stm-mvu-check" style={{ marginTop: '4px' }}>
                <input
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

function LocalVars({
  data,
  onEditChatScope,
}: {
  data: Record<string, unknown>;
  onEditChatScope: () => void;
}) {
  const leaves = useMemo(() => [...flattenVars(data).values()], [data]);
  if (!leaves.length) return null;
  return (
    <details class="stn-vlocal">
      <summary>
        聊天变量（/setvar）{leaves.length} 个{' '}
        <button
          type="button"
          class="stn-linkbtn"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onEditChatScope();
          }}
        >
          点此编辑 ›
        </button>
      </summary>
      <div class="stn-vgroup-body">
        {leaves.map((l) => (
          <div key={l.path} class="stn-vrow">
            <div class="stn-vrow-main static">
              <span class="stn-vrow-mark" />
              <span class="stn-vrow-name">{l.path}</span>
              <span class="stn-vrow-value">{formatValue(l.value, 120)}</span>
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}

function affinityTagTone(tone: 'bad' | 'dim' | 'ok' | 'accent'): 'bad' | 'ok' | 'accent' | undefined {
  return tone === 'dim' ? undefined : tone;
}

function BaiBaiLedgerSection({ book, q }: { book: BaiBaiBookViewData; q: string }) {
  const [openNpc, setOpenNpc] = useState<string | null>(null);
  const [showProtagAppearance, setShowProtagAppearance] = useState(false);

  const npcs = useMemo(() => {
    const sorted = [...book.npcs].sort((a, b) => Number(b.important) - Number(a.important));
    if (!q.trim()) return sorted;
    return sorted.filter((n) => matchSearch(q, n.name, n.title, n.relation, n.outfit, n.condition, n.location, n.desc, n.affinityNote));
  }, [book.npcs, q]);

  const items = useMemo(() => {
    if (!q.trim()) return book.items;
    return book.items.filter((it) => matchSearch(q, it.name, it.desc, it.location));
  }, [book.items, q]);

  const bookLeaves = useMemo(() => {
    const all = [...flattenVars(book.vars).values()];
    if (!q.trim()) return all;
    return all.filter((l) => matchSearch(q, l.path, formatValue(l.value, 300), l.desc));
  }, [book.vars, q]);

  const p = book.protagonist;
  const showScene = !q.trim() || matchSearch(q, book.time, book.location, p?.identity, p?.outfit, p?.condition, p?.appearance);

  return (
    <div class="stm-ledger">
      {showScene && (book.time || book.location || p) && (
        <section class="stn-vgroup stm-ledger-card">
          <h4 class="stn-vgroup-title"><i class="fa-solid fa-compass" /> 柏宝书 · 时空与主角状态</h4>
          {(book.time || book.location) && (
            <div class="stm-ledger-meta">
              {book.time && <span><i class="fa-solid fa-clock" /> {book.time}</span>}
              {book.location && <span><i class="fa-solid fa-location-dot" /> {book.location}</span>}
            </div>
          )}
          {p && (
            <div class="stm-ledger-protag">
              {(p.identity || p.gender) && (
                <div class="stm-ledger-kv"><span>身份</span><b>{[p.identity, p.gender].filter(Boolean).join(' · ')}</b></div>
              )}
              {p.outfit && <div class="stm-ledger-kv"><span>当前穿着</span><b>{p.outfit}</b></div>}
              {p.condition && <div class="stm-ledger-kv"><span>身体/状态</span><b>{p.condition}</b></div>}
              {p.appearance && (
                <div class="stm-ledger-kv">
                  <span>外貌特征</span>
                  <b class={showProtagAppearance ? '' : 'stn-clamp2'} onClick={() => setShowProtagAppearance(!showProtagAppearance)} style={{ cursor: 'pointer' }} title="点击展开/收起">
                    {p.appearance}
                  </b>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {npcs.length > 0 && (
        <section class="stn-vgroup">
          <h4 class="stn-vgroup-title"><i class="fa-solid fa-users" /> 登场人物与好感台账 ({npcs.length})</h4>
          <div class="stm-npc-list">
            {npcs.map((n) => {
              const inner = describeNpcAffinity('inner', n.affinityInner);
              const outer = describeNpcAffinity('outer', n.affinityOuter);
              const expanded = openNpc === n.id;
              return (
                <div key={n.id} class={`stm-npc-card ${expanded ? 'open' : ''}`} onClick={() => setOpenNpc(expanded ? null : n.id)}>
                  <div class="stm-npc-head">
                    <span class="stm-npc-name">
                      <b>{n.name}</b>
                      {n.important && <Tag tone="accent">关键</Tag>}
                      {n.relation && <span class="stm-npc-rel">{n.relation}</span>}
                      {n.title && <small class="stn-muted">{n.title}</small>}
                    </span>
                    <span class="stm-npc-aff">
                      {inner && <Tag tone={affinityTagTone(inner.tone)}>内心 · {inner.text}</Tag>}
                      {outer && <Tag tone={affinityTagTone(outer.tone)}>态度 · {outer.text}</Tag>}
                    </span>
                  </div>
                  {(n.outfit || n.condition || n.location) && (
                    <div class="stm-npc-sub">
                      {n.location && <span>📍 {n.location}</span>}
                      {n.outfit && <span>👔 {n.outfit}</span>}
                      {n.condition && <span>💫 {n.condition}</span>}
                    </div>
                  )}
                  {n.affinityNote && <div class="stm-npc-note">💭 {n.affinityNote}</div>}
                  {expanded && n.desc && <div class="stm-npc-desc">{n.desc}</div>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {items.length > 0 && (
        <section class="stn-vgroup">
          <h4 class="stn-vgroup-title"><i class="fa-solid fa-toolbox" /> 物品与行囊 ({items.length})</h4>
          <div class="stm-item-grid">
            {items.map((it) => (
              <div key={it.id} class="stm-item-chip" title={[it.desc, !it.carried && it.location ? `存放于：${it.location}` : '随身携带'].filter(Boolean).join('\n')}>
                <span class="stm-item-name">
                  <i class={`fa-solid ${it.carried ? 'fa-bag-shopping' : 'fa-box-archive'}`} />
                  <b>{it.name}</b>
                  {it.qty !== null && it.qty !== 1 && <span class="stm-item-qty">×{it.qty}</span>}
                </span>
                {(!it.carried && it.location)
                  ? <small class="stn-muted">存放在 {it.location}</small>
                  : it.desc && <small class="stn-muted stn-clamp2">{it.desc}</small>}
              </div>
            ))}
          </div>
        </section>
      )}

      {bookLeaves.length > 0 && (
        <section class="stn-vgroup">
          <h4 class="stn-vgroup-title">柏宝书跟踪变量 ({bookLeaves.length})</h4>
          <div class="stn-vgroup-body">
            {bookLeaves.map((l) => (
              <div key={l.path} class="stn-vrow">
                <div class="stn-vrow-main static">
                  <span class="stn-vrow-mark" />
                  <span class="stn-vrow-name">{l.path}</span>
                  <span class="stn-vrow-value">{formatValue(l.value, 120)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function AcuLedgerSection({ acu, q }: { acu: AcuParsedLedger; q: string }) {
  const [openNpc, setOpenNpc] = useState<string | null>(null);
  const [openSheet, setOpenSheet] = useState<string | null>(null);

  const npcs = useMemo(() => {
    if (!q.trim()) return acu.npcs;
    return acu.npcs.filter((n) =>
      matchSearch(q, n.name, n.identity, n.relation, n.outfit, n.condition, n.attitude, n.location, n.appearance),
    );
  }, [acu.npcs, q]);

  const items = useMemo(() => {
    if (!q.trim()) return acu.items;
    return acu.items.filter((it) => matchSearch(q, it.name, it.desc, it.status));
  }, [acu.items, q]);

  const sheets = useMemo(() => {
    const nonEmpty = acu.sheets.filter((s) => s.rows.length > 0);
    if (!q.trim()) return nonEmpty;
    return nonEmpty.filter(
      (s) =>
        matchSearch(q, s.name, ...s.headers) ||
        s.rows.some((r) => matchSearch(q, ...r)),
    );
  }, [acu.sheets, q]);

  const p = acu.protagonist;
  const showScene =
    !q.trim() ||
    matchSearch(q, acu.time, acu.location, acu.weather, p?.name, p?.identity, p?.outfit, p?.condition, p?.appearance);

  return (
    <div class="stm-ledger">
      <section class="stn-vgroup stm-ledger-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
          <h4 class="stn-vgroup-title" style={{ margin: 0 }}>
            <i class="fa-solid fa-database" /> 龙血玄黄·数据库 ({acu.sheets.filter((s) => s.rows.length > 0).length} 张活跃表)
          </h4>
          <button
            type="button"
            class="stn-btn stn-btn-small stn-btn-ghost"
            onClick={() => { openAcuVisualizer(); }}
            title="打开龙血玄黄·数据库完整可视化表格面板"
          >
            打开龙血面板 <i class="fa-solid fa-arrow-up-right-from-square" />
          </button>
        </div>
        {showScene && (acu.time || acu.location || acu.weather) && (
          <div class="stm-ledger-meta" style={{ marginTop: '6px' }}>
            {acu.time && <span><i class="fa-solid fa-clock" /> {acu.time}</span>}
            {acu.location && <span><i class="fa-solid fa-location-dot" /> {acu.location}</span>}
            {acu.weather && <span><i class="fa-solid fa-cloud-sun" /> {acu.weather}</span>}
          </div>
        )}
        {showScene && p && (
          <div class="stm-ledger-protag" style={{ marginTop: '6px' }}>
            {(p.name || p.identity || p.gender) && (
              <div class="stm-ledger-kv">
                <span>主角</span>
                <b>{[p.name, p.identity, p.gender].filter(Boolean).join(' · ')}</b>
              </div>
            )}
            {p.outfit && <div class="stm-ledger-kv"><span>当前穿着</span><b>{p.outfit}</b></div>}
            {p.condition && <div class="stm-ledger-kv"><span>身体/状态</span><b>{p.condition}</b></div>}
            {p.appearance && <div class="stm-ledger-kv"><span>外貌特征</span><b class="stn-clamp2">{p.appearance}</b></div>}
          </div>
        )}
      </section>

      {npcs.length > 0 && (
        <section class="stn-vgroup">
          <h4 class="stn-vgroup-title"><i class="fa-solid fa-users" /> 龙血人物关系与状态 ({npcs.length})</h4>
          <div class="stm-npc-list">
            {npcs.map((n) => {
              const expanded = openNpc === n.id;
              return (
                <div key={n.id} class={`stm-npc-card ${expanded ? 'open' : ''}`} onClick={() => setOpenNpc(expanded ? null : n.id)}>
                  <div class="stm-npc-head">
                    <span class="stm-npc-name">
                      <b>{n.name}</b>
                      {n.relation && <span class="stm-npc-rel">{n.relation}</span>}
                      {n.identity && <small class="stn-muted">{n.identity}</small>}
                    </span>
                    {n.attitude && (
                      <span class="stm-npc-aff">
                        <Tag tone="accent">{n.attitude}</Tag>
                      </span>
                    )}
                  </div>
                  {(n.outfit || n.condition || n.location) && (
                    <div class="stm-npc-sub">
                      {n.location && <span>📍 {n.location}</span>}
                      {n.outfit && <span>👔 {n.outfit}</span>}
                      {n.condition && <span>💫 {n.condition}</span>}
                    </div>
                  )}
                  {expanded && n.appearance && <div class="stm-npc-desc">{n.appearance}</div>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {items.length > 0 && (
        <section class="stn-vgroup">
          <h4 class="stn-vgroup-title"><i class="fa-solid fa-toolbox" /> 龙血物品与行囊 ({items.length})</h4>
          <div class="stm-item-grid">
            {items.map((it) => (
              <div key={it.id} class="stm-item-chip" title={[it.desc, it.status].filter(Boolean).join('\n')}>
                <span class="stm-item-name">
                  <i class="fa-solid fa-bag-shopping" />
                  <b>{it.name}</b>
                  {it.qty && it.qty !== '1' && <span class="stm-item-qty">×{it.qty}</span>}
                </span>
                {(it.desc || it.status) && <small class="stn-muted stn-clamp2">{[it.status, it.desc].filter(Boolean).join(' · ')}</small>}
              </div>
            ))}
          </div>
        </section>
      )}

      {sheets.length > 0 && (
        <section class="stn-vgroup">
          <h4 class="stn-vgroup-title"><i class="fa-solid fa-table" /> 全部数据表速览 ({sheets.length})</h4>
          <div class="stn-vgroup-body">
            {sheets.map((s) => {
              const isOpen = openSheet === s.key;
              return (
                <div key={s.key} class="stn-vrow">
                  <div
                    class="stn-vrow-main"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setOpenSheet(isOpen ? null : s.key)}
                  >
                    <i class={`fa-solid fa-chevron-${isOpen ? 'down' : 'right'}`} style={{ fontSize: '10px', opacity: 0.7 }} />
                    <span class="stn-vrow-name"><b>{s.name}</b></span>
                    <span class="stn-vrow-value">{s.rows.length} 行 · {s.headers.slice(0, 4).join(' / ')}{s.headers.length > 4 ? '…' : ''}</span>
                  </div>
                  {isOpen && (
                    <div style={{ padding: '6px 8px 8px 18px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
                      {s.rows.slice(0, 12).map((r, rIdx) => (
                        <div key={rIdx} style={{ padding: '4px 6px', borderRadius: '6px', background: 'rgba(128,138,160,0.08)', lineHeight: 1.45 }}>
                          {s.headers
                            .map((h, cIdx) => (r[cIdx] ? `${h}: ${r[cIdx]}` : ''))
                            .filter(Boolean)
                            .join(' ｜ ')}
                        </div>
                      ))}
                      {s.rows.length > 12 && (
                        <small class="stn-muted">仅速览前 12 行，点右上角「打开龙血面板」可查看与编辑完整表格。</small>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export function VarsView({ initialTool }: { initialTool?: 'aid' | 'ledger' } = {}) {
  const tick = varsTick.value;
  void thTick.value;
  void mvuSettingsTick.value;
  const chatId = currentChat.value;

  const [bookTick, setBookTick] = useState(0);
  useEffect(() => subscribeBaiBaiBook(() => setBookTick((v) => v + 1)), []);
  useEffect(() => subscribeAcuDatabase(() => setBookTick((v) => v + 1)), []);

  const [scope, setScope] = useState<MvuEditScope>('message');
  const [drawer, setDrawer] = useState<ActiveToolDrawer>(initialTool === 'aid' ? 'aid' : null);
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
  const [selected, setSelected] = useState<number | null>(null);
  useEffect(() => {
    setSelected(null);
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
  const current = diffs.find((d) => d.floor.index === selected) ?? diffs[diffs.length - 1];
  const latest = current ? current === diffs[diffs.length - 1] : selected === null || selected >= chatLen - 1;
  const activeFloor = current ? current.floor.index : selected ?? (chatLen > 0 ? chatLen - 1 : null);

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

  const openJsonDrawer = () => {
    if (drawer === 'json') {
      setDrawer(null);
      return;
    }
    const { tree } = readScopeVarTree(scope, activeFloor);
    setRawJsonDraft(JSON.stringify(tree, null, 2));
    setDrawer('json');
  };

  const toggleDrawer = (target: Exclude<ActiveToolDrawer, null>) => {
    if (target === 'json') {
      openJsonDrawer();
      return;
    }
    setDrawer((prev) => (prev === target ? null : target));
  };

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
      setDrawer(null);
    } catch (err) {
      toast('warning', (err as Error)?.message || '新增变量失败');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveRawJson = async () => {
    setBusyAction('save-json');
    try {
      await replaceScopeTreeJson({
        scope,
        floorIdx: activeFloor,
        jsonText: rawJsonDraft,
      });
      toast('success', '整树变量 JSON 已校验并保存生效');
      setDrawer(null);
    } catch (err) {
      toast('warning', (err as Error)?.message || 'JSON 格式有误');
    } finally {
      setBusyAction(null);
    }
  };

  const runAidAction = async (key: string, fn: () => Promise<string>) => {
    setBusyAction(key);
    try {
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
  const subApiShortBadge =
    mvuCfg.更新方式 === '额外模型解析'
      ? mvuCfg.额外模型解析配置.模型来源 === '与插头相同'
        ? '副:同插头'
        : '独立副API'
      : '随AI输出';

  if (initialTool === 'ledger') return (
    <div class="stn-page">
      {hasBook && book && <BaiBaiLedgerSection book={book} q={q} />}
      {hasAcu && acu && <AcuLedgerSection acu={acu} q={q} />}
      {!hasBook && !hasAcu && <div class="stn-empty">当前对话还没有剧情台账。</div>}
    </div>
  );

  return (
    <div class="stn-vars">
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

      {/* 2. 顶部 MVU 工作台动作栏 + 4 作用域切换 */}
      <div class="stm-mvu-workbench-bar">
        <div class="stn-vseg stm-mvu-scope-seg" role="tablist" aria-label="变量作用域">
          {SCOPE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              class={scope === t.id ? 'active' : ''}
              title={t.tip}
              onClick={() => {
                setScope(t.id);
                setOnlyChanged(false);
                if (drawer === 'json') setDrawer(null);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div class="stm-mvu-tool-pills">
          <button
            type="button"
            class={`stm-ghost-pill ${drawer === 'api' ? 'primary' : ''}`}
            title="配置 MVU 变量解析方式与独立副 API（可从 API 保险箱一键填入）"
            onClick={() => toggleDrawer('api')}
          >
            <i class="fa-solid fa-sliders" aria-hidden="true" /> 副API · {subApiShortBadge}
          </button>
          <button
            type="button"
            class={`stm-ghost-pill ${drawer === 'aid' ? 'primary' : ''}`}
            title="楼层变量急救重算与 SL 变量存档点"
            onClick={() => toggleDrawer('aid')}
          >
            <i class="fa-solid fa-kit-medical" aria-hidden="true" /> 急救·快照
            {snapshots.length > 0 ? ` (${snapshots.length})` : ''}
          </button>
          <button
            type="button"
            class={`stm-ghost-pill ${drawer === 'add' ? 'primary' : ''}`}
            title="在当前作用域新增或写入一个变量"
            onClick={() => toggleDrawer('add')}
          >
            <i class="fa-solid fa-plus" aria-hidden="true" /> 新增
          </button>
          <button
            type="button"
            class={`stm-ghost-pill ${drawer === 'json' ? 'primary' : ''}`}
            title="查看或直接批量编辑当前变量树的原始 JSON"
            onClick={() => toggleDrawer('json')}
          >
            {'{ }'} JSON
          </button>
        </div>
      </div>

      {/* 3. 内联展开面板：副 API 配置 / 楼层急救与快照 / 新增变量 / 整树 JSON */}
      {drawer === 'api' && (
        <div class="stm-mvu-drawer-card">
          <MvuApiConfigCard compact onClose={() => setDrawer(null)} />
        </div>
      )}

      {drawer === 'aid' && (
        <div class="stm-mvu-drawer-card">
          <div class="stm-mvu-row-between">
            <b>
              <i class="fa-solid fa-kit-medical" aria-hidden="true" /> 楼层变量急救 & SL 快照存档
            </b>
            <button type="button" class="stm-ghost-pill" onClick={() => setDrawer(null)}>
              收起
            </button>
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
              <small>重新扫描本楼正文中的 &lt;UpdateVariable&gt; 并落盘</small>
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
                <i class={`fa-solid ${busyAction === 'extra' || mvuRuntime.isAnalyzing ? 'fa-spinner fa-spin' : 'fa-bolt'}`} /> 副API重解析最新楼
              </b>
              <small>唤醒副模型重新阅读最近剧情并补算最新楼变量</small>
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
              <small>本楼变量被 AI 改崩时，一键退回上一楼干净状态</small>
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
              <i class="fa-solid fa-bookmark" aria-hidden="true" /> 本聊天 SL 变量存档点（分支剧情前存一份，随时读档）
            </span>
            <div class="stm-mvu-snap-create">
              <input
                type="text"
                class="text_pole"
                placeholder={`可选备注（默认：第 ${activeFloor ?? 0} 楼存档）`}
                value={snapNote}
                onInput={(e) => setSnapNote((e.currentTarget as HTMLInputElement).value)}
              />
              <button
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
                <i class="fa-solid fa-camera" aria-hidden="true" /> 存快照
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
                          const ok = await confirmText(
                            '读取变量快照',
                            `确定将快照「${sn.label}」覆盖恢复到第 ${dest} 楼吗？`,
                            '确认读档',
                          );
                          if (!ok) return;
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
                      <button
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
              <small class="stn-muted">当前聊天还没有保存过 SL 变量快照。</small>
            )}
          </div>
        </div>
      )}

      {drawer === 'add' && (
        <div class="stm-mvu-drawer-card">
          <div class="stm-mvu-row-between">
            <b>
              <i class="fa-solid fa-plus" aria-hidden="true" /> 在「{SCOPE_TABS.find((x) => x.id === scope)?.label}」新增或覆盖变量
            </b>
            <button type="button" class="stm-ghost-pill" onClick={() => setDrawer(null)}>
              取消
            </button>
          </div>
          <div class="stm-greet-meta-grid">
            <label class="stn-field">
              <span class="stn-field-label">变量路径（支持点号分组）</span>
              <input
                type="text"
                class="text_pole"
                placeholder="如 主角.金币 或 关系.雪乃.好感度"
                value={addPath}
                onInput={(e) => setAddPath((e.currentTarget as HTMLInputElement).value)}
              />
            </label>
            <label class="stn-field">
              <span class="stn-field-label">值类型</span>
              <select
                class="text_pole stn-select"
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
                value={addValue}
                onInput={(e) => setAddValue((e.currentTarget as HTMLTextAreaElement).value)}
              />
            ) : (
              <input
                type={addKind === 'number' ? 'number' : 'text'}
                step="any"
                class="text_pole"
                value={addValue}
                onInput={(e) => setAddValue((e.currentTarget as HTMLInputElement).value)}
              />
            )}
          </label>

          {scope === 'message' && !latest && (
            <label class="stm-mvu-check">
              <input
                type="checkbox"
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
        <div class="stm-mvu-drawer-card">
          <div class="stm-mvu-row-between">
            <b>
              {'{ }'} 整树原始 JSON 编辑（{SCOPE_TABS.find((x) => x.id === scope)?.label}
              {scope === 'message' && activeFloor !== null ? ` · 第 ${activeFloor} 楼` : ''}）
            </b>
            <button type="button" class="stm-ghost-pill" onClick={() => setDrawer(null)}>
              收起
            </button>
          </div>
          <textarea
            rows={10}
            class="text_pole stm-mvu-textarea mono"
            value={rawJsonDraft}
            onInput={(e) => setRawJsonDraft((e.currentTarget as HTMLTextAreaElement).value)}
          />
          <div class="stm-mvu-edit-actions">
            <button
              type="button"
              class="stm-ghost-pill"
              onClick={() => {
                try {
                  void navigator.clipboard?.writeText(rawJsonDraft);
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
              <i class="fa-solid fa-floppy-disk" aria-hidden="true" /> 校验并写回整树
            </button>
          </div>
        </div>
      )}

      {/* 4. 非楼层作用域视图（聊天 / 角色 / 全局） */}
      {scope !== 'message' ? (
        <>
          <div class="stn-vhead">
            <div class="stn-vhead-line">
              <span class="stn-vhead-count">
                {SCOPE_TABS.find((x) => x.id === scope)?.label}变量 · 共 <b>{activeLeaves.length}</b> 项
              </span>
              <span class="stn-vhead-sub">{SCOPE_TABS.find((x) => x.id === scope)?.tip}</span>
            </div>
          </div>

          {!altScopeData?.supported ? (
            <Empty>{altScopeData?.hint || '当前环境暂不可读取此作用域变量。'}</Empty>
          ) : (
            <>
              {activeLeaves.length > 0 && (
                <div class="stn-vtools">
                  <label class="stn-vsearch">
                    <i class="fa-solid fa-magnifying-glass" />
                    <input
                      type="search"
                      placeholder="搜索变量名或值…"
                      value={q}
                      onInput={(e) => setQ((e.currentTarget as HTMLInputElement).value)}
                    />
                  </label>
                </div>
              )}
              {shown.map((g) => (
                <GroupBlock
                  key={g.key || '_'}
                  g={g}
                  sources={null}
                  onlyChanged={false}
                  scope={scope}
                  floorIdx={null}
                  isHistoricalFloor={false}
                />
              ))}
              {!activeLeaves.length && (
                <Empty>
                  当前「{SCOPE_TABS.find((x) => x.id === scope)?.label}」作用域还没有变量。<br />
                  可点上方「+ 新增」创建，或通过酒馆脚本写入。
                </Empty>
              )}
              {activeLeaves.length > 0 && !shown.length && <Empty>没有符合搜索条件的变量。</Empty>}
            </>
          )}
        </>
      ) : !current && !hasBook && !hasAcu ? (
        <>
          <Empty>
            这个聊天还没有楼层变量或剧情台账。<br />
            用 MVU 的角色卡，或开启「柏宝书」/「龙血玄黄·数据库」后，这里会实时展示并允许直接点选修改每一轮变量；你也可以现在先点上方「副API」配好 MVU 解析模型。
          </Empty>
          <LocalVars data={local} onEditChatScope={() => setScope('chat')} />
        </>
      ) : (
        <>
          <div class="stn-vhead">
            <div class="stn-vhead-line">
              {current ? (
                <>
                  <span class="stn-vhead-count">
                    跟踪 <b>{activeLeaves.length}</b> 个变量
                    {hasBook ? <> · 人物 <b>{book!.npcs.length}</b></> : null}
                  </span>
                  <span class="stn-vhead-sub">
                    {current.prev
                      ? nChanged
                        ? <>本轮变了 <b class="stn-accent">{nChanged}</b> 个</>
                        : '本轮没有变化'
                      : '这是初始值'}
                    {' · 点任意一行可直接改值'}
                  </span>
                  <select
                    class="text_pole stn-select stn-vfloor"
                    value={current.floor.index}
                    title="看某一楼当时的变量与台账"
                    onChange={(e) => setSelected(Number((e.currentTarget as HTMLSelectElement).value))}
                  >
                    {[...diffs].reverse().map((d, i) => (
                      <option key={d.floor.index} value={d.floor.index}>
                        {i === 0 ? '最新 · ' : ''}第 {d.floor.index} 楼
                        {d.prev ? (d.changes.length ? ` · 变了 ${d.changes.length} 个` : '') : ' · 初始值'}
                      </option>
                    ))}
                  </select>
                </>
              ) : hasBook ? (
                <>
                  <span class="stn-vhead-count">
                    柏宝书实时台账 · 人物 <b>{book!.npcs.length}</b> · 物品 <b>{book!.items.length}</b>
                  </span>
                  {chatLen > 0 && (
                    <select
                      class="text_pole stn-select stn-vfloor"
                      value={selected ?? chatLen - 1}
                      title="回看某一楼当时的柏宝书台账"
                      onChange={(e) => {
                        const v = Number((e.currentTarget as HTMLSelectElement).value);
                        setSelected(v >= chatLen - 1 ? null : v);
                      }}
                    >
                      {Array.from({ length: chatLen }, (_, idx) => chatLen - 1 - idx).map((floorIdx, i) => (
                        <option key={floorIdx} value={floorIdx}>
                          {i === 0 ? `最新 · 第 ${floorIdx} 楼` : `第 ${floorIdx} 楼`}
                        </option>
                      ))}
                    </select>
                  )}
                </>
              ) : (
                <span class="stn-vhead-count">
                  龙血实时数据库 · 活跃表 <b>{acu!.sheets.filter((s) => s.rows.length > 0).length}</b> · 人物 <b>{acu!.npcs.length}</b>
                </span>
              )}
            </div>
            {!latest && (
              <small class="stn-muted">
                正在查看/编辑第 {activeFloor} 楼当时的快照（修改时默认顺延同步后续楼层）。
                <button type="button" class="stn-linkbtn" onClick={() => setSelected(null)}>
                  回到最新
                </button>
              </small>
            )}
            {current && readers.length > 0 && (
              <small class="stn-muted">
                「{readers.slice(0, 2).map((r) => r.label).join('」「')}」
                {readers.length > 2 ? ` 等 ${readers.length} 处` : ''}会把全部变量发给 AI，在此修改后会直接影响下一轮剧情。
              </small>
            )}
          </div>

          <div class="stn-vtools">
            <label class="stn-vsearch">
              <i class="fa-solid fa-magnifying-glass" />
              <input
                type="search"
                placeholder={hasBook ? '搜索人物、穿着、物品、变量…' : '搜索变量、值、说明'}
                value={q}
                onInput={(e) => setQ((e.currentTarget as HTMLInputElement).value)}
              />
            </label>
            {nChanged > 0 && (
              <div class="stn-vseg" role="tablist">
                <button type="button" class={!onlyChanged ? 'active' : ''} onClick={() => setOnlyChanged(false)}>
                  全部
                </button>
                <button type="button" class={onlyChanged ? 'active' : ''} onClick={() => setOnlyChanged(true)}>
                  只看变了的
                </button>
              </div>
            )}
          </div>

          {hasBook && book && (!onlyChanged || !current) && <BaiBaiLedgerSection book={book} q={q} />}
          {hasAcu && acu && (!onlyChanged || !current) && <AcuLedgerSection acu={acu} q={q} />}
          {current &&
            shown.map((g) => (
              <GroupBlock
                key={g.key || '_'}
                g={g}
                sources={sources}
                onlyChanged={onlyChanged}
                scope="message"
                floorIdx={current.floor.index}
                isHistoricalFloor={!latest}
              />
            ))}
          {current && !shown.length && !hasBook && !hasAcu && <Empty>没有符合的变量。</Empty>}
          <LocalVars data={local} onEditChatScope={() => setScope('chat')} />
        </>
      )}
    </div>
  );
}
