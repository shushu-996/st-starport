import { enterFullscreen, isIosTrt, isTrt, leaveReadingFullscreen, readingFullscreenLost } from './browserFullscreen';
import { shellActive } from './views';
import { SearchField } from './SearchField';
/**
 * 星港 · 零 Token 楼层剧情目录、书签与轻触纯享阅读控制器
 */
import { signal } from '@preact/signals';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  buildFloorCatalogEntries,
  isSafePureReadingTapTarget,
  type RawChatFloorLike,
} from '../core/readingTools';
import { ctx, saveSettings, settings, toast } from '../st/st';
import { paraEditorOpen } from '../tools/paraEdit';
import { PARAGRAPH_TAP_MS } from '../core/paraEdit';
import { jumpToChatFloor } from '../tools/perfEngine';

const BOOKMARK_META_KEY = 'stm_bookmarks';
const PURE_STYLE_ID = 'stm-pure-reading-style';

export const floorCatalogOpen = signal<boolean>(false);
export const tapPureReadingOn = signal<boolean>(false);
export const pureReadingActive = signal<boolean>(false);
export const bookmarksTick = signal<number>(0);

export function openFloorCatalog(): void {
  ensurePureReadingCss();
  floorCatalogOpen.value = true;
}

export function closeFloorCatalog(): void {
  floorCatalogOpen.value = false;
}

export function setTapPureReadingEnabled(on: boolean): void {
  tapPureReadingOn.value = on;
  const s = settings();
  s.tapPureReading = on;
  saveSettings();
  if (!on) exitPureReading();
}

export function exitPureReading(): void {
  setPureReading(false);
}

function setPureReading(next: boolean): void {
  if (next) void enterFullscreen();
  else leaveReadingFullscreen();
  pureReadingActive.value = next;
  document.body.classList.toggle('stn-pure-reading', next);
}

