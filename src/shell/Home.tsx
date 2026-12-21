import { GroupRail } from '../ui/GroupRail';
import { SearchField } from '../ui/SearchField';
/**
 * 首页：角色画廊。图片是视觉中心——竖版大卡片，立绘铺满，底部用图片自己的颜色渐变 + 模糊托住名字。
 * 左栏只放最近的聊天；挑角色、新建 / 导入都在这里。
 */
import { paperCardWidth, sharpImage, sharpNow } from './sharpImg';
import { paperLayout } from '../look/paperLayout';
import { paperProfile } from '../look/paperLayout';
import { getCompatStorage } from '../core/legacyCompat';
import { matchSearch } from '../core/text';
import { memo } from 'preact/compat';
import { archiveVersion } from '../tools/cards/cards';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { openImport } from '../ui/quickImport';
import { openCharFolderManager, openDetail, openGacha, openStarWriter } from '../ui/views';
import {
  charFoldersTick,
  createCharFolder,
  foldersOfCard,
  listCharFolders,
  setCardsFolderMembership,
} from '../tools/cards/charFolders';
import { CompanionTakeoverBanner } from '../ui/EmbeddedWorkbenches';
import { Menu } from '../ui/Menu';
import { ctx, settings } from '../st/st';
import { compact } from './Shell';
import { Popup } from '../ui/pages/setupParts';
import {
  allTags,
  charsTick,
  createCharacter,
  createGroup,
  deleteCharacters,
  duplicateCharacter,
  editCharacter,
  exportCharacters,
  setFavorite,
  listCharacters,
  openCharacter,
  openSaves,
  createTag,
  setTagOn,
  tagState,
  sortCharacters,
  toggleFavorite,
  lastChatText,
  type CharItem,
  type CharSort,
} from './characters';

const SORT_KEY = 'stn-shell-char-sort';
/** 首页怎么排：大图（默认）或列表（一屏看到更多卡，找卡快）。两种用同一个卡片，只是样式不同（shell.css「列表」） */
const VIEW_KEY = 'stn-shell-char-view';
type HomeView = 'grid' | 'list';

// ------------------------------------------------------------ colour ---

// 卡片底色（从图片底部取的颜色）记在浏览器里：下次打开首页不用再把每张图画到画布上取色
const TINT_KEY = 'stn-card-tints';
const tints: Map<string, string> = (() => {
  try { return new Map(Object.entries(JSON.parse(getCompatStorage(TINT_KEY) ?? '{}') as Record<string, string>)); } catch { return new Map(); }
})();
let tintSave: ReturnType<typeof setTimeout> | undefined;
function rememberTint(key: string, t: string): void {
  tints.set(key, t);
  clearTimeout(tintSave);
  tintSave = setTimeout(() => {
    try { localStorage.setItem(TINT_KEY, JSON.stringify(Object.fromEntries([...tints].slice(-500)))); } catch { /* 存不下就算了 */ }
  }, 1000);
}

/** Average colour of the lower part of each picture, toned down so white text stays readable. */
function toneDown(r: number, g: number, b: number): string {
  // RGB → HSL, then cap saturation / lightness.
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  return `hsl(${Math.round(h * 360)} ${Math.round(Math.min(s, 0.45) * 100)}% ${Math.round(Math.min(Math.max(l, 0.14), 0.26) * 100)}%)`;
}

function sampleTint(img: HTMLImageElement): string | null {
  try {
    const c = document.createElement('canvas');
    c.width = 12;
    c.height = 12;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g || !img.naturalWidth) return null;
    const sy = img.naturalHeight * 0.55;
    g.drawImage(img, 0, sy, img.naturalWidth, img.naturalHeight - sy, 0, 0, 12, 12);
    const d = g.getImageData(0, 0, 12, 12).data;
    let r = 0; let gg = 0; let b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4;
    return toneDown(r / n, gg / n, b / n);
  } catch {
    return null;
  }
}

// -------------------------------------------------------------- bits ---

/**
 * 卡片用哪张图：先用酒馆的缩略图（很小，马上出来），卡片出现在屏幕上后，换成存在浏览器里的清晰图（见 sharpImg.ts）。
 * 群组没有原图，一直用缩略图。
 */
