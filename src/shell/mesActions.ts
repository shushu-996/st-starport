import { metaLine } from './metaLine';
import { paperLayout, paperStats, paperProfile } from '../look/paperLayout';
import { portraitDay } from '../core/portraitDate';
import { installAvatarZoom } from './avatarZoom';
import { isSeries, portraitSelector } from '../core/portraitSeries';
/**
 * 手机上消息的排法（电脑上不动）：
 *
 * 1. 头像、名字、时间排成一行，放在正文上面：正文能用满整个宽度（同层 HTML 也是）。
 *    楼层、计时、token 数（酒馆放在头像下面）挪到名字下面，和时间一行。
 * 2. 最后一条消息：切换回复、编辑、⋯ 放在正文下面一行「‹ 2/5 › ✎ ⋯」，数字在两个箭头中间。
 * 3. 主题可选择将角色操作放到每楼末尾。其余历史消息只在右上角放一个「⋯」，编辑收进「⋯」里，不多占一行。
 * 4. 编辑中：酒馆那排图标（✓ 复制 💡 删除 ↑ ↓ ✕）看不出哪个是保存、哪个是取消。换成一条
 *    「取消 ……… ⋯ 保存」，贴在这条消息顶上（编辑长消息时往下滚也一直看得到）；其他几个收进「⋯」，带文字。
 *    按钮都是去点酒馆自己的那个，酒馆的逻辑不变。
 *
 * 只是在同一条消息里挪位置：酒馆找这些元素都是在这条消息里找（.find、.last_mes .swipe_right），
 * 点击是 document 上的委托事件，挪了照样能用。窗口变宽（不是手机布局）时原样放回去。
 */
import { computed, signal } from '@preact/signals';
import type { BigAvatarMode } from '../core/themeCssScan';
import { ctx, saveSettings, settings, toast } from '../st/st';
import { compact, shellOn } from './Shell';
import { openStarPortWardrobe } from '../ui/views';
import { wardrobePersonaForMessage } from '../st/personas';
import { openFloatMenu, type FloatMenuItem } from '../ui/floatMenu';
import { lookShown, useBuiltInLook } from '../look/look';
import { LOOK_COPY } from '../ui/copy';
import { slow } from '../st/perf';
import { isFloorManuallyOmittedForStarMem, isStarMemActiveNow, toggleOmitStarMemFloor } from '../tools/starmem/engine';

/** 设置里的「手机消息用工具箱排版」。关掉时手机消息按酒馆原样排（给按原版界面做的美化用）。 */
export const mesLayoutOn = signal(true);

export function setMesLayout(on: boolean): void {
  settings().phoneMesLayout = on;
  saveSettings();
  mesLayoutOn.value = on;
}

/** 紧凑纸张需要手机排版。桌面只挂载统计，保留原来的头像与工具栏。 */
const mesLayoutActive = computed(() => (compact.value && paperStats.value) || (mesLayoutOn.value && lookShown()));
/** 现在手机上的消息按工具箱排：三栏、手机布局、沉浸阅读生效 */
const phoneOn = computed(() => shellOn.value && compact.value && mesLayoutActive.value);
/** 大头美化模式：开启时统一把楼层/时间归拢到名字下方，并在顶置居左模式下将大头像并入标题行 */
export const bigAvatarLayoutMode = signal<BigAvatarMode>('off');
export const portraitDates = signal(false);
export const alwaysSmallAvatars = signal(false);
// A paper may opt into illustrated turns on desktop without taking over
// the native desktop editor or user-selected portrait modes.
const desktopTurns = computed(() => shellOn.value && !compact.value && paperStats.value &&
  paperProfile.value.desktopTurns && !alwaysSmallAvatars.value && bigAvatarLayoutMode.value === 'off');
const needMesLayout = computed(() => shellOn.value &&
  (phoneOn.value || paperStats.value || alwaysSmallAvatars.value || bigAvatarLayoutMode.value !== 'off'));

const ROW = 'stn-mes-actions';

// ---------------------------------------------------- 头像放到名字那一行 ---

