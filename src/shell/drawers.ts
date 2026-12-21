/**
 * 三栏外壳：酒馆原有的 9 个顶栏面板（drawer）的统一管理。
 *
 * 外壳不重做这些面板，只决定它们怎么出现：全部是居中的大 overlay + 压暗背景。
 * 原则：每个时刻用户只关注一件事。打开面板就是要专心调它，所以给足空间，不和聊天挤在一起。
 * 开关一律通过点击酒馆自己的 .drawer-toggle 完成，所以酒馆的逻辑（互斥、钉住、动画）都保留。
 */
import { signal } from '@preact/signals';
import { titleBarElement } from '../ui/TitleBar';
import { closeSheet, sheetOpen, shellActive } from '../ui/views';
import { closePanelThen } from '../ui/Panel';
import { toast } from '../st/st';
import { createNestedLayerGuard, NESTED_POPUP_SELECTORS, syncAllNestedPopupLayers, syncNestedPopupLayer } from './drawerPopupGuard';
import { currentChatKey } from './recent';

export type DrawerKey =
  | 'preset' | 'api' | 'persona' | 'extensions' | 'settings' | 'backgrounds' | 'formatting'
  | 'characters' | 'worldinfo';

/** wide = 大 overlay；form = 单栏表单（API），窄一些。 */
export type DrawerSize = 'wide' | 'form';

export interface DrawerDef {
  key: DrawerKey;
  /** id of the .drawer-content element */
  id: string;
  /** id of the .drawer wrapper that holds the .drawer-toggle */
  holder: string;
  label: string;
  icon: string;
  size: DrawerSize;
}

export const DRAWERS: DrawerDef[] = [
  { key: 'preset', id: 'left-nav-panel', holder: 'ai-config-button', label: '预设', icon: 'fa-sliders', size: 'wide' },
  { key: 'api', id: 'rm_api_block', holder: 'sys-settings-button', label: 'API', icon: 'fa-plug', size: 'form' },
  { key: 'persona', id: 'PersonaManagement', holder: 'persona-management-button', label: '人设', icon: 'fa-face-smile', size: 'wide' },
  { key: 'extensions', id: 'rm_extensions_block', holder: 'extensions-settings-button', label: '扩展·正则', icon: 'fa-cubes', size: 'wide' },
  { key: 'settings', id: 'user-settings-block', holder: 'user-settings-button', label: '设置', icon: 'fa-user-cog', size: 'wide' },
  { key: 'backgrounds', id: 'Backgrounds', holder: 'backgrounds-button', label: '背景', icon: 'fa-panorama', size: 'wide' },
  { key: 'formatting', id: 'AdvancedFormatting', holder: 'advanced-formatting-button', label: '格式化', icon: 'fa-font', size: 'wide' },
  { key: 'characters', id: 'right-nav-panel', holder: 'rightNavHolder', label: '角色', icon: 'fa-address-card', size: 'wide' },
  { key: 'worldinfo', id: 'WorldInfo', holder: 'WI-SP-button', label: '世界书', icon: 'fa-book-atlas', size: 'wide' },
];

export const drawerByKey = Object.fromEntries(DRAWERS.map((d) => [d.key, d])) as Record<DrawerKey, DrawerDef>;

/** Keys of drawers that are open right now (kept in sync by a MutationObserver). */
export const openDrawers = signal<DrawerKey[]>([]);

function el(d: DrawerDef): HTMLElement | null {
  return document.getElementById(d.id);
}

export function isOpen(key: DrawerKey): boolean {
  return !!el(drawerByKey[key])?.classList.contains('openDrawer');
}

function drawerToggle(d: DrawerDef) {
  return document.querySelector<HTMLElement>(`#${d.holder} > .drawer-toggle`);
}

function clickToggle(d: DrawerDef): void {
  const toggle = drawerToggle(d);
  if (!toggle) return;
  // ST binds doNavbarIconClick with jQuery; a jQuery trigger runs it with the right `this`.
  const $ = window.jQuery;
  if ($) $(toggle).trigger('click');
  else toggle.click();
}