function useCardImage(it: CharItem, paperGrid: boolean): { src: string; ref: (el: HTMLElement | null) => void } {
  const avatar = it.kind === 'character' ? it.key.slice(2) : '';
  const [src, setSrc] = useState(() => (avatar && sharpNow(avatar)) || it.thumb);
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const cached = avatar && sharpNow(avatar);
    setSrc(cached || it.thumb);
    if (!avatar || !el || (cached && !paperGrid)) return;
    let alive = true;
    let controller: AbortController | undefined;
    let dwellTimer: ReturnType<typeof setTimeout> | undefined;
    const isMobile = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse), (max-width: 1000px)')?.matches);
    // 手机端快速猛滑一掠而过的卡片不触发大图解码（防 iOS Safari / 手机 WebView 瞬间显存冲顶触发整页重载重启），停留 >= 150ms 才升清！
    const dwellMs = isMobile ? 150 : 40;
    const io = new IntersectionObserver((entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      if (!visible) {
        if (dwellTimer !== undefined) {
          clearTimeout(dwellTimer);
          dwellTimer = undefined;
        }
        return;
      }
      if (dwellTimer !== undefined) return;
      dwellTimer = setTimeout(() => {
        dwellTimer = undefined;
        if (!alive || !el.isConnected) return;
        io.disconnect();
        // Measure only after the dwell threshold. Never size or decode the
        // entire library on an orientation change.
        const target = paperGrid ? paperCardWidth(el.clientWidth, window.devicePixelRatio) : undefined;
        controller = new AbortController();
        void sharpImage(avatar, it.thumb, target, controller.signal).then((url) => {
          if (!url || !alive) return;
          if (isMobile) {
            setSrc(url);
            return;
          }
          const img = new Image();
          img.src = url;
          img.decode().catch(() => undefined).then(() => { if (alive) setSrc(url); });
        });
      }, dwellMs);
    }, { rootMargin: isMobile ? '80px' : '200px' });
    io.observe(el);
    return () => {
      alive = false;
      controller?.abort();
      if (dwellTimer !== undefined) clearTimeout(dwellTimer);
      io.disconnect();
    };
  }, [avatar, it.thumb, el, paperGrid]);
  return { src, ref: setEl };
}

/** 「＋ 新建」：新建角色、新建群组收在一个次要按钮里。 */
function NewMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { const t = e.target as Node; if (!ref.current?.contains(t) && !menuRef.current?.contains(t)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', esc); };
  }, [open]);
  const run = (fn: () => void) => () => { setOpen(false); fn(); };
  return (
    <div class="stn-home-new" ref={ref}>
      <button data-stn-intent="create" data-stn-part="artwork" type="button" data-stn-action="primary" class={'stn-home-btn' + (open ? ' active' : '')} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <i class="fa-solid fa-plus" aria-hidden="true" /> 新建 <i class="fa-solid fa-chevron-down stn-home-new-chev" aria-hidden="true" />
      </button>
      {open && (
        <Menu title="新建" cls="stn-home-newmenu" anchor={ref} menuRef={menuRef} onClose={() => setOpen(false)}>
          <button data-stn-intent="create" data-stn-part="menu-item" type="button" role="menuitem" onClick={run(createCharacter)}><i class="fa-solid fa-user-plus fa-fw" /> 新建角色</button>
          <button data-stn-intent="create" data-stn-part="menu-item" type="button" role="menuitem" onClick={run(createGroup)}><i class="fa-solid fa-users fa-fw" /> 新建群组</button>
        </Menu>
      )}
    </div>
  );
}

/** 「⋯」菜单：卡片上唯一的按钮，电脑和手机一样（置顶、编辑、所有存档、导出、复制、删除）。 */
function CardMenu({ it, anchor, onClose }: { it: CharItem; anchor: preact.RefObject<HTMLButtonElement>; onClose: () => void }) {
  void charFoldersTick.value;
  const ref = useRef<HTMLDivElement>(null);
  const [pickingFolder, setPickingFolder] = useState(false);
  useEffect(() => {
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node) && !anchor.current?.contains(e.target as Node)) onClose(); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', esc); };
  }, []);
  const avatar = it.kind === 'character' ? it.key.slice(2) : '';
  const curFolders = avatar ? foldersOfCard(avatar) : [];
  const allFolders = listCharFolders().folders;
  const run = (fn: () => unknown) => () => { onClose(); void fn(); };

  if (pickingFolder && avatar) {
    return (
      <FolderAssignMenu
        picked={[it]}
        menuRef={ref}
        anchor={anchor} cls="stn-hcard-menu"
        onClose={onClose}
      />
    );
  }

  return (
    <Menu title={it.name} anchor={anchor} cls="stn-hcard-menu" menuRef={ref} onClose={onClose}>
      {avatar && (
        <button data-stn-part="menu-item" type="button" role="menuitem" onClick={run(() => openDetail({ kind: 'card', avatar }, '角色书架'))}>
          <i class="fa-solid fa-sliders fa-fw" /> 本卡配套
        </button>
      )}
      {avatar && (
        <button data-stn-part="menu-item" type="button" role="menuitem" onClick={run(() => openStarWriter(avatar))}>
          <i class="fa-solid fa-feather-pointed fa-fw" /> 在星撰中编辑
        </button>
      )}
      {avatar && (
        <button data-stn-part="menu-item" type="button" role="menuitem" onClick={run(() => openDetail({ kind: 'card', avatar }, '角色书架', '世界书'))}>
          <i class="fa-solid fa-book-open fa-fw" /> 角色世界书
        </button>
      )}
      {avatar && (
        <button data-stn-part="menu-item"
          type="button"
          role="menuitem"
          onClick={() => {
            if (!allFolders.length) {
              onClose();
              openCharFolderManager();
            } else {
              setPickingFolder(true);
            }
          }}
        >
          <i class="fa-solid fa-folder-open fa-fw" /> 归入分类{curFolders.length ? ` (${curFolders.join('、')})` : '…'}
        </button>
      )}
      <button data-stn-part="menu-item" type="button" role="menuitem" onClick={run(() => toggleFavorite(it))}><i class="fa-solid fa-thumbtack fa-fw" /> {it.fav ? '取消置顶' : '置顶'}</button>
      <button data-stn-part="menu-item" type="button" role="menuitem" onClick={run(() => editCharacter(it))}><i class="fa-solid fa-address-card fa-fw" /> 编辑角色原卡</button>
      <button data-stn-part="menu-item" type="button" role="menuitem" onClick={run(() => openSaves(it))}><i class="fa-solid fa-clock-rotate-left fa-fw" /> 所有存档</button>
      <button data-stn-intent="export" data-stn-part="menu-item" type="button" role="menuitem" onClick={run(() => exportCharacters([it], 'png'))}><i class="fa-solid fa-file-image fa-fw" /> 导出 PNG</button>
      <button data-stn-intent="export" data-stn-part="menu-item" type="button" role="menuitem" onClick={run(() => exportCharacters([it], 'json'))}><i class="fa-solid fa-file-code fa-fw" /> 导出 JSON</button>
      <button data-stn-intent="copy" data-stn-part="menu-item" type="button" role="menuitem" onClick={run(() => duplicateCharacter(it))}><i class="fa-solid fa-clone fa-fw" /> 复制一份</button>
      <button data-stn-intent="delete" data-stn-part="menu-item" type="button" role="menuitem" class="danger" onClick={run(() => deleteCharacters([it]))}><i class="fa-solid fa-trash-can fa-fw" /> 删除…</button>
    </Menu>
  );
}