function ensurePureReadingCss(): void {
  let el = document.getElementById(PURE_STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = PURE_STYLE_ID;
    document.head.appendChild(el);
  }
  el.textContent = `
/* 纯享沉浸阅读：收起顶栏与底部输入栏，并将 #sheld 与 #chat 顶天立地拉伸至 100dvh 覆盖上下留白 */
body.stn-pure-reading .stn-nav,
body.stn-pure-reading #top-bar,
body.stn-pure-reading #top-settings-holder {
  opacity: 0 !important;
  transform: translate3d(0, -100%, 0) !important;
  pointer-events: none !important;
  transition: opacity 0.22s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
body.stn-pure-reading #sheld:not(#stn-a):not(#stn-b) {
  top: 0 !important;
  bottom: 0 !important;
  height: 100vh !important;
  height: 100dvh !important;
  max-height: 100vh !important;
  max-height: 100dvh !important;
}
body.stn-pure-reading #chat:not(#stn-a):not(#stn-b),
body.stn-pure-reading #sheld #chat:not(#stn-a):not(#stn-b) {
  flex: 1 1 100% !important;
  height: 100% !important;
  max-height: 100% !important;
  padding-top: max(12px, env(safe-area-inset-top, 0px)) !important;
  padding-bottom: max(18px, env(safe-area-inset-bottom, 0px)) !important;
  box-sizing: border-box !important;
}
body.stn-pure-reading #form_sheld:not(#stn-a):not(#stn-b),
body.stn-pure-reading #sheld #form_sheld:not(#stn-a):not(#stn-b) {
  position: absolute !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  height: 0 !important;
  min-height: 0 !important;
  max-height: 0 !important;
  padding: 0 !important;
  margin: 0 !important;
  border: 0 !important;
  overflow: hidden !important;
  opacity: 0 !important;
  transform: translate3d(0, 100%, 0) !important;
  pointer-events: none !important;
  transition: opacity 0.22s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
body.stn-pure-reading:not(.stn-compact) .stn-left {
  opacity: 0 !important;
  pointer-events: none !important;
  transition: opacity 0.22s ease !important;
}
.stm-pure-controls {
  position: fixed;
  top: max(10px, env(safe-area-inset-top, 10px));
  right: 12px;
  z-index: 2147483634;
  display: flex;
  gap: 6px;
}
.stm-pure-exit-pill {
  height: 28px;
  padding: 0 11px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(14, 18, 28, 0.42);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #f2f4f8;
  font-size: 12px;
  cursor: pointer;
  opacity: 0.42;
  transition: opacity 0.18s ease, background 0.18s ease;
}
.stm-pure-exit-pill:hover {
  opacity: 0.95;
  background: rgba(14, 18, 28, 0.72);
}

/* 楼层剧情目录侧抽屉：必须用 dvw/dvh 独立定位与 2147483635+ 层级，严禁用 inset:0 + height:100%（酒馆或第三方美化把 html/body 变成 0×0 框或加高维遮罩时会整窗隐身） */
.stm-catalog-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100dvw;
  height: 100dvh;
  z-index: 2147483635;
  background: rgba(8, 10, 16, 0.5);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}
.stm-catalog-sheet {
  position: fixed;
  top: 0;
  right: 0;
  width: min(420px, 94dvw);
  height: 100dvh;
  max-height: 100dvh;
  z-index: 2147483636;
  background: var(--stnd-bg1, var(--SmartThemeBlurTintColor, #1a1d26));
  color: var(--stnd-text1, var(--SmartThemeBodyColor, #eceef4));
  border-left: 1px solid var(--stnd-hairline, rgba(160, 175, 200, 0.18));
  box-shadow: -12px 0 38px rgba(0, 0, 0, 0.42);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: var(--stnd-font, inherit);
}
.stm-catalog-head {
  padding: 14px 16px 10px;
  border-bottom: 1px solid var(--stnd-hairline, rgba(255, 255, 255, 0.1));
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.stm-catalog-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.stm-catalog-title-row b {
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 7px;
}
.stm-catalog-list {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 10px 12px 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.stm-catalog-item {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 11px;
  border-radius: 10px;
  background: var(--stnd-bg2, rgba(255, 255, 255, 0.04));
  border: 1px solid transparent;
  transition: background 0.14s ease, border-color 0.14s ease;
}
.stm-catalog-item:hover {
  border-color: var(--stnd-hairline, rgba(255, 255, 255, 0.16));
  background: var(--stnd-bg2-hover, rgba(255, 255, 255, 0.07));
}
.stm-catalog-item.is-bookmarked {
  border-color: color-mix(in srgb, var(--stnd-accent, #5b8def) 40%, transparent);
}
.stm-catalog-jump {
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.stm-catalog-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  opacity: 0.72;
}
.stm-catalog-floor-tag {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(128, 140, 170, 0.16);
}
.stm-catalog-heading-badge {
  color: var(--stnd-accent, #6b9eff);
  font-weight: 600;
}
.stm-catalog-text {
  font-size: 13.5px;
  line-height: 1.42;
  font-weight: 500;
  overflow-wrap: anywhere;
}
.stm-catalog-acts {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: none;
}
.stm-catalog-star {
  border: 1px solid var(--stnd-hairline, rgba(150, 165, 190, 0.22));
  background: rgba(128, 140, 170, 0.08);
  color: inherit;
  height: 28px;
  padding: 0 9px;
  gap: 4px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  opacity: 0.86;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.stm-catalog-star i {
  font-size: 11.5px !important;
  color: currentColor !important;
}
.stm-catalog-star:not(.on) i.fa-star {
  opacity: 0.38;
}
.stm-catalog-star:hover {
  opacity: 1;
  background: rgba(245, 185, 66, 0.14);
}
.stm-catalog-star.on {
  opacity: 1;
  color: #e09f1f !important;
  border-color: rgba(245, 185, 66, 0.48) !important;
  background: rgba(245, 185, 66, 0.16) !important;
  font-weight: 600;
}
.stm-catalog-star.on i {
  color: #f5b942 !important;
}
`;
}

