import { watchCompactViewport, compactViewport } from '../core/paperViewport';
import { pet } from '../look/paperCompanion';
import { paperLayout } from '../look/paperLayout';
import { SideChoices } from '../ui/SideChoices';
import { usePickerViewport } from '../ui/PickerSheet';
import type { ComponentChildren } from 'preact';
/**
 * 三栏外壳：左栏（全局设定 + 最近的聊天）+ 中间顶部导航条 + 右侧聊天工具箱。
 * 手机（≤ 1000px，body.stn-compact）：同一套东西换个排法——左栏变成 ☰ 打开的抽屉，
 * 导航条只留 ☰、角色名（点了切换存档）、存档、人设头像（点了打开人设面板）和聊天工具箱；状态栏不显示。
 * 新聊天在存档列表和输入框左边的 ☰ 菜单里。
 */
import { signal } from '@preact/signals';
import { getCompatStorage } from '../core/legacyCompat';
import { installMobileViewportGuard, observeViewportWidth, scheduleAfterKeyboardSettle } from '../core/mobileViewportGuard';
import { matchSearch } from '../core/text';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Menu } from '../ui/Menu';
import { askUpdate, checkForUpdate, checkingUpdate, installedVersion, newVersion, noteLayoutChange } from '../tools/update';
import { APP_NAME, ILLUSTRATION_NAME, MEMORY_NAME, WRITER_NAME } from '../core/name';
import { ctx, currentCharacter, peekSettings, saveSettings, settings, confirmText, toast } from '../st/st';
import { openPanel, panelOpen } from '../ui/Panel';
import { openFloorCatalog } from '../ui/FloorCatalogDialog';
import { useLazyComponent, useLazyState } from '../ui/LazyMount';
import { ActionFeedback } from '../ui/common';
import { isStarPortTileActive, resolveStarPortRouteForDrawer, type RoutableDrawerKey } from '../core/topbarRoute';
import { DRAWERS, drawerButtonHandlers, extButtonHandlers, extDrawers, openDrawer, openDrawers, openExt, type DrawerKey } from './drawers';
import { ToolboxButton } from './EnvStatus';
import { applyingCard, applyingPreset } from '../tools/env/autoapply';
import { lookApplying } from '../look/cardLook';
import { openPersonaPicker, personaStatus, StatusBar, worldStatus } from './StatusBar';
import { personaThumb } from '../st/personas';
import { ChatAvatar } from './ChatAvatar';
import { DropHint, installWindowDrop, openImport, windowDrag } from '../ui/quickImport';
import { HubMastheadSwitcher } from '../ui/HubSwitcher';
import { StarNavNeedle } from '../ui/TitleBar';
import { nativeDrawersOn } from './nativeMode';
import {
  activeLooksSubMode,
  requestedLooksSubMode,
  requestedLooksTopTab,
  closeSheet,
  globalTab,
  openGacha,
  openGlobal,
  openStarMemory,
  openStarPaint,
  openStarPortBackgrounds,
  openStarPortSettings,
  openStarVoice,
  openStarWriter,
  hubSheetOpen,
  sheetOpen,
  sheetStandaloneIllust,
  sheetStandaloneMemory,
  sheetStandaloneVoice,
  sheetStandaloneWriter,
  shellActive, compactLayout,
} from '../ui/views';

import { charsTick, recentImports, openCharacter } from './characters';
import { openFloatMenu } from '../ui/floatMenu';
import { chatNotesTick, getChatAlias, promptEditChatAlias, setChatAlias } from '../tools/chatNotes';
import {
  currentChatKey,
  deleteRecentChat,
  isCurrentChat,
  openRecentChat,
  refreshRecentSoon,
  setRecentVisible,
  rehydrateRecentChatsIfReady,
  prettyChatName,
  shortSaveName,
  recentChats,
  recentLoading,
  recentTask,
  shortTime,
  timeGroup,
  togglePinnedChat,
  type RecentChat,
} from './recent';

const loadHomeGallery = () => import('./Home');
const earlyGallery = signal<typeof import('./Home')['default'] | null>(null);

// Begin alongside the host imports. If it arrives after the shell, show it
// immediately. The regular lazy loader still handles failures and retries.
export function preloadHomeGallery() {
  if (!window.SillyTavern || peekSettings().shellEnabled !== true || inChat()) return;
  void loadHomeGallery().then(m => { earlyGallery.value = m.default; }, () => {});
}

export const shellOn = signal(false);
export const leftCollapsed = signal(false);
/** Bumped on chat changes so the nav bar re-reads character / chat name. */
export const chatTick = signal(0);
/**
 * 人设、酒馆设置变了：只有状态栏要重画。和 chatTick 分开，免得编辑人设时每打一个字整个外壳
 * （导航条、左栏列表、工具箱按钮）都重画一遍；也稍微攒一下，停下来再画。
 */
export const personaTick = signal(0);
let personaTimer: ReturnType<typeof setTimeout> | undefined;
function bumpPersona(): void {
  clearTimeout(personaTimer);
  personaTimer = setTimeout(() => { personaTick.value++; }, 250);
}

const COLLAPSE_KEY = 'stn-shell-left-collapsed';
// 常用功能固定两行；设置和背景保留在底部更多。
const CURATED_TOPBAR_KEYS = [
  { key: 'preset', short: '预设' },
  { key: 'api', short: 'API' },
  { key: 'worldinfo', short: '世界书' },
  { key: 'persona', short: '人设' },
  { key: 'looks', short: '美化' },
  { key: 'regex', short: '正则' },
  { key: 'extensions', short: '扩展' },
] as const;
const loadDrawerSearch = () => import('./DrawerSearch');

/** Whether the API is connected (ST's online_status). */
export const apiOnline = signal(true);
/** True on the home screen (no character or group open). */
export const homeActive = signal(false);
/** Phone / narrow window: the left column becomes a drawer opened from ☰. */
export const compact = compactLayout;
export const navOpen = signal(false);

function readOnline(): void {
  const st = String(ctx().onlineStatus ?? '');
  apiOnline.value = !!st && st !== 'no_connection';
}

/** ST's temporary assistant chat has no character and fires no CHAT_CHANGED; we know it only because we opened it. */
let inTempChat = false;

