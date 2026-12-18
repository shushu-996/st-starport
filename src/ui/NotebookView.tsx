import { RspGroupPickerModal } from './pages/rspShared';
import { GroupRail } from './GroupRail';
import { SearchField } from './SearchField';
/**
 * 星港手账视图（同时挂载在右侧聊天工具箱「手账」与星航台「手账」）：
 * - 📝 小剧场备忘：分组管理小剧场剧本、常用指令、剧情灵感；可选绑定当前角色卡；一键填入聊天输入框、全屏舒适编辑；
 * - ⭐ 金句摘录：收集在聊天正文划选「★ 摘录」的金句段落；支持按角色筛选、补充批注、跳回原楼层与导出高清语录分享卡。
 */
import { createPortal } from 'preact/compat';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  DEFAULT_MEMO_GROUPS,
  filterMemos,
  filterQuotes,
  type MemoItem,
  type MemoScopeFilter,
  type QuoteMarkItem,
} from '../core/notebook';
import { askText, confirmText, ctx, currentCharacter, toast } from '../st/st';
import {
  addCustomMemoGroup,
  addQuoteMark,
  copyTextToClipboard,
  deleteMemo,
  deleteQuoteMark,
  exportNotebookJson,
  exportQuoteCardPng,
  importNotebookJsonText,
  insertMemoIntoChatInput,
  jumpToQuoteFloor,
  listAllMemoGroups,
  listMemos,
  listQuoteMarks,
  notebookSubTab,
  notebookTick,
  removeCustomMemoGroup,
  toggleMemoPinned,
  updateQuoteMark,
  upsertMemo,
  type NotebookSubTab,
} from '../tools/notebook';
import { Toggle } from './common';