export function openDrawer(key: DrawerKey): void {
  if (!isOpen(key)) clickToggle(drawerByKey[key]);
}

/** 从星航台面板跳转至酒馆原生抽屉（先收起星航台浮层，防止原生抽屉被挡在后面）。 */
export function openNativeDrawerFromSheet(key: DrawerKey): void {
  closeSheet();
  openDrawer(key);
}

export function openNativeFormatting(): void {
  const drawer = drawerByKey.formatting;
  if (!el(drawer) || (!isOpen('formatting') && !drawerToggle(drawer))) {
    toast('warning', '未找到酒馆的高级格式化入口，请等酒馆加载完成后重试。');
    return;
  }
  if (sheetOpen.value) openNativeDrawerFromSheet('formatting');
  else closePanelThen(() => openNativeDrawerFromSheet('formatting'));
}

/** 从星航台面板直达酒馆原生「扩展·正则」抽屉内的指定折叠块（如 .regex_settings / #tavern_helper）。 */
export function openNativeExtensionSection(selector: string): void {
  closeSheet();
  openDrawer('extensions');
  setTimeout(() => {
    const box = document.querySelector<HTMLElement>(selector);
    if (!box) return;
    const content = box.querySelector<HTMLElement>('.inline-drawer-content');
    if (content && getComputedStyle(content).display === 'none') {
      box.querySelector<HTMLElement>('.inline-drawer-toggle')?.click();
    }
    const head = document.querySelector<HTMLElement>('#rm_extensions_block > .stn-sheet-head');
    const previous = box.style.scrollMarginTop;
    if (head) box.style.scrollMarginTop = `${head.offsetHeight + 8}px`;
    try { box.scrollIntoView({ block: 'start' }); }
    finally { if (head) box.style.scrollMarginTop = previous; }
  }, 350);
}

if (typeof window !== 'undefined') {
  (window as unknown as { __starportOpenNativeDrawer?: (key: DrawerKey) => void }).__starportOpenNativeDrawer =
    openNativeDrawerFromSheet;
}

export function closeDrawer(key: DrawerKey): void {
  if (isOpen(key)) clickToggle(drawerByKey[key]);
}

/**
 * ST closes every non-pinned drawer on any mousedown outside it — including on our own buttons.
 * So a button must remember on pointerdown whether its drawer was open, and on click only open it
 * if it was closed (otherwise ST's mousedown handler already closed it, which is the toggle we want).
 */
const wasOpen = new Map<DrawerKey, boolean>();

export function drawerButtonHandlers(key: DrawerKey): { onPointerDown: () => void; onClick: () => void } {
  return {
    onPointerDown: () => { wasOpen.set(key, isOpen(key)); },
    onClick: () => {
      const was = wasOpen.get(key) ?? isOpen(key);
      wasOpen.delete(key);
      if (was) closeDrawer(key);
      else openDrawer(key);
    },
  };
}

// ------------------------------------------------ title bar + close ---

/** 只在三栏启用时挂载原生抽屉标题栏。 */
function injectHeaders(): void {
  for (const d of DRAWERS) {
    const node = el(d);
    if (!node || node.querySelector(':scope > .stn-sheet-head')) continue;
    const { bar: head } = titleBarElement(d.icon, d.label, () => closeDrawer(d.key), 'stn-sheet-head');
    // 标题栏里的一句说明（比如这张卡已经加载了哪些世界书），在标题和 ✕ 之间
    const note = document.createElement('span');
    note.className = 'stn-sheet-note';
    head.insertBefore(note, head.querySelector('.stn-titlebar-x'));
    node.prepend(head);
    ownedHeaders.add(head);
  }
}

/**
 * 角色面板的标题跟着打开它的按钮走：有角色在聊时是「编辑角色 · 名字」，否则是「角色」。
 * （面板是酒馆的 right-nav-panel，两种情况共用一个。）
 */