const Card = memo(function Card({ it, managing, selected, onSelect, isList }: { it: CharItem; managing?: boolean; selected?: boolean; onSelect?: (it: CharItem) => void; isList?: boolean }) {
  const { src, ref: imgRef } = useCardImage(it, !isList && paperLayout.value);
  // If the theme hides the gradient, sampling a colour would repaint each card when the sharp portrait arrives.
  const needsTint = isList || !paperProfile.value.skipTint;
  const [tint, setTint] = useState(tints.get(it.key) ?? '');
  const [broken, setBroken] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [tagsExpanded, setTagsExpanded] = useState(false);
  const onLoad = (e: Event) => {
    if (!needsTint || tints.has(it.key)) return;
    const t = sampleTint(e.currentTarget as HTMLImageElement);
    if (t) { rememberTint(it.key, t); setTint(t); }
  };
  const selectable = it.kind === 'character';
  // Only the visible name occupies the grid caption. Version metadata is list-only.
  const length = Array.from(it.name.trim()).length;
  const cls = 'stn-hcard' + (length > 8 ? ' ff-wide-name' : length > 4 ? ' ff-two-line' : '') + (managing ? ' managing' : '') + (selected ? ' selected' : '') + (managing && !selectable ? ' disabled' : '') + (menu ? ' menu-open' : '');
  return (
    <article class={cls} style={needsTint && tint ? { '--tint': tint } : undefined}>
      <button
        type="button" class="stn-hcard-hit"
        title={managing ? (selectable ? (selected ? '取消选择' : '选择') : '群组不能在这里管理') : `和「${it.name}」聊天`}
        aria-pressed={managing ? !!selected : undefined}
        onClick={async e => {
          if (managing) { if (selectable) onSelect?.(it); return; }
          const button = e.currentTarget;
          const shelf = button.closest('main');
          if (!shelf || shelf.hasAttribute('aria-busy')) return;
          shelf.setAttribute('aria-busy', 'true');
          button.setAttribute('aria-busy', 'true');
          try { await openCharacter(it); }
          finally { shelf.removeAttribute('aria-busy'); button.removeAttribute('aria-busy'); }
        }}
      >
        {!broken
          // Keep the thumbnail as a stable fallback. Updating [src] on each
          // visible cover can invalidate the entire host via :has(...[src]).
          ? <img ref={imgRef} class="stn-hcard-img"
              srcSet={src !== it.thumb && src.startsWith('blob:') ? src : undefined}
              src={it.thumb} alt="" loading="lazy" decoding="async" onLoad={onLoad} onError={() => setBroken(true)} />
          : <img class="stn-hcard-img" src={it.thumb} alt="" />}
        <span class="stn-hcard-shade" />
        <span class="stn-hcard-text">
          {/* 提醒放在名字上面：和右上角的「⋯」不在一行，手机上窄卡片也写得下 */}
          {it.problems.length > 0
            ? <span class="stn-hcard-pill warn" title={it.problems.join('、')}><i /><span class="stn-hcard-pill-text">{it.problems.length > 1 ? `${it.problems.length} 个问题` : it.problems[0]}</span></span>
            : it.kind === 'group' && <span class="stn-hcard-pill"><i class="fa-solid fa-users" /> 群组</span>}
          <span class="stn-hcard-name">{it.fav && <i class="fa-solid fa-thumbtack stn-hcard-namefav" aria-label="已置顶" />}{it.name}{it.aux && <small class="stn-hcard-aux">{it.aux}</small>}</span>
          {/* 聊天时间只在列表里显示：大图按最近聊过排，左栏也按时间排，不用再写一遍 */}
          <span class={'stn-hcard-meta' + (it.kind === 'group' ? '' : ' time')}>{it.kind === 'group' ? it.note : lastChatText(it.lastChat)}</span>
          {/* 有同名的卡时，大图里写添加日期，好分清是哪一份（版本号常常一样或没写） */}
          {it.addedLabel && <span class="stn-hcard-meta added">{it.addedLabel}</span>}
          {/* 简介只在列表里显示（和酒馆角色列表一样）；分类在前面，原卡标签在后 */}
          {it.kind === 'character' && it.note && <span class="stn-hcard-note">{it.note.slice(0, 160)}</span>}
          {(() => {
            const cFolders = it.kind === 'character' ? foldersOfCard(it.key.slice(2)) : [];
            const totalCount = cFolders.length + it.tags.length;
            if (!totalCount) return null;
            const showAll = Boolean(isList && tagsExpanded);
            const shownFolders = showAll ? cFolders : cFolders.slice(0, 2);
            const shownTags = showAll ? it.tags : it.tags.slice(0, Math.max(0, 3 - shownFolders.length));
            const hiddenCount = totalCount - shownFolders.length - shownTags.length;
            return (
              <span class={`stn-hcard-tags ${showAll ? 'is-expanded' : ''}`}>
                {shownFolders.map((f) => (
                  <span key={`f:${f}`} class="stn-hcard-tag stm-hcard-folder">
                    <i class="fa-solid fa-folder" aria-hidden="true" /> {f}
                  </span>
                ))}
                {shownTags.map((t) => (
                  <span key={t.id} class="stn-hcard-tag" style={{ '--tag-bg': t.color || undefined, '--tag-fg': t.color2 || undefined }}>{t.name}</span>
                ))}
                {hiddenCount > 0 && (
                  isList ? (
                    <span
                      role="button"
                      tabIndex={0}
                      class="stn-hcard-tag more is-interactive"
                      title={`点击展开其余 ${hiddenCount} 个标签`}
                      onClick={(e) => { e.stopPropagation(); e.preventDefault(); setTagsExpanded(true); }}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); setTagsExpanded(true); } }}
                    >
                      +{hiddenCount}
                    </span>
                  ) : (
                    <span class="stn-hcard-tag more">+{hiddenCount}</span>
                  )
                )}
                {showAll && totalCount > 3 && (
                  <span
                    role="button"
                    tabIndex={0}
                    class="stn-hcard-tag more is-interactive"
                    title="收起标签"
                    onClick={(e) => { e.stopPropagation(); e.preventDefault(); setTagsExpanded(false); }}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); setTagsExpanded(false); } }}
                  >
                    收起
                  </span>
                )}
              </span>
            );
          })()}
        </span>
      </button>
      {managing ? (
        selectable && <span class="stn-hcard-check" aria-hidden="true">{selected && <i class="fa-solid fa-check" />}</span>
      ) : (
        <span class="stn-hcard-acts">
          {/* 群组没有「⋯」菜单，直接放「编辑」 */}
          {it.kind === 'group' && <button type="button" class="stn-hcard-act stn-hcard-act-edit" title="编辑群组" onClick={() => { void editCharacter(it); }}>
            <i class="fa-solid fa-pen" />
          </button>}
          {it.kind === 'character' && (
            <button type="button" ref={menuButton} class="stn-hcard-act stn-hcard-act-more" title="置顶、编辑、所有存档、导出、复制、删除" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <i class="fa-solid fa-ellipsis" />
            </button>
          )}
        </span>
      )}
      {menu && !managing && <CardMenu anchor={menuButton} it={it} onClose={() => setMenu(false)} />}
      
    </article>
  );
});