const memoryBookmarksByChat = new Map<string, Record<string, string>>();

function currentChatStorageKey(): string {
  try {
    const c = ctx() as { chatId?: string; getCurrentChatId?: () => string };
    const id = String(c?.chatId ?? c?.getCurrentChatId?.() ?? '').trim();
    return id || '__active__';
  } catch {
    return '__active__';
  }
}

function sanitizeBookmarkMap(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (Number.isInteger(Number(k)) && Number(k) >= 0) {
      out[k] = typeof v === 'string' ? v.trim().slice(0, 40) : '';
    }
  }
  return out;
}

function readBookmarks(): Record<string, string> {
  const chatKey = currentChatStorageKey();
  try {
    const metaRaw = ctx()?.chatMetadata?.[BOOKMARK_META_KEY];
    if (metaRaw && typeof metaRaw === 'object' && !Array.isArray(metaRaw)) {
      const parsed = sanitizeBookmarkMap(metaRaw);
      memoryBookmarksByChat.set(chatKey, parsed);
      return parsed;
    }
  } catch { /* ignore */ }

  const mem = memoryBookmarksByChat.get(chatKey);
  if (mem) return { ...mem };

  try {
    const lsRaw = localStorage.getItem(`stm_bm_v1:${chatKey}`);
    if (lsRaw) {
      const parsed = sanitizeBookmarkMap(JSON.parse(lsRaw));
      memoryBookmarksByChat.set(chatKey, parsed);
      return parsed;
    }
  } catch { /* ignore */ }
  return {};
}

function writeBookmarks(next: Record<string, string>): void {
  const clean = sanitizeBookmarkMap(next);
  const chatKey = currentChatStorageKey();
  memoryBookmarksByChat.set(chatKey, clean);

  try {
    if (Object.keys(clean).length === 0) localStorage.removeItem(`stm_bm_v1:${chatKey}`);
    else localStorage.setItem(`stm_bm_v1:${chatKey}`, JSON.stringify(clean));
  } catch { /* ignore */ }

  try {
    const c = ctx() as Record<string, unknown> & {
      chatMetadata?: Record<string, unknown>;
      updateChatMetadata?: (patch: Record<string, unknown>, reset?: boolean) => void;
      saveMetadataDebounced?: () => void;
      saveMetadata?: () => Promise<void>;
    };
    const meta = c?.chatMetadata;
    if (meta && typeof meta === 'object') {
      if (Object.keys(clean).length === 0) delete meta[BOOKMARK_META_KEY];
      else meta[BOOKMARK_META_KEY] = { ...clean };
    } else if (typeof c?.updateChatMetadata === 'function') {
      c.updateChatMetadata({ [BOOKMARK_META_KEY]: { ...clean } }, false);
    }
    if (typeof c?.saveMetadataDebounced === 'function') c.saveMetadataDebounced();
    else void c?.saveMetadata?.();
  } catch { /* 标准版酒馆只读 chatMetadata 时由本地存储兜底，绝不吞掉点击响应 */ }

  bookmarksTick.value++;
}