function syncCharacterTitle(): void {
  const node = el(drawerByKey.characters);
  const span = node?.querySelector<HTMLElement>(':scope > .stn-sheet-head .stn-titlebar-text');
  if (!span) return;
  const st = (window as unknown as { SillyTavern?: { getContext?: () => { characterId?: string | number; characters?: { name?: string }[]; groupId?: string | null } } }).SillyTavern?.getContext?.();
  const id = st?.characterId;
  const name = !st?.groupId && id !== undefined && id !== null && String(id) !== '' ? st?.characters?.[Number(id)]?.name : undefined;
  // 新建角色时用的是同一个面板（表单的 actiontype 是 createcharacter）
  const creating = document.getElementById('form_create')?.getAttribute('actiontype') === 'createcharacter';
  const text = creating ? '新建角色' : name ? `编辑角色 · ${name}` : drawerByKey.characters.label;
  if (span.textContent !== text) span.textContent = text;
  document.body.classList.toggle('stn-creating-char', creating);
}

/**
 * 角色面板顶上酒馆那行「2003 Token 数（1998 永久的）+ 奖杯 + 眼睛」藏起来，
 * token 数改成标题栏右边一行灰字「2003 tokens · 常驻 1998」，旁边留一个「聊天统计」（原来的奖杯）。
 * 眼睛（收起头像那一块）没什么用，不放了。
 */
function syncCharacterTokens(): void {
  const node = el(drawerByKey.characters);
  const note = node?.querySelector<HTMLElement>(':scope > .stn-sheet-head .stn-sheet-note');
  if (!note) return;
  const editing = (node?.querySelector('.stn-titlebar-text')?.textContent ?? '').startsWith('编辑角色');
  const total = document.getElementById('result_info_total_tokens')?.textContent?.trim() ?? '';
  const perm = document.getElementById('result_info_permanent_tokens')?.textContent?.trim() ?? '';
  // 酒馆在卡占掉上下文一半以上时会标黄提醒；顶上那行藏了，提醒要跟过来
  const warn = !!document.getElementById('result_info_text')?.classList.contains('neutral_warning');
  const key = editing ? `${total}|${perm}|${warn}` : '';
  if (note.dataset.stnTokens === key) return;
  note.dataset.stnTokens = key;
  note.replaceChildren();
  if (!editing || !total) return;
  const t = document.createElement('span');
  t.className = 'stn-char-tokens';
  t.textContent = perm ? `${total} tokens · 常驻 ${perm}` : `${total} tokens`;
  t.title = `这张卡一共约 ${total} tokens${perm ? `，其中 ${perm} 每次都会发给 AI（描述、性格、场景等）；开场白和对话示例不是每次都发` : ''}。只是估算。`;
  if (warn) {
    t.classList.add('warn');
    t.title += '\n这张卡占掉了上下文的一半以上，能放进去的聊天记录会变少。';
  }
  const stats = document.createElement('button');
  stats.type = 'button';
  stats.className = 'stn-char-stats';
  stats.title = '聊天统计';
  stats.setAttribute('aria-label', '聊天统计');
  stats.innerHTML = '<i class="fa-solid fa-ranking-star"></i>';
  stats.addEventListener('click', () => {
    const b = document.querySelector('#result_info .rm_stats_button');
    const $ = window.jQuery;
    if (b) { if ($) $(b).trigger('click'); else (b as HTMLElement).click(); }
  });
  note.append(t, stats);
}

/**
 * 有些编辑层是酒馆单独盖在面板上面的，不在面板里面：预设的单条提示词编辑器、角色的「高级定义」。
 * 面板关掉（点 ✕、回首页、换到聊天…）时它们不会跟着关，会留在屏幕上像卡住一样。
 * 所以面板一关，就用酒馆自己的关闭按钮把它们也关掉（和用户自己点「取消」一样，不保存）。
 */