/** 「标签」：给选中的卡一起加、减标签。每个标签前的勾选框：全都有 / 有的有 / 都没有，点一下全加或全去掉。 */
function TagMenu({ picked, anchor, onClose }: { picked: CharItem[]; anchor: preact.RefObject<HTMLButtonElement>; onClose: () => void }) {
  void charsTick.value;
  const ref = useRef<HTMLDivElement>(null);
  const [name, setName] = useState('');
  useEffect(() => {
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node) && !(e.target as HTMLElement).closest?.('.stn-tag-btn')) onClose(); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', esc); };
  }, []);
  const all = [...(ctx().tags ?? [])].sort((a, b) => String(a.name).localeCompare(String(b.name), 'zh-Hans-CN'));
  const add = async () => {
    const id = await createTag(name);
    if (id) { await setTagOn(picked, id, true); setName(''); }
  };
  return (
    <Menu title={`给 ${picked.length} 张卡加减标签`} cls="stn-tag-menu" anchor={anchor} menuRef={ref} onClose={onClose} closeLabel="完成">
      <div class="stn-tag-new">
        <input class="text_pole stn-input" placeholder="新标签" value={name} onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') void add(); }} />
        <button data-stn-intent="create" type="button" class="stn-btn stn-btn-small" disabled={!name.trim()} onClick={() => { void add(); }}>添加</button>
      </div>
      <div class="stn-tag-list">
        {all.map((t) => {
          const st = tagState(picked, t.id);
          return (
            <button data-stn-part="menu-item" key={t.id} type="button" role="menuitemcheckbox" aria-checked={st === 'all' ? 'true' : st === 'some' ? 'mixed' : 'false'} class={`stn-tag-row ${st}`} onClick={() => { void setTagOn(picked, t.id, st !== 'all'); }}>
              <i class={`fa-solid ${st === 'all' ? 'fa-square-check' : st === 'some' ? 'fa-square-minus' : 'fa-square'} fa-fw stn-tag-box`} />
              <span>{t.name}</span>
            </button>
          );
        })}
        {!all.length && <small class="stn-muted">还没有标签，在上面输入一个。</small>}
      </div>
    </Menu>
  );
}