let tapInstalled = false;
export function installReadingExperience(): void {
  if (tapInstalled) return;
  tapInstalled = true;
  tapPureReadingOn.value = Boolean(settings().tapPureReading);
  ensurePureReadingCss();

  let pendingRead: ReturnType<typeof setTimeout> | undefined;
  let handledTouch = false;
  let multiTap = false;
  let hadSelection = false;
  let downState: { x: number; y: number; t: number; btn: number } | null = null;
  shellActive.subscribe(on => {
    if (on) return;
    clearTimeout(pendingRead);
    pendingRead = undefined;
    downState = null;
    if (pureReadingActive.peek()) exitPureReading();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!shellActive.peek() || !tapPureReadingOn.peek()) return;
    handledTouch = false;
    hadSelection = tapPureReadingOn.value && !!window.getSelection()?.toString().trim();
    multiTap = pendingRead !== undefined;
    clearTimeout(pendingRead);
    pendingRead = undefined;
    if (e.isPrimary === false) { downState = null; return; }
    downState = { x: e.clientX, y: e.clientY, t: Date.now(), btn: e.button ?? 0 };
  }, { capture: true, passive: true });

  const onTap = (e: MouseEvent) => {
    if (!shellActive.peek() || !tapPureReadingOn.value || floorCatalogOpen.value || hadSelection || paraEditorOpen()) { downState = null; return; }
    if (document.body.classList.contains('stn-home')) { downState = null; return; }
    const c = ctx();
    if ((c.characterId === undefined || c.characterId === null) && !c.groupId) { downState = null; return; }

    const gesture = downState
      ? { dx: e.clientX - downState.x, dy: e.clientY - downState.y, durationMs: Date.now() - downState.t, button: e.button ?? downState.btn }
      : { dx: 0, dy: 0, durationMs: 80, button: e.button ?? 0 };
    downState = null;

    let sel = '';
    try { sel = String(window.getSelection?.()?.toString() || ''); } catch { /* ignore */ }
    if (isSafePureReadingTapTarget(e.target as Element | null, gesture, sel)) {
      const mode = settings().paraEditTrigger;
      if ((e.target as Element).closest('.mes_text') && (mode === 'dblclick' || mode === 'triple' || multiTap)) {
        if (multiTap || e.detail > 1) return;
        const target = e.target as Element;
        const active = pureReadingActive.value;
        pendingRead = setTimeout(() => {
          pendingRead = undefined;
          if (target.isConnected && tapPureReadingOn.value && !floorCatalogOpen.value
            && !paraEditorOpen() && active === pureReadingActive.value && !window.getSelection()?.toString().trim()) setPureReading(!active);
        }, PARAGRAPH_TAP_MS);
      } else setPureReading(!pureReadingActive.value);
    }
  };

  // TRT 的正文可能截住 click，触摸松手时处理一次，忽略随后合成的 click。
  if (isTrt()) {
    document.addEventListener('pointercancel', () => { downState = null; handledTouch = true; }, true);
    document.addEventListener('pointerup', e => {
      if (e.pointerType !== 'touch' || !downState || !e.isPrimary) return;
      handledTouch = true;
      onTap(e);
    }, true);
  }
  document.addEventListener('click', e => {
    if (!handledTouch) onTap(e);
  }, isTrt());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (floorCatalogOpen.value) closeFloorCatalog();
      else if (pureReadingActive.value) exitPureReading();
    }
  });
}

function previousReadingPage() {
  const chat = document.getElementById('chat');
  if (chat) chat.scrollBy({ top: -Math.round(chat.clientHeight * 0.8), behavior: 'smooth' });
}

export function PureReadingHost() {
  const active = pureReadingActive.value;
  const open = floorCatalogOpen.value;
  return (
    <>
      {active && (
        <div class="stm-pure-controls">
          {readingFullscreenLost.value
            ? <button type="button" class="stm-pure-exit-pill" onClick={() => void enterFullscreen()}>恢复全屏</button>
            : isIosTrt() && <button type="button" class="stm-pure-exit-pill" onClick={previousReadingPage}>↑ 上一屏</button>}
          <button type="button" class="stm-pure-exit-pill" onClick={exitPureReading}
            title="退出纯享阅读（也可轻点正文空白处或按 Esc）">
            ✦ 退出纯享
          </button>
        </div>
      )}
      {open && <FloorCatalogModal />}
    </>
  );
}

