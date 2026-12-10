import type { JSX } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { searchKey } from '../core/text';
import { charsTick, listCharacters } from '../shell/characters';
import { askText, confirmText, toast } from '../st/st';
import {
  charFoldersTick,
  createCharFolder,
  deleteCharFolder,
  foldersOfCard,
  getSmartFolderRecommendations,
  listCharFolders,
  moveCharFolderOrder,
  renameCharFolder,
  setCardsFolderMembership,
  setCharFolderOrder,
  toggleSingleCardFolder,
} from '../tools/cards/charFolders';
import { isPhone } from './Menu';
import { PickerBack, usePickerListKeyboard, usePickerViewport } from './PickerSheet';
import { charFolderModalState, closeCharFolderManager } from './views';

const SCOPES = { all: '全部', in: '已归入', uncat: '未归类' };
type MemberScope = keyof typeof SCOPES;
const MEMBER_PAGE = 60;

export default function CharFolderModal() {
  const charsVersion = charsTick.value;
  const folderVersion = charFoldersTick.value;
  const { folders, uncategorizedCount } = useMemo(listCharFolders, [charsVersion, folderVersion]);
  const { focusFolder } = charFolderModalState.value;
  const [selectedFolder, setSelectedFolder] = useState(() => focusFolder ?? folders[0]?.name ?? '');
  const [showMembers, setShowMembers] = useState(Boolean(focusFolder));
  const [phone, setPhone] = useState(isPhone);
  const mobile = phone && showMembers;
  const [createName, setCreateName] = useState('');
  const [q, setQ] = useState('');
  const [memberScope, setMemberScope] = useState<MemberScope>('all');
  const [limit, setLimit] = useState(MEMBER_PAGE);
  const closeButton = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const memberList = useRef<HTMLDivElement>(null);
  usePickerViewport(sheet, phone);

  useEffect(() => {
    const mq = window.matchMedia?.('(max-width: 1000px)');
    const change = () => setPhone(mq?.matches ?? false);
    mq?.addEventListener?.('change', change);
    const previous = document.activeElement;
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      mq?.removeEventListener?.('change', change);
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing || e.keyCode === 229 || e.defaultPrevented) return;
      if (document.querySelector('dialog[open]:not(.ugd-main)')) return;
      e.preventDefault();
      e.stopPropagation();
      closeCharFolderManager();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  const allChars = useMemo(() => listCharacters().filter((c) => c.kind === 'character').map((c) => {
    const avatar = c.key.slice(2);
    return {
      ...c, avatar,
      uncategorized: foldersOfCard(avatar).length === 0,
      searchTerms: [c.name, c.note, ...c.tags.map((t) => t.name)].map(searchKey),
    };
  }), [charsVersion, folderVersion]);
  const suggestions = useMemo(getSmartFolderRecommendations, [charsVersion, folderVersion]);
  const active = folders.find((f) => f.name === selectedFolder) ?? folders[0];
  const hasMembersPage = mobile && Boolean(active);
  usePickerListKeyboard(memberList, hasMembersPage);
  const filtered = useMemo(() => {
    const key = searchKey(q);
    return allChars.filter((c) => {
      if (memberScope === 'in' && !active?.avatars.has(c.avatar)) return false;
      if (memberScope === 'uncat' && !c.uncategorized) return false;
      return !key || c.searchTerms.some((term) => term.includes(key));
    });
  }, [allChars, active, memberScope, q]);
  const allVisibleInFolder = Boolean(filtered.length && filtered.every((c) => active?.avatars.has(c.avatar)));
  const anyVisibleInFolder = filtered.some((c) => active?.avatars.has(c.avatar));

  const selectFolder = (name: string, enter = true) => {
    if (name !== selectedFolder) {
      setQ('');
      setMemberScope('all');
      setLimit(MEMBER_PAGE);
    }
    setSelectedFolder(name);
    setShowMembers(enter);
  };
  const create = () => {
    const name = createCharFolder(createName);
    if (!name) return;
    setCreateName('');
    selectFolder(name, false);
    toast('success', `已新建分类「${name}」`);
  };
  const applySuggestion = (suggestion: { name: string; avatars: string[] }) => {
    const name = createCharFolder(suggestion.name);
    if (!name) return;
    setCardsFolderMembership(suggestion.avatars, name, true);
    selectFolder(name, false);
    toast('success', `已自动建好「${name}」并归入 ${suggestion.avatars.length} 张角色卡`);
  };
  const bulkApply = (include: boolean) => {
    if (active) setCardsFolderMembership(filtered.map((c) => c.avatar), active.name, include);
  };
  const visibleCount = phone ? limit : 180;

  return (
    <>
      {!phone && <div class="stm-modal-backdrop" onClick={closeCharFolderManager} />}
      <div ref={sheet} class={`stm-modal-card stm-catmgr-dialog${phone ? ' stm-catmgr-mobile stn-picker-full' : ''}`}
        role="dialog" aria-modal="true" aria-label="角色分类整理">
        <header class="stm-modal-head">
          {hasMembersPage && <PickerBack label="返回分类列表" onClick={() => setShowMembers(false)} />}
          <div class="stm-modal-title">
            <i class="fa-solid fa-folder-tree" aria-hidden="true" />
            <b>{hasMembersPage ? active?.name : '角色分类整理'}</b>
            {hasMembersPage ? <small class="stn-picker-count">({active?.count})</small>
              : <span class="stm-count-pill">{folders.length} 个分类 · 未归类 {uncategorizedCount}</span>}
          </div>
          <button ref={closeButton} type="button" class="stn-icon-btn" aria-label="关闭" onClick={closeCharFolderManager}>
            <i class="fa-solid fa-xmark" />
          </button>
        </header>

        <div class="stm-catmgr-body">
          {!hasMembersPage && <aside class="stm-catmgr-rail">
            <div class="stm-catmgr-create">
              <input type="text" class="stm-clean-input" aria-label="新分类名" placeholder="输入新分类名"
                value={createName} onInput={(e) => setCreateName(e.currentTarget.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) create(); }} />
              <button type="button" class="stm-solid-btn" disabled={!createName.trim()} onClick={create}>新建</button>
            </div>
            {suggestions.length > 0 && <div class="stm-catmgr-suggest">
              <small>按前缀 / 标签快速建组</small>
              <div class="stm-folder-pills">
                {suggestions.slice(0, 6).map((s) => <button key={s.name} type="button" class="stm-pill"
                  title={`一键创建「${s.name}」并自动归入 ${s.avatars.length} 张相关角色`} onClick={() => applySuggestion(s)}>
                  <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> + {s.name} ({s.avatars.length})
                </button>)}
              </div>
            </div>}
            <FolderList folders={folders} active={active?.name} phone={phone} onSelect={selectFolder} onRename={(name) => setSelectedFolder(name)} />
          </aside>}

          {(!phone || hasMembersPage) && <section class="stm-catmgr-members">
            {active ? <>
              <div class="stm-catmgr-mhead">
                <div class="stm-folder-pills">
                  {(Object.keys(SCOPES) as MemberScope[]).map((scope) => <button type="button" key={scope}
                    class={`stm-pill ${memberScope === scope ? 'active' : ''}`} aria-pressed={memberScope === scope}
                    onClick={() => { setMemberScope(scope); setLimit(MEMBER_PAGE); }}>
                    {SCOPES[scope]} ({scope === 'all' ? allChars.length : scope === 'in' ? active.count : uncategorizedCount})
                  </button>)}
                </div>
                {phone ? <div class="stm-catmgr-bulk">
                  <button type="button" class="stm-ghost-pill" disabled={!filtered.length || allVisibleInFolder} onClick={() => bulkApply(true)}>全归入</button>
                  <button type="button" class="stm-ghost-pill" disabled={!anyVisibleInFolder} onClick={() => bulkApply(false)}>全移出</button>
                </div> : filtered.length > 0 && <button type="button" class="stm-ghost-pill" onClick={() => bulkApply(!allVisibleInFolder)}>
                  {allVisibleInFolder ? '移出当前列表全部' : `将当前 ${filtered.length} 张全部归入`}
                </button>}
              </div>

              <label class="stn-search stm-studio-search">
                <i class="fa-solid fa-magnifying-glass" aria-hidden="true" />
                <input type="search" aria-label="搜索角色" placeholder="搜索角色…" value={q}
                  onInput={(e) => { setQ(e.currentTarget.value); setLimit(MEMBER_PAGE); }} />
              </label>

              <div class="stm-catmgr-grid" ref={memberList}>
                {filtered.slice(0, visibleCount).map((c) => {
                  const checked = active.avatars.has(c.avatar);
                  return <button key={c.key} type="button" class={`stm-catmgr-char ${checked ? 'checked' : ''}`}
                    aria-pressed={checked} onClick={() => toggleSingleCardFolder(c.avatar, active.name)}>
                    <img src={c.thumb} alt="" loading="lazy" decoding="async" />
                    <span class="stm-catmgr-char-name">{c.name}</span>
                    <i class={`fa-solid ${checked ? 'fa-circle-check' : 'fa-circle'} stm-catmgr-check`} aria-hidden="true" />
                  </button>;
                })}
                {!filtered.length && <div class="stm-catmgr-empty-rail">没有符合的角色。</div>}
                {phone && filtered.length > limit && <button type="button" class="stm-ghost-pill stm-catmgr-more" onClick={() => setLimit((n) => n + MEMBER_PAGE)}>
                  显示更多（还有 {filtered.length - limit} 张）
                </button>}
              </div>
              {!phone && filtered.length > visibleCount && <small class="stn-muted">已展示前 {visibleCount} 张，输入关键词可筛选其他角色。</small>}
            </> : <div class="stm-gacha-empty">在左侧新建或选择一个分类文件夹。</div>}
          </section>}
        </div>
        {phone && <footer class="stn-ct-drawer-foot">
          <button type="button" class="stn-ct-trigger stn-ct-done" onClick={closeCharFolderManager}>完成</button>
        </footer>}
      </div>
    </>
  );
}