/** 批量或单张卡片快速归入星航分类文件夹 */
function FolderAssignMenu({
  picked,
  onClose,
  menuRef: extRef,
  anchor,
  cls = 'stn-tag-menu',
}: {
  picked: CharItem[];
  onClose: () => void;
  anchor: preact.RefObject<HTMLButtonElement>;
  menuRef?: preact.RefObject<HTMLDivElement>;
  cls?: string;
}) {
  void charFoldersTick.value;
  const innerRef = useRef<HTMLDivElement>(null);
  const ref = extRef ?? innerRef;
  const [name, setName] = useState('');
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node) && !anchor.current?.contains(e.target as Node)) onClose();
    };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', esc); };
  }, []);

  const avatars = picked.filter((x) => x.kind === 'character').map((x) => x.key.slice(2));
  const { folders } = listCharFolders();

  const createAndAdd = () => {
    const created = createCharFolder(name);
    if (!created) return;
    setCardsFolderMembership(avatars, created, true);
    setName('');
  };

  return (
    <Menu title={picked.length === 1 ? `分类 · ${picked[0].name}` : `给 ${avatars.length} 张卡设分类`} cls={cls} anchor={anchor} menuRef={ref} onClose={onClose} closeLabel="完成">
      <div class="stn-tag-new">
        <input
          class="text_pole stn-input"
          placeholder="新建分类名…"
          value={name}
          onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)}
          onKeyDown={(e) => { if (e.key === 'Enter') createAndAdd(); }}
        />
        <button data-stn-intent="create" type="button" class="stn-btn stn-btn-small" disabled={!name.trim()} onClick={createAndAdd}>新建并归入</button>
      </div>
      <div class="stn-tag-list">
        {folders.map((f) => {
          const hits = avatars.filter((av) => f.avatars.has(av)).length;
          const st = hits === 0 ? 'none' : hits === avatars.length ? 'all' : 'some';
          return (
            <button data-stn-part="menu-item"
              key={f.name}
              type="button"
              role="menuitemcheckbox"
              aria-checked={st === 'all' ? 'true' : st === 'some' ? 'mixed' : 'false'}
              class={`stn-tag-row ${st}`}
              onClick={() => setCardsFolderMembership(avatars, f.name, st !== 'all')}
            >
              <i class={`fa-solid ${st === 'all' ? 'fa-square-check' : st === 'some' ? 'fa-square-minus' : 'fa-square'} fa-fw stn-tag-box`} />
              <span>{f.name}</span>
              <small class="stn-muted" style={{ marginLeft: 'auto' }}>{f.count}</small>
            </button>
          );
        })}
        {!folders.length && <small class="stn-muted">尚未建分类，在上面输入名称直接创建。</small>}
      </div>
    </Menu>
  );
}

/** 管理模式底部的操作条 */
function ManageBar({ picked, total, onAll, onDone }: { picked: CharItem[]; total: number; onAll: () => void; onDone: () => void }) {
  const n = picked.length;
  const allFav = n > 0 && picked.every((x) => x.fav);
  const exportAll = () => exportCharacters(picked, 'png', true);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [foldersOpen, setFoldersOpen] = useState(false);
  const folderButton = useRef<HTMLButtonElement>(null);
  const tagButton = useRef<HTMLButtonElement>(null);
  return (
    <div data-stn-part="action-dock" class="stn-manage-bar" role="toolbar" aria-label="批量管理">
      <span class="stn-manage-count">{n ? `已选 ${n} 张` : '点卡片来选择'}</span>
      <button type="button" data-stn-action="tool" class="stn-home-btn" onClick={onAll}>{n === total && total > 0 ? '全不选' : '全选'}</button>
      <span class="stn-manage-gap" />
      <span class="stn-tag-anchor">
        <button type="button" ref={folderButton} data-stn-action="tool" class="stn-home-btn stm-folder-assign-btn" disabled={!n} aria-expanded={foldersOpen} onClick={() => { setTagsOpen(false); setFoldersOpen(!foldersOpen); }}>
          <i class="fa-solid fa-folder-plus" /> 分类
        </button>
        {foldersOpen && n > 0 && <FolderAssignMenu anchor={folderButton} picked={picked} onClose={() => setFoldersOpen(false)} />}
      </span>
      <button type="button" data-stn-action="tool" class="stn-home-btn" disabled={!n} onClick={() => { void setFavorite(picked, !allFav); }}>
        <i class="fa-solid fa-thumbtack" /> {allFav ? '取消置顶' : '置顶'}
      </button>
      <span class="stn-tag-anchor">
        <button type="button" ref={tagButton} data-stn-action="tool" class="stn-home-btn stn-tag-btn" disabled={!n} aria-expanded={tagsOpen} onClick={() => { setFoldersOpen(false); setTagsOpen(!tagsOpen); }}><i class="fa-solid fa-tags" /> 原卡标签</button>
        {tagsOpen && n > 0 && <TagMenu anchor={tagButton} picked={picked} onClose={() => setTagsOpen(false)} />}
      </span>
      <button data-stn-intent="export" type="button" class="stn-home-btn" disabled={!n} onClick={() => { void exportAll(); }}><i class="fa-solid fa-download" /> 导出</button>
      <button data-stn-intent="delete" type="button" class="stn-home-btn danger" disabled={!n} onClick={() => { void deleteCharacters(picked).then((ok) => { if (ok) onDone(); }); }}><i class="fa-solid fa-trash-can" /> 删除…</button>
      <button type="button" data-stn-action="primary" class="stn-home-btn primary" onClick={onDone}>完成</button>
    </div>
  );
}