function avatarToHeader(mes: Element, on: boolean): void {
  const name = mes.querySelector(':scope > .mes_block > .ch_name');
  if (!name) return;
  const inHeader = name.querySelector(':scope > .mesAvatarWrapper');
  if (on && !inHeader) {
    const av = mes.querySelector(':scope > .mesAvatarWrapper');
    if (av) name.prepend(av);
  } else if (!on && inHeader) {
    // 原来的位置：在左箭头前面（左箭头不在了就在正文块前面）
    const block = mes.querySelector(':scope > .mes_block');
    mes.insertBefore(inHeader, mes.querySelector(':scope > .swipe_left') ?? block);
  }
}

// ------------------------------- 时间、楼层、计时、token：名字下面一行 ---

// ---------------------------------------------- 最后一条：正文下面一行 ---

function messageActions(mes: Element, last: boolean, footer: boolean): void {
  const block = mes.querySelector<HTMLElement>(':scope > .mes_block');
  if (!block) return;
  const name = block.querySelector(':scope > .ch_name');
  let row = block.querySelector(':scope > .stn-mes-actions');
  if ((last || footer) && !row) {
    row = document.createElement('div');
    row.className = ROW;
    block.append(row);
  }
  if (!row) return;
  row.toggleAttribute('data-reply-tools', footer);
  const current = row.querySelector(':scope > .stn-mes-swipes');
  if (last && !current) {
    const swipes = document.createElement('div');
    swipes.className = 'stn-mes-swipes';
    const left = mes.querySelector(':scope > .swipe_left');
    const right = mes.querySelector(':scope > .swipeRightBlock');
    if (left) swipes.append(left);
    if (right) swipes.append(right);
    row.prepend(swipes);
  } else if (!last && current) {
    const left = current.querySelector('.swipe_left');
    const right = current.querySelector('.swipeRightBlock');
    if (left) mes.insertBefore(left, block);
    if (right) block.after(right);
    current.remove();
  }
  // Move the original container so native and extension click handlers survive.
  const tools = row.querySelector(':scope > .mes_buttons') ?? name?.querySelector(':scope > .mes_buttons');
  if (tools && name) {
    const below = footer || (last && !(paperStats.peek() && paperProfile.peek().replyFooter));
    if (below && tools.parentElement !== row) row.append(tools);
    if (!below && tools.parentElement !== name)
      name.insertBefore(tools, name.querySelector(':scope > .mes_edit_buttons'));
  }
  if (!last && !footer && !row.childElementCount) row.remove();
}

// ------------------------------------------ 其他消息：编辑收进「⋯」 ---

function editInMenu(mes: Element, on: boolean): void {
  const buttons = mes.querySelector('.mes_buttons');
  const extra = buttons?.querySelector(':scope > .extraMesButtons');
  if (!buttons || !extra) return;
  const edit = mes.querySelector('.mes_edit');
  if (!edit) return;
  const inMenu = edit.parentElement === extra;
  if (on && !inMenu) extra.prepend(edit);
  else if (!on && inMenu) buttons.append(edit);
  // 从「⋯」里点了编辑：把展开的按钮收起来（酒馆只在点到菜单外面时才收）
  if (on) edit.addEventListener('click', collapseEditMenu);
  else edit.removeEventListener('click', collapseEditMenu);
}

function collapseEditMenu(event: Event) {
  const edit = event.currentTarget;
  if (edit instanceof Element && edit.parentElement?.classList.contains('extraMesButtons')) {
    setTimeout(() => { if (phoneOn.peek()) window.jQuery?.(document).trigger('click'); }, 0);
  }
}

// ---------------------------------------------------- 编辑中：一条操作栏 ---

const BAR = 'stn-edit-bar';

/** 「⋯」里的几项：酒馆按钮的类名 → 文字和图标。点不了的（第一条不能上移等）不列出来。 */
const EDIT_MORE: [string, string, string, boolean?][] = [
  ['mes_edit_copy', '复制成一条新消息', 'fa-copy'],
  ['mes_edit_add_reasoning', '添加思考过程', 'fa-lightbulb'],
  ['mes_edit_up', '往上移一条', 'fa-arrow-up'],
  ['mes_edit_down', '往下移一条', 'fa-arrow-down'],
  ['mes_edit_delete', '删除这条消息', 'fa-trash-can', true],
];

function stButton(mes: Element, cls: string): HTMLElement | null {
  return mes.querySelector<HTMLElement>(`.mes_edit_buttons .${cls}`);
}