// 用媒体查询判断窄屏：读 window.innerWidth 会在酒馆改页面的同时强制重新排版（手机上每次换聊天 6–14 毫秒）
function applyBodyClasses(): void {
  const b = document.body.classList;
  b.toggle('stn-shell', shellOn.value);
  document.documentElement.toggleAttribute('data-stn-shell', shellOn.value);
  compact.value = compactViewport();
  if (!compact.value || !shellOn.value) navOpen.value = false;
  b.toggle('stn-compact', shellOn.value && compact.value);
  b.toggle('stn-nav-open', navOpen.value);
  b.toggle('stn-shell-lcollapsed', shellOn.value && leftCollapsed.value && !compact.value);
  const c = ctx();
  const home = (c.characterId === undefined || c.characterId === null) && !c.groupId && !inTempChat;
  b.toggle('stn-home', shellOn.value && home);
  homeActive.value = home;
  shellActive.value = shellOn.value;
}

// Local test build: identify the activation path without logging chat data
// or hooking any of the host's drawer events.
type ShellSource = '扩展设置' | '星港常规设置' | '魔法棒菜单' | '斜杠命令' | '外部接口';
export const shellActivation = signal('');
export function setShellEnabled(on: boolean, source: ShellSource = '外部接口'): void {
  if (typeof on !== 'boolean') return;
  if (on !== shellOn.peek()) {
    noteLayoutChange();
    if (on) shellActivation.value = source;
  }
  shellOn.value = on;
  settings().shellEnabled = on;
  saveSettings();
  applyBodyClasses();
}

export function setNavOpen(v: boolean): void {
  navOpen.value = v;
  applyBodyClasses();
}

function setCollapsed(v: boolean): void {
  leftCollapsed.value = v;
  try { localStorage.setItem(COLLAPSE_KEY, v ? '1' : '0'); } catch { /* ignore */ }
  applyBodyClasses();
}

function trigger(selector: string): void {
  const $ = window.jQuery;
  if ($) $(selector).first().trigger('click');
  else document.querySelector<HTMLElement>(selector)?.click();
}

function inSavedChat(): boolean {
  const c = ctx();
  return (c.characterId !== undefined && c.characterId !== null) || !!c.groupId;
}

function inChat(): boolean {
  return inSavedChat() || inTempChat;
}

export function openShellSearch(): void {
  if (!shellOn.value) return;
  if (compact.value) setNavOpen(true);
  else if (leftCollapsed.value) setCollapsed(false);
  requestAnimationFrame(() => {
    if (shellOn.peek() && (!compact.peek() || navOpen.peek())) {
      document.querySelector<HTMLInputElement>('#stn-shell-root .stm-left-search input')?.focus({ preventScroll: true });
    }
  });
}

/** CHAT_CHANGED fires after the host mounts the chat. Retire the shelf before
 * other listeners invalidate the character index or await card dependencies. */
export function leaveShelfForLoadedChat(): void {
  if (!homeActive.peek() || !shellOn.peek() || !inSavedChat()) return;
  document.body.classList.remove('stn-home');
  homeActive.value = false;
}

export function goHome(): void {
  if (inChat()) trigger('#option_close_chat');
}

/** Only offered inside a chat: a new save for the current character / group (ST asks to confirm). */
/** 手机顶栏：现在用的人设的头像，点了打开人设面板（和电脑状态栏里的人设一样）。 */
function PersonaButton() {
  void personaTick.value; // 酒馆换了人设（人设面板里换、换聊天时自动换）就重画
  const p = personaStatus();
  if (!p.avatar) return null;
  return (
    <button data-stn-part="icon"
      type="button"
      class="stn-icon-btn stn-nav-persona"
      title={`人设快切：${p.name}`}
      aria-label={`人设快切：${p.name}`}
      onClick={(e) => openPersonaPicker(e.currentTarget as HTMLElement)}
    >
      <ChatAvatar target={{ kind: 'persona', id: p.avatar }} fallback={personaThumb(p.avatar)} />
    </button>
  );
}

function newChat(): void {
  if (inSavedChat()) trigger('#option_start_new_chat');
}

// ---------------------------------------------------------------- left ---

/** 每一行右下角一个「⋯」：置顶、存档备注名、这张卡的所有存档、删除这个存档。 */
function recentMenu(r: RecentChat, anchor: HTMLElement): void {
  const target = { avatar: r.avatar, group: r.group, chatId: r.chatId };
  const alias = getChatAlias(target);
  const origName = prettyChatName(r.chatId, r.name);
  openFloatMenu(anchor, `${r.name} · ${alias || origName}`, [
    { label: r.pinned ? '取消置顶' : '置顶', icon: 'fa-thumbtack', run: () => togglePinnedChat(r) },
    {
      label: alias ? '修改存档备注名…' : '设置存档备注名…',
      icon: 'fa-tag',
      run: () => { void promptEditChatAlias(target, origName); },
    },
    ...(alias
      ? [{
          label: '清除存档备注名',
          icon: 'fa-eraser',
          run: () => {
            setChatAlias(target, '');
            toast('info', '已清除存档备注名');
          },
        }]
      : []),
    { label: '所有存档', icon: 'fa-clock-rotate-left', run: async () => {
      await openRecentChat(r);
      // 等真的换到这个聊天再打开存档页（大聊天载入慢，不等的话会列出上一张卡的存档）
      for (let i = 0; i < 50 && String(ctx().getCurrentChatId?.() ?? '') !== r.chatId; i++) await new Promise((ok) => setTimeout(ok, 100));
      await new Promise((ok) => setTimeout(ok, 300));
      trigger('#option_select_chat');
    } },
    { intent: 'delete' as const, label: '删除…', icon: 'fa-trash-can', danger: true, run: () => deleteRecentChat(r) },
  ]);
}

function RecentRow({ r, current }: { r: RecentChat; current: boolean }) {
  void chatNotesTick.value;
  const task = recentTask(r);
  const status = task?.unread ? '已回复' : task?.state === 'running' ? '生成中' : task?.state === 'failed' ? '生成失败' : '';
  const alias = getChatAlias({ avatar: r.avatar, group: r.group, chatId: r.chatId });
  return (
    <div class="stn-recent-item">
    <button type="button" class={`stn-recent-row ${current ? 'current' : ''}`} onClick={() => { void openRecentChat(r); }} title={`${r.name}${alias ? ` · [${alias}]` : ''} · ${r.chatId}`}>
      <img class="stn-recent-avatar" src={r.thumb} alt="" loading="lazy" />
      <span class="stn-recent-main">
        <span class="stn-recent-line1">
          <span class="stn-recent-name">{r.name}</span>
          {alias && <span class="stm-recent-alias-tag" title={`存档备注：${alias}`}>{alias}</span>}
          {status ? <span class="stn-recent-task" data-state={task?.state} aria-label={task?.unread ? '已回复，未读' : status}>{status}</span>
            : <span class="stn-recent-time">{shortTime(r.time)}</span>}
        </span>
        <span class="stn-recent-preview">{r.preview || alias || prettyChatName(r.chatId, r.name)}</span>
      </span>
    </button>
    <button type="button" class="stn-recent-more" title="置顶、备注存档名、所有存档、删除" aria-label="更多" aria-haspopup="menu" onClick={(e) => { e.stopPropagation(); recentMenu(r, e.currentTarget as HTMLElement); }}>
      <i class="fa-solid fa-ellipsis" />
    </button>
    </div>
  );
}