const NESTED_OF: Partial<Record<DrawerKey, { layer: string; close: string }[]>> = {
  preset: [{ layer: '#completion_prompt_manager_popup', close: '#completion_prompt_manager_popup_entry_form_close' }],
  characters: [{ layer: '#character_popup', close: '#character_cross' }],
};
const nestedLayerGuard = createNestedLayerGuard();

function closeNestedOf(key: DrawerKey): void {
  const layers = NESTED_OF[key];
  if (!layers) return;
  if (!document.body.classList.contains('stn-shell')) return;
  // 下一帧再看：在面板正在关的这一刻读样式会逼浏览器马上重新计算整页样式（手机上 60 多毫秒）
  requestAnimationFrame(() => {
    if (!shellActive.peek() || isOpen(key)) return;
    for (const { layer, close } of layers) {
      if (!nestedLayerGuard.shouldCloseNestedLayer(layer)) continue;
      const el = document.querySelector<HTMLElement>(layer);
      if (!el || getComputedStyle(el).display === 'none') continue;
      // 用原生 click：酒馆用 addEventListener 绑的，jQuery 的 trigger 触发不到
      document.querySelector<HTMLElement>(close)?.click();
    }
  });
}

let popupSyncRaf = 0;
function schedulePopupLayerSync(): void {
  if (popupSyncRaf) return;
  popupSyncRaf = requestAnimationFrame(() => {
    popupSyncRaf = 0;
    syncAllNestedPopupLayers();
  });
}

function syncOpenState(): void {
  if (!shellActive.peek()) return;
  const open = DRAWERS.filter((d) => el(d)?.classList.contains('openDrawer')).map((d) => d.key);
  for (const k of openDrawers.value) if (!open.includes(k)) closeNestedOf(k);
  if (open.includes('characters')) { syncCharacterTitle(); syncCharacterTokens(); }
  const ext = extDrawers.value.filter((x) => x.content?.classList.contains('openDrawer')).map((x) => x.id);
  document.body.classList.toggle('stn-open-modal', open.length > 0 || ext.length > 0);
  const prev = openDrawers.value;
  if (open.length !== prev.length || open.some((k, i) => k !== prev[i])) openDrawers.value = open;
  const prevExt = openExt.value;
  if (ext.length !== prevExt.length || ext.some((k, i) => k !== prevExt[i])) openExt.value = ext;
  // 延后到下一帧合并执行，避免刚切完 body.stn-open-modal 就同步调用 getComputedStyle 触发全页重算
  schedulePopupLayerSync();
}

// ------------------------------------------- 别的插件加在顶栏的面板 ---
// 有些插件（比如记忆类插件）会在酒馆顶栏加自己的按钮，和世界书同一级。三栏界面把顶栏藏了，
// 所以把它们找出来，放进左栏的图标格；打开后的面板和酒馆自己的面板一样居中显示，带标题栏和 ✕。

export interface ExtDrawer {
  /** 外层 .drawer 的 id（没有的话我们给一个） */
  id: string;
  label: string;
  /** Font Awesome 图标类名（fa-brain…），或者图片地址 */
  icon: string;
  img?: string;
  toggle: HTMLElement;
  content: HTMLElement | null;
}

export const extDrawers = signal<ExtDrawer[]>([]);
export const openExt = signal<string[]>([]);

const KNOWN_HOLDERS = new Set(DRAWERS.map((d) => d.holder));
const FA_SKIP = /^fa-(solid|regular|brands|light|thin|duotone|fw|xs|sm|lg|xl|2xl|\dx|spin|pulse|beat)$/;

function describe(holder: HTMLElement, toggle: HTMLElement): { label: string; icon: string; img?: string } {
  const iconEl = toggle.querySelector<HTMLElement>('[class*="fa-"]') ?? (toggle.className.includes('fa-') ? toggle : null);
  const icon = iconEl ? [...iconEl.classList].find((c) => c.startsWith('fa-') && !FA_SKIP.test(c)) ?? 'fa-puzzle-piece' : 'fa-puzzle-piece';
  const img = toggle.querySelector('img')?.getAttribute('src') ?? undefined;
  const raw = (iconEl?.getAttribute('title') || toggle.getAttribute('title') || iconEl?.getAttribute('aria-label') || toggle.textContent?.trim() || holder.id || '插件').trim();
  // 若标题形如 "Novel Injector - 小说注入"，优先提取后面的中文简称，避免截成半截英文 "Novel Inject"
  const zhTail = raw.match(/[-—·|]\s*([^\s-—·|]*[\u4e00-\u9fff][^\n]{0,9})$/);
  const label = (zhTail ? zhTail[1].trim() : raw).slice(0, 12);
  return { label, icon, img };
}