function makeBar(mes: Element): HTMLElement {
  const bar = document.createElement('div');
  bar.className = BAR;
  const btn = (cls: string, html: string, label: string, go: (b: HTMLButtonElement) => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.innerHTML = html;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', (e) => { e.stopPropagation(); go(b); });
    return b;
  };
  const cancel = btn('stn-btn stn-edit-cancel', '取消', '取消编辑，不保存', () => { stButton(mes, 'mes_edit_cancel')?.click(); syncSoon(); });
  const more = btn('stn-edit-more', '<i class="fa-solid fa-ellipsis"></i>', '更多', (b) => {
    const items: FloatMenuItem[] = [];
    for (const [cls, label, icon, danger] of EDIT_MORE) {
      const st = stButton(mes, cls);
      if (!st || st.classList.contains('disabled') || st.style.display === 'none') continue;
      items.push({ label, icon, danger, run: () => { st.click(); syncSoon(); } });
    }
    const rawMesId = mes.getAttribute('mesid');
    const mesId = rawMesId !== null ? Number(rawMesId) : NaN;
    if (isStarMemActiveNow() && Number.isInteger(mesId) && mesId >= 0) {
      const omitted = isFloorManuallyOmittedForStarMem(mesId);
      items.push({
        label: omitted ? '恢复计入星忆' : '从星忆排除此楼',
        icon: omitted ? 'fa-eye' : 'fa-eye-slash',
        run: () => { toggleOmitStarMemFloor(mesId, 'menu'); },
      });
    }
    openFloatMenu(b, '这条消息', items);
  });
  const save = btn('stn-btn stn-btn-primary stn-edit-save', '保存', '保存修改', () => { stButton(mes, 'mes_edit_done')?.click(); syncSoon(); });
  const spacer = document.createElement('span');
  spacer.className = 'stn-edit-spacer';
  bar.append(cancel, spacer, more, save);
  return bar;
}

/** 正在编辑的消息加上操作栏，编辑完的拿掉。 */
function syncEditBars(): void {
  // 酒馆一次只编辑一条
  const editing = phoneOn.value ? document.querySelector('#chat > .mes .edit_textarea')?.closest('#chat > .mes') ?? null : null;
  for (const bar of document.querySelectorAll(`#chat .${BAR}`)) if (bar.closest('.mes') !== editing) bar.remove();
  const block = editing?.querySelector(':scope > .mes_block');
  if (editing && block && !block.querySelector(`:scope > .${BAR}`)) block.querySelector(':scope > .ch_name')?.after(makeBar(editing));
}

let syncQueued = false;
function syncSoon(): void {
  if (syncQueued) return;
  syncQueued = true;
  setTimeout(() => { syncQueued = false; syncEditBars(); }, 50);
}

// ------------------------------------------------------------- 应用 ---

function layout(mes: Element, compactAvatar: boolean, messages?: any[]): void {
  const phone = phoneOn.value;
  // 酒馆 /hide 隐藏的历史剧情楼层只打 is_system="true" 且 type=""，不应被当成系统小字条剥夺大头排版
  const isSys = mes.classList.contains('smallSysMes') || Boolean(mes.getAttribute('type'));
  const bigMode = isSys || !shellOn.peek() ? 'off' : bigAvatarLayoutMode.value;
  const last = mes.classList.contains('last_mes');
  // 关的时候先放回按钮，再放回头像（头像原来在左箭头前面）
  const illustrated = phone || (desktopTurns.value && !isSys);
  const footer = illustrated && !isSys && paperStats.peek() && paperProfile.peek().replyTools && mes.getAttribute('is_user') === 'false';
  editInMenu(mes, phone && !last && !footer);
  messageActions(mes, illustrated && last, footer);
  metaLine(mes, shellOn.peek() && (phone || bigMode !== 'off' || (paperStats.peek() && !isSys)));
  if (messages && bigMode !== 'off' && mes.hasAttribute('mesid')) {
    const m = messages[Number(mes.getAttribute('mesid'))];
    const stamp = mes.querySelector('.timestamp')?.textContent ?? '';
    const day = portraitDay(m?.send_date ?? m?.timestamp ?? m?.date) || portraitDay(stamp);
    if (day && mes.getAttribute('data-stm-day') !== day) mes.setAttribute('data-stm-day', day);
    if (!day) mes.removeAttribute('data-stm-day');
  } else mes.removeAttribute('data-stm-day');
  const meta=mes.querySelector<HTMLElement>('.stn-mes-meta');
  if(meta) {
    const day=mes.getAttribute('data-stm-day');
    if(day && !isSeries(bigMode) && !meta.querySelector('.timestamp')?.textContent?.includes(day.slice(0,4))) meta.dataset.stmDay=day;
    else delete meta.dataset.stmDay;
  }
  mes.toggleAttribute('data-stm-small-avatar', compactAvatar);
  avatarToHeader(mes, bigMode === 'off' ? illustrated : compactAvatar || bigMode === 'top-left');
}