/** 不搜索时先画这么多行，往下有「显示更多」。几百个聊天全画出来，手机上开关侧边栏会卡。 */
const RECENT_PAGE = 40;

function ChatList({ q, position }: { q: string; position: {limit: number; top: number} }) {
  void chatTick.value; // re-render current-chat highlight
  void chatNotesTick.value;
  void charsTick.value;
  const [limit, setLimit] = useState(position.limit);
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = position.top;
  }, []);
  useEffect(() => { position.limit = limit; }, [limit]);
  useEffect(() => {
    if (recentChats.value.length) return;
    if (rehydrateRecentChatsIfReady()) return;
    if (!recentLoading.value) refreshRecentSoon(200);
  }, [charsTick.value]);
  const query = q.trim().toLowerCase();
  const matched = useMemo(
    () =>
      !query ? recentChats.value : recentChats.value.filter((r) => {
        const alias = getChatAlias({ avatar: r.avatar, group: r.group, chatId: r.chatId });
        return matchSearch(query, r.name, alias, r.preview, r.chatId);
      }),
    [recentChats.value, query, chatNotesTick.value],
  );
  const more = query ? 0 : Math.max(0, matched.length - limit);
  const groups = useMemo(() => {
    const out: { label: string; items: RecentChat[] }[] = [];
    for (const r of more ? matched.slice(0, limit) : matched) {
      const label = timeGroup(r);
      const last = out[out.length - 1];
      if (last?.label === label) last.items.push(r);
      else out.push({ label, items: [r] });
    }
    return out;
  }, [matched, more, limit]);
  // 当前聊天只算一次，不在每一行里各问一遍酒馆
  const cur = currentChatKey();
  return (
    <div ref={list} class="stn-recent" onScroll={e => { position.top = e.currentTarget.scrollTop; }}>
      {groups.map((g) => (
        <section key={g.label} class="stn-recent-group">
          <h4>{g.label}</h4>
          {g.items.map((r) => <RecentRow key={r.key} r={r} current={isCurrentChat(r, cur)} />)}
        </section>
      ))}
      {more > 0 && <button type="button" class="stn-recent-showmore" onClick={() => setLimit((n) => n + RECENT_PAGE * 2)}>显示更多（还有 {more} 个）</button>}
      {!groups.length && <div class="stn-recent-empty">{recentLoading.value ? '读取中…' : q ? '没有符合的聊天' : '还没有聊天'}</div>}
    </div>
  );
}

// 左栏列表：最近聊过的聊天，或者最近导入的角色卡（刚导入、还没聊过的卡在「最近聊过」里看不到）
type LeftMode = 'chats' | 'added';
const LEFT_MODE_KEY = 'stn-left-mode';
const leftMode = signal<LeftMode>((() => (getCompatStorage(LEFT_MODE_KEY) === 'added' ? 'added' : 'chats'))());
function setLeftMode(m: LeftMode): void {
  leftMode.value = m;
  try { localStorage.setItem(LEFT_MODE_KEY, m); } catch { /* ignore */ }
}

type Imported = ReturnType<typeof recentImports>[number];
function AddedRow({ it, current }: { it: Imported; current: boolean }) {
  const thumb = useMemo(() => ctx().getThumbnailUrl('avatar', it.avatar), [it]);
  const open = () => {
    // A native reorder may have happened between rendering and tapping.
    const chars = ctx().characters;
    const index = chars[it.index]?.avatar === it.avatar ? it.index : chars.findIndex((c: {avatar: string}) => c.avatar === it.avatar);
    if (index >= 0) void openCharacter({ kind: 'character', ref: String(index), name: it.name });
  };
  return (
    <button type="button" class={`stn-recent-row ${current ? 'current' : ''}`} onClick={open} title={it.name}>
      <img class="stn-recent-avatar" src={thumb} alt="" loading="lazy" />
      <span class="stn-recent-main">
        <span class="stn-recent-line1">
          <span class="stn-recent-name">{it.name}</span>
          <span class="stn-recent-time" title="导入时间">{shortTime(it.added)}</span>
        </span>
        <span class="stn-recent-preview">{it.lastChat ? `上次聊过 ${shortTime(it.lastChat)}` : '还没聊过'}</span>
      </span>
    </button>
  );
}

/** Characters by when they were imported, newest first, grouped like the chat list. */
function AddedList({ position }: { position: { limit: number; top: number } }) {
  void chatTick.value;
  const chars = ctx().characters;
  const items = useMemo(recentImports, [charsTick.value, chars, chars?.length]);
  const [limit, setLimit] = useState(position.limit);
  const list = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = position.top;
  }, []);
  const remaining = items.length - limit;
  useEffect(() => {
    position.limit = limit;
    if (!more.current || !list.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        observer.disconnect();
        setLimit(n => n + RECENT_PAGE);
      }
    }, { root: list.current, rootMargin: '200px' });
    observer.observe(more.current);
    return () => observer.disconnect();
  }, [limit, remaining]);
  const c = ctx();
  const active = c.groupId || c.characterId == null ? -1 : Number(c.characterId);
  const groups = useMemo(() => {
    const out: { label: string; items: Imported[] }[] = [];
    for (const it of items.slice(0, limit)) {
      const label = it.added ? timeGroup({ time: it.added } as RecentChat) : '更早';
      const last = out[out.length - 1];
      if (last?.label === label) last.items.push(it);
      else out.push({ label, items: [it] });
    }
    return out;
  }, [items, limit]);
  return (
    <div ref={list} class="stn-recent" onScroll={e => { position.top = e.currentTarget.scrollTop; }}>
      {groups.map((g) => (
        <section key={g.label} class="stn-recent-group">
          <h4>{g.label}导入</h4>
          {g.items.map((it) => <AddedRow key={it.avatar} it={it} current={it.index === active} />)}
        </section>
      ))}
      {remaining > 0 && <button type="button" ref={more} class="stn-recent-showmore" onClick={() => setLimit(n => n + RECENT_PAGE)}>显示更多（还有 {remaining} 张）</button>}
      {!groups.length && <div class="stn-recent-empty">还没有角色卡</div>}
    </div>
  );
}