let extSeq = 0;
function scanExtDrawers(): void {
  // 三栏界面关着时不碰别的插件的面板（不加标题栏、不起 id）
  if (!shellActive.peek()) return;
  const host = document.getElementById('top-settings-holder');
  if (!host) return;
  const found: ExtDrawer[] = [];
  for (const holder of host.querySelectorAll<HTMLElement>(':scope > .drawer')) {
    if (KNOWN_HOLDERS.has(holder.id)) continue;
    // 插件自己设置成不显示的（比如关掉了某个功能），这里也不显示
    if (holder.style.display === 'none') continue;
    const toggle = holder.querySelector<HTMLElement>(':scope > .drawer-toggle');
    if (!toggle) continue;
    if (!holder.id) {
      holder.id = `stn-ext-${++extSeq}`;
      assignedIds.set(holder, holder.id);
    }
    const content = holder.querySelector<HTMLElement>(':scope > .drawer-content');
    const { label, icon, img } = describe(holder, toggle);
    if (content) {
      if (!content.classList.contains('stn-ext-drawer')) {
        content.classList.add('stn-ext-drawer');
        ownedContents.add(content);
      }
      if (!content.querySelector(':scope > .stn-sheet-head')) {
        const { bar } = titleBarElement(icon, label, () => clickExtToggle(toggle), 'stn-sheet-head');
        content.prepend(bar);
        ownedHeaders.add(bar);
      }
      extMo?.observe(content, { attributes: true, attributeFilter: ['class'] });
    }
    found.push({ id: holder.id, label, icon, img, toggle, content });
  }
  const prev = extDrawers.value;
  if (found.length !== prev.length || found.some((x, i) => x.id !== prev[i].id || x.label !== prev[i].label || x.icon !== prev[i].icon || x.toggle !== prev[i].toggle || x.content !== prev[i].content)) extDrawers.value = found;
  syncOpenState();
}

const ownedHeaders = new Set<HTMLElement>();
const ownedContents = new Set<HTMLElement>();
const assignedIds = new Map<HTMLElement, string>();
let extMo: MutationObserver | null = null;

function clickExtToggle(toggle: HTMLElement): void {
  const $ = window.jQuery;
  if ($) $(toggle).trigger('click');
  else toggle.click();
}

/** 左栏里插件按钮的点击：和酒馆面板按钮一样，先记住按下时开没开（酒馆在按下时会关掉别的面板）。 */
const extWasOpen = new Map<string, boolean>();
export function extButtonHandlers(x: ExtDrawer): { onPointerDown: () => void; onClick: () => void } {
  const isOpenNow = () => !!x.content?.classList.contains('openDrawer');
  return {
    onPointerDown: () => { extWasOpen.set(x.id, isOpenNow()); },
    onClick: () => {
      const was = extWasOpen.get(x.id) ?? isOpenNow();
      extWasOpen.delete(x.id);
      // 没有面板的插件按钮（点了直接做事）每次都点；有面板的按「原来开没开」决定开还是关
      if (!x.content || was === isOpenNow()) clickExtToggle(x.toggle);
    },
  };
}

function closeAllOpen(): void {
  for (const k of openDrawers.value) closeDrawer(k);
  for (const x of extDrawers.value) if (x.content?.classList.contains('openDrawer')) clickExtToggle(x.toggle);
}

