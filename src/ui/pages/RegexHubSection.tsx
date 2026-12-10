import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { searchKey } from '../../core/text';
import { confirmText, currentCharacter, toast } from '../../st/st';
import { envReport } from '../../tools/env/env';
import { archiveVersion } from '../../tools/cards/cards';
import {
  loadAllScopedRegexes,
  regexHubTick,
  saveScopedRegexes,
  setRegexLocalGroup,
  type RegexScope,
  type UnifiedRegexItem,
} from '../../tools/studio/regexHub';
import { Empty } from '../common';
import { requestedRegex } from '../views';

const SCOPE_LABELS: Record<'all' | RegexScope, string> = {
  all: '全部同屏',
  global: '全局',
  preset: '当前预设',
  character: '当前角色',
};

const REGEX_PAGE_SIZE = 30;
const searchable = new WeakMap<UnifiedRegexItem, string[]>();

function matchesRule(item: UnifiedRegexItem, query: string): boolean {
  let terms = searchable.get(item);
  if (!terms) {
    terms = [item.name, item.group, item.findRegex.slice(0, 1000), item.replaceString.slice(0, 2000)].map(searchKey);
    searchable.set(item, terms);
  }
  return terms.some((term) => term.includes(query));
}

export function RegexHubSection() {
  void regexHubTick.value;
  const char = currentCharacter();
  const [items, setItems] = useState<UnifiedRegexItem[]>([]);
  const [refresh, setRefresh] = useState(0);
  const [loadedKey, setLoadedKey] = useState('');
  const [loadError, setLoadError] = useState(false);
  const report = envReport.value;
  const loadKey = JSON.stringify([char?.avatar, report?.presetApi, report?.presetName, archiveVersion.value, refresh]);
  const loading = loadKey !== loadedKey;
  const [scope, setScope] = useState<'all' | RegexScope>('all');
  const [q, setQ] = useState('');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [limit, setLimit] = useState(REGEX_PAGE_SIZE);
  const [batchMode, setBatchMode] = useState(false);
  const [pickedKeys, setPickedKeys] = useState<string[]>([]);
  const [batchBusy, setBatchBusy] = useState(false);
  const request = requestedRegex.value;
  const revealKey = useRef<string | null>(null);
  const ruleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!request || requestedRegex.peek() !== request) return;
    revealKey.current = request.id ? `${request.scope}:${request.id}` : null;
    setScope(request.scope);
    setEditingKey(revealKey.current);
    setGroupFilter('ALL');
    setQ('');
    setLimit(REGEX_PAGE_SIZE);
    setBatchMode(false);
    setPickedKeys([]);
    requestedRegex.value = null;
  }, [request]);

  useEffect(() => {
    let active = true;
    void loadAllScopedRegexes().then(
      (next) => { if (active) { setItems(next); setLoadError(false); setLoadedKey(loadKey); } },
      () => { if (active) { setItems([]); setLoadError(true); setLoadedKey(loadKey); } },
    );
    return () => { active = false; };
  }, [loadKey]);

  const counts = useMemo(() => ({
    all: items.length,
    global: items.filter((x) => x.scope === 'global').length,
    preset: items.filter((x) => x.scope === 'preset').length,
    character: items.filter((x) => x.scope === 'character').length,
  }), [items]);

  const groups = useMemo(() => {
    const base = scope === 'all' ? items : items.filter((x) => x.scope === scope);
    return [...new Set(base.map((x) => x.group).filter(Boolean))];
  }, [items, scope]);

  const shown = useMemo(() => {
    const key = searchKey(q);
    return items.filter((it) => {
      if (scope !== 'all' && it.scope !== scope) return false;
      if (groupFilter !== 'ALL' && it.group !== groupFilter) return false;
      return !key || matchesRule(it, key);
    });
  }, [items, scope, groupFilter, q]);

  const visibleItems = shown.slice(0, limit);
  const extraRule = !batchMode && editingKey ? shown.find((it, index) => index >= limit && `${it.scope}:${it.id}` === editingKey) : undefined;
  if (extraRule) visibleItems.push(extraRule);

  useEffect(() => {
    const rule = ruleRef.current;
    if (!rule || revealKey.current !== editingKey) return;
    revealKey.current = null;
    rule.scrollIntoView({ block: 'center' });
  }, [editingKey, loading, items]);

  const pickedSet = useMemo(() => new Set(pickedKeys), [pickedKeys]);
  const allShownSelected = shown.length > 0 && shown.every((it) => pickedSet.has(`${it.scope}:${it.id}`));

  const togglePick = (uKey: string) => {
    setPickedKeys((cur) => (cur.includes(uKey) ? cur.filter((x) => x !== uKey) : [...cur, uKey]));
  };

  const batchSetEnabled = async (enabled: boolean) => {
    const targets = items.filter((it) => pickedSet.has(`${it.scope}:${it.id}`));
    if (!targets.length || batchBusy) return;
    setBatchBusy(true);
    try {
      const next = items.map((it) => (pickedSet.has(`${it.scope}:${it.id}`) ? { ...it, enabled } : it));
      setItems(next);
      const scopes = [...new Set(targets.map((t) => t.scope))];
      for (const sc of scopes) {
        await saveScopedRegexes(sc, next);
      }
      toast('success', `已批量${enabled ? '启用' : '关闭'} ${targets.length} 条正则`);
    } finally {
      setBatchBusy(false);
    }
  };

  const batchRemove = async () => {
    const targets = items.filter((it) => pickedSet.has(`${it.scope}:${it.id}`));
    if (!targets.length || batchBusy) return;
    const preview = targets.length <= 6
      ? targets.map((t) => `「${t.name}」`).join('、')
      : `${targets.slice(0, 6).map((t) => `「${t.name}」`).join('、')} 等 ${targets.length} 条`;
    if (!(await confirmText(`批量删除 ${targets.length} 条正则？`, `将从各自所属范围移除：${preview}`, '确认删除'))) return;
    setBatchBusy(true);
    try {
      const next = items.filter((it) => !pickedSet.has(`${it.scope}:${it.id}`));
      setItems(next);
      setEditingKey(null);
      const scopes = [...new Set(targets.map((t) => t.scope))];
      for (const sc of scopes) {
        await saveScopedRegexes(sc, next);
      }
      setPickedKeys([]);
      toast('success', `已批量删除 ${targets.length} 条正则规则`);
    } finally {
      setBatchBusy(false);
    }
  };

  const toggleItem = async (it: UnifiedRegexItem) => {
    const next = items.map((x) => (x.scope === it.scope && x.id === it.id ? { ...x, enabled: !x.enabled } : x));
    setItems(next);
    await saveScopedRegexes(it.scope, next);
  };

  const createNew = async () => {
    const targetScope: RegexScope = scope === 'all' ? 'global' : scope;
    if (targetScope === 'character' && !char) {
      toast('warning', '当前未打开角色卡，无法新建角色局部正则');
      return;
    }
    const id = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : `rx_${Date.now().toString(36)}`;
    const created: UnifiedRegexItem = {
      id,
      name: '新正则规则',
      findRegex: '',
      replaceString: '',
      enabled: true,
      scope: targetScope,
      group: groupFilter !== 'ALL' ? groupFilter : '',
      raw: {},
    };
    const next = [created, ...items];
    setItems(next);
    setEditingKey(`${targetScope}:${id}`);
    await saveScopedRegexes(targetScope, next);
    toast('success', `已在「${SCOPE_LABELS[targetScope]}」新建正则`);
  };

  const duplicateItem = async (it: UnifiedRegexItem) => {
    const id = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : `rx_${Date.now().toString(36)}`;
    const copy: UnifiedRegexItem = {
      ...it,
      id,
      name: `${it.name}（副本）`,
    };
    if (it.group) setRegexLocalGroup(it.scope, id, it.group);
    const next = [copy, ...items];
    setItems(next);
    await saveScopedRegexes(it.scope, next);
    toast('success', '已复制正则规则');
  };

  const removeItem = async (it: UnifiedRegexItem) => {
    if (!await confirmText(`删除正则「${it.name}」？`, `将从「${SCOPE_LABELS[it.scope]}」中移除此规则。`, '删除')) return;
    const next = items.filter((x) => !(x.scope === it.scope && x.id === it.id));
    setItems(next);
    setEditingKey(null);
    await saveScopedRegexes(it.scope, next);
  };

  const saveEdited = async (it: UnifiedRegexItem) => {
    setRegexLocalGroup(it.scope, it.id, it.group);
    await saveScopedRegexes(it.scope, items);
    setEditingKey(null);
    toast('success', `已保存正则「${it.name}」`);
  };

  return (
    <section class="stm-detail-hero-card stm-regex-hub">
      <div class="stm-detail-hero-row">
        <div class="stm-detail-hero-title">
          <h2>同屏正则快切台</h2>
          <span class="stm-count-pill">启用 {items.filter((x) => x.enabled).length} / {items.length}</span>
        </div>
        <div class="stm-detail-hero-acts">
          {!loading && shown.length > 0 && (
            <button
              type="button"
              class={`stm-ghost-pill ${batchMode ? 'primary' : ''}`}
              onClick={() => {
                setBatchMode(!batchMode);
                setPickedKeys([]);
                setEditingKey(null);
              }}
            >
              <i class={`fa-solid ${batchMode ? 'fa-check' : 'fa-list-check'}`} aria-hidden="true" /> {batchMode ? '完成管理' : '批量管理'}
            </button>
          )}
          <button type="button" class="stm-ghost-pill" disabled={loading} onClick={() => setRefresh((n) => n + 1)}>
            <i class="fa-solid fa-rotate-right" aria-hidden="true" /> 刷新
          </button>
          <button type="button" class="stm-ghost-pill primary" disabled={loading || loadError} onClick={() => void createNew()}>
            <i class="fa-solid fa-plus" aria-hidden="true" /> 新建正则
          </button>
        </div>
      </div>

      {batchMode && (
        <div class="stn-selbar" role="toolbar" aria-label="批量操作正则" style={{ marginBottom: '6px' }}>
          <button
            type="button"
            class="stn-btn stn-btn-small"
            disabled={!shown.length || batchBusy}
            onClick={() => setPickedKeys(allShownSelected ? [] : shown.map((it) => `${it.scope}:${it.id}`))}
          >
            {allShownSelected ? '取消全选' : `全选当前 (${shown.length})`}
          </button>
          <span class="stn-org-count">已选 {pickedKeys.length} 条</span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button type="button" class="stn-btn stn-btn-small" disabled={!pickedKeys.length || batchBusy} onClick={() => void batchSetEnabled(true)}>
              批量启用
            </button>
            <button type="button" class="stn-btn stn-btn-small" disabled={!pickedKeys.length || batchBusy} onClick={() => void batchSetEnabled(false)}>
              批量关闭
            </button>
            <button type="button" class="stn-btn stn-btn-small stn-btn-danger" disabled={!pickedKeys.length || batchBusy} onClick={() => void batchRemove()}>
              {batchBusy ? '处理中…' : `删除${pickedKeys.length ? ` (${pickedKeys.length})` : ''}`}
            </button>
          </div>
        </div>
      )}

      <div class="stm-folder-pills">
        {(['all', 'global', 'preset', 'character'] as const).map((sc) => (
          <button
            key={sc}
            type="button"
            class={`stm-pill ${scope === sc ? 'active' : ''}`}
            onClick={() => { setScope(sc); setGroupFilter('ALL'); setLimit(REGEX_PAGE_SIZE); }}
          >
            {SCOPE_LABELS[sc]} ({counts[sc]})
          </button>
        ))}
      </div>

      <label class="stn-search stm-studio-search">
        <i class="fa-solid fa-magnifying-glass" />
        <input
          type="search"
          placeholder="搜索正则名称、分组、查找表达式或替换文本…"
          value={q}
          onInput={(e) => { setQ(e.currentTarget.value); setLimit(REGEX_PAGE_SIZE); }}
        />
      </label>

      {groups.length > 0 && (
        <div class="stm-folder-pills">
          <button type="button" class={`stm-pill ${groupFilter === 'ALL' ? 'active' : ''}`} onClick={() => { setGroupFilter('ALL'); setLimit(REGEX_PAGE_SIZE); }}>
            全部分组
          </button>
          {groups.map((g) => (
            <button key={g} type="button" class={`stm-pill ${groupFilter === g ? 'active' : ''}`} onClick={() => { setGroupFilter(g); setLimit(REGEX_PAGE_SIZE); }}>
              <i class="fa-solid fa-folder" aria-hidden="true" /> {g}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <Empty>正在读取全局 / 预设 / 本卡正则…</Empty>
      ) : loadError ? (
        <Empty>读取正则失败，可以点「刷新」重试。</Empty>
      ) : !shown.length ? (
        <Empty>当前筛选下暂无正则规则。</Empty>
      ) : (
        <div class="stm-regex-list">
          {visibleItems.map((it) => {
            const uKey = `${it.scope}:${it.id}`;
            const open = !batchMode && editingKey === uKey;
            const picked = pickedSet.has(uKey);
            return (
              <div key={uKey} ref={open ? ruleRef : undefined} class={`stm-regex-card ${it.enabled ? 'is-on' : 'is-off'}`}>
                <div
                  class="stm-regex-row"
                  onClick={() => {
                    if (batchMode) togglePick(uKey);
                    else setEditingKey(open ? null : uKey);
                  }}
                >
                  <div class="stm-regex-main">
                    {batchMode && (
                      <input
                        type="checkbox"
                        class="stn-cb"
                        checked={picked}
                        aria-label={`勾选 ${it.name}`}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => togglePick(uKey)}
                      />
                    )}
                    <span class={`stm-scope-tag ${it.scope}`}>{SCOPE_LABELS[it.scope]}</span>
                    <b class="stm-regex-name">{it.name}</b>
                    {it.group && <span class="stm-greet-grp">{it.group}</span>}
                  </div>
                  <div class="stm-greet-acts" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      class="stn-cb"
                      checked={it.enabled}
                      aria-label={`启用 ${it.name}`}
                      onChange={() => void toggleItem(it)}
                    />
                  </div>
                </div>

                {open && (
                  <div class="stm-greet-editor">
                    <div class="stm-greet-meta-grid">
                      <label class="stn-field">
                        <span class="stn-field-label">规则名称</span>
                        <input
                          class="text_pole"
                          type="text"
                          value={it.name}
                          onInput={(e) => {
                            const v = (e.currentTarget as HTMLInputElement).value;
                            setItems((prev) => prev.map((x) => (x === it ? { ...x, name: v } : x)));
                          }}
                        />
                      </label>
                      <label class="stn-field">
                        <span class="stn-field-label">本地分组标签（不改酒馆原顺序）</span>
                        <input
                          class="text_pole"
                          type="text"
                          placeholder="如：状态栏 / 排版清理"
                          value={it.group}
                          onInput={(e) => {
                            const v = (e.currentTarget as HTMLInputElement).value;
                            setItems((prev) => prev.map((x) => (x === it ? { ...x, group: v } : x)));
                          }}
                        />
                      </label>
                    </div>
                    <label class="stn-field">
                      <span class="stn-field-label">查找正则 (findRegex)</span>
                      <textarea
                        class="text_pole stm-mono-area"
                        rows={3}
                        value={it.findRegex}
                        onInput={(e) => {
                          const v = (e.currentTarget as HTMLTextAreaElement).value;
                          setItems((prev) => prev.map((x) => (x === it ? { ...x, findRegex: v } : x)));
                        }}
                      />
                    </label>
                    <label class="stn-field">
                      <span class="stn-field-label">替换为 (replaceString)</span>
                      <textarea
                        class="text_pole stm-mono-area"
                        rows={4}
                        value={it.replaceString}
                        onInput={(e) => {
                          const v = (e.currentTarget as HTMLTextAreaElement).value;
                          setItems((prev) => prev.map((x) => (x === it ? { ...x, replaceString: v } : x)));
                        }}
                      />
                    </label>
                    <div class="stm-greet-foot">
                      <button type="button" class="stm-ghost-pill" onClick={() => void duplicateItem(it)}>
                        <i class="fa-solid fa-copy" aria-hidden="true" /> 复制
                      </button>
                      <button type="button" class="stm-ghost-pill danger" onClick={() => void removeItem(it)}>
                        <i class="fa-solid fa-trash-can" aria-hidden="true" /> 删除
                      </button>
                      <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => void saveEdited(it)}>
                        保存规则
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {visibleItems.length < shown.length && (
            <button type="button" class="stn-btn stn-btn-small" style={{ alignSelf: 'center', marginTop: '6px' }} onClick={() => setLimit((n) => n + REGEX_PAGE_SIZE)}>
              显示更多（还有 {shown.length - visibleItems.length} 条）
            </button>
          )}
        </div>
      )}
    </section>
  );
}