interface FolderDrag {
  id: number;
  from: number;
  to: number;
  startY: number;
  moved: boolean;
}

function FolderList({ folders, active, phone, onSelect, onRename }: {
  folders: ReturnType<typeof listCharFolders>['folders'];
  active?: string;
  phone: boolean;
  onSelect: (name: string) => void;
  onRename: (name: string) => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  const drag = useRef<FolderDrag | null>(null);
  const ignoreClickUntil = useRef(0);
  const [drop, setDrop] = useState<{ from: number; to: number } | null>(null);

  function move(e: JSX.TargetedPointerEvent<HTMLButtonElement>) {
    const session = drag.current;
    if (!session || session.id !== e.pointerId) return;
    if (!session.moved && Math.abs(e.clientY - session.startY) < 5) return;
    if (!session.moved) {
      session.moved = true;
      setDrop({ from: session.from, to: session.to });
    }
    const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-folder-order]');
    if (!hit || !list.current?.contains(hit)) return;
    const to = Number(hit.dataset.folderOrder);
    if (to !== session.to) {
      session.to = to;
      setDrop({ from: session.from, to });
    }
  }

  function finish(e: JSX.TargetedPointerEvent<HTMLButtonElement>, commit: boolean) {
    const session = drag.current;
    if (!session || session.id !== e.pointerId) return;
    drag.current = null;
    setDrop(null);
    if (!session.moved) return;
    ignoreClickUntil.current = performance.now() + 60;
    if (!commit || session.from === session.to) return;
    const order = folders.map((f) => f.name);
    const [name] = order.splice(session.from, 1);
    order.splice(session.to, 0, name);
    setCharFolderOrder(order);
  }

  return <div class="stm-catmgr-list" ref={list}>
    {!folders.length && <div class="stm-catmgr-empty-rail">还没有角色分类。</div>}
    {folders.map((f, index) => <div key={f.name} data-folder-order={index}
      class={`stm-catmgr-item${active === f.name ? ' active' : ''}${drop?.from === index ? ' dragging' : ''}${drop?.to === index && drop.from !== index ? (drop.from < index ? ' drop-below' : ' drop-above') : ''}`}>
      {phone && <button type="button" class="stm-catmgr-handle" aria-label={`调整「${f.name}」的顺序`} title="按住上下拖动，也可用方向键"
        onPointerDown={(e) => {
          if (e.button !== 0 || drag.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { id: e.pointerId, from: index, to: index, startY: e.clientY, moved: false };
        }}
        onPointerMove={move} onPointerUp={(e) => finish(e, true)}
        onPointerCancel={(e) => finish(e, false)} onLostPointerCapture={(e) => finish(e, false)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
          e.preventDefault();
          moveCharFolderOrder(f.name, e.key === 'ArrowUp' ? -1 : 1);
        }}>
        <i class="fa-solid fa-grip-vertical" aria-hidden="true" />
      </button>}
      <button type="button" class="stm-catmgr-item-name" onClick={() => { if (performance.now() >= ignoreClickUntil.current) onSelect(f.name); }}>
        <i class={`fa-solid ${active === f.name ? 'fa-folder-open' : 'fa-folder'}`} aria-hidden="true" />
        <b>{f.name}</b><small>{f.count} 张</small>
      </button>
      <span class="stm-catmgr-item-acts">
        {!phone && <>
          <button type="button" aria-label="上移" title="上移" disabled={index === 0} onClick={() => moveCharFolderOrder(f.name, -1)}><i class="fa-solid fa-chevron-up" /></button>
          <button type="button" aria-label="下移" title="下移" disabled={index === folders.length - 1} onClick={() => moveCharFolderOrder(f.name, 1)}><i class="fa-solid fa-chevron-down" /></button>
        </>}
        <button type="button" aria-label={`重命名「${f.name}」`} title="重命名" onClick={async () => {
          const name = await askText('重命名分类', f.name, '保存');
          if (name && renameCharFolder(f.name, name) && active === f.name) onRename(name.trim());
        }}><i class="fa-solid fa-pen" /></button>
        <button type="button" class="danger" aria-label={`删除分类「${f.name}」`} title="删除分类" onClick={async () => {
          if (await confirmText(`移除分类「${f.name}」？`, '只会移除这个分类夹本身，里面的角色卡不会受任何影响。', '移除分类')) deleteCharFolder(f.name);
        }}><i class="fa-solid fa-trash-can" /></button>
        {phone && <span aria-hidden="true">›</span>}
      </span>
    </div>)}
  </div>;
}