type Filter = 'all' | 'fav' | 'unplayed' | 'uncat' | 'problem' | 'group' | `tag:${string}` | `folder:${string}`;

const SORT_TEXT: Record<CharSort, string> = { recent: '最近聊过', chats: '聊得最多', name: '名称', added: '最近添加' };

/**
 * 筛选、排序：一个按钮，点开是工具箱自己的选择菜单（电脑上在按钮下面，手机上从底部弹出）。
 * 不用浏览器自带的下拉框：有的手机浏览器（比如火狐）把选项贴在按钮下面、和按钮一样窄，标签名被截断。
 */
export function IconPicker({ icon, label, title, name, value, options, onChange, active, dot, placeholder }: { icon: string; label: string; title: string; name: string; value: string; options: { value: string; text: string; group?: string }[]; onChange: (v: string) => void; active?: boolean; dot?: boolean; placeholder?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Popup title={name} placeholder={placeholder} open={open} onClose={() => setOpen(false)} cls="stn-home-pop"
      options={options.map((o) => ({ key: o.value || '-', title: o.text, group: o.group, selected: o.value === value, onPick: () => { setOpen(false); onChange(o.value); } }))}>
      <button data-stn-part="filter" type="button" class={'stn-home-select stn-home-picker' + (active ? ' active' : '')} title={title} aria-label={`${name}：${label}`} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        {/* 有卡出问题时，「筛选」前面一个琥珀色小点，和卡片上的提醒同色 */}
        {dot && <span class="stn-home-dot" aria-hidden="true" />}
        <i class={`fa-solid ${icon} fa-fw`} aria-hidden="true" />
        <span class="stn-home-picker-text">{label}</span>
        <i class="fa-solid fa-chevron-down stn-home-picker-chev" aria-hidden="true" />
      </button>
    </Popup>
  );
}

const HOME_PAGE = 60;

/**
 * 书架单次浏览会话状态：从书架点进角色卡再退回书架时，原样恢复刚才的搜索词、筛选分类、展开条数与滚动位置；
 * 仅在整页刷新后才回到默认状态。
 */
const homeSession: { q: string; filter: Filter; limit: number; scrollTop: number } = {
  q: '',
  filter: 'all',
  limit: HOME_PAGE,
  scrollTop: 0,
};