// The header joins a turn only when that turn's decoration reaches the
// top of the chat. No scroll listener or per-frame geometry reads.
let skyObserver: IntersectionObserver | undefined;
let skyResize: ResizeObserver | undefined;
const skyNodes = new Set<Element>();
const rowSky = new WeakMap<Element, Element>();
const topSkies = new Set<Element>();

// A phone header can follow the visible turn without a body-wide :has()
// scan on every streamed paragraph. A new observer may report several hits.
function updateSkyHeader() {
  if (!phoneOn.peek() || !paperProfile.peek().turnSky) {
    document.body.removeAttribute('data-stn-turn-sky');
    return;
  }
  const state = skyObserver && topSkies.size ? 'top' : 'away';
  if (document.body.dataset.stnTurnSky !== state) document.body.dataset.stnTurnSky = state;
}
function syncTurnSky(chat: HTMLElement | null, changed?: Set<Element>) {
  if (!chat || !(phoneOn.peek() || desktopTurns.peek()) || !paperStats.peek() || !paperProfile.peek().turnSky || chat.hasAttribute('data-stn-portrait')) {
    skyObserver?.disconnect();
    skyResize?.disconnect();
    skyObserver = skyResize = undefined;
    for (const node of skyNodes) node.remove();
    skyNodes.clear();
    topSkies.clear();
    updateSkyHeader();
    return;
  }
  if (!skyResize && typeof ResizeObserver !== 'undefined' && typeof IntersectionObserver !== 'undefined') {
    skyResize = new ResizeObserver(([entry]) => {
      skyObserver?.disconnect();
      skyObserver = new IntersectionObserver((entries, observer) => {
        if (observer !== skyObserver) return;
        for (const hit of entries) {
          if (!skyNodes.has(hit.target)) continue;
          hit.target.toggleAttribute('data-at-top', hit.isIntersecting);
          if (hit.isIntersecting) topSkies.add(hit.target);
          else topSkies.delete(hit.target);
        }
        updateSkyHeader();
      }, { root: chat, rootMargin: '0px 0px -' + Math.max(0, entry.contentRect.height - 4) + 'px 0px' });
      for (const node of skyNodes) skyObserver.observe(node);
    });
    skyResize.observe(chat);
  }
  const old = changed ? Array.from(changed, mes => rowSky.get(mes)) : skyNodes;
  for (const node of old) {
    if (!node) continue;
    if (!chat.contains(node) || !node.closest('.mes[is_user=true]:not(.smallSysMes,[is_system=true])')) {
      skyObserver?.unobserve(node);
      skyNodes.delete(node);
      topSkies.delete(node);
      node.remove();
    }
  }
  const user = '.mes[is_user=true]:not(.smallSysMes,[is_system=true])';
  const rows = changed ?? chat.querySelectorAll(':scope > ' + user);
  for (const row of rows) {
    if (changed && (row.parentElement !== chat || !row.matches(user))) continue;
    const block = row.querySelector(':scope > .mes_block');
    if (!block) continue;
    let node = block.querySelector(':scope > .stn-turn-sky');
    if (!node) {
      node = document.createElement('div');
      node.className = 'stn-turn-sky';
      node.setAttribute('aria-hidden', 'true');
      block.prepend(node);
    }
    rowSky.set(row, node);
    if (skyNodes.has(node)) continue;
    skyNodes.add(node);
    skyObserver?.observe(node);
  }
  updateSkyHeader();
}

let hadLayout = false;
let previousLast: Element | null = null;
let previousPortraits = new Set<Element>();
const changedRows = new Set<Element>();
let layoutTimer: ReturnType<typeof setTimeout> | undefined;