function installExtDrawers() {
  extMo = new MutationObserver(syncOpenState);
  scanExtDrawers();
  const host = document.getElementById('top-settings-holder');
  if (!host) return;
  // Only direct drawers can be added to the toolbar. In particular, rebuilding
  // a book or typing inside a drawer must not trigger a full toolbar scan.
  let timer = 0;
  const children = new MutationObserver(() => {
    if (timer) return;
    timer = window.setTimeout(() => {
      timer = 0;
      scanExtDrawers();
      observeHolders();
    }, 50);
  });
  function observeHolders() {
    children.disconnect();
    if (!host) return;
    children.observe(host, { childList: true });
    for (const child of host.children) {
      if (!KNOWN_HOLDERS.has(child.id)) {
        children.observe(child, { childList: true, attributes: true, attributeFilter: ['style', 'hidden', 'class'] });
      }
    }
  }
  observeHolders();
  return () => {
    clearTimeout(timer);
    children.disconnect();
  };
}

/**
 * 面板里还开着酒馆自己的一层（提示词编辑器、高级定义、存档、消息编辑…）时，Esc 交给酒馆，
 * 只关那一层，不要把整个面板关掉。这些元素不是 <dialog>，要看它们实际有没有显示。
 */
const NESTED = [
  '#completion_prompt_manager_popup',
  '#character_popup',
  '#select_chat_popup',
  '#dialogue_popup',
  '#curEditTextarea',
  '#bai_bai_toolkit_preset_backup_preview',
  '#bai_bai_preset_prompt_codemirror_editor',
];
function nestedOpen(): boolean {
  if (document.querySelector('dialog[open], .popup.open, #shadow_popup[style*="block"]')) return true;
  return NESTED.some((sel) => {
    const el = document.querySelector<HTMLElement>(sel);
    return !!el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0;
  });
}

function onKeyDown(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || !document.body.classList.contains('stn-shell')) return;
  // Leave Esc to ST's own popups / nested editors when one is open.
  if (nestedOpen()) return;
  // 开着「⋯」小菜单时，Esc 只关菜单（菜单自己处理）
  if (document.querySelector('.stn-float-menu, .stn-float-asheet')) return;
  const open = openDrawers.value;
  const ext = extDrawers.value.filter((x) => openExt.value.includes(x.id));
  if (!open.length && !ext.length) return;
  if (ext.length) clickExtToggle(ext[ext.length - 1].toggle);
  else closeDrawer(open[open.length - 1]);
  e.preventDefault();
}

/**
 * A press on the dimmed backdrop (it is body::after, so the target is <body>) closes the overlay.
 * ST already closes non-pinned drawers on that press; pinned ones (user pinned them in the original
 * UI) ignore it, so close whatever is still open on the next tick. The pin setting itself is untouched.
 */
function onBackdropDown(e: MouseEvent): void {
  if (!document.body.classList.contains('stn-shell') || !document.body.classList.contains('stn-open-modal')) return;
  if (e.target !== document.body && e.target !== document.documentElement) return;
  nestedLayerGuard.releaseTemporaryPins();
  setTimeout(closeAllOpen, 0);
}

/** The note slot in a drawer's title bar (for richer content than plain text). */
export function sheetNoteElement(key: DrawerKey): HTMLElement | null {
  return el(drawerByKey[key])?.querySelector<HTMLElement>(':scope > .stn-sheet-head .stn-sheet-note') ?? null;
}

/** A short line in a drawer's title bar, e.g. which lorebooks this card already loads. */
export function setSheetNote(key: DrawerKey, text: string): void {
  const note = el(drawerByKey[key])?.querySelector<HTMLElement>(':scope > .stn-sheet-head .stn-sheet-note');
  if (note) {
    note.textContent = text;
    note.title = text;
  }
}

// --------------------------------------------- 存档（酒馆的聊天记录弹窗） ---
// 酒馆的标题是「名字 聊天记录 ?」，关闭按钮是搜索框右边一个半透明的 ⊗，容易被当成「清空搜索」。
// 三栏界面里换成和面板一样的标题栏：「存档 · 名字」+ ✕；手机上整页显示（见 shell.css）。