export default HomeGallery;
export function HomeGallery() {
  void charsTick.value;
  void charFoldersTick.value;
  const phone = compact.value;
  const galleryRef = useRef<HTMLElement>(null);
  const [q, setQState] = useState(homeSession.q);
  const [filter, setFilterState] = useState<Filter>(homeSession.filter);
  const [limit, setLimitState] = useState(homeSession.limit);
  const setQ = (nextQ: string) => {
    homeSession.q = nextQ;
    homeSession.scrollTop = 0;
    setQState(nextQ);
    if (galleryRef.current) galleryRef.current.scrollTop = 0;
  };
  const setLimit = (updater: number | ((prev: number) => number)) => {
    setLimitState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      homeSession.limit = next;
      return next;
    });
  };
  const moreRef = useRef<HTMLDivElement>(null);
  const [sort, setSortState] = useState<CharSort>(() => (getCompatStorage(SORT_KEY) as CharSort) || 'recent');
  const setSort = (v: CharSort) => {
    setSortState(v);
    setLimit(HOME_PAGE);
    homeSession.scrollTop = 0;
    if (galleryRef.current) galleryRef.current.scrollTop = 0;
    try { localStorage.setItem(SORT_KEY, v); } catch { /* ignore */ }
  };
  const [view, setViewState] = useState<HomeView>(() => (getCompatStorage(VIEW_KEY) === 'list' ? 'list' : 'grid'));
  const setView = (v: HomeView) => { setViewState(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* ignore */ } };
  const [managing, setManaging] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());

  useLayoutEffect(() => {
    if (galleryRef.current && homeSession.scrollTop > 0) {
      galleryRef.current.scrollTop = homeSession.scrollTop;
    }
  }, []);
  const chars = ctx().characters;
  const all = useMemo(() => listCharacters(), [charsTick.value, charFoldersTick.value, chars, chars?.length, ctx().groups?.length]);
  const tags = useMemo(() => allTags(all), [all]);
  const folderInfo = useMemo(() => listCharFolders(), [all, charFoldersTick.value, archiveVersion.value]);
  const query = q.trim().toLowerCase();
  const records = settings().cards;
  const shown = useMemo(() => sortCharacters(all.filter((it) => {
    const av = it.kind === 'character' ? it.key.slice(2) : '';
    if (filter === 'fav' && !it.fav) return false;
    if (filter === 'unplayed' && (it.kind !== 'character' || it.lastChat > 0)) return false;
    if (filter === 'uncat' && (it.kind !== 'character' || foldersOfCard(av, records).length > 0)) return false;
    if (filter === 'group' && it.kind !== 'group') return false;
    if (filter === 'problem' && !it.problems.length) return false;
    if (filter.startsWith('folder:')) {
      const wantF = filter.slice(7);
      if (it.kind !== 'character' || !foldersOfCard(av, records).includes(wantF)) return false;
    }
    if (filter.startsWith('tag:') && !it.tags.some((t) => t.id === filter.slice(4))) return false;
    if (query && !matchSearch(q, it.name, it.note, ...foldersOfCard(av, records), ...it.tags.map((t) => t.name))) return false;
    return true;
  }), sort), [all, records, filter, q, sort, charFoldersTick.value]);

  // Limit DOM work only. Bulk actions below still use the full filtered set.
  const visible = shown.slice(0, limit);
  const hasMore = visible.length < shown.length;

  useEffect(() => {
    if (!hasMore || !moreRef.current || typeof IntersectionObserver === 'undefined') return;
    const el = moreRef.current;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setLimit((n) => n + HOME_PAGE);
      }
    }, { rootMargin: '360px' });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, visible.length]);

  const nFav = useMemo(() => all.filter((x) => x.fav).length, [all]);
  const nUnplayed = useMemo(() => all.filter((x) => x.kind === 'character' && !x.lastChat).length, [all]);
  const nProblem = useMemo(() => all.filter((x) => x.problems.length).length, [all]);
  const nGroup = useMemo(() => all.filter((x) => x.kind === 'group').length, [all]);
  const activeTag = filter.startsWith('tag:') ? tags.find((t) => 'tag:' + t.tag.id === filter)?.tag.name : undefined;

  const selectable = useMemo(() => managing ? shown.filter(x => x.kind === 'character') : [], [managing, shown]);
  const pickedItems = useMemo(() => selectable.filter(x => picked.has(x.key)), [selectable, picked]);
  const toggle = useCallback((it: CharItem) => {
    setPicked(previous => {
      const next = new Set(previous);
      if (next.has(it.key)) next.delete(it.key); else next.add(it.key);
      return next;
    });
  }, []);
  const toggleAll = () => setPicked(pickedItems.length === selectable.length ? new Set() : new Set(selectable.map((x) => x.key)));
  const stopManaging = () => { setManaging(false); setPicked(new Set()); };
  const pickFilter = (f: Filter) => {
    homeSession.filter = f;
    homeSession.scrollTop = 0;
    setFilterState(f);
    setLimit(HOME_PAGE);
    if (galleryRef.current) galleryRef.current.scrollTop = 0;
  };

  return (
    <main
      ref={galleryRef}
      class="stn-home-gallery stm-home-gallery"
      aria-label="角色书架"
      data-lint-spacing="ok"
      onScroll={(e) => { homeSession.scrollTop = (e.currentTarget as HTMLElement).scrollTop; }}
    >
      <CompanionTakeoverBanner />
      <header class="stn-home-head stm-home-head">
        <div class="stm-home-title-row">
          <h1>角色书架 <small>{all.length}</small></h1>
          <div class="stn-home-actions">
            {all.length > 1 && (
              <button data-stn-action="tool" type="button" class="stn-home-btn" title="按分类、开荒或熟人卡池抽取角色卡" onClick={openGacha}>
                <i class="fa-solid fa-dice-five" aria-hidden="true" /> 今日选卡
              </button>
            )}
            <button data-stn-intent="organize" data-stn-part="artwork" type="button" class="stn-home-btn" title="新建、整理角色分类文件夹并批量圈人" onClick={() => openCharFolderManager(filter.startsWith('folder:') ? filter.slice(7) : undefined)}>
              <i class="fa-solid fa-folder-open" aria-hidden="true" /> 分类管理
            </button>
            {!phone && <button data-stn-intent="import" data-stn-part="artwork" type="button" class="stn-home-btn accent" onClick={() => { void openImport(); }}><i class="fa-solid fa-file-import" aria-hidden="true" /> 导入</button>}
            <NewMenu />
          </div>
          <div data-stn-part="segments" class="stm-home-quick-tabs" role="tablist" aria-label="快捷分类">
            <button type="button" role="tab" aria-selected={filter === 'all'} class={filter === 'all' ? 'active' : ''} onClick={() => pickFilter('all')}>全部</button>
            {nFav > 0 && <button type="button" role="tab" aria-selected={filter === 'fav'} class={filter === 'fav' ? 'active' : ''} onClick={() => pickFilter('fav')}>置顶 <small>{nFav}</small></button>}
            {nUnplayed > 0 && <button type="button" role="tab" aria-selected={filter === 'unplayed'} class={filter === 'unplayed' ? 'active' : ''} onClick={() => pickFilter('unplayed')}>未聊开荒 <small>{nUnplayed}</small></button>}
            {nGroup > 0 && <button type="button" role="tab" aria-selected={filter === 'group'} class={filter === 'group' ? 'active' : ''} onClick={() => pickFilter('group')}>群组 <small>{nGroup}</small></button>}
            {nProblem > 0 && <button type="button" role="tab" aria-selected={filter === 'problem'} class={filter === 'problem' ? 'active' : ''} onClick={() => pickFilter('problem')}><span class="stn-home-dot" aria-hidden="true" />待处理 <small>{nProblem}</small></button>}
          </div>
        </div>

        {folderInfo.folders.length > 0 && (
          <GroupRail title="角色分类" allLabel="全部分类" selected={filter}
            onSelect={key => pickFilter(key as Filter)}
            options={[
              ...folderInfo.folders.map(f => ({ value: 'folder:' + f.name, label: f.name, count: f.count })),
              ...(folderInfo.uncategorizedCount ? [{ value: 'uncat', label: '未归类', count: folderInfo.uncategorizedCount }] : []),
            ]} />
        )}

        <div class="stm-home-toolbar">
          <label data-stn-part="search-box" class="stn-search stn-home-search stm-home-search">
            <i class="fa-solid fa-magnifying-glass" />
            <SearchField type="search" placeholder="搜索角色、备注或标签…" value={q} onSearch={text => { setQ(text); setLimit(HOME_PAGE); }} />
          </label>
          <div class="stn-home-tools">
            <div class="stm-home-filter-tools">
              {tags.length > 0 && (
                <IconPicker
                  icon="fa-tag"
                  name="标签筛选"
                  label={activeTag ?? '标签'}
                  title="按角色标签筛选"
                  active={!!activeTag}
                  placeholder="搜索标签…"
                  value={filter.startsWith('tag:') ? filter : 'all'}
                  onChange={(v) => pickFilter(v as Filter)}
                  options={[
                    { value: 'all', text: `全部标签（${all.length}）` },
                    ...tags.map(({ tag, count }) => ({ value: 'tag:' + tag.id, text: `${tag.name}（${count}）`, group: '标签' })),
                  ]}
                />
              )}
              <IconPicker icon="fa-arrow-down-wide-short" name="排序" label={SORT_TEXT[sort]} title="排序方式" value={sort} onChange={(v) => setSort(v as CharSort)}
                options={(Object.keys(SORT_TEXT) as CharSort[]).map((k) => ({ value: k, text: SORT_TEXT[k] }))} />
            </div>
            <div class="stm-home-view-tools">
              <button type="button" class={'stn-home-select stn-home-manage' + (managing ? ' active' : '')} title="多选：批量置顶、加减标签、导出、删除" aria-pressed={managing} onClick={() => (managing ? stopManaging() : setManaging(true))}>
                <i class="fa-solid fa-check-double fa-fw" /> <span class="stn-home-picker-text">{managing ? '完成' : '多选'}</span>
              </button>
              <div class="stn-home-view" role="group" aria-label="显示方式">
                <button type="button" class={view === 'grid' ? 'active' : ''} aria-pressed={view === 'grid'} title="画廊视图" aria-label="画廊视图" onClick={() => setView('grid')}><i class="fa-solid fa-table-cells-large" /></button>
                <button type="button" class={view === 'list' ? 'active' : ''} aria-pressed={view === 'list'} title="列表视图" aria-label="列表视图" onClick={() => setView('list')}><i class="fa-solid fa-list" /></button>
              </div>
            </div>
          </div>
        </div>
      </header>
      {filter === 'problem' && (
        <div class="stn-home-note">这些角色卡缺少插件或世界书文件，点进卡片后可在右侧「星港 › 本卡配套」一键补齐。</div>
      )}
      <div class={'stn-home-grid' + (view === 'list' ? ' list' : '')}>
        {visible.map((it) => <Card key={it.key} it={it} managing={managing} selected={picked.has(it.key)} onSelect={toggle} isList={view === 'list'} />)}
      </div>
      {hasMore && (
        <div ref={moreRef} class="stm-home-more">
          <button type="button" data-stn-action="tool" class="stn-home-btn" onClick={() => setLimit((n) => n + HOME_PAGE * 2)}>
            继续展开（还有 {shown.length - visible.length} 位角色）
          </button>
        </div>
      )}
      {!shown.length && (query || filter !== 'all'
        ? <div class="stn-home-empty">没有符合条件的角色。</div>
        : <div class="stn-home-empty">
            <p>书架里还没有角色卡。</p>
            <div class="stn-empty-actions">
              {!phone && <button data-stn-intent="import" type="button" class="stn-btn stn-btn-primary" onClick={() => { void openImport(); }}><i class="fa-solid fa-plus" /> 导入角色卡</button>}
              <button data-stn-intent="create" type="button" class="stn-btn" onClick={() => createCharacter()}><i class="fa-solid fa-user-plus" /> 新建角色</button>
            </div>
          </div>)}
      {managing && <ManageBar picked={pickedItems} total={selectable.length} onAll={toggleAll} onDone={stopManaging} />}
    </main>
  );
}
