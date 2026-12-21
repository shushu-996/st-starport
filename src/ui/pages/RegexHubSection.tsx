import { groupsOf, attachGroups } from '../../core/archiveGroups';
import { exportBatch } from '../../tools/batchArchive';
import { toNativeRegexPayload } from '../../tools/studio/regexHub';
import { RuleImportButton, type ImportTarget } from './RuleImportButton';
import { requestedDrawerRow } from '../views';
import { drawerRowRef } from '../drawerRowRef';
import { useCardLocal } from './CardLocalNav';
/**
 * 星航台 › 正则页核心视图：
 * - RegexHubSection：「当前生效」主卡片（来源分段 + 多分组可搜索弹层 + 双可折叠状态区 + 统一整理模式 + ✨ 一键分组 + 迁移/备份删除）
 * - SubRegexManagerModal：任意「预设正则」或「角色卡正则」的完整管理弹窗（搜索 / 允许运行 / 开关 / 编辑 / 新建 / 排序）
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { openNativeExtensionSection } from '../../shell/drawers';
import { searchKey } from '../../core/text';
import { confirmText, currentCharacter, toast } from '../../st/st';
import {
  allCharacters,
  archiveVersion,
  currentPresetName,
  moveRegex,
  presetApi,
  presetNames,
  thumbnailUrl,
} from '../../tools/cards/cards';
import { envReport } from '../../tools/env/env';
import {
  importedRegexes,
  isCardRegexAllowed,
  isPresetRegexAllowed,
  loadAllScopedRegexes,
  loadCardRegexes,
  loadPresetRegexes,
  newRegexId,
  pruneGlobalRegexGroups,
  regexAffectsDisplay,
  regexHubTick,
  saveCardRegexes,
  savePresetRegexes,
  saveScopedRegexes,
  saveRegexBatch,
  setCardRegexAllowed,
  setPresetRegexAllowed,
  setRegexGroupsBatch,
  setRegexLocalGroup,
  suggestRegexGroup,
  type RegexScope,
  type UnifiedRegexItem,
} from '../../tools/studio/regexHub';
import { trash } from '../../tools/trash';
import { ActionFeedback, Toggle } from '../common';
import { requestedRegex } from '../views';
import { ImeSearchInput } from './LibraryWorkbench';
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
  RspBatchCheck,
} from './rspShared';

const SCOPE_BADGE: Record<RegexScope, string> = {
  global: '全局',
  preset: '预设',
  character: '本卡',
};

const SCOPE_TABS: { id: 'all' | RegexScope; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'global', label: '全局' },
  { id: 'preset', label: '预设' },
  { id: 'character', label: '本卡' },
];

const UNGROUPED_KEY = '__UNGROUPED__';
const REGEX_PAGE_SIZE = 60;
const searchable = new WeakMap<UnifiedRegexItem, string[]>();

function matchesRule(item: UnifiedRegexItem, query: string): boolean {
  let terms = searchable.get(item);
  if (!terms) {
    terms = [
      item.name,
      item.scope === 'global' ? item.group : '',
      item.findRegex.slice(0, 1000),
      item.replaceString.slice(0, 2000),
    ].map(searchKey);
    searchable.set(item, terms);
  }
  return terms.some((term) => term.includes(query));
}

function itemKey(it: Pick<UnifiedRegexItem, 'scope' | 'id'>): string {
  return `${it.scope}:${it.id}`;
}

/** 单条正则编辑弹窗（无任何开发字段名；仅全局正则支持自定义分组） */
function RegexEditModal({
  item,
  existingGroups,
  allowDuplicate = true,
  onSave,
  onDuplicate,
  onDelete,
  onClose,
}: {
  item: UnifiedRegexItem;
  existingGroups: GroupOption[];
  allowDuplicate?: boolean;
  onSave: (next: UnifiedRegexItem) => Promise<void> | void;
  onDuplicate?: (item: UnifiedRegexItem) => Promise<void> | void;
  onDelete: (item: UnifiedRegexItem) => Promise<void> | void;
  onClose: () => void;
}) {
  const [name, setName] = useState(item.name);
  const [group, setGroup] = useState(item.scope === 'global' ? item.group : '');
  const [findRegex, setFindRegex] = useState(item.findRegex);
  const [replaceString, setReplaceString] = useState(item.replaceString);
  const [groupPickerOpen, setGroupPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const isGlobal = item.scope === 'global';

  const submit = async () => {
    const cleanName = name.trim() || '未命名正则';
    setSaving(true);
    try {
      await onSave({
        ...item,
        name: cleanName,
        group: isGlobal ? group.trim() : '',
        findRegex,
        replaceString,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <RspModal
        title={`编辑${SCOPE_BADGE[item.scope]}正则`}
        onClose={onClose}
        footer={
          <div class="stm-rsp-ed-foot">
            <div class="stm-rsp-ed-left">
              {allowDuplicate && onDuplicate && (
                <button data-stn-intent="copy"
                  type="button"
                  class="stm-rsp-btn soft"
                  disabled={saving}
                  onClick={() => void onDuplicate({ ...item, name: name.trim() || item.name, group: isGlobal ? group.trim() : '', findRegex, replaceString })}
                >
                  复制
                </button>
              )}
              <button data-stn-intent="delete"
                type="button"
                class="stm-rsp-btn danger"
                disabled={saving}
                onClick={() => void onDelete(item)}
              >
                删除
              </button>
            </div>
            <button data-stn-intent="save" type="button" class="stm-rsp-btn primary" disabled={saving} onClick={() => void submit()}>
              {saving ? '保存中…' : '保存'}
            </button>
          </div>
        }
      >
        <label class="stm-rsp-field">
          <span>规则名称</span>
          <RspImeInput value={name} onCommit={setName} placeholder="输入便于辨认的规则名称" />
        </label>

        {isGlobal && (
          <div class="stm-rsp-field">
            <span>所属分组（仅全局正则）</span>
            <div class="stm-rsp-inline-row">
              <RspImeInput value={group} onCommit={setGroup} placeholder="留空表示未分组，或右侧选择已有分组" />
              <button type="button" class="stm-rsp-btn soft stm-inline-chev-btn" onClick={() => setGroupPickerOpen(true)}>
                <span>选分组</span>
                <RspChevron size={12} />
              </button>
            </div>
          </div>
        )}

        <label class="stm-rsp-field">
          <span>查找表达式</span>
          <textarea
            class="stm-rsp-textarea"
            rows={3}
            placeholder="例如：<think>[\\s\\S]*?</think>"
            value={findRegex}
            onInput={(e) => setFindRegex((e.currentTarget as HTMLTextAreaElement).value)}
          />
        </label>

        <label class="stm-rsp-field">
          <span>替换为</span>
          <textarea
            class="stm-rsp-textarea"
            rows={4}
            placeholder="留空表示删除匹配到的内容"
            value={replaceString}
            onInput={(e) => setReplaceString((e.currentTarget as HTMLTextAreaElement).value)}
          />
        </label>
      </RspModal>

      {groupPickerOpen && (
        <RspGroupPickerModal
          title="选择或新建分组"
          options={existingGroups}
          selected={group}
          emptyOption={{ value: '', label: '不分组（清除分组）' }}
          allowCreate
          createPlaceholder="搜索已有分组或输入新分组名…"
          onSelect={(val) => setGroup(val)}
          onClose={() => setGroupPickerOpen(false)}
        />
      )}
    </>
  );
}

/** ✨ 一键自动分组预览弹窗（仅扫描未分组全局正则，不覆盖已有分组） */
function AutoGroupPreviewModal({
  globalItems,
  onApply,
  onClose,
}: {
  globalItems: UnifiedRegexItem[];
  onApply: (entries: { id: string; group: string }[]) => void;
  onClose: () => void;
}) {
  const ungrouped = useMemo(() => globalItems.filter((r) => !r.group.trim()), [globalItems]);
  const initialProposals = useMemo(
    () =>
      ungrouped
        .map((rule) => ({ rule, target: suggestRegexGroup(rule) }))
        .filter((p) => Boolean(p.target)),
    [ungrouped],
  );
  const [checkedIds, setCheckedIds] = useState<string[]>(() => initialProposals.map((p) => p.rule.id));
  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);

  const toggle = (id: string) => {
    setCheckedIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  if (!initialProposals.length) {
    return (
      <RspModal title="一键自动分组" onClose={onClose}>
        <div class="stm-rsp-empty">
          {ungrouped.length
            ? '未发现可自动匹配的规律，可勾选条目后点底部「改分组」手动归类。'
            : '当前所有全局正则都已有分组，无需自动归类。'}
        </div>
      </RspModal>
    );
  }

  return (
    <RspModal
      title="一键自动分组预览"
      onClose={onClose}
      footer={
        <div class="stm-rsp-ed-foot" style={{ justifyContent: 'flex-end' }}>
          <button type="button" class="stm-rsp-btn soft" onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            class="stm-rsp-btn primary"
            disabled={!checkedIds.length}
            onClick={() => {
              const entries = initialProposals
                .filter((p) => checkedSet.has(p.rule.id))
                .map((p) => ({ id: p.rule.id, group: p.target }));
              onApply(entries);
              onClose();
            }}
          >
            应用分组 ({checkedIds.length})
          </button>
        </div>
      }
    >
      <p class="stm-rsp-modal-tip">仅扫描未分组的全局正则，绝不覆盖你已经分好的组：</p>
      <div class="stm-rsp-picker-list">
        {initialProposals.map((p) => {
          const on = checkedSet.has(p.rule.id);
          return (
            <div key={p.rule.id} class="stm-rsp-auto-row" onClick={() => toggle(p.rule.id)}>
              <RspBatchCheck checked={on} label={`勾选 ${p.rule.name}`} onChange={() => toggle(p.rule.id)} />
              <span class="stm-rsp-row-title" style={{ flex: 1 }}>
                {p.rule.name}
              </span>
              <span class="stm-rsp-grp-tag is-accent">→ {p.target}</span>
            </div>
          );
        })}
      </div>
    </RspModal>
  );
}

/** 批量迁移全局正则到指定预设或角色卡弹窗 */
function MigrateTargetModal({
  count,
  onPick,
  onClose,
}: {
  count: number;
  onPick: (to: { kind: 'card' | 'preset'; key: string; label: string }) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'card' | 'preset'>('card');
  const qKey = searchKey(query);

  const chars = useMemo(() => {
    const all = allCharacters();
    return qKey ? all.filter((c) => searchKey(String(c.name ?? '')).includes(qKey)) : all;
  }, [qKey]);

  const presets = useMemo(() => {
    const all = presetNames();
    return qKey ? all.filter((p) => searchKey(p).includes(qKey)) : all;
  }, [qKey]);

  return (
    <RspModal title={`迁移 ${count} 条全局正则到…`} onClose={onClose}>
      <p class="stm-rsp-modal-tip">迁入后自动开启目标的正则运行权限，并支持 15 秒内点击通知撤销。</p>
      <div data-stn-part="segments" class="stm-rsp-scope-seg" style={{ marginBottom: '8px' }}>
        <button type="button" class={kind === 'card' ? 'on' : ''} onClick={() => setKind('card')}>
          角色卡 ({chars.length})
        </button>
        <button type="button" class={kind === 'preset' ? 'on' : ''} onClick={() => setKind('preset')}>
          预设 ({presets.length})
        </button>
      </div>
      <div style={{ marginBottom: '8px' }}>
        <RspImeInput value={query} onCommit={setQuery} placeholder={kind === 'card' ? '搜索角色卡…' : '搜索预设…'} autoFocus />
      </div>
      <div class="stm-rsp-picker-list">
        {kind === 'card' ? (
          chars.length ? (
            chars.slice(0, 80).map((c) => (
              <button
                key={String(c.avatar)}
                type="button"
                class="stm-rsp-picker-item"
                onClick={() => {
                  onPick({ kind: 'card', key: String(c.avatar), label: String(c.name ?? c.avatar) });
                  onClose();
                }}
              >
                <span class="stm-rsp-picker-lead">
                  <img class="stm-rsp-mini-av" src={thumbnailUrl(String(c.avatar))} alt="" loading="lazy" />
                  <span>{String(c.name ?? c.avatar)}</span>
                </span>
              </button>
            ))
          ) : (
            <div class="stm-rsp-empty">没有匹配的角色卡</div>
          )
        ) : presets.length ? (
          presets.slice(0, 80).map((p) => (
            <button
              key={p}
              type="button"
              class="stm-rsp-picker-item"
              onClick={() => {
                onPick({ kind: 'preset', key: p, label: p });
                onClose();
              }}
            >
              <span>{p}</span>
            </button>
          ))
        ) : (
          <div class="stm-rsp-empty">没有匹配的预设</div>
        )}
      </div>
    </RspModal>
  );
}

/** 任意预设 / 角色卡正则完整管理弹窗（搜索 / 总开关 / 开关 / 编辑 / 新建 / 排序） */
export function SubRegexManagerModal({
  kind,
  targetKey,
  label,
  onClose,
}: {
  kind: 'preset' | 'card';
  targetKey: string;
  label: string;
  onClose: () => void;
}) {
  const [items, setItems] = useState<UnifiedRegexItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const [allowed, setAllowed] = useState(() =>
    kind === 'preset' ? isPresetRegexAllowed(targetKey) : isCardRegexAllowed(targetKey),
  );
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState(false);
  const [editing, setEditing] = useState<UnifiedRegexItem | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setLoadFailed(false);
    const load = async () => {
      if (kind === 'preset') {
        const list = await loadPresetRegexes(targetKey);
        if (alive) {
          setItems(list);
          setLoading(false);
        }
      } else {
        const res = await loadCardRegexes(targetKey);
        if (alive) {
          setItems(res.items);
          setLoadFailed(!res.ok);
          setLoading(false);
        }
      }
    };
    void load().catch(() => {
      if (alive) { setLoadFailed(true); setLoading(false); }
    });
    return () => {
      alive = false;
    };
  }, [kind, targetKey, attempt]);

  const qKey = searchKey(query);
  const shown = useMemo(
    () => (qKey ? items.filter((it) => matchesRule(it, qKey)) : items),
    [items, qKey],
  );

  const persist = async (next: UnifiedRegexItem[], redraw = true): Promise<boolean> => {
    setBusy(true);
    try {
      const ok = kind === 'preset'
        ? await savePresetRegexes(targetKey, next, redraw)
        : await saveCardRegexes(targetKey, next, redraw);
      if (ok) setItems(next);
      return ok;
    } finally {
      setBusy(false);
    }
  };

  const positions = useMemo(() => new Map(items.map((it, i) => [it.id, i])), [items]);
  const [limit, setLimit] = useState(REGEX_PAGE_SIZE);
  const toggleAllowed = (on: boolean) => {
    setAllowed(on);
    if (kind === 'preset') setPresetRegexAllowed(targetKey, on);
    else setCardRegexAllowed(targetKey, on);
  };

  const toggleOne = (it: UnifiedRegexItem, on: boolean) => {
    const next = items.map((x) => (x.id === it.id ? { ...x, enabled: on } : x));
    void persist(next, regexAffectsDisplay(it));
  };

  const moveOne = (id: string, dir: -1 | 1) => {
    const idx = items.findIndex((x) => x.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    void persist(next);
  };

  const createOne = async () => {
    const scope: RegexScope = kind === 'preset' ? 'preset' : 'character';
    const created: UnifiedRegexItem = {
      id: newRegexId(),
      name: '新正则规则',
      findRegex: '',
      replaceString: '',
      enabled: true,
      scope,
      group: '',
      raw: {},
    };
    const ok = await persist([created, ...items]);
    if (ok) {
      setEditing(created);
      toast('success', `已在「${label}」新建正则`);
    }
  };

  return (
    <>
      <RspModal
        title={`${kind === 'preset' ? '预设正则' : '角色卡正则'} · ${label}`}
        onClose={onClose}
        wide
      >
        <div class={`stm-rsp-master ${allowed ? '' : 'off'}`}>
          <div>
            <b>{kind === 'preset' ? '允许此预设正则运行' : '允许此角色卡正则运行'}</b>
            <small>{allowed ? '已授权运行，下方开关即时生效' : '总开关未开启，下方规则均不会运行'}</small>
          </div>
          <Toggle checked={allowed} onChange={toggleAllowed} title="允许正则运行" />
        </div>

        <div class="stm-rsp-sub-toolbar">
          <ImeSearchInput value={query} onSearch={setQuery} placeholder="搜索正则名称或内容…" />
          <RuleImportButton kind="正则" disabled={loading || loadFailed || busy} targets={[{
            key: kind + targetKey, label: (kind === 'preset' ? '预设 · ' : '角色卡 · ') + label,
            save: async rows => {
              const list = kind === 'preset' ? await loadPresetRegexes(targetKey) : (await loadCardRegexes(targetKey));
              if (!Array.isArray(list) && !list.ok) throw new Error('角色卡读取失败');
              const base = Array.isArray(list) ? list : list.items;
              const ok = await persist([...base, ...importedRegexes(rows, kind === 'preset' ? 'preset' : 'character')], false);
              if (ok) { setQuery(''); setLimit(base.length + rows.length); }
              return ok;
            },
          }]} />
          <button
            type="button"
            class={`stm-rsp-btn ${sortMode ? 'primary' : 'soft'}`}
            disabled={loading || loadFailed || items.length < 2}
            onClick={() => setSortMode((v) => !v)}
          >
            {sortMode ? '完成排序' : '排序'}
          </button>
          <button data-stn-intent="create"
            type="button"
            class="stm-rsp-btn primary"
            disabled={loading || loadFailed || busy}
            onClick={() => void createOne()}
          >
            ＋ 新建
          </button>
        </div>

        {loading ? (
          <ActionFeedback tone="loading" text="正在读取正则…" />
        ) : loadFailed ? (
          <ActionFeedback tone="error" text={`未能完整读取${kind === 'preset' ? '预设' : '角色卡'}正则`} onRetry={() => retry(n => n + 1)} />
        ) : !shown.length ? (
          <div class="stm-rsp-empty">{qKey ? '没有匹配的正则规则' : '暂无正则规则，可导入或新建'}</div>
        ) : (
          <div class="stm-rsp-list">
            {shown.slice(0, limit).map((it) => {
              const realIdx = positions.get(it.id) ?? -1;
              return (
                <div key={it.id} ref={drawerRowRef('regex', kind, targetKey, it.id)} class={`stm-rsp-row ${!it.enabled || !allowed ? 'dim' : ''}`}>
                  <div class="stm-rsp-row-main" onClick={() => !sortMode && setEditing(it)}>
                    <div class="stm-rsp-row-top">
                      <span class="stm-rsp-row-title">{it.name}</span>
                    </div>
                  </div>
                  {sortMode ? (
                    <span class="stm-rsp-sort-pair">
                      <button data-stn-intent="move" data-stn-part="icon" data-stn-action="tool"
                        type="button"
                        class="stm-rsp-sort-btn"
                        aria-label="上移"
                        disabled={busy || realIdx <= 0}
                        onClick={() => moveOne(it.id, -1)}
                      >
                        ↑
                      </button>
                      <button data-stn-intent="move" data-stn-part="icon" data-stn-action="tool"
                        type="button"
                        class="stm-rsp-sort-btn"
                        aria-label="下移"
                        disabled={busy || realIdx < 0 || realIdx >= items.length - 1}
                        onClick={() => moveOne(it.id, 1)}
                      >
                        ↓
                      </button>
                    </span>
                  ) : (
                    <Toggle checked={it.enabled} disabled={busy} onChange={(on) => toggleOne(it, on)} title={`开 / 关「${it.name}」`} />
                  )}
                </div>
              );
            })}
            {shown.length > limit && <button type="button" class="stm-rsp-btn soft" onClick={() => setLimit(limit + REGEX_PAGE_SIZE)}>
              显示更多（还有 {shown.length - limit} 条）
            </button>}
          </div>
        )}
      </RspModal>

      {editing && (
        <RegexEditModal
          item={editing}
          existingGroups={[]}
          onSave={async (nextItem) => {
            const next = items.map((x) => (x.id === nextItem.id ? nextItem : x));
            if (await persist(next)) {
              setEditing(null);
              toast('success', `已保存正则「${nextItem.name}」`);
            }
          }}
          onDuplicate={async (src) => {
            const copy: UnifiedRegexItem = { ...src, id: newRegexId(), name: `${src.name}（副本）` };
            if (await persist([copy, ...items])) {
              setEditing(null);
              toast('success', '已复制正则规则');
            }
          }}
          onDelete={async (target) => {
            if (!(await confirmText(`删除正则「${target.name}」？`, `将从「${label}」中移除此规则。`, '删除'))) return;
            const next = items.filter((x) => x.id !== target.id);
            if (await persist(next)) {
              setEditing(null);
              toast('success', '已删除正则规则');
            }
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

export function RegexHubSection({ initialScope, initialId, globalOnly }: { initialScope?: RegexScope; initialId?: string; globalOnly?: boolean } = {}) {
  const local = useCardLocal();
  const tick = regexHubTick.value;
  const char = currentCharacter();
  const report = envReport.value;
  const [items, setItems] = useState<UnifiedRegexItem[]>([]);
  const [loadedKey, setLoadedKey] = useState('');
  const feedback = useRspToggleFeedback();
  const latest = useRef(items);
  latest.current = items;
  const [loadError, setLoadError] = useState(false);
  const [attempt, retry] = useState(0);
  const loadKey = JSON.stringify([char?.avatar, report?.presetApi, report?.presetName, archiveVersion.value, tick]);
  // 仅首次加载未完成时显示骨架占位；后续开关/保存触发的静默同步原位更新，绝不把列表清空闪回「正在读取…」
  const loading = loadedKey === '';

  const [scope, setScope] = useState<'all' | RegexScope>(globalOnly ? 'global' : initialScope ?? 'all');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const [activeOpen, setActiveOpen] = useState(true);
  const [inactiveOpen, setInactiveOpen] = useState(false);
  const [limit, setLimit] = useState(REGEX_PAGE_SIZE);

  const [batchMode, setBatchMode] = useState(false);
  const [pickedKeys, setPickedKeys] = useState<string[]>([]);
  const [batchBusy, setBatchBusy] = useState(false);

  const [editingItem, setEditingItem] = useState<UnifiedRegexItem | null>(null);
  const [groupPickerOpen, setGroupPickerOpen] = useState(false);
  const [batchGroupOpen, setBatchGroupOpen] = useState(false);
  const [autoGroupOpen, setAutoGroupOpen] = useState(false);
  const [migrateOpen, setMigrateOpen] = useState(false);

  const reveal = local || globalOnly ? null : requestedDrawerRow.value;
  useEffect(() => {
    if (reveal?.tab !== 'regex' || reveal.scope !== 'global') return;
    setQ('');
    setSearchOpen(false);
    setGroupFilter('ALL');
    setScope('global');
    const index = items.findIndex(item => item.scope === 'global' && item.id === reveal.id);
    if (index < 0) return;
    if (items[index].enabled) setActiveOpen(true);
    else setInactiveOpen(true);
    setLimit(limit => Math.max(limit, index + 1));
  }, [reveal, items]);

  const request = local || globalOnly ? null : requestedRegex.value;
  const pendingRevealKey = useRef<string | null>(initialId && initialScope ? `${initialScope}:${initialId}` : null);

  useEffect(() => {
    if (!request || requestedRegex.peek() !== request) return;
    pendingRevealKey.current = request.id ? `${request.scope}:${request.id}` : null;
    setScope(request.scope);
    setGroupFilter('ALL');
    setQ('');
    setSearchOpen(false);
    setBatchMode(false);
    setPickedKeys([]);
    requestedRegex.value = null;
  }, [request]);

  useEffect(() => {
    let active = true;
    void loadAllScopedRegexes().then(
      (loaded) => {
        if (!active) return;
        const next = globalOnly ? loaded.filter(item => item.scope === 'global') : loaded;
        setItems(next);
        setLoadError(false);
        setLoadedKey(loadKey);
        if (pendingRevealKey.current) {
          const hit = next.find((x) => itemKey(x) === pendingRevealKey.current);
          pendingRevealKey.current = null;
          if (hit) setEditingItem(hit);
        }
      },
      () => {
        if (!active) return;
        setItems([]);
        setLoadError(true);
        setLoadedKey(loadKey);
      },
    );
    return () => {
      active = false;
    };
  }, [loadKey, globalOnly, attempt]);

  const globalItems = useMemo(() => items.filter((x) => x.scope === 'global'), [items]);

  const groupOptions = useMemo<GroupOption[]>(() => {
    const counts = new Map<string, number>();
    for (const it of globalItems) {
      const g = it.group.trim();
      if (g) counts.set(g, (counts.get(g) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-Hans-CN'))
      .map(([g, count]) => ({ value: g, label: g, count }));
  }, [globalItems]);

  const ungroupedGlobalCount = useMemo(
    () => globalItems.filter((it) => !it.group.trim()).length,
    [globalItems],
  );

  const showGroupFilter = scope === 'all' || scope === 'global';

  const qKey = searchKey(q);
  const shown = useMemo(() => {
    return items.filter((it) => {
      if (scope !== 'all' && it.scope !== scope) return false;
      if (showGroupFilter && groupFilter !== 'ALL') {
        if (it.scope !== 'global') return false;
        if (groupFilter === UNGROUPED_KEY) {
          if (it.group.trim()) return false;
        } else if (it.group.trim() !== groupFilter) {
          return false;
        }
      }
      return !qKey || matchesRule(it, qKey);
    });
  }, [items, scope, showGroupFilter, groupFilter, qKey]);

  const section = (it: UnifiedRegexItem) => feedback.rows.get(itemKey(it))?.section ?? it.enabled;
  const activeItems = useMemo(() => shown.filter(section), [shown, feedback.rows]);
  const inactiveItems = useMemo(() => shown.filter((x) => !section(x)), [shown, feedback.rows]);
  const effectiveActiveOpen = qKey ? true : activeOpen;
  const effectiveInactiveOpen = qKey ? true : inactiveOpen;

  const pickedSet = useMemo(() => new Set(pickedKeys), [pickedKeys]);
  const pickedItems = useMemo(() => items.filter((it) => pickedSet.has(itemKey(it))), [items, pickedSet]);
  const pickedGlobalItems = useMemo(() => pickedItems.filter((it) => it.scope === 'global'), [pickedItems]);

  const isSectionAllPicked = (list: UnifiedRegexItem[]) =>
    list.length > 0 && list.every((it) => pickedSet.has(itemKey(it)));

  const toggleSectionPick = (list: UnifiedRegexItem[], autoExpand?: () => void) => {
    const keys = list.map(itemKey);
    const allPicked = isSectionAllPicked(list);
    if (allPicked) {
      const remove = new Set(keys);
      setPickedKeys((cur) => cur.filter((k) => !remove.has(k)));
    } else {
      autoExpand?.();
      setPickedKeys((cur) => [...new Set([...cur, ...keys])]);
    }
  };

  const togglePick = (key: string) => {
    setPickedKeys((cur) => (cur.includes(key) ? cur.filter((x) => x !== key) : [...cur, key]));
  };

  const toggleOne = (it: UnifiedRegexItem, on: boolean) => {
    const key = itemKey(it);
    const owner = () => it.scope === 'preset' ? JSON.stringify([presetApi(), currentPresetName()])
      : it.scope === 'character' ? currentCharacter()?.avatar : 'global';
    const target = owner();
    return feedback.toggle(key, { scope: it.scope, section: it.enabled, checked: on }, async () => {
      // 连点时从最新确认的表开始，避免前一次失败的开关被下一次整表保存带上。
      const list = latest.current;
      const current = list.find(x => itemKey(x) === key);
      if (!current || owner() !== target) return false;
      const update = (x: UnifiedRegexItem) => itemKey(x) === key ? { ...x, enabled: on } : x;
      const next = list.map(update);
      if (!await saveScopedRegexes(it.scope, next, { redraw: regexAffectsDisplay(current) })) return false;
      if (owner() !== target) return false;
      latest.current = latest.current === list ? next : latest.current.map(update);
      setItems(latest.current);
      return true;
    });
  };

  const moveWithinScope = async (it: UnifiedRegexItem, dir: -1 | 1) => {
    const scopeList = items.filter((x) => x.scope === it.scope);
    const idx = scopeList.findIndex((x) => x.id === it.id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= scopeList.length) return;
    const reordered = [...scopeList];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(target, 0, moved);
    const next = [
      ...items.filter((x) => x.scope !== it.scope),
      ...reordered,
    ];
    // Preserve scope ordering: global -> preset -> character
    const order: Record<RegexScope, number> = { global: 0, preset: 1, character: 2 };
    next.sort((a, b) => order[a.scope] - order[b.scope]);
    setItems(next);
    await saveScopedRegexes(it.scope, next);
  };

  const importTargets: ImportTarget[] = [];
  const addTarget = (dest: RegexScope, name: string, owner: () => string) => {
    if (scope !== 'all' && scope !== dest) return;
    const identity = owner();
    if (!identity) return;
    importTargets.push({
      key: dest + identity, label: name,
      save: async rows => {
        if (dest === 'character') {
          const loaded = await loadCardRegexes(identity);
          if (!loaded.ok) throw new Error('角色卡读取失败');
        }
        const base = (await loadAllScopedRegexes()).filter(it => it.scope === dest);
        if (owner() !== identity) throw new Error('目标已切换');
        const added = importedRegexes(rows,dest);
        const ok = await saveScopedRegexes(dest, [...base, ...added], { redraw: false });
        if(ok && dest==='global') setRegexGroupsBatch(added.flatMap((it,i)=>groupsOf(rows[i]).slice(0,1).map(group=>({id:it.id,group}))));
        if (ok) {
          setScope(dest);
          setQ('');
          setGroupFilter('ALL');
          setInactiveOpen(true);
          setLimit(base.length + rows.length);
        }
        return ok;
      },
    });
  };
  addTarget('global', '全局正则', () => 'global');
  if (showGroupFilter && groupFilter!=='ALL' && groupFilter!==UNGROUPED_KEY) {
    const globalTarget=importTargets[0];
    importTargets.unshift({key:'folder:'+groupFilter,label:'全局 · '+groupFilter,save:rows=>{
      const copies=rows.map(row=>({...row}));
      for(const row of copies)attachGroups(row,[groupFilter]);
      return globalTarget.save(copies);
    }});
  }
  if (!globalOnly) {
    const preset = currentPresetName();
    if (preset) addTarget('preset', '预设 · ' + preset, () => JSON.stringify([presetApi(), currentPresetName()]));
    if (char) addTarget('character', '角色卡 · ' + char.name, () => String(currentCharacter()?.avatar ?? ''));
  }

  const createNew = async () => {
    const targetScope: RegexScope = scope === 'all' ? 'global' : scope;
    if (targetScope === 'character' && !char) {
      toast('warning', '当前未打开角色卡，无法新建本卡正则');
      return;
    }
    const id = newRegexId();
    const initialGroup =
      targetScope === 'global' && groupFilter !== 'ALL' && groupFilter !== UNGROUPED_KEY ? groupFilter : '';
    const created: UnifiedRegexItem = {
      id,
      name: '新正则规则',
      findRegex: '',
      replaceString: '',
      enabled: true,
      scope: targetScope,
      group: initialGroup,
      raw: {},
    };
    const next = [created, ...items];
    if (initialGroup) setRegexLocalGroup('global', id, initialGroup);
    setItems(next);
    if (await saveScopedRegexes(targetScope, next)) {
      setEditingItem(created);
      toast('success', `已在「${SCOPE_BADGE[targetScope]}」新建正则`);
    }
  };

  const deleteSingle = async (it: UnifiedRegexItem) => {
    const hint = it.scope === 'global'
      ? '删除前自动备份，15 秒内可点通知撤销。'
      : `将从当前${SCOPE_BADGE[it.scope]}中移除此规则。`;
    if (!(await confirmText(`删除正则「${it.name}」？`, hint, '删除'))) return;
    if (it.scope === 'global') {
      const removed = await trash('regex', [it.id]);
      if (removed > 0) {
        pruneGlobalRegexGroups([it.id]);
        setEditingItem(null);
        regexHubTick.value++;
        return;
      }
    }
    const next = items.filter((x) => itemKey(x) !== itemKey(it));
    setItems(next);
    setEditingItem(null);
    if (await saveScopedRegexes(it.scope, next)) {
      if (it.scope === 'global') pruneGlobalRegexGroups([it.id]);
      toast('success', `已删除正则「${it.name}」`);
    }
  };

  const requireSelection = (): boolean => {
    if (!pickedItems.length) {
      toast('info', '请先勾选至少一条正则');
      return false;
    }
    return true;
  };

  const batchSetEnabled = async (enabled: boolean) => {
    if (!requireSelection() || batchBusy) return;
    setBatchBusy(true);
    try {
      const changed = pickedItems.filter((it) => it.enabled !== enabled);
      if (!changed.length) return;
      const next = items.map((it) => (pickedSet.has(itemKey(it)) ? { ...it, enabled } : it));
      const scopes = changed.map((it) => it.scope);
      if (!await saveRegexBatch(scopes, next, (sc) =>
        changed.some((it) => it.scope === sc && regexAffectsDisplay(it)))) return;
      setItems(next);
      toast('success', `已批量${enabled ? '启用' : '关闭'} ${pickedItems.length} 条正则`);
    } finally {
      setBatchBusy(false);
    }
  };

  const batchDelete = async () => {
    if (!requireSelection() || batchBusy) return;
    const preview =
      pickedItems.length <= 5
        ? pickedItems.map((t) => `「${t.name}」`).join('、')
        : `${pickedItems.slice(0, 5).map((t) => `「${t.name}」`).join('、')} 等 ${pickedItems.length} 条`;
    const hasGlobal = pickedGlobalItems.length > 0;
    const note = hasGlobal
      ? `${preview}。其中全局正则删除前会自动备份并支持 15 秒内撤销。`
      : `将从所属范围移除：${preview}`;
    if (!(await confirmText(`批量删除 ${pickedItems.length} 条正则？`, note, '确认删除'))) return;

    setBatchBusy(true);
    try {
      const remaining = items.filter((it) => !pickedSet.has(itemKey(it)));
      let globalHandledByTrash = false;
      if (pickedGlobalItems.length > 0) {
        const gIds = pickedGlobalItems.map((x) => x.id);
        const trashed = await trash('regex', gIds);
        if (trashed > 0) {
          pruneGlobalRegexGroups(gIds);
          globalHandledByTrash = true;
        }
      }
      const otherScopes = [...new Set(pickedItems.map((t) => t.scope))].filter(
        (sc) => !(sc === 'global' && globalHandledByTrash),
      );
      if (!await saveRegexBatch(otherScopes, remaining)) {
        regexHubTick.value++;
        return;
      }
      if (otherScopes.includes('global')) pruneGlobalRegexGroups(pickedGlobalItems.map((x) => x.id));
      setItems(remaining);
      setPickedKeys([]);
      setEditingItem(null);
      if (otherScopes.length > 0 || !globalHandledByTrash) {
        toast('success', `已删除 ${pickedItems.length} 条正则`);
      }
      if (!otherScopes.length) regexHubTick.value++;
    } finally {
      setBatchBusy(false);
    }
  };

  const enabledTotal = items.filter(section).length;
  const groupTriggerLabel =
    groupFilter === 'ALL' ? '全部' : groupFilter === UNGROUPED_KEY ? '未分组' : groupFilter;

  const renderRow = (it: UnifiedRegexItem) => {
    const key = itemKey(it);
    const change = feedback.rows.get(key);
    const picked = pickedSet.has(key);
    const sameScope = batchMode ? items.filter((x) => x.scope === it.scope) : [];
    const scopeIdx = sameScope.findIndex((x) => x.id === it.id);
    return (
      <div key={key} ref={local || globalOnly || it.scope !== 'global' ? undefined : drawerRowRef('regex', 'global', '', it.id)} class={`stm-rsp-row ${it.enabled ? '' : 'dim'} ${change?.leaving ? 'is-leaving' : ''}`}>
        {batchMode && (
          <RspBatchCheck checked={picked} label={`勾选 ${it.name}`} onChange={() => togglePick(key)} />
        )}
        <div
          class="stm-rsp-row-main"
          onClick={() => {
            if (batchMode) togglePick(key);
            else setEditingItem(it);
          }}
        >
          <div class="stm-rsp-row-top">
            <span class={`stm-rsp-scope-badge ${it.scope}`}>{SCOPE_BADGE[it.scope]}</span>
            <span class="stm-rsp-row-title">{it.name}</span>
            {it.scope === 'global' && it.group && <span class="stm-rsp-grp-tag">{it.group}</span>}
          </div>
        </div>
        {batchMode ? (
          <span class="stm-rsp-sort-pair">
            <button data-stn-intent="move" data-stn-part="icon" data-stn-action="tool"
              type="button"
              class="stm-rsp-sort-btn"
              aria-label="上移"
              disabled={batchBusy || scopeIdx <= 0}
              onClick={() => void moveWithinScope(it, -1)}
            >
              ↑
            </button>
            <button data-stn-intent="move" data-stn-part="icon" data-stn-action="tool"
              type="button"
              class="stm-rsp-sort-btn"
              aria-label="下移"
              disabled={batchBusy || scopeIdx < 0 || scopeIdx >= sameScope.length - 1}
              onClick={() => void moveWithinScope(it, 1)}
            >
              ↓
            </button>
          </span>
        ) : (
          <Toggle checked={change?.checked ?? it.enabled} onChange={(on) => void toggleOne(it, on)} title={`开 / 关「${it.name}」`} />
        )}
      </div>
    );
  };

  return (
    <>
      <section data-stn-part="card" class="stm-rsp-card">
        <div class="stm-rsp-card-head">
          <div class="stm-rsp-card-title">
            <strong>正则规则</strong>
          </div>
          <div data-stn-part="tools" class="stm-rsp-head-acts">
            <RspSearchBtn
              active={searchOpen || Boolean(q)}
              title="搜索正则"
              onClick={() => {
                if (searchOpen && !q) setSearchOpen(false);
                else setSearchOpen((v) => !v);
              }}
            />
            <button data-stn-intent="organize"
              type="button"
              class={`stm-rsp-btn ${batchMode ? 'primary' : 'soft'}`}
              disabled={loading || !items.length}
              onClick={() => {
                setBatchMode((v) => !v);
                setPickedKeys([]);
              }}
            >
              {batchMode ? '完成' : '整理'}
            </button>
            <RuleImportButton kind="正则" targets={importTargets}
              disabled={loading || loadError || batchBusy || feedback.rows.size > 0} />
            <button data-stn-intent="create"
              type="button"
              class="stm-rsp-btn primary"
              disabled={loading || loadError}
              onClick={() => void createNew()}
            >
              ＋ 新建
            </button>
          </div>
        </div>

        <div class="stm-rsp-card-meta-row">
          <span class="stm-rsp-muted-sm">启用 {enabledTotal} / {items.length}</span>
          {!local && <button type="button" class="stm-rsp-link-btn" onClick={() => openNativeExtensionSection('.regex_settings')}>
            原生正则面板 ↗
          </button>}
        </div>

        {(searchOpen || Boolean(q)) && (
          <RspExpandableSearch
            value={q}
            onSearch={(v) => {
              setQ(v);
              setLimit(REGEX_PAGE_SIZE);
            }}
            placeholder="搜索正则名称、分组或表达式…"
            focusOnMount={searchOpen && !q}
          />
        )}

        <div class="stm-rsp-filter-row">
          <div data-stn-part="segments" class="stm-rsp-scope-seg" role="tablist" aria-label="正则来源筛选">
            {SCOPE_TABS.filter(tab => !globalOnly || tab.id === 'global').map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={scope === tab.id}
                class={scope === tab.id ? 'on' : ''}
                onClick={() => {
                  setScope(tab.id);
                  if (tab.id === 'preset' || tab.id === 'character') setGroupFilter('ALL');
                  setLimit(REGEX_PAGE_SIZE);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {showGroupFilter && (
            <button data-stn-part="filter"
              type="button"
              class={`stm-rsp-grp-trigger ${groupFilter !== 'ALL' ? 'on' : ''}`}
              onClick={() => setGroupPickerOpen(true)}
            >
              <span>{groupFilter === 'ALL' ? '分组' : groupTriggerLabel}</span>
              <RspChevron size={12} />
            </button>
          )}
        </div>

        {batchMode && (
          <div data-stn-part="tools" data-stn-frame="none" class="stm-rsp-batch-top">
            <span>已选 {pickedItems.length} 条</span>
            <button type="button" class="stm-rsp-link-btn" disabled={batchBusy || !shown.length} onClick={()=>toggleSectionPick(shown)}>
              {isSectionAllPicked(shown)?'取消全选':groupFilter==='ALL'?'全选当前':'全选本组'}
            </button>
            <div data-stn-part="tools" class="stm-rsp-head-acts">
              <button type="button" class="stm-rsp-link-btn" onClick={() => setAutoGroupOpen(true)}>
                ✨ 一键分组
              </button>
              {pickedItems.length > 0 && (
                <button type="button" class="stm-rsp-link-btn muted" onClick={() => setPickedKeys([])}>
                  清空
                </button>
              )}
            </div>
          </div>
        )}

        {loading ? (
          <ActionFeedback tone="loading" text="正在读取全局、预设和本卡正则…" />
        ) : loadError ? (
          <ActionFeedback tone="error" text="读取正则失败" onRetry={() => { setLoadedKey(''); retry(n => n + 1); }} />
        ) : !shown.length ? (
          <div class="stm-rsp-empty">当前筛选下暂无正则规则</div>
        ) : (
          <div class="stm-rsp-sections">
            <RspStatusBar
              active
              label="运行中"
              count={activeItems.length}
              open={effectiveActiveOpen}
              onToggle={() => setActiveOpen((v) => !v)}
              batchPick={
                batchMode
                  ? {
                      allSelected: isSectionAllPicked(activeItems),
                      onToggleSelect: () => toggleSectionPick(activeItems, () => setActiveOpen(true)),
                    }
                  : undefined
              }
            />
            {effectiveActiveOpen && (
              activeItems.length ? (
                <div class="stm-rsp-list">
                  {activeItems.slice(0, limit).map(renderRow)}
                  {activeItems.length > limit && (
                    <button type="button" class="stm-rsp-btn soft stm-rsp-more-btn" onClick={() => setLimit((n) => n + REGEX_PAGE_SIZE)}>
                      显示更多运行中正则（还有 {activeItems.length - limit} 条）
                    </button>
                  )}
                </div>
              ) : (
                <div class="stm-rsp-empty compact">暂无运行中的正则</div>
              )
            )}

            <RspStatusBar
              active={false}
              label="已关闭"
              count={inactiveItems.length}
              open={effectiveInactiveOpen}
              onToggle={() => setInactiveOpen((v) => !v)}
              batchPick={
                batchMode
                  ? {
                      allSelected: isSectionAllPicked(inactiveItems),
                      onToggleSelect: () => toggleSectionPick(inactiveItems, () => setInactiveOpen(true)),
                    }
                  : undefined
              }
            />
            {effectiveInactiveOpen && (
              inactiveItems.length ? (
                <div class="stm-rsp-list">
                  {inactiveItems.slice(0, limit).map(renderRow)}
                  {inactiveItems.length > limit && (
                    <button type="button" class="stm-rsp-btn soft stm-rsp-more-btn" onClick={() => setLimit((n) => n + REGEX_PAGE_SIZE)}>
                      显示更多已关闭正则（还有 {inactiveItems.length - limit} 条）
                    </button>
                  )}
                </div>
              ) : (
                <div class="stm-rsp-empty compact">暂无已关闭的正则</div>
              )
            )}
          </div>
        )}

        {batchMode && (
          <div data-stn-part="action-dock" class="stm-rsp-batch-dock" role="toolbar" aria-label="批量操作正则">
            <button data-stn-intent="export" type="button" class="stm-rsp-btn soft" disabled={batchBusy || !pickedItems.length}
              onClick={() => void exportBatch('正则', pickedItems.map(it => ({name:it.name, groups:it.scope==='global' && it.group ? [it.group]:[], read:()=>toNativeRegexPayload(it)})))}>导出</button>
            <button type="button" class="stm-rsp-btn soft" disabled={batchBusy} onClick={() => void batchSetEnabled(true)}>
              启用
            </button>
            <button type="button" class="stm-rsp-btn soft" disabled={batchBusy} onClick={() => void batchSetEnabled(false)}>
              关闭
            </button>
            <button
              type="button"
              class="stm-rsp-btn soft"
              disabled={batchBusy}
              onClick={() => {
                if (!requireSelection()) return;
                if (!pickedGlobalItems.length) {
                  toast('info', '仅「全局」正则支持自定义分组，请至少勾选一条全局正则');
                  return;
                }
                setBatchGroupOpen(true);
              }}
            >
              改分组
            </button>
            <button
              type="button"
              class="stm-rsp-btn soft"
              disabled={batchBusy}
              onClick={() => {
                if (!requireSelection()) return;
                if (!pickedGlobalItems.length) {
                  toast('info', '仅「全局」正则支持迁移到角色卡或预设');
                  return;
                }
                setMigrateOpen(true);
              }}
            >
              迁移
            </button>
            <button data-stn-intent="delete" type="button" class="stm-rsp-btn danger" disabled={batchBusy} onClick={() => void batchDelete()}>
              删除
            </button>
          </div>
        )}
      </section>

      {groupPickerOpen && (
        <RspGroupPickerModal
          title="按分组筛选（全局正则）"
          options={groupOptions}
          selected={groupFilter}
          allOption={{ value: 'ALL', label: '全部分组', count: globalItems.length }}
          emptyOption={ungroupedGlobalCount > 0 ? { value: UNGROUPED_KEY, label: '未分组', count: ungroupedGlobalCount } : undefined}
          searchPlaceholder="搜索分组名称…"
          onSelect={(val) => {
            setGroupFilter(val);
            setLimit(REGEX_PAGE_SIZE);
          }}
          onClose={() => setGroupPickerOpen(false)}
        />
      )}

      {batchGroupOpen && (
        <RspGroupPickerModal
          title={`为 ${pickedGlobalItems.length} 条全局正则设置分组`}
          options={groupOptions}
          selected=""
          emptyOption={{ value: '', label: '清除分组（移回未分组）' }}
          allowCreate
          createPlaceholder="搜索已有分组或输入新分组名…"
          onSelect={(val) => {
            setRegexGroupsBatch(pickedGlobalItems.map((x) => ({ id: x.id, group: val })));
            toast('success', val ? `已将 ${pickedGlobalItems.length} 条全局正则归入「${val}」` : `已清除 ${pickedGlobalItems.length} 条正则的分组`);
          }}
          onClose={() => setBatchGroupOpen(false)}
        />
      )}

      {autoGroupOpen && (
        <AutoGroupPreviewModal
          globalItems={globalItems}
          onApply={(entries) => {
            if (!entries.length) return;
            setRegexGroupsBatch(entries);
            toast('success', `已自动归类 ${entries.length} 条全局正则`);
          }}
          onClose={() => setAutoGroupOpen(false)}
        />
      )}

      {migrateOpen && (
        <MigrateTargetModal
          count={pickedGlobalItems.length}
          onPick={(to) => {
            void (async () => {
              setBatchBusy(true);
              try {
                await moveRegex(pickedGlobalItems.map((it) => ({ id: it.id, to })));
                pruneGlobalRegexGroups(pickedGlobalItems.map((it) => it.id));
                setPickedKeys([]);
                regexHubTick.value++;
              } finally {
                setBatchBusy(false);
              }
            })();
          }}
          onClose={() => setMigrateOpen(false)}
        />
      )}

      {editingItem && (
        <RegexEditModal
          item={editingItem}
          existingGroups={groupOptions}
          onSave={async (nextItem) => {
            const next = items.map((x) => (itemKey(x) === itemKey(nextItem) ? nextItem : x));
            if (nextItem.scope === 'global') setRegexLocalGroup('global', nextItem.id, nextItem.group);
            setItems(next);
            if (await saveScopedRegexes(nextItem.scope, next)) {
              setEditingItem(null);
              toast('success', `已保存正则「${nextItem.name}」`);
            }
          }}
          onDuplicate={async (src) => {
            const id = newRegexId();
            const copy: UnifiedRegexItem = { ...src, id, name: `${src.name}（副本）` };
            if (copy.scope === 'global' && copy.group) setRegexLocalGroup('global', id, copy.group);
            const next = [copy, ...items];
            setItems(next);
            if (await saveScopedRegexes(copy.scope, next)) {
              setEditingItem(null);
              toast('success', '已复制正则规则');
            }
          }}
          onDelete={deleteSingle}
          onClose={() => setEditingItem(null)}
        />
      )}
    </>
  );
}