function layoutAll(changed?: Set<Element>): void {
  clearTimeout(layoutTimer);
  layoutTimer = undefined;
  if (!changed) changedRows.clear();
  const enabled = needMesLayout.peek();
  if (!enabled && !hadLayout) return;
  hadLayout = enabled;
  const t0 = performance.now();
  const mode = enabled ? bigAvatarLayoutMode.value : 'off';
  const messages = portraitDates.value && mode !== 'off' ? ctx().chat : undefined;
  const small = enabled && alwaysSmallAvatars.value;
  const chat = document.getElementById('chat');
  if (chat) {
    const portrait = mode === 'off' ? (small ? 'small' : undefined) : mode;
    if (portrait !== chat.dataset.stnPortrait) {
      if (portrait) chat.dataset.stnPortrait = portrait;
      else delete chat.dataset.stnPortrait;
    }
  }
  // Series render a separate header and keep the source avatar outside .ch_name.
  const series = isSeries(mode);
  const classic = !small && mode !== 'off' && !series;
  const recent = new Set<Element>();
  if (classic) {
    for (let el = chat?.lastElementChild; el && recent.size < 2; el = el.previousElementSibling) {
      if (el.matches(portraitSelector)) recent.add(el);
    }
  }
  const last = enabled ? chat?.querySelector(':scope > .mes.last_mes') ?? null : null;
  if (changed) {
    if (previousLast !== last) {
      if (previousLast) changed.add(previousLast);
      if (last) changed.add(last);
    }
    for (const el of previousPortraits) if (!recent.has(el)) changed.add(el);
    for (const el of recent) if (!previousPortraits.has(el)) changed.add(el);
  }
  previousLast = last;
  previousPortraits = recent;
  for (const mes of changed ?? document.querySelectorAll('#chat > .mes')) {
    if (changed && mes.parentElement !== chat) continue;
    layout(mes, !series && (small || (classic && !recent.has(mes))) && mes.matches(portraitSelector), messages);
  }
  syncTurnSky(chat, changed);
  if (!changed || [...changed].some(m => m.querySelector('.edit_textarea, .stn-edit-bar'))) syncEditBars();
  slow('排消息', t0);
}

function layoutSoon(): void {
  if (layoutTimer !== undefined || !changedRows.size) return;
  // 等宿主移动 last_mes，新增和移除事件共用同一批。主题切换会取消这次局部刷新。
  layoutTimer = setTimeout(() => {
    const batch = changedRows.size <= 32 ? new Set(changedRows) : undefined;
    changedRows.clear();
    layoutAll(batch);
  }, 0);
}

let installed = false;

/**
 * 用别人的美化时推荐星航适配美化（手机上正文铺满屏幕，电脑上不错位）。
 * 每个美化提醒一次；点提示就换成工具箱自带的美化。打开酒馆时、换美化时各看一次。
 */
function themeTip(): void {
  // 已经在用星航适配美化（比如刚点了这条提示换过去）就不用提醒
  if (!shellOn.value || lookShown() || paperLayout.peek()) return;
  const pu = ctx().powerUserSettings ?? {};
  const css = String(pu.custom_css ?? '');
  const theme = String(pu.theme ?? '');
  if (!theme || !css.trim()) return;
  // 手机、电脑各记各的
  const phone = compact.value;
  const key = phone ? 'mesLayoutTipThemes' : 'lookTipThemes';
  const seen = settings()[key] ?? [];
  if (seen.includes(theme)) return;
  settings()[key] = [...seen, theme];
  saveSettings();
  // 说星航适配美化的好处；点了换过去
  toast('info', phone ? LOOK_COPY.phoneTip : LOOK_COPY.deskTip, '美化', {
    onclick: () => { void useBuiltInLook(); }, timeOut: 12000,
  });
}