/** 酒馆欢迎页上的东西（临时聊天、文档、版本号），首页中间换成了角色画廊，就挪到左栏底部。 */
function openTemporaryChat(): void {
  const click = () => {
    trigger('.openTemporaryChat');
    inTempChat = true;
    applyBodyClasses();
  };
  if (!inChat()) { click(); return; }
  goHome();
  let n = 0;
  const wait = () => {
    if (document.querySelector('.openTemporaryChat')) click();
    else if (n++ < 30) setTimeout(wait, 100);
  };
  setTimeout(wait, 100);
}

/** Leaving the shell is easy to click by accident, so confirm and say how to come back. */
export async function leaveShell(): Promise<void> {
  const ok = await confirmText('切回原版界面？', '想回来时，点输入框旁边的魔法棒 › 打开三栏界面。', '切回原版');
  if (ok) setShellEnabled(false);
}

/** ST version for the left footer, read once from ST's own /version endpoint. */
const stVersion = signal('');
function loadVersion(): void {
  fetch('/version').then((r) => r.json()).then((v: { pkgVersion?: string }) => { if (v?.pkgVersion) stVersion.value = v.pkgVersion; }).catch(() => { /* ignore */ });
}

/** 手机上：当前这张卡的入口（电脑上它们在导航条里）。 */

/**
 * 左栏第一层级 2×4 无框精选总控：
 * 5 个酒馆核心面板与美化、正则+ 第 8 格「星航台」总控。
 * 若装有第三方顶栏插件（如 Novel Inject），在下方以轻量小胶囊紧随显示。
 */
function openStarPortForTopbarKey(key: RoutableDrawerKey): void {
  const route = resolveStarPortRouteForDrawer(key);
  if (route.looksSubMode === 'backgrounds') {
    openStarPortBackgrounds();
    return;
  }
  if (route.settingsFocus) {
    openStarPortSettings(route.settingsFocus);
    return;
  }
  if (route.tab === 'looks') {
    activeLooksSubMode.value = 'lib';
    requestedLooksSubMode.value = 'lib';
  }
  openGlobal(route.tab);
}