function MemoEditorModal({
  initial,
  defaultGroup,
  currentCard,
  groups,
  onClose,
}: {
  initial?: MemoItem | null;
  defaultGroup: string;
  currentCard: { avatar: string; name: string } | null;
  groups: string[];
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [content, setContent] = useState(initial?.content ?? '');
  const [group, setGroup] = useState(initial?.group ?? (defaultGroup !== 'all' ? defaultGroup : DEFAULT_MEMO_GROUPS[0]));
  const [customGroup, setCustomGroup] = useState('');
  const [pickingGroup, setPickingGroup] = useState(false);
  const [useCustomGroup, setUseCustomGroup] = useState(false);
  const [bindCurrentCard, setBindCurrentCard] = useState(() => {
    if (initial) return Boolean(initial.cardAvatar);
    return false;
  });
  const [pinned, setPinned] = useState(Boolean(initial?.pinned));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (pickingGroup) setPickingGroup(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose, pickingGroup]);

  const boundAvatar = bindCurrentCard
    ? (currentCard?.avatar || initial?.cardAvatar || '')
    : '';
  const boundName = bindCurrentCard
    ? (currentCard?.avatar === boundAvatar ? currentCard.name : (initial?.cardName || currentCard?.name || '绑定角色'))
    : '';

  const canSave = Boolean(content.trim() || title.trim());

  const handleSave = (andInsertMode?: 'append' | 'replace') => {
    if (!canSave) {
      toast('warning', '请先填写备忘标题或正文内容');
      return;
    }
    const finalGroup = useCustomGroup && customGroup.trim() ? customGroup.trim() : group;
    const saved = upsertMemo({
      id: initial?.id,
      title,
      content,
      group: finalGroup,
      cardAvatar: boundAvatar,
      cardName: boundName,
      pinned,
    });
    onClose();
    if (andInsertMode) {
      insertMemoIntoChatInput(saved.content || saved.title, andInsertMode);
    } else {
      toast('success', initial ? '已更新备忘' : '已保存新备忘');
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div data-stn-part="overlay" class="stn-scope stm-nb-modal-backdrop" onClick={onClose}>
      <div data-stn-part="dialog"
        class="stm-nb-modal"
        role="dialog"
        aria-modal="true"
        aria-label={initial ? '编辑备忘' : '新建小剧场或指令备忘'}
        onClick={(e) => e.stopPropagation()}
      >
        <div class="stm-nb-modal-head">
          <strong>{initial ? '编辑小剧场 / 备忘' : '新建小剧场 / 指令备忘'}</strong>
          <button data-stn-part="icon" type="button" class="stn-iconbtn" aria-label="关闭" onClick={onClose}>
            <i class="fa-solid fa-xmark" />
          </button>
        </div>

        <div class="stm-nb-modal-body">
          <div class="stm-nb-field-row">
            <label class="stm-nb-field">
              <span>标题（选填，留空自动取首行）</span>
              <input data-stn-part="field"
                type="text"
                class="text_pole stn-input"
                placeholder="如：雪夜平行番外 / 刷新状态栏指令…"
                value={title}
                onInput={(e) => setTitle((e.currentTarget as HTMLInputElement).value)}
              />
            </label>

            <label class="stm-nb-field stm-nb-field-group">
              <span>分类分组</span>
              {!useCustomGroup ? (
                <div class="stm-nb-group-select-row">
                  {groups.length >= 6 ? (
                    <button type="button" class="stn-btn stm-nb-pick-group" aria-haspopup="dialog" onClick={() => setPickingGroup(true)}>
                      <span>{group}</span><i class="fa-solid fa-chevron-down" />
                    </button>
                  ) : (
                    <select data-stn-part="field"
                      class="text_pole stn-select"
                      value={group}
                      onChange={(e) => setGroup((e.currentTarget as HTMLSelectElement).value)}
                    >
                      {groups.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  )}
                  <button data-stn-intent="create"
                    type="button"
                    class="stn-btn stn-btn-small"
                    title="新建自定义分组"
                    onClick={() => setUseCustomGroup(true)}
                  >
                    + 新组
                  </button>
                </div>
              ) : (
                <div class="stm-nb-group-select-row">
                  <input data-stn-part="field"
                    type="text"
                    class="text_pole stn-input"
                    placeholder="输入新分组名…"
                    value={customGroup}
                    onInput={(e) => setCustomGroup((e.currentTarget as HTMLInputElement).value)}
                  />
                  <button
                    type="button"
                    class="stn-btn stn-btn-small"
                    onClick={() => setUseCustomGroup(false)}
                  >
                    选已有
                  </button>
                </div>
              )}
            </label>
          </div>

          {pickingGroup && <RspGroupPickerModal title="选择备忘分组" selected={group}
            options={groups.map(g => ({ value:g, label:g }))} onSelect={setGroup} onClose={() => setPickingGroup(false)} />}

          <label class="stm-nb-field stm-nb-field-grow">
            <span>正文内容（小剧场提示词、OOC 导演指令或剧情大纲）</span>
            <textarea data-stn-part="field"
              class="text_pole stn-input stm-nb-textarea"
              rows={9}
              placeholder="在这里从容编写长段小剧场设定、AU 平行世界引子或常用 OOC 指令，保存后可一键填入酒馆输入框…"
              value={content}
              onInput={(e) => setContent((e.currentTarget as HTMLTextAreaElement).value)}
            />
          </label>

          <div class="stm-nb-toggles">
            {(currentCard || initial?.cardAvatar) && (
              <div class="stm-nb-toggle-item">
                <span>
                  仅绑定角色「{currentCard?.name || initial?.cardName || '指定角色'}」
                  <small>（关闭则所有角色卡通用）</small>
                </span>
                <Toggle checked={bindCurrentCard} onChange={setBindCurrentCard} />
              </div>
            )}
            <div class="stm-nb-toggle-item">
              <span>置顶此条备忘</span>
              <Toggle checked={pinned} onChange={setPinned} />
            </div>
          </div>
        </div>

        <div class="stm-nb-modal-foot">
          <button type="button" class="stn-btn stn-btn-small" onClick={onClose}>
            取消
          </button>
          <div class="stm-nb-modal-foot-right">
            <button data-stn-intent="save"
              type="button"
              class="stn-btn stn-btn-small"
              disabled={!canSave}
              title="保存并直接追加到聊天输入框"
              onClick={() => handleSave('append')}
            >
              <i class="fa-solid fa-paper-plane" /> 保存并填入输入框
            </button>
            <button data-stn-intent="save"
              type="button"
              class="stn-btn stn-btn-small stn-btn-primary"
              disabled={!canSave}
              onClick={() => handleSave()}
            >
              保存
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function ManualQuoteModal({
  defaultCharName,
  defaultAvatar,
  onClose,
}: {
  defaultCharName: string;
  defaultAvatar: string;
  onClose: () => void;
}) {
  const [text, setText] = useState('');
  const [charName, setCharName] = useState(defaultCharName || '');
  const [note, setNote] = useState('');

  const canSave = Boolean(text.trim());

  const handleSave = () => {
    if (!canSave) return;
    const c = ctx();
    const chatLen = Array.isArray(c.chat) ? c.chat.length : 0;
    addQuoteMark({
      text,
      note,
      charName: charName.trim() || defaultCharName || '摘录',
      charAvatar: charName.trim() === defaultCharName ? defaultAvatar : '',
      chatId: String(c.getCurrentChatId?.() ?? ''),
      floor: Math.max(0, chatLen - 1),
    });
    toast('success', '已添加到金句摘录本');
    onClose();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div data-stn-part="overlay" class="stn-scope stm-nb-modal-backdrop" onClick={onClose}>
      <div data-stn-part="dialog"
        class="stm-nb-modal"
        role="dialog"
        aria-modal="true"
        aria-label="手动添加金句摘录"
        onClick={(e) => e.stopPropagation()}
      >
        <div class="stm-nb-modal-head">
          <strong>手动添加金句摘录</strong>
          <button data-stn-part="icon" type="button" class="stn-iconbtn" aria-label="关闭" onClick={onClose}>
            <i class="fa-solid fa-xmark" />
          </button>
        </div>

        <div class="stm-nb-modal-body">
          <label class="stm-nb-field">
            <span>角色 / 出处名称</span>
            <input data-stn-part="field"
              type="text"
              class="text_pole stn-input"
              placeholder="角色名字…"
              value={charName}
              onInput={(e) => setCharName((e.currentTarget as HTMLInputElement).value)}
            />
          </label>

          <label class="stm-nb-field stm-nb-field-grow">
            <span>金句正文</span>
            <textarea data-stn-part="field"
              class="text_pole stn-input stm-nb-textarea"
              rows={6}
              placeholder="粘贴或输入想珍藏的台词与描写…"
              value={text}
              onInput={(e) => setText((e.currentTarget as HTMLTextAreaElement).value)}
            />
          </label>

          <label class="stm-nb-field">
            <span>随手批注（选填）</span>
            <input data-stn-part="field"
              type="text"
              class="text_pole stn-input"
              placeholder="记录当时的心情或上下文备注…"
              value={note}
              onInput={(e) => setNote((e.currentTarget as HTMLInputElement).value)}
            />
          </label>
        </div>

        <div class="stm-nb-modal-foot">
          <button type="button" class="stn-btn stn-btn-small" onClick={onClose}>取消</button>
          <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={!canSave} onClick={handleSave}>
            保存摘录
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function NotebookView({ mode = 'chat' }: { mode?: 'chat' | 'global' }) {
  void notebookTick.value;
  const subTab = notebookSubTab.value;
  const setSubTab = (t: NotebookSubTab) => { notebookSubTab.value = t; };

  const char = currentCharacter();
  const currentCard = char?.avatar ? { avatar: String(char.avatar), name: String(char.name || '当前角色') } : null;

  const allMemos = listMemos();
  const allQuotes = listQuoteMarks();
  const allGroups = listAllMemoGroups();

  const [memoQuery, setMemoQuery] = useState('');
  const [memoGroup, setMemoGroup] = useState<string>('all');
  const [memoScope, setMemoScope] = useState<MemoScopeFilter>(() =>
    mode === 'chat' && currentCard ? 'available' : 'all',
  );
  const [editingMemo, setEditingMemo] = useState<MemoItem | 'new' | null>(null);

  const [quoteQuery, setQuoteQuery] = useState('');
  const [quoteChar, setQuoteChar] = useState<string>('all');
  const [manualQuoteOpen, setManualQuoteOpen] = useState(false);
  const [exportingCardId, setExportingCardId] = useState<string | null>(null);

  const [memoPins, setMemoPins] = useState(false);
  const [quotePins, setQuotePins] = useState(false);
  const shownMemos = useMemo(
    () =>
      filterMemos(allMemos, {
        query: memoQuery,
        group: memoGroup,
        scope: currentCard ? memoScope : 'all',
        currentAvatar: currentCard?.avatar,
      }).filter(m => !memoPins || m.pinned),
    [memoPins, allMemos, memoQuery, memoGroup, memoScope, currentCard?.avatar],
  );

  const quoteChars = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of allQuotes) {
      counts.set(q.charName, (counts.get(q.charName) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [allQuotes]);

  const shownQuotes = useMemo(
    () => filterQuotes(allQuotes, { query: quoteQuery, charName: quoteChar }).filter(q => !quotePins || q.pinned),
    [quotePins, allQuotes, quoteQuery, quoteChar],
  );

  const handleAddGroup = async () => {
    const name = await askText('新建备忘分组', '', '创建');
    if (!name) return;
    const created = addCustomMemoGroup(name);
    setMemoGroup(created);
    toast('success', `已添加分组「${created}」`);
  };

  const handleDeleteCurrentGroup = async () => {
    if (memoGroup === 'all' || (DEFAULT_MEMO_GROUPS as readonly string[]).includes(memoGroup)) return;
    const ok = await confirmText(
      `移除自定义分组「${memoGroup}」？`,
      '该组下的备忘不会被删除，会自动归入「随手记」。',
      '移除分组',
    );
    if (!ok) return;
    removeCustomMemoGroup(memoGroup);
    setMemoGroup('all');
  };

  const handleDeleteMemo = async (m: MemoItem) => {
    const ok = await confirmText(`删除备忘「${m.title}」？`, '删除后不可恢复。', '删除');
    if (ok) deleteMemo(m.id);
  };

  const handleEditQuoteNote = async (q: QuoteMarkItem) => {
    const next = await askText('编辑金句批注（留空清除）', q.note ?? '', '保存批注');
    if (next === null) return;
    updateQuoteMark(q.id, { note: next });
  };

  const handleDeleteQuote = async (q: QuoteMarkItem) => {
    const preview = q.text.length > 24 ? `${q.text.slice(0, 24)}…` : q.text;
    const ok = await confirmText('删除这条金句摘录？', `「${preview}」`, '删除');
    if (ok) deleteQuoteMark(q.id);
  };

  const handleExportQuotePng = async (q: QuoteMarkItem) => {
    if (exportingCardId) return;
    setExportingCardId(q.id);
    try {
      await exportQuoteCardPng(q);
    } catch (err) {
      toast('error', `导出语录卡失败：${(err as Error)?.message || String(err)}`);
    } finally {
      setExportingCardId(null);
    }
  };

  return (
    <div class={`stm-notebook ${mode === 'global' ? 'is-global' : 'is-chat'}`}>
      <div class="stm-nb-topbar" data-stn-frame="head" data-stn-bookmark="current">
        <div data-stn-part="segments" class="stm-nb-subtabs" role="tablist" aria-label="手账分区">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'memos'}
            class={subTab === 'memos' ? 'active' : ''}
            onClick={() => setSubTab('memos')}
          >
            <i class="fa-solid fa-feather-pointed" aria-hidden="true" />
            <span>小剧场备忘</span>
            {allMemos.length > 0 && <small>{allMemos.length}</small>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'quotes'}
            class={subTab === 'quotes' ? 'active' : ''}
            onClick={() => setSubTab('quotes')}
          >
            <i class="fa-solid fa-star" aria-hidden="true" />
            <span>金句摘录</span>
            {allQuotes.length > 0 && <small>{allQuotes.length}</small>}
          </button>
        </div>

        <div class="stm-nb-top-acts">
          {subTab === 'memos' ? (
            <button data-stn-intent="create"
              type="button"
              class="stn-btn stn-btn-small stn-btn-primary"
              onClick={() => setEditingMemo('new')}
            >
              <i class="fa-solid fa-plus" /> 新建备忘
            </button>
          ) : (
            <button
              type="button"
              class="stn-btn stn-btn-small"
              onClick={() => setManualQuoteOpen(true)}
            >
              <i class="fa-solid fa-plus" /> 手动摘录
            </button>
          )}
          <NotebookBackup />
        </div>
      </div>

      {subTab === 'memos' ? (
        <div class="stm-nb-pane">
          <div class="stm-nb-filters" data-stn-frame="body">
            {currentCard && (
              <div data-stn-part="segments" class="stm-nb-scope-strip" role="group" aria-label="角色过滤">
                <button
                  type="button"
                  class={memoScope === 'available' ? 'active' : ''}
                  onClick={() => setMemoScope('available')}
                  title="显示通用备忘 + 当前角色专属备忘"
                >
                  当前可用
                </button>
                <button
                  type="button"
                  class={memoScope === 'card-only' ? 'active' : ''}
                  onClick={() => setMemoScope('card-only')}
                  title={`只看绑定给「${currentCard.name}」的备忘`}
                >
                  仅本卡
                </button>
                <button
                  type="button"
                  class={memoScope === 'all' ? 'active' : ''}
                  onClick={() => setMemoScope('all')}
                >
                  全部角色
                </button>
              </div>
            )}

            <GroupRail title="备忘分组" allLabel="全部" selected={memoGroup} onSelect={setMemoGroup}
              options={allGroups.map(g => ({ value: g, label: g }))}
              actions={<>
                <button data-stn-intent="create" data-stn-part="icon" type="button" title="新建分组" aria-label="新建分组" onClick={() => void handleAddGroup()}>
                  <i class="fa-solid fa-plus" />
                </button>
                {memoGroup !== 'all' && !(DEFAULT_MEMO_GROUPS as readonly string[]).includes(memoGroup) &&
                  <button data-stn-intent="remove" data-stn-part="icon" type="button" title="移除此组" aria-label={'移除分组' + memoGroup} onClick={() => void handleDeleteCurrentGroup()}>
                    <i class="fa-solid fa-folder-minus" />
                  </button>}
              </>} />

            <div class="stm-pin-search">
              <SearchField type="search"
              class="text_pole stn-input stm-nb-search"
              placeholder="搜索标题、正文或角色…"
              value={memoQuery}
              onSearch={setMemoQuery}
            />
              <button type="button" aria-pressed={memoPins} onClick={() => setMemoPins(!memoPins)}>
                <i class="fa-solid fa-thumbtack" aria-hidden="true" /> 只看置顶
              </button>
            </div>
          </div>

          {shownMemos.length === 0 ? (
            <div data-stn-frame="card" class="stm-nb-empty">
              <i class="fa-solid fa-feather-pointed" aria-hidden="true" />
              <p>
                {allMemos.length === 0
                  ? '还没有小剧场或指令备忘。平时常发的平行世界引子、OOC 导演指令、长段灵感都可以存在这里，点一下就能塞进聊天输入框。'
                  : '当前筛选条件下没有匹配的备忘。'}
              </p>
              {allMemos.length === 0 && (
                <button data-stn-intent="create"
                  type="button"
                  class="stn-btn stn-btn-small stn-btn-primary"
                  onClick={() => setEditingMemo('new')}
                >
                  <i class="fa-solid fa-plus" /> 写第一条备忘
                </button>
              )}
            </div>
          ) : (
            <div class="stm-nb-grid">
              {shownMemos.map((m) => (
                <article key={m.id} data-stn-frame="card" class={`stm-nb-card ${m.pinned ? 'is-pinned' : ''}`}>
                  <div class="stm-nb-card-head">
                    <div class="stm-nb-card-title">
                      {m.pinned && <i class="fa-solid fa-thumbtack stm-nb-pin" title="已置顶" />}
                      <strong>{m.title}</strong>
                    </div>
                    <div class="stm-nb-badges">
                      <span data-stn-part="badge" class="stm-nb-badge">{m.group}</span>
                      {m.cardAvatar && (
                        <span data-stn-part="badge" class="stm-nb-badge is-card" title="专属绑定角色卡">
                          {m.cardName || '专属卡'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    class="stm-nb-card-body"
                    title="点击展开编辑全文"
                    onClick={() => setEditingMemo(m)}
                  >
                    {m.content || '（无正文）'}
                  </div>

                  <div class="stm-nb-card-foot">
                    <button
                      type="button"
                      class="stn-btn stn-btn-small stn-btn-primary"
                      title="一键追加到聊天输入框"
                      onClick={() => insertMemoIntoChatInput(m.content || m.title, 'append')}
                    >
                      <i class="fa-solid fa-paper-plane" /> 填入输入框
                    </button>
                    <button data-stn-intent="copy"
                      type="button"
                      class="stn-btn stn-btn-small"
                      title="复制全文"
                      onClick={() => { void copyTextToClipboard(m.content || m.title); }}
                    >
                      <i class="fa-solid fa-copy" /> 复制
                    </button>
                    <div class="stm-nb-card-icons">
                      <button data-stn-part="icon"
                        type="button"
                        class="stn-iconbtn"
                        title={m.pinned ? '取消置顶' : '置顶'}
                        onClick={() => toggleMemoPinned(m.id)}
                      >
                        <i class="fa-solid fa-thumbtack" />
                      </button>
                      <button data-stn-part="icon"
                        type="button"
                        class="stn-iconbtn"
                        title="大窗编辑"
                        onClick={() => setEditingMemo(m)}
                      >
                        <i class="fa-solid fa-pen" />
                      </button>
                      <button data-stn-intent="delete" data-stn-part="icon"
                        type="button"
                        class="stn-iconbtn"
                        title="删除"
                        onClick={() => { void handleDeleteMemo(m); }}
                      >
                        <i class="fa-solid fa-trash-can" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div class="stm-nb-pane">
          <div class="stm-nb-filters" data-stn-frame="body">
            {quoteChars.length > 0 && (
              <GroupRail title="摘录角色" allLabel="全部角色" selected={quoteChar} onSelect={setQuoteChar}
                options={quoteChars.map(([name, count]) => ({ value: name, label: name, count }))} />
            )}

            <div class="stm-pin-search">
              <SearchField type="search"
              class="text_pole stn-input stm-nb-search"
              placeholder="搜索摘录原句、批注或角色名…"
              value={quoteQuery}
              onSearch={setQuoteQuery}
            />
              <button type="button" aria-pressed={quotePins} onClick={() => setQuotePins(!quotePins)}>
                <i class="fa-solid fa-thumbtack" aria-hidden="true" /> 只看置顶
              </button>
            </div>
          </div>

          {shownQuotes.length === 0 ? (
            <div data-stn-frame="card" class="stm-nb-empty">
              <i class="fa-solid fa-star" aria-hidden="true" />
              <p>
                {allQuotes.length === 0
                  ? '在聊天正文里划选任意心动台词或神仙描写，点浮出的「★ 摘录」胶囊，就能一键收藏进这里并生成高清语录分享卡。'
                  : '没有找到符合筛选条件的金句摘录。'}
              </p>
            </div>
          ) : (
            <div class="stm-nb-quote-list">
              {shownQuotes.map((q) => (
                <article key={q.id} data-stn-frame="card" class={`stm-nb-quote-card ${q.pinned ? 'is-pinned' : ''}`}>
                  <blockquote class="stm-nb-quote-text">{q.text}</blockquote>

                  {q.note && (
                    <div data-stn-part="subsection" class="stm-nb-quote-note" onClick={() => { void handleEditQuoteNote(q); }} title="点击修改批注">
                      <i class="fa-solid fa-comment-dots" aria-hidden="true" />
                      <span>{q.note}</span>
                    </div>
                  )}

                  <div class="stm-nb-quote-meta">
                    <span class="stm-nb-quote-who">
                      {q.pinned && <i class="fa-solid fa-thumbtack stm-nb-pin" title="已置顶" />}
                      <strong>— {q.charName}</strong>
                      <small>#{q.floor} 楼 · {q.createdAt.slice(0, 10)}</small>
                    </span>

                    <div class="stm-nb-quote-acts">
                      <button data-stn-intent="export"
                        type="button"
                        class="stn-btn stn-btn-small"
                        disabled={exportingCardId === q.id}
                        title="导出高清 PNG 语录分享卡"
                        onClick={() => { void handleExportQuotePng(q); }}
                      >
                        <i class="fa-solid fa-image" /> {exportingCardId === q.id ? '生成中…' : '语录卡'}
                      </button>
                      {(q.chatId || q.charAvatar || q.groupId) && (
                        <button
                          type="button"
                          class="stn-btn stn-btn-small"
                          title="跳回这句话所在的原存档楼层"
                          onClick={() => { void jumpToQuoteFloor(q); }}
                        >
                          <i class="fa-solid fa-location-arrow" /> 跳到该楼
                        </button>
                      )}
                      <button data-stn-part="icon"
                        type="button"
                        class="stn-iconbtn"
                        title={q.note ? '修改批注' : '写批注'}
                        onClick={() => { void handleEditQuoteNote(q); }}
                      >
                        <i class="fa-solid fa-pen-to-square" />
                      </button>
                      <button data-stn-intent="copy" data-stn-part="icon"
                        type="button"
                        class="stn-iconbtn"
                        title="复制句子"
                        onClick={() => { void copyTextToClipboard(q.text); }}
                      >
                        <i class="fa-solid fa-copy" />
                      </button>
                      <button data-stn-part="icon"
                        type="button"
                        class="stn-iconbtn"
                        title={q.pinned ? '取消置顶' : '置顶'}
                        onClick={() => updateQuoteMark(q.id, { pinned: !q.pinned })}
                      >
                        <i class="fa-solid fa-thumbtack" />
                      </button>
                      <button data-stn-intent="delete" data-stn-part="icon"
                        type="button"
                        class="stn-iconbtn"
                        title="删除摘录"
                        onClick={() => { void handleDeleteQuote(q); }}
                      >
                        <i class="fa-solid fa-trash-can" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {editingMemo && (
        <MemoEditorModal
          initial={editingMemo === 'new' ? null : editingMemo}
          defaultGroup={memoGroup}
          currentCard={currentCard}
          groups={allGroups}
          onClose={() => setEditingMemo(null)}
        />
      )}

      {manualQuoteOpen && (
        <ManualQuoteModal
          defaultCharName={currentCard?.name ?? ''}
          defaultAvatar={currentCard?.avatar ?? ''}
          onClose={() => setManualQuoteOpen(false)}
        />
      )}
    </div>
  );
}

export function NotebookBackup() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const res = await importNotebookJsonText(text, 'merge');
      toast('success', `导入完成：合并了 ${res.memosAdded} 条备忘、${res.quotesAdded} 条金句`);
    } catch (err) {
      toast('error', `导入失败：${(err as Error)?.message || String(err)}`);
    }
  };

  return (
    <>
      <button data-stn-intent="export"
        type="button"
        class="stn-btn stn-btn-small"
        title="导出整份手账 JSON 备份"
        onClick={() => { void exportNotebookJson(); }}
      >
        <i class="fa-solid fa-download" /> 备份
      </button>
      <button data-stn-intent="import"
        type="button"
        class="stn-btn stn-btn-small"
        title="从 JSON 备份文件合并导入手账"
        onClick={() => fileInputRef.current?.click()}
      >
        <i class="fa-solid fa-upload" /> 导入
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={(e) => {
          const input = e.currentTarget as HTMLInputElement;
          const f = input.files?.[0];
          input.value = '';
          if (f) void handleImportFile(f);
        }}
      />
    </>
  );
}