function FloorCatalogModal() {
  void bookmarksTick.value;
  const [filter, setFilter] = useState<'ai' | 'all' | 'bookmarked'>('ai');
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  const bookmarks = readBookmarks();
  const chatArr: RawChatFloorLike[] = (() => {
    try { return Array.isArray(ctx()?.chat) ? ctx().chat : []; } catch { return []; }
  })();

  const data = useMemo(
    () => buildFloorCatalogEntries(chatArr, { bookmarks, filter, query }),
    [chatArr.length, bookmarksTick.value, filter, query],
  );

  // 打开目录时自动定位到最新楼层，免得上百楼长对话每次还要从第 0 楼往下翻
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  const latestAiFloor = useMemo(() => {
    for (let i = chatArr.length - 1; i >= 0; i--) {
      if (!chatArr[i]?.is_system && !chatArr[i]?.is_user) return i;
    }
    return chatArr.length > 0 ? chatArr.length - 1 : -1;
  }, [chatArr.length]);

  const bookmarkLatestFloor = () => {
    if (latestAiFloor < 0) return;
    const cur = readBookmarks();
    const k = String(latestAiFloor);
    if (!(k in cur)) {
      writeBookmarks({ ...cur, [k]: '' });
      toast('success', `已将最新第 #${latestAiFloor} 楼加入剧情书签`);
    }
    setEditingId(latestAiFloor);
    setNoteDraft(cur[k] || '');
    const el = listRef.current;
    if (el) setTimeout(() => { el.scrollTop = el.scrollHeight; }, 30);
  };

  const toggleStar = (mesId: number) => {
    const next = { ...readBookmarks() };
    const k = String(mesId);
    if (k in next) {
      delete next[k];
      if (editingId === mesId) setEditingId(null);
      writeBookmarks(next);
      toast('info', `已取消 #${mesId} 楼书签`);
    } else {
      next[k] = '';
      writeBookmarks(next);
      setEditingId(mesId);
      setNoteDraft('');
      toast('success', `已收藏 #${mesId} 楼，可顺手写一句备注`);
    }
  };

  const saveNote = (mesId: number) => {
    const next = { ...readBookmarks(), [String(mesId)]: noteDraft.trim().slice(0, 40) };
    writeBookmarks(next);
    setEditingId(null);
    toast('success', `已保存 #${mesId} 楼书签备注`);
  };

  const onJump = async (mesId: number) => {
    closeFloorCatalog();
    const ok = await jumpToChatFloor(mesId);
    if (!ok) toast('warning', `未能定位到第 #${mesId} 楼`);
  };

  const latestBookmarked = latestAiFloor >= 0 && String(latestAiFloor) in bookmarks;

  return (
    <>
      <div data-stn-part="overlay" class="stm-catalog-backdrop" onClick={closeFloorCatalog} />
      <aside data-stn-part="dialog" data-stn-frame="viewport" class="stm-catalog-sheet stn-scope" role="dialog" aria-label="楼层剧情目录与书签" onClick={(e) => e.stopPropagation()}>
        <div class="stm-catalog-head">
          <div class="stm-catalog-title-row">
            <b><i class="fa-solid fa-book-bookmark" aria-hidden="true" /> 剧情目录与书签</b>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                data-stn-action="choice" aria-pressed={tapPureReadingOn.value} class={`stm-pill ${tapPureReadingOn.value ? 'active' : ''}`}
                title="轻点正文进入纯享全屏阅读，再点全部恢复"
                onClick={() => setTapPureReadingEnabled(!tapPureReadingOn.value)}
              >
                轻触纯享：{tapPureReadingOn.value ? '开' : '关'}
              </button>
              <button data-stn-part="icon" type="button" class="stn-icon-btn" aria-label="关闭目录" onClick={closeFloorCatalog}>
                <i class="fa-solid fa-xmark" />
              </button>
            </div>
          </div>

          <small class="stn-muted" style={{ lineHeight: 1.4 }}>
            点任意一行直接跳回该楼；点右侧 ☆ 收藏关键剧情并可写备注（不耗 Token）。
          </small>

          <SearchField type="search"
            class="text_pole"
            placeholder="搜索楼层号 (#12)、多关键词（如 钟楼 怀表）或全文台词…"
            value={query}
            onSearch={setQuery}
          />

          <div data-stn-part="segments" class="stm-folder-pills">
            <button type="button" aria-pressed={filter === 'ai'} class={`stm-pill ${filter === 'ai' ? 'active' : ''}`} onClick={() => setFilter('ai')}>
              仅剧情 ({data.aiCount})
            </button>
            <button type="button" aria-pressed={filter === 'all'} class={`stm-pill ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
              全部 ({data.totalCount})
            </button>
            <button type="button" aria-pressed={filter === 'bookmarked'} class={`stm-pill ${filter === 'bookmarked' ? 'active' : ''}`} onClick={() => setFilter('bookmarked')}>
              ★ 书签 ({data.bookmarkCount})
            </button>
            {latestAiFloor >= 0 && (
              <button
                type="button"
                aria-pressed={latestBookmarked} class={`stm-pill ${latestBookmarked ? 'active' : ''}`}
                title="一键把当前最新一楼加入书签并填写备注"
                onClick={bookmarkLatestFloor}
              >
                <i class="fa-solid fa-star" style={latestBookmarked ? { color: '#f5b942' } : { opacity: 0.42 }} aria-hidden="true" /> {latestBookmarked ? `最新 #${latestAiFloor} 已藏` : `收藏最新 #${latestAiFloor} 楼`}
              </button>
            )}
          </div>
        </div>

        <div ref={listRef} class="stm-catalog-list">
          {data.items.length === 0 ? (
            <small class="stn-muted" style={{ padding: '18px 8px', textAlign: 'center' }}>
              {filter === 'bookmarked' ? '还没有收藏书签，点右侧星标即可标记关键剧情楼层。' : '没有匹配的楼层记录。'}
            </small>
          ) : data.items.map((it) => (
            <div key={it.mesId} data-stn-frame={it.bookmarked ? 'card' : undefined} class={`stm-catalog-item ${it.bookmarked ? 'is-bookmarked' : ''}`}>
              <button type="button" class="stm-catalog-jump" onClick={() => void onJump(it.mesId)}>
                <div class="stm-catalog-meta">
                  <span class="stm-catalog-floor-tag">#{it.mesId}</span>
                  <span>{it.name}</span>
                  {it.hasHeading && <span class="stm-catalog-heading-badge">章节/场景</span>}
                </div>
                <div class="stm-catalog-text">{it.displayTitle}</div>
                {it.matchSnippet && (
                  <small class="stn-muted" style={{ display: 'block', marginTop: '2px', fontSize: '11.5px', lineHeight: 1.38 }}>
                    ↳ {it.matchSnippet}
                  </small>
                )}
              </button>

              <div data-stn-part="tools" class="stm-catalog-acts">
                {it.bookmarked && (
                  <button
                    type="button"
                    data-stn-action="tool" class="stm-catalog-star"
                    title="编辑书签备注"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingId(editingId === it.mesId ? null : it.mesId);
                      setNoteDraft(it.bookmarkNote || '');
                    }}
                  >
                    <i class="fa-solid fa-pen" />
                    <span>备注</span>
                  </button>
                )}
                <button
                  type="button"
                  data-stn-action="choice" aria-pressed={it.bookmarked} class={`stm-catalog-star ${it.bookmarked ? 'on' : ''}`}
                  title={it.bookmarked ? '取消书签' : '加入书签'}
                  onClick={(e) => { e.stopPropagation(); toggleStar(it.mesId); }}
                >
                  <i class="fa-solid fa-star" />
                  <span>{it.bookmarked ? '已藏' : '书签'}</span>
                </button>
              </div>

              {editingId === it.mesId && (
                <div style={{ width: '100%', marginTop: '6px', display: 'flex', gap: '6px' }} onClick={(e) => e.stopPropagation()}>
                  <input data-stn-part="field"
                    class="text_pole"
                    type="text"
                    maxLength={40}
                    placeholder="输入书签备注名…"
                    value={noteDraft}
                    onInput={(e) => setNoteDraft((e.currentTarget as HTMLInputElement).value)}
                  />
                  <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => saveNote(it.mesId)}>保存</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}
