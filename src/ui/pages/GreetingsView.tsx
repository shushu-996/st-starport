import { SearchField } from '../SearchField';
import { CardLocalNav, confirmDiscard, registerCardLocalGuard } from './CardLocalNav';
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { buildGreetingPreviewText, serializeGreetingMetaAndBody } from '../../core/greetings';
import { matchSearch } from '../../core/text';
import { statusTick } from '../../shell/EnvStatus';
import { askText, toast, confirmText, currentCharacter } from '../../st/st';
import {
  activeGreetingSwipeId,
  greetingsTick,
  jumpToGreetingSwipe,
  loadCurrentGreetings,
  saveCharacterGreetings,
  type GreetingItem,
} from '../../tools/studio/greetings';
import { ActionFeedback, Empty } from '../common';

export function GreetingsView() {
  void statusTick.value;
  void greetingsTick.value;
  const char = currentCharacter();
  if (!char) {
    return (
      <div class="stn-page">
        <Empty>请先进入一张单人角色卡对话，即可在此浏览、瞬切或编辑全部开场白。</Empty>
      </div>
    );
  }

  // 换角色时换一份编辑状态，上一张卡的异步读取/保存不会落到新卡上。
  const avatar = String(char.avatar ?? '');
  return <GreetingEditor key={avatar} avatar={avatar} />;
}