export function installMesActions(): void {
  if (installed) return;
  const chat = document.getElementById('chat');
  if (!chat) { setTimeout(installMesActions, 1000); return; }
  installed = true;
  let zoom: AbortController | undefined;
  shellOn.subscribe(on => {
    zoom?.abort();
    if (on) { zoom = new AbortController(); installAvatarZoom(zoom.signal); }
  });
  mesLayoutOn.value = settings().phoneMesLayout !== false;
  setTimeout(themeTip, 3000);
  window.jQuery?.(document).on('change', '#themes', () => setTimeout(themeTip, 800));
  // CSS 只在打开时生效（body.stn-mes-layout）
  mesLayoutActive.subscribe((v) => {
    // Set the state before the header rule first matches. Even a single
    // match of the legacy :has() fallback can keep the whole tree dirty.
    updateSkyHeader();
    document.body.classList.toggle('stn-mes-layout', v);
  });
  // 开、关（三栏、手机布局、沉浸阅读、换美化、大头模式）：整段排一遍或放回去
  // A breakpoint change also switches the editor, even for the same paper.
  computed(() => {
    if (!needMesLayout.value) return 'native';
    const mode = phoneOn.value ? 'compact' : desktopTurns.value ? 'illustrated' : 'desk';
    const p = paperStats.value ? paperProfile.value : undefined;
    return [mode,p?.replyFooter,p?.replyTools,p?.turnSky,bigAvatarLayoutMode.value,
      alwaysSmallAvatars.value,portraitDates.value].join(':');
  }).subscribe(() => layoutAll());
  // 新消息、删消息、换聊天：酒馆会往 #chat 里加、删消息，「最后一条」也跟着变。
  // 只看消息本身的增删（星航状态栏那一行、别的插件放的东西不算），没在排的时候不看
  const isMes = (n: Node): n is Element => n instanceof Element && n.classList.contains('mes');
  const messages = new MutationObserver((list) => {
    if (!needMesLayout.peek()) return;
    for (const record of list) {
      for (const node of record.addedNodes) if (isMes(node)) changedRows.add(node);
      for (const node of record.removedNodes) if (isMes(node)) changedRows.add(node);
    }
    layoutSoon();
  });
  needMesLayout.subscribe(on => {
    if (on) messages.observe(chat, { childList: true });
    else messages.disconnect();
  });
  // 编辑框出现或消失时加 / 拿掉操作栏。酒馆有时要先存完上一条才打开下一条，也有快捷键和别的插件会开关编辑，
  // 所以看编辑框本身，不看点击。只看消息正文（.mes_text）下面直接的增删，聊天输出时的大量变化很快就跳过。
  // 只在排的时候看：电脑上、别的美化下，输出时不用为每一下变化跑这段
  const isEditBox = (n: Node) => n.nodeType === 1 && (n as Element).classList.contains('edit_textarea');
  const editMo = new MutationObserver((list) => {
    for (const m of list) {
      if (!(m.target as Element).classList?.contains('mes_text')) continue;
      if ([...m.addedNodes].some(isEditBox) || [...m.removedNodes].some(isEditBox)) { syncSoon(); return; }
    }
  });
  phoneOn.subscribe((on) => { if (on) editMo.observe(chat, { childList: true, subtree: true }); else editMo.disconnect(); });
  // 点自己的聊天头像只打开星港衣柜，不切换正在用的人设。
  document.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    if (!shellOn.peek()) return;
    const avatar = target?.closest?.('#chat .mes[is_user="true"] .avatar');
    if (!avatar || target?.closest('.mes_text')) return;
    const mesId = avatar.closest('.mes')?.getAttribute('mesid');
    const index = mesId && /^\d+$/.test(mesId) ? Number(mesId) : -1;
    e.preventDefault();
    e.stopImmediatePropagation();
    openStarPortWardrobe(wardrobePersonaForMessage(ctx().chat?.[index]));
  }, true);
  // 只看点在聊天里的（编辑、保存、取消都在消息上）；点别处不用每次都把所有消息检查一遍
  document.addEventListener('click', (e) => { if (phoneOn.value && (e.target as Element | null)?.closest?.('#chat')) syncSoon(); }, true);
  // 编辑框跟着内容长高（不支持 field-sizing 的浏览器，比如旧的 iOS Safari；酒馆只在打开时量一次）
  if (!CSS.supports('field-sizing', 'content')) {
    document.addEventListener('input', (e) => {
      const t = e.target as HTMLTextAreaElement;
      if (!document.body.classList.contains('stn-mes-layout') || !t?.classList?.contains('edit_textarea')) return;
      if (t.scrollHeight > t.clientHeight) t.style.height = `${t.scrollHeight}px`;
    });
  }
}