function TavernTopBarDock({ onAction }: { onAction?: () => void }) {
  const apiWarn = !apiOnline.value;
  const w = worldStatus();
  const useNative = nativeDrawersOn.value;
  const hubOpen = hubSheetOpen.value;
  const paintSoloOpen = sheetOpen.value && sheetStandaloneIllust.value;
  const voiceSoloOpen = sheetOpen.value && sheetStandaloneVoice.value;
  const memorySoloOpen = sheetOpen.value && sheetStandaloneMemory.value;
  const writerSoloOpen = sheetOpen.value && sheetStandaloneWriter.value;
  const curTab = globalTab.value;
  const curLooksSub = activeLooksSubMode.value;
  const thirdPartyExts = extDrawers.value.filter(
    (x) => !/st[_-]persona[_-]wardrobe|st[_-]prompt[_-]stitcher/i.test(x.id),
  );
  const beautyActive = hubOpen && curTab === 'looks' && curLooksSub === 'lib';
  const scriptsActive = hubOpen && curTab === 'scripts';
  const anyTileMappedActive = scriptsActive || CURATED_TOPBAR_KEYS.some(({ key }) =>
    key === 'looks' ? beautyActive : key === 'regex' ? hubOpen && curTab === key :
      !useNative && isStarPortTileActive(key, { hubOpen, globalTab: curTab, looksSubMode: curLooksSub }),
  );

  return (
    <section class="stm-topbar-dock" aria-label="快捷总控">
      <SideChoices side="left" visible={navOpen.value}>
      <div class="stm-topbar-bento">
        {CURATED_TOPBAR_KEYS.map(({ key, short }) => {
          if (key === 'looks') {
            return <button key={key} data-side-name={short} type="button" class={`stm-topbar-tile ${beautyActive ? 'active' : ''}`} title="打开主题美化库"
              onClick={() => {
                if (beautyActive) closeSheet();
                else {
                  requestedLooksTopTab.value = 'library';
                  requestedLooksSubMode.value = 'lib';
                  activeLooksSubMode.value = 'lib';
                  openGlobal('looks');
                }
                onAction?.();
              }}>
              <span class="stm-topbar-tile-ico"><i class="fa-solid fa-palette fa-fw" aria-hidden="true" /></span>
              <span class="stm-topbar-tile-lbl">{short}</span>
            </button>;
          }
          if (key === 'regex') {
            const selected = hubOpen && curTab === key;
            return <button key={key} data-side-name={short} type="button" class={`stm-topbar-tile ${selected ? 'active' : ''}`}
              title={`打开「${short}」`} onClick={() => { if (selected) closeSheet(); else openGlobal(key); onAction?.(); }}>
              <span class="stm-topbar-tile-ico"><i class="fa-solid fa-code fa-fw" aria-hidden="true" /></span>
              <span class="stm-topbar-tile-lbl">{short}</span>
            </button>;
          }
          const d = DRAWERS.find((x) => x.key === key)!;
          const rKey = key as RoutableDrawerKey;
          const active = useNative
            ? openDrawers.value.includes(key)
            : isStarPortTileActive(rKey, { hubOpen, globalTab: curTab, looksSubMode: curLooksSub });
          const h = useNative ? drawerButtonHandlers(key) : null;
          const warnText = key === 'api' && apiWarn ? 'API 尚未连接' : key === 'worldinfo' ? w.warn : undefined;
          const count = key === 'worldinfo' && w.count > 0 ? w.count : 0;
          return (
            <button
              key={key} data-side-name={short}
              type="button"
              class={`stm-topbar-tile ${active ? 'active' : ''}`}
              title={warnText ? `${short}（${warnText}）` : `打开「${short}」`}
              onPointerDown={h?.onPointerDown}
              onClick={() => {
                if (h) {
                  h.onClick();
                } else if (active) {
                  closeSheet();
                } else {
                  openStarPortForTopbarKey(rKey);
                }
                onAction?.();
              }}
            >
              <span class="stm-topbar-tile-ico">
                <i class={`fa-solid ${d.icon} fa-fw`} aria-hidden="true" />
                {warnText && <span class="stm-util-dot" aria-hidden="true" />}
              </span>
              <span class="stm-topbar-tile-lbl">
                {short}
                {count > 0 && <em class="stm-topbar-tile-cnt"> {count}</em>}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          class={`stm-topbar-tile hub ${hubOpen && !anyTileMappedActive ? 'active' : ''}`}
          title="打开星航台（角色总表、人设衣柜、预设/世界书工作台、API库、美化工坊、正则与备份）"
          onClick={() => {
            if (hubOpen && !anyTileMappedActive) closeSheet();
            else openGlobal(anyTileMappedActive ? 'cards' : undefined);
            onAction?.();
          }}
        >
          <span class="stm-topbar-tile-ico">
            <i class="fa-solid fa-compass fa-fw" aria-hidden="true" />
          </span>
          <span class="stm-topbar-tile-lbl">星航台</span>
        </button>
      </div>

      <div class="stm-ext-pill-strip" aria-label="快捷直达与第三方顶栏扩展">
        <button
          type="button"
          class={`stm-ext-mini-pill ${writerSoloOpen ? 'active' : ''}`}
          title={`独立打开「${WRITER_NAME} · 写卡台」（角色卡创作、AI 红绿对比改稿与整卡体检）`}
          onClick={() => { openStarWriter(); onAction?.(); }}
        >
          <i class="fa-solid fa-feather-pointed fa-fw" aria-hidden="true" />
          <span>{WRITER_NAME}</span>
        </button>
        <button
          type="button"
          class={`stm-ext-mini-pill ${paintSoloOpen ? 'active' : ''}`}
          title={`独立打开「${ILLUSTRATION_NAME}」生图工坊（无需先进入星航台）`}
          onClick={() => { openStarPaint(); onAction?.(); }}
        >
          <i class="fa-solid fa-wand-magic-sparkles fa-fw" aria-hidden="true" />
          <span>{ILLUSTRATION_NAME}</span>
        </button>
        <button
          type="button"
          class={`stm-ext-mini-pill ${voiceSoloOpen ? 'active' : ''}`}
          title="独立打开「星声」剧情配音工坊（语音接口、音色库、群像分角色与自动播报）"
          onClick={() => { openStarVoice(); onAction?.(); }}
        >
          <i class="fa-solid fa-microphone-lines fa-fw" aria-hidden="true" />
          <span>星声</span>
        </button>
        <button
          type="button"
          class={`stm-ext-mini-pill ${memorySoloOpen ? 'active' : ''}`}
          title={`独立打开「${MEMORY_NAME}」五维防天眼记忆档案与保缓存召回设置`}
          onClick={() => { openStarMemory(); onAction?.(); }}
        >
          <i class="fa-solid fa-diagram-project fa-fw" aria-hidden="true" />
          <span>{MEMORY_NAME}</span>
        </button>
        <button type="button" class={`stm-ext-mini-pill ${scriptsActive ? 'active' : ''}`} title="打开「脚本」"
          onClick={() => { if (scriptsActive) closeSheet(); else openGlobal('scripts'); onAction?.(); }}>
          <i class="fa-solid fa-scroll fa-fw" aria-hidden="true" /><span>脚本</span>
        </button>
        {thirdPartyExts.map((x) => {
          const active = openExt.value.includes(x.id);
          const h = extButtonHandlers(x);
          return (
            <button
              key={x.id} data-side-id={`ext:${x.id}`}
              type="button"
              class={`stm-ext-mini-pill ${active ? 'active' : ''}`}
              title={`打开「${x.label}」`}
              onPointerDown={h.onPointerDown}
              onClick={() => { h.onClick(); onAction?.(); }}
            >
              <i class={`fa-solid ${x.icon} fa-fw`} aria-hidden="true" />
              <span>{x.label}</span>
            </button>
          );
        })}
      </div>
      </SideChoices>
    </section>
  );
}

/** 左栏底部的 ⋯：低频的「响应格式（格式化）」与酒馆文档、版本信息。 */
function FootMore({ version }: { version: string }) {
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
  const link = (href: string, icon: string, label: string) => (
    <a role="menuitem" href={href} target="_blank" rel="noopener" onClick={() => setOpen(false)}><i class={`${icon} fa-fw`} /> {label}</a>
  );
  return (
    <div class="stn-foot-more" ref={ref}>
      <button type="button" class={'stn-foot-btn' + (open ? ' active' : '')} title="更多低频设置与文档" aria-label="更多" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <i class="fa-solid fa-ellipsis fa-fw" />
      </button>
      {open && (
        <Menu title="更多选项" cls="stn-foot-menu" anchor={ref} menuRef={menuRef} onClose={() => setOpen(false)}>
          {(['settings', 'backgrounds'] as const).map(key => (
            <button data-stn-part="menu-item" key={key} type="button" role="menuitem" onClick={() => {
              setOpen(false);
              if (compact.value) setNavOpen(false);
              if (nativeDrawersOn.value) openDrawer(key);
              else openStarPortForTopbarKey(key);
            }}>
              <i class={`fa-solid ${key === 'settings' ? 'fa-user-gear' : 'fa-image'} fa-fw`} aria-hidden="true" /> {key === 'settings' ? '设置' : '背景'}
            </button>
          ))}
          <button data-stn-part="menu-item" type="button" role="menuitem" onClick={() => {
            setOpen(false);
            if (nativeDrawersOn.value) openDrawer('formatting');
            else openStarPortSettings('formatting');
          }}>
            <i class="fa-solid fa-font fa-fw" /> AI 响应格式（格式化）
          </button>
          {link('https://docs.sillytavern.app/', 'fa-solid fa-circle-question', '酒馆文档')}
          {link('https://github.com/SillyTavern/SillyTavern', 'fa-brands fa-github', 'GitHub')}
          {link('https://discord.gg/sillytavern', 'fa-brands fa-discord', 'Discord')}
          {version && <div class="stn-menu-caption">SillyTavern {version}</div>}
        </Menu>
      )}
    </div>
  );
}

// Keep live IME text in the input, not in the parent that owns the whole result list.
function DrawerInput({ query, commit }: { query: string; commit: (value: string) => void }) {
  const composing = useRef(false);
  const [draft, setDraft] = useState(query);
  useEffect(() => { if (!composing.current) setDraft(query); }, [query]);
  const finish = (value: string) => {
    composing.current = false;
    setDraft(value);
    commit(value);
  };
  return <input data-stn-part="search" type="search" autoComplete="off" placeholder="搜索角色、对话、预设等…" aria-label="统一搜索"
    value={draft} onCompositionStart={() => { composing.current = true; }}
    onCompositionEnd={e => finish(e.currentTarget.value)}
    onInput={e => {
      if (composing.current || (e as InputEvent).isComposing) setDraft(e.currentTarget.value);
      else finish(e.currentTarget.value);
    }}
    onKeyDown={e => {
      if (e.key === 'Escape' && draft && !composing.current && !e.isComposing) {
        e.stopPropagation();
        finish('');
      }
    }} />;
}

// Paper drawers keep the header and footer outside the scrollable middle.
// Other themes may target the original direct children.
function LeftBody({ children }: { children: ComponentChildren }) {
  return compact.value && paperLayout.value ? <div class="stn-left-main">{children}</div> : <>{children}</>;
}

function LeftColumn() {
  void charsTick.value;
  const [q, setQ] = useState('');
  const version = stVersion.value;
  const phone = compact.value;
  const query = q.trim();
  const visible = !phone || navOpen.value;
  const position = useRef({ top: 0, limit: RECENT_PAGE });
  const chatPosition = useRef({ top: 0, limit: RECENT_PAGE });
  // Keep the outgoing content for the slide, then release its rows.
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (visible) { setLeaving(true); return; }
    if (!leaving) return;
    const timer = window.setTimeout(() => setLeaving(false), 270);
    return () => clearTimeout(timer);
  }, [visible, leaving]);
  const drawer = useRef<HTMLElement>(null);
  usePickerViewport(drawer, phone && visible && paperLayout.value);
  const searching = !!query && visible;
  const needsRecent = visible && (searching || leftMode.value === 'chats');
  useLayoutEffect(() => {
    setRecentVisible(needsRecent);
    return () => setRecentVisible(false);
  }, [needsRecent]);
  const [warm, setWarm] = useState(false);
  useEffect(() => {
    if (!visible || warm || searching) return;
    // Preload only the component. No data access before the first committed query.
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(() => setWarm(true), { timeout: 1000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(() => setWarm(true), 300);
    return () => clearTimeout(id);
  }, [visible, warm, searching]);
  const { Comp: Results, error, retry } = useLazyState(searching || warm, loadDrawerSearch);
  const charTotal = (ctx().characters?.length ?? 0) + (ctx().groups?.length ?? 0);
  const autoClose = (e: MouseEvent) => {
    if (!phone) return;
    const el = (e.target as HTMLElement).closest('button, a');
    if (!el || el.closest('.ff-choices, .ff-personalize, .stm-dsearch, .stm-left-search-wrap, .stn-left-head, .stm-left-sec-head, .stn-foot-more, .stn-recent-more')) return;
    setTimeout(() => setNavOpen(false), 0);
  };

  return (
    <aside ref={drawer} class="stn-left stm-left-sidebar" aria-label={`${APP_NAME}导航栏`} onClickCapture={autoClose}>
      <div class="stn-left-head stm-left-head">
        <div class="stn-left-brand">
          <HubMastheadSwitcher current="home" brandClass="stn-brand stm-brand" onNavigate={() => { if (phone) setNavOpen(false); }} />
          <Version />
        </div>
        <div class="stm-left-head-acts">
          <button data-stn-intent="import" data-stn-part="icon" type="button" class="stn-icon-btn" title="导入角色卡、预设、世界书或插件" aria-label="导入文件" onClick={() => { void openImport(); }}>
            <i class="fa-solid fa-plus" />
          </button>
          {phone ? (
            <button data-stn-part="icon" type="button" class="stn-icon-btn" title="关闭侧栏" aria-label="关闭" onClick={() => setNavOpen(false)}>
              <i class="fa-solid fa-xmark" />
            </button>
          ) : (
            <button data-stn-part="icon" type="button" class="stn-icon-btn" title="收起侧栏" aria-label="收起侧栏" onClick={() => setCollapsed(true)}>
              <i class="fa-solid fa-angles-left" />
            </button>
          )}
        </div>
      </div>

      <LeftBody>
        <div class="stm-left-search-wrap">
          <label data-stn-part="search-box" class="stn-search stm-left-search">
            <i class="fa-solid fa-magnifying-glass" />
            <DrawerInput query={q} commit={setQ} />
          </label>
        </div>

        {searching ? (Results
          ? <Results query={query} onDone={() => { setQ(''); if (phone) setNavOpen(false); }} />
          : <div class="stn-recent">{error
            ? <ActionFeedback tone="error" text="搜索加载失败" onRetry={retry} />
            : <ActionFeedback tone="loading" text="正在加载搜索…" />}</div>
        ) : <>
        {/* 书架主入口 + 随机抽卡 */}
        <nav class="stm-left-nav stm-master-nav" aria-label="角色书架">
          <div class={`stm-master-shelf-row ${homeActive.value && !sheetOpen.value ? 'active' : ''}`}>
            <button
              type="button"
              class="stm-left-nav-item stm-master-shelf-main"
              onClick={() => { goHome(); if (phone) setNavOpen(false); }}
            >
              <i class="fa-solid fa-book-open fa-fw stm-left-nav-icon" aria-hidden="true" />
              <span class="stm-left-nav-label">角色书架</span>
              {charTotal > 0 && <small class="stm-left-nav-count">{charTotal}</small>}
            </button>
            <span class="ff-pen-slot" />
            {charTotal > 1 && (
              <button
                type="button"
                data-stn-action="tool" class="stm-gacha-chip"
                title="随机抽一张角色卡"
                onClick={(e) => { e.stopPropagation(); openGacha(); if (phone) setNavOpen(false); }}
              >
                <i class="fa-solid fa-dice-five" aria-hidden="true" />
                <span>抽卡</span>
              </button>
            )}
          </div>
        </nav>

        {/* 第一层级精选 2×4 无框总控（5 个核心顶栏面板 + 美化、正则和星航台） */}
        <TavernTopBarDock onAction={() => { if (phone) setNavOpen(false); }} />

        <div data-stn-part="tab-header" class="stm-left-sec-head" role="tablist" aria-label="列表切换">
          <span class="stm-left-sec-title">{leftMode.value === 'chats' ? '最近对话' : '新导入角色'}</span>
          <div data-stn-part="segments" class="stm-left-mode-pills">
            <button type="button" role="tab" class={leftMode.value === 'chats' ? 'active' : ''} aria-selected={leftMode.value === 'chats'} onClick={() => setLeftMode('chats')}>对话</button>
            <button type="button" role="tab" class={leftMode.value === 'added' ? 'active' : ''} aria-selected={leftMode.value === 'added'} onClick={() => setLeftMode('added')}>新卡</button>
          </div>
        </div>

        {(visible || leaving) && (leftMode.value === 'chats' ? <ChatList q="" position={chatPosition.current} /> : <AddedList position={position.current} />)}
        </>}
      </LeftBody>

      <div data-stn-part="command-rail" class="stn-left-foot">
        <button type="button" class="stn-foot-btn" title="和酒馆助手临时聊几句，不会保存" onClick={openTemporaryChat}>
          <i class="fa-solid fa-comment-dots fa-fw" /> 临时对话
        </button>
        <button type="button" class="stn-foot-btn" title="关掉三栏界面，回到酒馆原来的界面" onClick={() => { void leaveShell(); }}>
          <i class="fa-solid fa-table-columns fa-fw" /> 原版界面
        </button>
        <FootMore version={version} />
      </div>
    </aside>
  );
}

// ----------------------------------------------------------------- nav ---

/**
 * 换卡时正在换预设、配套或美化：导航条下沿一条细进度条（0.5 秒内就换完的不显示，见 CSS）。
 * 换美化时聊天先显示出来，美化下一帧才换上，中间页面可能卡零点几秒：进度条的动画不靠页面脚本，卡着也会走。
 */
function SwitchProgress() {
  const p = applyingPreset.value;
  const card = applyingCard.value;
  const look = lookApplying.value;
  if (p === null && card === null && look === null) return null;
  const label = p !== null ? `正在换成预设「${p}」` : card !== null ? `正在换成「${card}」的配套` : look ? `正在换上美化「${look}」` : '正在换回全局美化';
  return <div class="stn-nav-progress" role="progressbar" aria-label={label} title={label} />;
}

function NavBar() {
  void chatTick.value;
  void chatNotesTick.value;
  void homeActive.value; // re-render when the temporary chat opens
  const c = ctx();
  const char = currentCharacter();
  const group = c.groupId ? c.groups?.find((g: { id: string }) => g.id === c.groupId) : null;
  const chatId = String(c.getCurrentChatId?.() ?? '');
  const home = !char && !group;
  const name = char?.name ?? group?.name ?? '';

  if (compact.value) {
    return (
      <header class="stn-nav stn-nav-phone">
        <button data-stn-part="icon" type="button" class="stn-icon-btn stn-nav-menu" title="星航工作区菜单" aria-label="导航菜单" onClick={() => setNavOpen(true)}>
          <i class="fa-solid fa-bars" />
        </button>
        <div class="stn-nav-title">
          {home ? (
            <span class="stn-nav-name stm-mobile-home-brand" data-stn-hub={inTempChat ? 'chat' : undefined}>
              {inTempChat ? <><StarNavNeedle /> 临时对话</> : <HubMastheadSwitcher current="home" brandClass="stm-mobile-home-brand" />}
              {!inTempChat && newVersion.value && <Version />}
            </span>
          ) : (
            <div class="stm-chat-id-group">
              <button type="button" class="stn-nav-who" title={group ? `编辑群聊「${name}」` : `查看「${name}」本卡配置`} onClick={() => (group ? openDrawer('characters') : openPanel('card'))}>
                {char && <ChatAvatar className="stn-nav-avatar stm-nav-portrait" target={{ kind: 'character', id: char.avatar }}
                  fallback={c.getThumbnailUrl('avatar', char.avatar)} />}
                <span class="stn-nav-name">{name}</span>
              </button>
              {chatId && (
                <button type="button" class="stm-save-pill" title="切换或管理聊天存档" onClick={() => trigger('#option_select_chat')}>
                  <span>{shortSaveName(chatId, name)}</span>
                  <i class="fa-solid fa-caret-down" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
        <div class="stn-nav-actions">
          {home ? (
            <button data-stn-intent="import" data-stn-part="artwork" type="button" class="stm-nav-pill-btn" data-stn-action="secondary" title="导入角色卡、预设、世界书或 NAI 原图" onClick={() => { void openImport(); }}>
              <i class="fa-solid fa-plus" aria-hidden="true" />
              <span>导入</span>
            </button>
          ) : (
            <>
              <button data-stn-part="icon" type="button" class="stn-icon-btn" title="楼层剧情目录与书签" aria-label="楼层剧情目录" onClick={openFloorCatalog}>
                <i class="fa-solid fa-book-bookmark" />
              </button>
              <PersonaButton />
              <ToolboxButton />
            </>
          )}
        </div>
        <SwitchProgress />
      </header>
    );
  }

  return (
    <header class={`stn-nav ${home ? 'stm-nav-home' : ''}`}>
      {leftCollapsed.value && (
        <button data-stn-part="icon" type="button" class="stn-icon-btn" title="展开侧栏" onClick={() => setCollapsed(false)}>
          <i class="fa-solid fa-angles-right" />
        </button>
      )}
      <div class="stn-nav-title">
        {home ? (
          inTempChat ? <span class="stn-nav-name stm-home-crumb">临时对话</span>
            : leftCollapsed.value && <HubMastheadSwitcher current="home" brandClass="stn-brand stm-brand" />
        ) : (
          <>
            <button type="button" class="stn-nav-who" title={group ? `编辑群聊「${name}」` : `查看「${name}」本卡配置`} onClick={() => (group ? openDrawer('characters') : openPanel('card'))}>
              {char && <ChatAvatar className="stn-nav-avatar stm-nav-portrait" target={{ kind: 'character', id: char.avatar }}
                fallback={c.getThumbnailUrl('avatar', char.avatar)} />}
              <span class="stn-nav-name">{name}</span>
            </button>
            {chatId && (
              <button type="button" class="stn-gbtn compact stn-nav-save" title={`「${name}」的所有存档：换一个、改名、删除`} onClick={() => trigger('#option_select_chat')}>
                <span>{shortSaveName(chatId, name)}</span>
                <i class="fa-solid fa-chevron-down stn-nav-save-chev" />
              </button>
            )}
            <button data-stn-intent="create" type="button" class="stn-gbtn compact stn-nav-new" title={`给「${name}」开一个新存档`} onClick={newChat}>
              <i class="fa-solid fa-plus fa-fw" />
              <span>新对话</span>
            </button>
          </>
        )}
      </div>
      {!home && <StatusBar />}
      <div class="stn-nav-actions">
        {!home && (
          <>
            <button data-stn-part="icon" type="button" class="stn-icon-btn" title="楼层剧情目录与书签" aria-label="楼层剧情目录" onClick={openFloorCatalog}>
              <i class="fa-solid fa-book-bookmark" />
            </button>
            <ToolboxButton />
          </>
        )}
      </div>
      <SwitchProgress />
    </header>
  );
}

// 每块只听自己用到的状态：打开 / 关上手机侧边栏时只画遮罩，不把导航条、左栏列表、首页画廊全部重画一遍
function WindowDropHint() {
  const drag = windowDrag.value;
  return drag !== null ? <DropHint count={drag} full /> : null;
}
function LeftScrim() {
  return compact.value && navOpen.value ? <div data-stn-part="overlay" class="stn-left-scrim" onClick={() => setNavOpen(false)} /> : null;
}
function Left() {
  return compact.value || !leftCollapsed.value ? <LeftColumn /> : null;
}
function Gallery() {
  const show = homeActive.value && shellActive.value;
  const ready = earlyGallery.value;
  const lazy = useLazyComponent(show && !ready, loadHomeGallery);
  const HomeComp = ready ?? lazy;
  return show && HomeComp ? <HomeComp /> : null;
}

export function Shell() {
  const on = shellOn.value;
  useEffect(() => (on ? installWindowDrop() : undefined), [on]);
  if (!on) return null;
  return (
    <>
      <WindowDropHint />
      <LeftScrim />
      <Left />
      <NavBar />
      <Gallery />
    </>
  );
}

/**
 * 三栏界面里整个页面应该一直待在原位。卡的前端或插件用代码跳到伸出屏幕外的元素时（scrollIntoView），
 * 浏览器会把最外层推上去，CSS 挡不住；推上去后用户也滚不回来。这里一被推动就拉回去。
 * 触屏上正在打字时不管：iPhone 弹出键盘时会自己推页面，好让输入框露出来；打完字（焦点离开）再拉回去。
 * （电脑上酒馆一直把焦点放在输入框里，所以只在触屏上这样做。）
 */
function keepPageInPlace(): void {
  const reset = () => {
    if (!shellActive.value) return;
    const b = document.body;
    if (scrollX || scrollY) scrollTo(0, 0);
    if (b.scrollTop || b.scrollLeft) { b.scrollTop = 0; b.scrollLeft = 0; }
  };
  // 兼容柏宝阁等 Android WebView（部分混合 WebView 下 pointer: coarse 为 false，键盘弹起推页面时同样严禁强拉回顶打断输入法）
  const editing = () => !!document.activeElement?.matches('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
  document.addEventListener('scroll', (e) => {
    if ((e.target === document || e.target === document.body) && !editing()) reset();
  }, { capture: true, passive: true });
  document.addEventListener('focusout', () => {
    if (!shellActive.peek()) return;
    scheduleAfterKeyboardSettle(() => {
      requestAnimationFrame(() => { if (!editing()) reset(); });
    });
  });
}

export function initShellState(): void {
  installMobileViewportGuard();
  const savedLayout = settings().shellEnabled === true;
  shellActivation.value = savedLayout ? '启动时读取已保存的设置' : '';
  shellOn.value = savedLayout;
  keepPageInPlace();
  leftCollapsed.value = getCompatStorage(COLLAPSE_KEY) === '1';
  applyBodyClasses();
  // Watch the breakpoint, and cover old WebViews with the shared width
  // observer. Don't query media/layout on every keyboard resize.
  watchCompactViewport(applyBodyClasses);
  observeViewportWidth(() => {
    const next = compactViewport();
    if (next !== compact.value) applyBodyClasses();
  });
  // Enable layout transitions only after the first layout, so the page doesn't slide around on load.
  let readyTimer = 0;
  shellActive.subscribe(on => {
    clearTimeout(readyTimer);
    if (!on) document.body.classList.remove('stn-shell-ready');
    else readyTimer = window.setTimeout(() => document.body.classList.add('stn-shell-ready'), 800);
  });
  const c = ctx();
  const bump = () => {
    inTempChat = false;
    chatTick.value++;
    applyBodyClasses();
    if (shellActive.value && document.body.classList.contains('stn-home')) panelOpen.value = false;
  };
  if (c.eventTypes.CHAT_CHANGED) c.eventSource.on(c.eventTypes.CHAT_CHANGED, () => pet?.enterChat());
  for (const ev of [c.eventTypes.CHAT_CHANGED, c.eventTypes.CHARACTER_RENAMED, c.eventTypes.CHAT_RENAMED]) {
    if (ev) c.eventSource.on(ev, bump);
  }
  // 状态栏里的人设（只重画状态栏）
  for (const ev of [c.eventTypes.PERSONA_CHANGED, c.eventTypes.PERSONA_UPDATED, c.eventTypes.PERSONA_RENAMED, c.eventTypes.PERSONA_DELETED, c.eventTypes.SETTINGS_UPDATED]) {
    if (ev) c.eventSource.on(ev, bumpPersona);
  }
  readOnline();
  loadVersion();
  for (const ev of [c.eventTypes.ONLINE_STATUS_CHANGED, c.eventTypes.MAIN_API_CHANGED, c.eventTypes.CHATCOMPLETION_SOURCE_CHANGED, c.eventTypes.CONNECTION_PROFILE_LOADED]) {
    if (ev) c.eventSource.on(ev, () => setTimeout(readOnline, 0));
  }
}

/** 左栏品牌旁的版本号：平时点一下手动检查更新；远端有新提交时变成红鸟式「有更新 🔴」胶囊按钮，点击一键拉取。 */
function Version() {
  const latest = newVersion.value;
  const checking = checkingUpdate.value;
  if (latest) {
    return (
      <button
        type="button"
        class="stn-ver new"
        title={`检测到 ${latest.version} · 点击一键更新`}
        onClick={(e) => { e.stopPropagation(); void askUpdate(latest); }}
      >
        有更新<span class="stn-ver-dot" aria-hidden="true" />
      </button>
    );
  }
  const v = installedVersion();
  if (!v) return null;
  return (
    <button
      type="button"
      class="stn-ver stm-shell-ver"
      disabled={checking}
      title={checking ? '正在检查远端新版本…' : `当前版本 v${v} · 点击检查更新`}
      onClick={(e) => { e.stopPropagation(); void checkForUpdate(true); }}
    >
      {checking ? '检查中…' : `v${v}`}
    </button>
  );
}