function GreetingEditor({ avatar }: { avatar: string }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [jumping, setJumping] = useState<number | null>(null);
  const [items, setItems] = useState<GreetingItem[]>([]);
  const [q, setQ] = useState('');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  const reload = async () => {
    setLoading(true);
    try {
      const res = await loadCurrentGreetings();
      if (res.avatar === avatar) setItems(res.items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void reload(); }, [avatar]);

  const added = useRef(false);
  const editor = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!added.current) return;
    added.current = false;
    editor.current?.scrollIntoView({ block: 'start' });
  }, [expandedIdx]);

  const activeSwipe = activeGreetingSwipeId();
  const dirty = items.some((x) => x.modified);
  const latestItems = useRef(items);
  latestItems.current = items;
  const local = useContext(CardLocalNav);
  useLayoutEffect(() => {
    if (!local || (!dirty && !saving)) return;
    return registerCardLocalGuard(() => !saving && confirmDiscard('开场白'));
  }, [local, dirty, saving, items]);

  const groups = useMemo(() => {
    const map = new Map<string, number>();
    let ungrouped = 0;
    for (const it of items) {
      if (it.group) map.set(it.group, (map.get(it.group) ?? 0) + 1);
      else ungrouped++;
    }
    return { list: [...map.entries()], ungrouped };
  }, [items]);

  const filtered = useMemo(() => items.filter((it) => {
    if (groupFilter !== 'ALL') {
      if (groupFilter === '__NONE__' && it.group) return false;
      if (groupFilter !== '__NONE__' && it.group !== groupFilter) return false;
    }
    if (q.trim() && !matchSearch(q, `#${it.index + 1}`, it.title, it.group, it.desc, it.body)) return false;
    return true;
  }), [items, groupFilter, q]);

  const patchItem = (idx: number, patch: Partial<GreetingItem>) => {
    setItems((prev) => prev.map((it) => (it.index === idx ? { ...it, ...patch, modified: true } : it)));
  };

  const appendItem = (item: GreetingItem) => {
    added.current = true;
    setQ('');
    setItems([...items, item]);
    setExpandedIdx(item.index);
  };

  const addGreeting = () => {
    const nextIdx = items.length;
    const created: GreetingItem = {
      index: nextIdx,
      raw: '',
      title: `新开场白 #${nextIdx + 1}`,
      desc: '',
      group: groupFilter !== 'ALL' && groupFilter !== '__NONE__' ? groupFilter : '',
      body: '',
      modified: true,
    };
    appendItem(created);
  };

  const duplicateItem = (it: GreetingItem) => {
    const copy: GreetingItem = {
      ...it,
      index: items.length,
      title: it.title ? `${it.title}（副本）` : `开场白 #${items.length + 1}`,
      modified: true,
    };
    appendItem(copy);
  };

  const removeItem = async (it: GreetingItem) => {
    if (items.length <= 1) return;
    const ok = await confirmText(
      `删除第 #${it.index + 1} 条开场白？`,
      '删除后需点击顶部「保存修改」写入角色卡。',
      '移除',
    );
    if (!ok) return;
    const next = items
      .filter((x) => x.index !== it.index)
      .map((x, idx) => ({ ...x, index: idx, modified: true }));
    if (!next.some(x => x.group === groupFilter)) setGroupFilter('ALL');
    setItems(next);
    setExpandedIdx(null);
  };

  const selectedCount = groups.list.find(([name]) => name === groupFilter)?.[1] ?? 0;
  const manageGroup = async (action: 'rename' | 'clear' | 'delete') => {
    if (!selectedCount || saving || loading) return;
    let next = '';
    if (action === 'rename') {
      next = (await askText('重命名分组', groupFilter, '确定'))?.trim() || '';
      if (!next || next === groupFilter) return;
      if (/^(ALL|__NONE__)$|-->|<!--|[\r\n]/.test(next)) return toast('warning', '请换一个分组名');
      if (groups.list.some(([name]) => name === next)) return toast('warning', '已有同名分组');
    } else {
      const remove = action === 'delete';
      if (remove && selectedCount === items.length) return;
      const warning = remove && items[0]?.group === groupFilter ? '首条剩余内容将成为主开场白。' : '';
      if (!await confirmText(remove ? '删除整组开场白？' : '解散分组？',
        '「' + groupFilter + '」全部 ' + selectedCount + ' 条' + (remove ? '都将删除。' : '将移到未分组，保留正文。') +
        warning + '点击「保存修改」后生效。', remove ? '删除整组' : '解散')) return;
    }
    setItems(action === 'delete'
      ? items.filter(it => it.group !== groupFilter).map((it,index) => ({ ...it, index, modified: true }))
      : items.map(it => it.group === groupFilter ? { ...it, group: next, modified: true } : it));
    setExpandedIdx(null);
    setGroupFilter(next || 'ALL');
    setQ('');
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      if (await saveCharacterGreetings(items, avatar)) {
        // 每次编辑都会生成新对象。只确认本次提交过的版本，不抹掉等待期间的新改动。
        setItems((prev) => prev.map((it, i) => it.modified && it === items[i]
          ? { ...it, raw: serializeGreetingMetaAndBody(it), modified: false }
          : it));
      }
    } finally {
      setSaving(false);
    }
  };

  const allRaws = items.map((it) => (it.modified ? serializeGreetingMetaAndBody(it) : it.raw));

  return (
    <div class="stn-page stm-greetings-page">
      <section data-stn-part="card" class="stm-detail-hero-card">
        <div class="stm-detail-hero-row">
          <div class="stm-detail-hero-title">
            <h2>开场白导航</h2>
            <span class="stm-count-pill">{items.length} 条</span>
            {activeSwipe >= 0 && <span class="stm-count-pill accent">当前 #{activeSwipe + 1}</span>}
          </div>
          <div class="stm-detail-hero-acts">
            <button data-stn-intent="refresh" type="button" class="stm-ghost-pill" disabled={loading || saving} onClick={async e => {
              const button = e.currentTarget;
              if (dirty && !await confirmText('刷新开场白？', '刷新会丢失未保存的修改。', '放弃并刷新', '继续编辑')) return;
              if (!button.isConnected || latestItems.current !== items || currentCharacter()?.avatar !== avatar) return;
              setGroupFilter('ALL'); setExpandedIdx(null); void reload();
            }}>
              <i class="fa-solid fa-rotate-right" aria-hidden="true" /> 刷新
            </button>
            <button data-stn-intent="create" type="button" class="stm-ghost-pill" disabled={loading} onClick={addGreeting}>
              <i class="fa-solid fa-plus" aria-hidden="true" /> 新建
            </button>
            {dirty && (
              <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={saving || loading} onClick={() => void saveAll()}>
                <i class="fa-solid fa-floppy-disk" aria-hidden="true" /> {saving ? '保存中…' : '保存修改'}
              </button>
            )}
          </div>
        </div>
        <label data-stn-part="search-box" class="stn-search stm-studio-search">
          <i class="fa-solid fa-magnifying-glass" />
          <SearchField type="search"
            placeholder="搜索开场白标题、分组、简介或正文…"
            value={q}
            onSearch={setQ}
          />
        </label>
        {groups.list.length > 0 && (
          <div class="stm-folder-pills">
            <button type="button" class={`stm-pill ${groupFilter === 'ALL' ? 'active' : ''}`} onClick={() => setGroupFilter('ALL')}>
              全部 ({items.length})
            </button>
            {groups.list.map(([g, cnt]) => (
              <button key={g} type="button" class={`stm-pill ${groupFilter === g ? 'active' : ''}`} onClick={() => setGroupFilter(g)}>
                {g} ({cnt})
              </button>
            ))}
            {groups.ungrouped > 0 && (
              <button type="button" class={`stm-pill ${groupFilter === '__NONE__' ? 'active' : ''}`} onClick={() => setGroupFilter('__NONE__')}>
                未分组 ({groups.ungrouped})
              </button>
            )}
          </div>
        )}
        {selectedCount > 0 && groupFilter !== 'ALL' && groupFilter !== '__NONE__' && (
          <fieldset class="stm-group-tools" disabled={saving || loading}>
            <legend>整组 · {selectedCount} 条</legend>
            <button data-stn-intent="rename" type="button" onClick={() => void manageGroup('rename')}>重命名</button>
            <button type="button" onClick={() => void manageGroup('clear')}>解散分组</button>
            <button data-stn-intent="delete" type="button" disabled={selectedCount === items.length} title="至少保留一条开场白"
              onClick={() => void manageGroup('delete')}>删除整组</button>
          </fieldset>
        )}
      </section>

      {loading ? (
        <ActionFeedback tone="loading" text="正在读取开场白…" />
      ) : !filtered.length ? (
        <Empty>没有匹配的开场白。</Empty>
      ) : (
        <div class="stm-greet-list">
          {filtered.map((it) => {
            const isNow = activeSwipe === it.index;
            const open = expandedIdx === it.index;
            const heading = it.title || (it.index === 0 ? '主开场白' : `备选开场白 #${it.index + 1}`);
            return (
              <article key={it.index} ref={open ? editor : null} data-stn-frame="card" class={`stm-greet-card ${isNow ? 'is-now' : ''} ${open ? 'is-open' : ''}`}>
                <div class="stm-greet-head" onClick={() => setExpandedIdx(open ? null : it.index)}>
                  <div class="stm-greet-main">
                    <div class="stm-greet-title-row">
                      <span class="stm-greet-idx">#{it.index + 1}</span>
                      <b class="stm-greet-title">{heading}</b>
                      {it.group && <span data-stn-part="badge" class="stm-greet-grp">{it.group}</span>}
                      {isNow && <span class="stm-greet-now">当前</span>}
                      {it.modified && <span class="stm-greet-dirty">未保存</span>}
                    </div>
                    {!open && <p class="stm-greet-preview">{buildGreetingPreviewText(it, 96)}</p>}
                  </div>
                  <div class="stm-greet-acts" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      class={`stm-ghost-pill ${isNow ? '' : 'primary'}`}
                      disabled={jumping !== null}
                      onClick={async () => {
                        setJumping(it.index);
                        try { await jumpToGreetingSwipe(it.index, allRaws); } finally { setJumping(null); }
                      }}
                    >
                      {jumping === it.index ? '跳转…' : isNow ? '重刷' : '跳转'}
                    </button>
                  </div>
                </div>

                {open && (
                  <div class="stm-greet-editor">
                    <div class="stm-greet-meta-grid">
                      <label class="stn-field">
                        <span class="stn-field-label">标题 (title)</span>
                        <input
                          class="text_pole"
                          type="text"
                          placeholder="例如：雨夜初遇"
                          value={it.title}
                          onInput={(e) => patchItem(it.index, { title: (e.currentTarget as HTMLInputElement).value })}
                        />
                      </label>
                      <label class="stn-field">
                        <span class="stn-field-label">分组 (group)</span>
                        <input
                          class="text_pole"
                          type="text"
                          placeholder="例如：主线 / IF线"
                          value={it.group}
                          onInput={(e) => patchItem(it.index, { group: (e.currentTarget as HTMLInputElement).value })}
                        />
                      </label>
                    </div>
                    <label class="stn-field">
                      <span class="stn-field-label">一句话简介 (desc，选填)</span>
                      <input
                        class="text_pole"
                        type="text"
                        placeholder="列表折叠时显示的简短导语…"
                        value={it.desc}
                        onInput={(e) => patchItem(it.index, { desc: (e.currentTarget as HTMLInputElement).value })}
                      />
                    </label>
                    <label class="stn-field">
                      <span class="stn-field-head">
                        <span class="stn-field-label">开场白正文</span>
                        <small class="stn-field-hint">{it.body.length} 字</small>
                      </span>
                      <textarea
                        class="text_pole stm-auto-textarea"
                        rows={Math.min(16, Math.max(5, it.body.split('\n').length + 1))}
                        value={it.body}
                        onInput={(e) => patchItem(it.index, { body: (e.currentTarget as HTMLTextAreaElement).value })}
                      />
                    </label>
                    <div class="stm-greet-foot">
                      <button data-stn-intent="copy" type="button" class="stm-ghost-pill" onClick={() => duplicateItem(it)}>
                        <i class="fa-solid fa-copy" aria-hidden="true" /> 复制成新条
                      </button>
                      {items.length > 1 && (
                        <button data-stn-intent="delete" type="button" class="stm-ghost-pill danger" onClick={() => void removeItem(it)}>
                          <i class="fa-solid fa-trash-can" aria-hidden="true" /> 删除此条
                        </button>
                      )}
                      <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={saving || loading} onClick={() => void saveAll()}>
                        {saving ? '保存中…' : '保存到角色卡'}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
