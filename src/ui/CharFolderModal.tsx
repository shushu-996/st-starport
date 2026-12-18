import { watchCompactViewport } from '../core/paperViewport';
import { SearchField } from './SearchField';
import type { JSX } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { normalizeFolderName } from '../core/charFolders';
import { searchKey } from '../core/text';
import { charsTick, listCharacters } from '../shell/characters';
import { askText, confirmText, ctx, toast } from '../st/st';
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
import './charFolders.css';

const SCOPES = { all: '全部', in: '已归入', uncat: '未归类' };
type MemberScope = keyof typeof SCOPES;
const MEMBER_PAGE = 60;

export default function CharFolderModal() {
  const charsVersion = charsTick.value;
  const folderVersion = charFoldersTick.value;
  const { folders, uncategorizedCount } = useMemo(listCharFolders, [charsVersion, folderVersion]);
  const { focusFolder, pickAvatar } = charFolderModalState.value;
  const [picking, setPicking] = useState(!!pickAvatar);
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState('');
  const target = picking && pickAvatar ? ctx().characters?.find((c: { avatar: string }) => c.avatar === pickAvatar) : undefined;
  const [selectedFolder, setSelectedFolder] = useState(() => focusFolder ?? folders[0]?.name ?? '');
  const [showMembers, setShowMembers] = useState(Boolean(focusFolder));
  const [phone, setPhone] = useState(isPhone);
  const mobile = phone && !picking && showMembers;
  const [createName, setCreateName] = useState('');
  const [q, setQ] = useState('');
  const [memberScope, setMemberScope] = useState<MemberScope>('all');
  const [extra, setExtra] = useState(0);
  const limit = (phone ? MEMBER_PAGE : 180) + extra;
  const closeButton = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const memberList = useRef<HTMLDivElement>(null);
  usePickerViewport(sheet, phone);
  const showList = !picking && !creating;

  useEffect(() => {
    const stop = watchCompactViewport(() => setPhone(isPhone()));
    const previous = document.activeElement;
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      stop();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  const back = creating ? () => setCreating(false)
    : mobile ? () => setShowMembers(false)
    : pickAvatar && !picking ? () => { setFilter(''); setPicking(true); }
    : undefined;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing || e.keyCode === 229 || e.defaultPrevented) return;
      if (document.querySelector('dialog[open]:not(.ugd-main)')) return;
      e.preventDefault();
      e.stopPropagation();
      (back ?? closeCharFolderManager)();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [creating, mobile, picking, pickAvatar]);

  const allChars = useMemo(() => !showList || (phone && !mobile) ? [] : listCharacters().filter((c) => c.kind === 'character').map((c) => {
    const avatar = c.key.slice(2);
    return {
      ...c, avatar,
      uncategorized: foldersOfCard(avatar).length === 0,
      searchTerms: [c.name, c.note, ...c.tags.map((t) => t.name)].map(searchKey),
    };
  }), [showList, phone, mobile, charsVersion, folderVersion]);
  const suggestions = useMemo(() => showList && !mobile ? getSmartFolderRecommendations() : [], [showList, mobile, charsVersion, folderVersion]);
  const active = folders.find((f) => f.name === selectedFolder) ?? folders[0];
  const hasMembersPage = mobile && Boolean(active);
  usePickerListKeyboard(memberList, hasMembersPage && showList);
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
      setExtra(0);
    }
    setSelectedFolder(name);
    setShowMembers(enter);
  };
  const newName = normalizeFolderName(createName);
  const duplicate = folders.some((f) => f.name.toLowerCase() === newName.toLowerCase());
  const create = () => {
    if (!newName || duplicate || (picking && !target)) return;
    if (picking) setCardsFolderMembership([target.avatar], newName, true);
    else if (!createCharFolder(newName)) return;
    setCreating(false);
    setFilter('');
    selectFolder(newName, false);
    toast('success', picking ? `已新建分类并归入「${newName}」` : `已新建分类「${newName}」`);
  };
  const applySuggestion = (suggestion: { name: string; avatars: string[] }) => {
    const name = createCharFolder(suggestion.name);
    if (!name) return;
    setCardsFolderMembership(suggestion.avatars, name, true);
    setFilter('');
    selectFolder(name, false);
    toast('success', `已自动建好「${name}」并归入 ${suggestion.avatars.length} 张角色卡`);
  };
  const bulkApply = (include: boolean) => {
    if (active) setCardsFolderMembership(filtered.map((c) => c.avatar), active.name, include);
  };
  const activeIndex = folders.indexOf(active);
  const title = creating ? '新建分类' : picking ? '选择分类' : hasMembersPage ? active.name : '管理分类';
  const count = target ? foldersOfCard(target.avatar).length : 0;
  const meta = creating ? '' : picking ? (target ? `可多选 · 已归入 ${count} 个分类 · 点击即保存` : '角色卡已不可用')
    : hasMembersPage ? `第 ${activeIndex + 1} 位 · 已归入 ${active.count} 张 · 点击即保存` : `${folders.length} 个分类 · 未归类 ${uncategorizedCount} 张`;
  const rename = async () => {
    if (!active) return;
    const name = normalizeFolderName(await askText('重命名分类', active.name, '保存') ?? '');
    if (!name || name === active.name) return;
    if (folders.some((f) => f !== active && f.name.toLowerCase() === name.toLowerCase())) {
      toast('warning', '已有同名分类，请换个名字。');
      return;
    }
    if (renameCharFolder(active.name, name)) { setFilter(''); setSelectedFolder(name); }
  };
  const remove = async () => {
    if (!active || !await confirmText(`移除分类「${active.name}」？`, '只会移除分类，里面的角色卡不会被删除。', '移除分类')) return;
    deleteCharFolder(active.name);
    setFilter('');
    selectFolder('', false);
  };
  const search = (label: string, value: string, change: (v: string) => void) => <label data-stn-part="search-box" class="stm-catmgr-search">
    <i class="fa-solid fa-magnifying-glass" aria-hidden="true" />
    <SearchField type="search" aria-label={label} placeholder={label} value={value} onSearch={change} />
  </label>;

  return <>
    <div data-stn-part="overlay" class="stm-modal-backdrop stm-catmgr-shade" onClick={closeCharFolderManager} />
    <div data-stn-part="dialog" data-stn-frame={phone ? 'viewport' : undefined} ref={sheet} class={`stm-modal-card stm-catmgr-dialog${phone ? ' stm-catmgr-mobile' : ''}${showList ? ' is-manager' : ''}${hasMembersPage ? ' is-detail' : ''}`}
      role="dialog" aria-modal="true" aria-label={title}>
      <header class="stm-catmgr-head">
        {back && <PickerBack label={creating ? '取消新建' : mobile ? '返回分类列表' : '返回选择分类'} onClick={back} />}
        <div>
          <b>{title}</b>
          {meta && <small>{meta}</small>}
        </div>
        <button data-stn-part="icon" ref={closeButton} type="button" aria-label="关闭" class="stm-catmgr-close" onClick={closeCharFolderManager}><i class="fa-solid fa-xmark" /></button>
      </header>
      {creating ? <div class="stm-catmgr-create">
        <label class="stm-catmgr-search">
          分类名
          <input data-stn-part="field" type="text" aria-label="新分类名" placeholder="起一个名字" autoFocus maxLength={28}
            value={createName} onInput={(e) => setCreateName(e.currentTarget.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) create(); }} />
        </label>
        {duplicate && <small role="status">已有同名分类，请换个名字。</small>}
        <button data-stn-intent="create" type="button" class="stm-solid-btn" disabled={!newName || duplicate || (picking && !target)} onClick={create}>
          {picking ? '创建并归入' : '创建'}
        </button>
      </div> : <div class="stm-catmgr-body">
        {!hasMembersPage && <aside class="stm-catmgr-rail">
          {picking && target && <div class="stm-catmgr-target">
            <img src={ctx().getThumbnailUrl('avatar', target.avatar)} alt="" />
            <b>{target.name}</b>
          </div>}
          {(!picking || folders.length > 6 || filter) && search('搜索分类', filter, setFilter)}
          <FolderList folders={folders} active={phone ? undefined : active?.name} filter={filter}
            picking={picking} avatar={target?.avatar} onSelect={selectFolder} />
          <div class="stm-catmgr-actions">
            {picking && <button type="button" onClick={() => { setFilter(''); setPicking(false); }}>
              <i class="fa-solid fa-folder-tree" aria-hidden="true" />管理分类
            </button>}
            <button data-stn-intent="create" type="button" disabled={picking && !target} onClick={() => { setCreateName(''); setCreating(true); }}>
              <i class="fa-solid fa-plus" aria-hidden="true" />新建分类
            </button>
            {suggestions.length > 0 && <details>
              <summary><i class="fa-solid fa-layer-group" aria-hidden="true" />自动整理<i class="fa-solid fa-chevron-down" aria-hidden="true" /></summary>
              <small>按标签或名称前缀建组，点击即归入对应角色。</small>
              {suggestions.slice(0, 6).map((s) => <button key={s.name} type="button" onClick={() => applySuggestion(s)}>
                <i class="fa-solid fa-plus" aria-hidden="true" />{s.name} · {s.avatars.length} 张
              </button>)}
            </details>}
          </div>
        </aside>}

        {showList && (!phone || hasMembersPage) && <section class="stm-catmgr-members">
          {active ? <>
            {!phone && <div class="stm-catmgr-current"><b>{active.name}</b><small>已归入 {active.count} 张 · 点击即保存</small></div>}
            <div class="stm-catmgr-tools">
              <button type="button" aria-label={`重命名「${active.name}」`} onClick={rename}><i class="fa-solid fa-pen" aria-hidden="true" />改名</button>
              <button type="button" disabled={activeIndex === 0}
                onClick={() => setCharFolderOrder([active.name, ...folders.filter((f) => f !== active).map((f) => f.name)])}>置顶</button>
              <button data-stn-intent="move" type="button" disabled={activeIndex === 0} onClick={() => moveCharFolderOrder(active.name, -1)}>上移</button>
              <button data-stn-intent="move" type="button" disabled={activeIndex === folders.length - 1} onClick={() => moveCharFolderOrder(active.name, 1)}>下移</button>
              <button data-stn-intent="delete" type="button" aria-label={`删除分类「${active.name}」`} class="is-danger" onClick={remove}>删除</button>
            </div>
            <div class="stm-catmgr-bulk">
              <b>角色卡 · {filtered.length}</b>
              <button type="button" disabled={!filtered.length || allVisibleInFolder} onClick={() => bulkApply(true)}>全归入</button>
              <button type="button" disabled={!anyVisibleInFolder} onClick={() => bulkApply(false)}>全移出</button>
            </div>
            <div class="stm-catmgr-scopes">
              {(Object.keys(SCOPES) as MemberScope[]).map((scope) => <button type="button" key={scope}
                aria-pressed={memberScope === scope} onClick={() => { setMemberScope(scope); setExtra(0); }}>
                {SCOPES[scope]} <small>{scope === 'all' ? allChars.length : scope === 'in' ? active.count : uncategorizedCount}</small>
              </button>)}
            </div>
            {search('搜索角色卡', q, (v) => { setQ(v); setExtra(0); })}
            <div class="stm-catmgr-grid" ref={memberList}>
              {filtered.slice(0, limit).map((c) => {
                const checked = active.avatars.has(c.avatar);
                return <button key={c.key} type="button" class="stm-catmgr-char"
                  aria-pressed={checked} onClick={() => toggleSingleCardFolder(c.avatar, active.name)}>
                  <img src={c.thumb} alt="" loading="lazy" decoding="async" />
                  <span>{c.name}</span>
                  <i class={`fa-solid ${checked ? 'fa-circle-check' : 'fa-circle'} stm-catmgr-check`} aria-hidden="true" />
                </button>;
              })}
              {!filtered.length && <div class="stm-catmgr-empty-rail">没有符合的角色。</div>}
              {filtered.length > limit && <button type="button" class="stm-catmgr-more" onClick={() => setExtra((n) => n + MEMBER_PAGE)}>
                显示更多（还有 {filtered.length - limit} 张）
              </button>}
            </div>
          </> : <div class="stm-catmgr-empty-rail">在左侧新建或选择一个分类。</div>}
        </section>}
      </div>}
    </div>
  </>;
}