function chatsTitle(): string {
  const st = (window as unknown as { SillyTavern?: { getContext?: () => { characterId?: string | number; characters?: { name?: string }[]; groupId?: string | null; groups?: { id: string; name?: string }[] } } }).SillyTavern?.getContext?.();
  const group = st?.groupId ? st.groups?.find((g) => g.id === st.groupId) : undefined;
  const id = st?.characterId;
  const name = group?.name ?? (id !== undefined && id !== null && String(id) !== '' ? st?.characters?.[Number(id)]?.name : undefined);
  return name ? `存档 · ${name}` : '存档';
}

function syncChatsHead(): void {
  const pop = document.getElementById('select_chat_popup');
  if (!pop) return;
  let head = pop.querySelector<HTMLElement>(':scope > .stn-sheet-head');
  if (!head) {
    head = titleBarElement('fa-clock-rotate-left', '存档', () => document.getElementById('select_chat_cross')?.click(), 'stn-sheet-head stn-chats-head').bar;
    pop.prepend(head);
    ownedHeaders.add(head);
  }
  const text = chatsTitle();
  const span = head.querySelector<HTMLElement>('.stn-titlebar-text')!;
  if (span.textContent !== text) span.textContent = text;
}

let installed = false;

function mountDrawers() {
  const controller = new AbortController();
  const { signal } = controller;
  injectHeaders();
  const stopExtensions = installExtDrawers();
  syncOpenState();
  const mo = new MutationObserver(syncOpenState);
  for (const d of DRAWERS) {
    const node = el(d);
    if (node) mo.observe(node, { attributes: true, attributeFilter: ['class'] });
  }
  // capture：在酒馆自己的 Esc 处理（会先关掉嵌套的那一层）之前判断，免得关完那一层又把面板也关了
  document.addEventListener('keydown', onKeyDown, { capture: true, signal });
  document.addEventListener('mousedown', onBackdropDown, { signal });
  // capture：要赶在酒馆（<html> 冒泡阶段）和第三方主题（pointerdown/click）收面板之前
  for (const type of ['pointerdown', 'mousedown', 'touchstart']) {
    document.addEventListener(type, nestedLayerGuard.onLayerPress, { capture: true, passive: true, signal });
  }
  // 监听原生嵌套弹窗（如 #character_popup）的显示/样式变化，防止第三方主题将其 z-index 压到抽屉下面
  // 兼容 Luker 异步模板渲染：用 WeakSet 按需补挂 observer，并轻量监听 body / #movingDivs 直接子节点挂载
  const observedPopups = new WeakSet<HTMLElement>();
  const observedPopupRoots = new WeakSet<HTMLElement>();
  const popupMo = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.target instanceof HTMLElement) syncNestedPopupLayer(m.target);
    }
  });
  const popupRootMo = new MutationObserver(() => ensurePopupObservers());
  const ensurePopupObservers = (syncNow = true) => {
    if (signal.aborted) return;
    for (const root of [document.body, document.getElementById('movingDivs')]) {
      if (root && !observedPopupRoots.has(root)) {
        observedPopupRoots.add(root);
        popupRootMo.observe(root, { childList: true });
      }
    }
    for (const sel of NESTED_POPUP_SELECTORS) {
      const popupEl = document.querySelector<HTMLElement>(sel);
      if (!popupEl) continue;
      if (!observedPopups.has(popupEl)) {
        observedPopups.add(popupEl);
        popupMo.observe(popupEl, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
      }
      if (syncNow) syncNestedPopupLayer(popupEl);
    }
  };
  ensurePopupObservers(false);
  // 事件委托：兼容 Luker 异步挂载 #advanced_div
  document.addEventListener('click', (e) => {
    const t = e.target;
    const el = t instanceof Element ? t : (t instanceof Node ? t.parentElement : null);
    if (el?.closest('#advanced_div')) {
      ensurePopupObservers();
      requestAnimationFrame(() => ensurePopupObservers());
      setTimeout(() => ensurePopupObservers(), 90);
    }
  }, { capture: true, signal });
  const characterObserver = new MutationObserver(() => {
    if (isOpen('characters')) { syncCharacterTitle(); syncCharacterTokens(); }
  });
  const chatObserver = new MutationObserver(syncChatsHead);
  // 角色面板：token 数变了（换卡、改描述）就更新标题栏那行灰字
  // 新建 / 编辑切换时（同一个面板）更新标题
  const form = document.getElementById('form_create');
  if (form) characterObserver.observe(form, { attributes: true, attributeFilter: ['actiontype'] });
  const tokenBox = document.getElementById('result_info_text');
  if (tokenBox) characterObserver.observe(tokenBox, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  // 存档弹窗：每次打开时更新标题里的名字
  const shadow = document.getElementById('shadow_select_chat_popup');
  if (shadow) {
    syncChatsHead();
    chatObserver.observe(shadow, { attributes: true, attributeFilter: ['style', 'class'] });
  }

  return () => {
    controller.abort();
    stopExtensions?.();
    extMo?.disconnect();
    extMo = null;
    for (const observer of [mo, popupMo, popupRootMo, characterObserver, chatObserver]) observer.disconnect();
    cancelAnimationFrame(popupSyncRaf);
    popupSyncRaf = 0;
    nestedLayerGuard.releaseTemporaryPins();
    wasOpen.clear();
    extWasOpen.clear();
    for (const [holder, id] of assignedIds) if (holder.id === id) holder.removeAttribute('id');
    assignedIds.clear();
    for (const item of ownedContents) item.classList.remove('stn-ext-drawer');
    ownedContents.clear();
    for (const head of ownedHeaders) {
      if (head.nextElementSibling?.classList.contains('stn-world-loaded')) head.nextElementSibling.remove();
      head.remove();
    }
    ownedHeaders.clear();
    document.body.classList.remove('stn-open-modal', 'stn-creating-char');
    syncAllNestedPopupLayers();
    openDrawers.value = [];
    openExt.value = [];
    extDrawers.value = [];
  };
}

export function installDrawers(): void {
  if (installed) return;
  installed = true;
  let unmount: (() => void) | undefined;
  shellActive.subscribe(active => {
    if (active) unmount = mountDrawers();
    else { unmount?.(); unmount = undefined; }
  });
  // 换到别的聊天、回首页时，关掉还开着的面板（手机上面板是整页的，不关就一直盖在新页面上）
  const c = (window as unknown as { SillyTavern?: { getContext?: () => { eventSource?: { on: (e: string, f: () => void) => void }; eventTypes?: Record<string, string> } } }).SillyTavern?.getContext?.();
  // 酒馆在面板「钉住」过、上次关页面时开着的话，刷新后会自己再打开它（手机浏览器没被认成手机时也会）。
  // 三栏界面里面板是盖在上面的一层，刷新后不该自己冒出来：启动后把这样打开的关掉一次。
  if (c?.eventSource && c.eventTypes?.APP_READY) {
    let done = false;
    c.eventSource.on(c.eventTypes.APP_READY, () => {
      if (done) return;
      done = true;
      setTimeout(() => {
        if (!document.body.classList.contains('stn-shell')) return;
        closeAllOpen();
      }, 800);
    });
  }
  // 换了聊天才关面板。酒馆存正则、删正则时会把同一个聊天重新载入一遍，那时面板要留着，玩家还在里面改
  if (c?.eventSource && c.eventTypes?.CHAT_CHANGED) {
    // 存档名、群聊、角色一起比：复制出来的卡和原卡存档名一样
    const chatKey = () => JSON.stringify(currentChatKey());
    let lastChat = chatKey();
    c.eventSource.on(c.eventTypes.CHAT_CHANGED, () => {
      const chat = chatKey();
      const changed = chat !== lastChat;
      lastChat = chat;
      if (changed && document.body.classList.contains('stn-shell')) closeAllOpen();
    });
  }
}