interface FolderDrag {
  id: number;
  from: number;
  to: number;
  startY: number;
  moved: boolean;
}

function FolderList({ folders, active, picking, avatar, filter, onSelect }: {
  folders: ReturnType<typeof listCharFolders>['folders'];
  active?: string;
  picking: boolean;
  avatar?: string;
  filter: string;
  onSelect: (name: string) => void;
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

  const key = searchKey(filter);
  const visible = folders.map((f, index) => ({ f, index })).filter(({ f }) => !key || searchKey(f.name).includes(key));
  // 筛选结果变少时仍保留列表原高，避免键盘上方的搜索栏跟着一字一跳。
  return <div class="stm-catmgr-list" ref={list} style={key ? { height: `${folders.length * 52}px` } : undefined}>
    {!visible.length && <div class="stm-catmgr-empty-rail">{key ? '没有符合的分类。' : '还没有角色分类。'}</div>}
    {visible.map(({ f, index }) => <div key={f.name} data-folder-order={index}
      class={`stm-catmgr-item${active === f.name ? ' active' : ''}${drop?.from === index ? ' dragging' : ''}${drop?.to === index && drop.from !== index ? (drop.from < index ? ' drop-below' : ' drop-above') : ''}`}>
      {!picking && <button type="button" class="stm-catmgr-handle" aria-label={`调整「${f.name}」的顺序`} title="按住上下拖动，也可用方向键"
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
      <button type="button" class="stm-catmgr-item-name" disabled={picking && !avatar}
        aria-pressed={picking ? !!avatar && f.avatars.has(avatar) : undefined}
        onClick={() => {
          if (performance.now() < ignoreClickUntil.current) return;
          if (picking) { if (avatar) toggleSingleCardFolder(avatar, f.name); }
          else onSelect(f.name);
        }}>
        <i class="fa-solid fa-folder" aria-hidden="true" />
        <b>{f.name}</b><small>{f.count} 张</small>
        {picking ? <i class="fa-solid fa-check" aria-hidden="true" />
          : <i class="fa-solid fa-chevron-right" aria-hidden="true" />}
      </button>
    </div>)}
  </div>;
}
