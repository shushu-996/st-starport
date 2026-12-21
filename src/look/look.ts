import { shellActive, compactLayout } from '../ui/views';
import { warmBlackInk } from '../core/readingPalette';
import { paperProfile, paperTone } from './paperLayout';
import { blockOldPaper,canSelectPaper } from './paperActivation';
import { legacyPaperName,paperColorKey } from './legacyPaper';
/**
 * StarMap 美化的开关和强调色（样式在 look.css）。
 * 开着时 <html> 上有 stn-look 这个 class；强调色写在 <html> 的 --stnd-accent 上，
 * 工具箱、三栏界面和美化后的酒馆界面都用它。
 */
import {shopOption,waitForShopTheme} from './shopActivation';
import { signal } from '@preact/signals';
import { stThemes, themesLoading, loadThemes, loadThemeDocument, themeDocument, watchThemeCatalogue } from './themeCatalog';
export { stThemes, themesLoading, loadThemes, syncThemeCatalogue } from './themeCatalog';
import { ctx, saveSettings, settings, toast, escHtml } from '../st/st';
import { LOOK_COPY, LOOK_NAME } from '../ui/copy';
import { quoteColor, type LookKind } from '../core/quote';
import { deriveThemeAccent } from '../core/themeAccent';
import { bgShadeMode, clampBgShadePercent, type BgShade } from '../core/bgShade';
import { scheduleAfterKeyboardSettle } from '../core/mobileViewportGuard';
import { hasWallpaper, currentBgShadePercent, queueShadeRefresh, refreshShade } from './bgShade';

export const ACCENTS: { id: string; label: string; color: string }[] = [
  { id: 'starsea', label: '午夜星蓝', color: '#5b8def' },
  { id: 'glacier', label: '极地冰青', color: '#38b2d6' },
  { id: 'blue', label: '经典深蓝', color: '#4578f6' },
  { id: 'purple', label: '静谧雾紫', color: '#8372e8' },
  { id: 'teal', label: '深海松青', color: '#25968e' },
  { id: 'gold', label: '暖调琥珀', color: '#b98527' },
  { id: 'coral', label: '珊瑚暖橘', color: '#d96b52' },
  { id: 'pink', label: '雾玫瑰粉', color: '#e0486d' },
  { id: 'green', label: '松石深绿', color: '#2d9f66' },
  { id: 'graphite', label: '石墨冷灰', color: '#6e7787' },
];

/** 工具箱自带的 12 套美化（顶部微缩预览窗 + 6×2 宝石色珠盘）。 */
export const LOOKS: {
  id: string;
  label: string;
  short: string;
  desc: string;
  dark: boolean;
  ink?: import('../core/readingPalette').ReadingInk;
  accent: string;
  preview: { canvas: string; panel: string; text: string; sub: string; accent: string };
}[] = [
  { id: 'light',       label: '纯净浅昼', short: '浅昼', desc: '浅灰衬白，层次清晰',     dark: false, accent: '#4578f6', preview: { canvas: '#f5f5f5', panel: '#ffffff', text: '#4b5566', sub: '#788496', accent: '#4578f6' } },
  { id: 'warm',        label: '燕麦拿铁', short: '拿铁', desc: '去黄去灰的现代暖奶茶',   dark: false, accent: '#8f643e', preview: { canvas: '#f8f5ef', panel: '#fdfbf7', text: '#665041', sub: '#917a6b', accent: '#8f643e' } },
  { id: 'peach',       label: '白桃乌龙', short: '白桃', desc: '柔暖桃杏，轻甜不腻',     dark: false, accent: '#c0684d', preview: { canvas: '#faf5f1', panel: '#fffdfb', text: '#6b4d44', sub: '#96746a', accent: '#c0684d' } },
  { id: 'pomegranate', label: '石榴冰萃', short: '石榴', desc: '冰透冷白，宝石石榴红',   dark: false, accent: '#be264c', preview: { canvas: '#faf5f7', panel: '#ffffff', text: '#69414f', sub: '#946d7b', accent: '#be264c' } },
  { id: 'sage',        label: '豆沙浅绿', short: '豆沙', desc: '低饱和青豆，久看护眼',   dark: false, accent: '#4a7c52', preview: { canvas: '#f2f6ef', panel: '#f9fcf7', text: '#4c6151', sub: '#768f7b', accent: '#4a7c52' } },
  { id: 'sakura',      label: '樱雾淡粉', short: '樱雾', desc: '柔雾绯樱，细腻温柔',     dark: false, accent: '#ad596e', preview: { canvas: '#faf4f6', panel: '#fffcfd', text: '#6b4855', sub: '#967481', accent: '#ad596e' } },
  { id: 'lilac',       label: '丁香紫雾', short: '丁香', desc: '淡雅烟紫，轻盈浪漫',     dark: false, accent: '#6d589c', preview: { canvas: '#f6f3fa', panel: '#fcfbff', text: '#584b73', sub: '#85789e', accent: '#6d589c' } },
  { id: 'seasalt',     label: '海盐浅蓝', short: '海盐', desc: '清冷海雾，轻盈通透',     dark: false, accent: '#3f70a8', preview: { canvas: '#f2f6fa', panel: '#fafcff', text: '#465c73', sub: '#7289a1', accent: '#3f70a8' } },
  { id: 'frost',       label: '霜雾冷灰', short: '霜雾', desc: '北欧冷银灰，克制高级',   dark: false, accent: '#3d5a80', preview: { canvas: '#eff2f6', panel: '#fafbfd', text: '#4c596b', sub: '#788699', accent: '#3d5a80' } },
  { id: 'moonmist',    label: '月影青岚', short: '月影', desc: '寒月冷靛白，清冷通透',   dark: false, accent: '#4c5fd5', preview: { canvas: '#f0f2fa', panel: '#fafbff', text: '#49537d', sub: '#747fa6', accent: '#4c5fd5' } },
  { id: 'dark',        label: '午夜深海', short: '深海', desc: '冷调午夜深色，干净克制', dark: true,  accent: '#5b8def', preview: { canvas: '#111722', panel: '#161d2b', text: '#d6e3f7', sub: '#a9bbd7', accent: '#5b8def' } },
  { id: 'twilight',    label: '星海暮紫', short: '暮紫', desc: '深空靛紫配星芒薰衣草紫', dark: true,  accent: '#9b87f5', preview: { canvas: '#131422', panel: '#1a1c2e', text: '#e2dbf7', sub: '#bab0d7', accent: '#9b87f5' } },
];
// Installed papers keep their own original tone IDs, including twilight.
const mobileLooks: typeof LOOKS = [...LOOKS];
mobileLooks.push({id:'warmblack',label:'暖黑夜',short:'暖黑',desc:'暖黑底纸，象牙白字与淡金对白',dark:true,accent:'#e5c28b',
  preview:{canvas:'#181716',panel:'#211f1e',text:'#f2e9db',sub:'#cbbdaa',accent:'#e5c28b'},
  ink:warmBlackInk});
export function paperLooks() {
  return paperProfile.value.colors.warmblack ? mobileLooks : LOOKS;
}
export function builtInLooks() {
  return compactLayout.value ? mobileLooks : LOOKS;
}
export const lookId = signal('dark');

export const lookOn = signal(false);
/** 卡的美化盖在上面时，自带美化先让开（设置不变，离开那张卡就回来）。见 cardLook.ts */
export const lookSuspended = signal(false);
/** 这张卡专用的是星航自带美化的某一套（dark / light / warm）：和这张卡聊天时用它，设置不变。见 cardLook.ts */
export const lookOverride = signal<string | null>(null);
/** 现在页面上真的在用自带美化吗（开着或者这张卡专用它，而且没被卡的美化暂时盖住） */
export function lookShown(): boolean {
  return shellActive.value && (lookOn.value || !!lookOverride.value) && !lookSuspended.value;
}
/** Set while the toolbox itself switches ST's theme dropdown, so the watcher below ignores it. */
let switching = false;
export const AUTO_ACCENT_ID = 'auto';
/** Bumped when the ST theme in use changes, so views re-read it. */
export const themeTick = signal(0);
export const accentId = signal(AUTO_ACCENT_ID);
/** 第三方主题下自动派生的和谐强调色（无彩色主题回退 null）。 */
export const derivedAccent = signal<string | null>(null);
/** 对白颜色（core/quote.ts 的 id），null = 不上色。 */
export const quoteId = signal<string | null>(null);

export function effectiveLookId(): string {
  const ov = lookOverride.value;
  return ov && builtInLooks().some((l) => l.id === ov) ? ov : lookId.value;
}

export function quoteLookKind(id = effectiveLookId()): LookKind {
  if (id === 'warm') return 'warm';
  return builtInLooks().find(l => l.id === id)?.dark === false ? 'light' : 'dark';
}

export function builtInAutoAccent(look: string): string {
  return builtInLooks().find(l => l.id === look)?.accent ?? ACCENTS[0].color;
}

// 燕麦拿铁的原色保留给图标和色块；较深的分栏背景上，小字另用深一档的墨色。
export const WARM_ACCENT_INK = '#835936';

export function accentColor(id = accentId.value): string {
  if (id === AUTO_ACCENT_ID && lookShown()) return builtInAutoAccent(effectiveLookId());
  if (id === AUTO_ACCENT_ID && derivedAccent.value) {
    return derivedAccent.value;
  }
  return (ACCENTS.find((a) => a.id === id) ?? ACCENTS[0]).color;
}

/** StarPort resolves built-in, custom and derived accents to opaque RGB.
 * Keep light ink where it meets 4.5:1, otherwise use dark ink on filled controls. */
export function onAccent(accent: string): string {
  const rgb = rgba(accent);
  return rgb && contrast(rgb, [255, 255, 255]) < 4.5 ? '#000000' : '#ffffff';
}

export function applyLook(): void {
  const s = settings();
  lookOn.value = !!s.look;
  lookId.value = builtInLooks().some((l) => l.id === s.lookId) ? s.lookId! : 'dark';
  // 这张卡专用星航自带美化的某一套：页面上用它，设置里的 lookId 不动
  const eff = effectiveLookId();
  const root = document.documentElement;
  const shown = lookShown();
  root.classList.toggle('stn-look', shown);
  const kind = quoteLookKind(eff);
  // Keep shared light-mode selectors while letting each palette override the base tokens.
  for (const l of mobileLooks) {
    const enabled = l.id === 'light' ? kind === 'light' : l.id === eff && l.id !== 'dark';
    root.classList.toggle(`stn-look-${l.id}`, shown && enabled);
  }
  bgShade.value = s.bgShade ?? 'auto';
  readWidth.value = shellActive.value ? s.readWidth ?? 'normal' : 'normal';
  root.classList.toggle('stn-read-wide', readWidth.value === 'wide');
  root.classList.toggle('stn-read-full', readWidth.value === 'full');
  syncThemeColors();
}

// Switching a paper or a card must not re-enable a suspended built-in layout.
export function syncThemeColors(): void {
  const root = document.documentElement;
  const shown = lookShown();
  const kind = quoteLookKind();
  const colors = themeColors();
  if (accentId.value !== colors.accent) lastSolid = '';
  accentId.value = colors.accent;
  quoteId.value = colors.quote;
  const qc = shown ? quoteColor(quoteId.value, kind) : null;
  if (qc) root.style.setProperty('--stnd-quote', qc); else root.style.removeProperty('--stnd-quote');
  // 有背景图时聊天区用深色那套的字，对白也用深色那套调好的值（look.css「有背景图」）
  const qd = quoteColor(quoteId.value, 'dark');
  if (qd) root.style.setProperty('--stnd-quote-onbg', qd); else root.style.removeProperty('--stnd-quote-onbg');
  refreshShade();
  solidSurface();
  if (shown && kind === 'warm' && accentId.value === AUTO_ACCENT_ID) root.style.setProperty('--stnd-accent-ink', WARM_ACCENT_INK);
  else root.style.removeProperty('--stnd-accent-ink');
  const accent = accentColor();
  if (accentId.value === AUTO_ACCENT_ID) root.style.removeProperty('--stn-manual-accent');
  else root.style.setProperty('--stn-manual-accent', accent);
  root.style.setProperty('--stnd-accent', accent);
  root.style.setProperty('--stnd-on-accent', onAccent(accent));
}

/** 正文宽度的三档。只给三档、不给滑块：随手拖到很宽或很窄都不好读。 */
export const READ_WIDTHS = [
  { id: 'normal', label: '适中（推荐）· 一行约 44 字' },
  { id: 'wide', label: '宽 · 一行约 60 字' },
  { id: 'full', label: '铺满' },
] as const;
export const readWidth = signal<'normal' | 'wide' | 'full'>('normal');

export function setReadWidth(id: 'normal' | 'wide' | 'full'): void {
  settings().readWidth = id;
  saveSettings();
  applyLook();
}

export const bgShade = signal<BgShade>('auto');

export function setBgShade(mode: 'auto' | 'manual'): void {
  const s = settings();
  if (mode === 'manual') {
    // Preserve an old preset's visible opacity on first edit; otherwise recall the last manual value.
    const previous = bgShadeMode(s.bgShade) === 'auto' ? s.bgShadePercent : undefined;
    s.bgShadePercent = clampBgShadePercent(previous, currentBgShadePercent.value);
  }
  s.bgShade = mode;
  bgShade.value = mode;
  refreshShade();
  saveSettings();
}

/** Apply a selected or confirmed manual dimming value. */
export function setBgShadePercent(percent: number, deferPaint = false): void {
  const s = settings();
  s.bgShade = 'manual';
  s.bgShadePercent = clampBgShadePercent(percent);
  bgShade.value = 'manual';
  if (deferPaint) {
    currentBgShadePercent.value = s.bgShadePercent;
    queueShadeRefresh();
    scheduleAfterKeyboardSettle(saveSettings);
  } else {
    refreshShade();
    saveSettings();
  }
}
/** 酒馆「用户设置 › 聊天宽度」：屏幕宽度的百分之几（25–100）。别的美化在三栏界面里用它（见 shell.css「正文宽度」）。 */
export function stChatWidth(): number {
  return Number(ctx().powerUserSettings?.chat_width) || 50;
}

/** 改酒馆的聊天宽度：走酒馆自己的滑块，它会存设置、更新那边显示的数字。 */
export function setStChatWidth(v: number): void {
  window.jQuery?.('#chat_width_slider').val(v).trigger('input', { forced: true });
}

/** "rgb(1, 2, 3)" / "rgba(1, 2, 3, 0.5)" / "color(srgb …)" → [r, g, b, a] (0–255, a 0–1). */
export function rgba(css: string): [number, number, number, number] | null {
  // 主题里的颜色几乎都写成 rgb() / rgba() / #hex：直接读文字，不用往页面里放东西再量
  //（量一次浏览器就要把整页样式重算一遍，配上几百 KB 的美化 CSS，换卡时会明显卡一下）
  const m = css.trim().match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return [+m[1], +m[2], +m[3], a];
  }
  const h = css.trim().match(/^#([\da-f]{3,8})$/i)?.[1];
  if (h && (h.length === 3 || h.length === 6 || h.length === 8)) {
    const f = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
    return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16), f.length === 8 ? parseInt(f.slice(6, 8), 16) / 255 : 1];
  }
  // 不用 <i>：有的美化给所有 <i>（图标）强制上色（!important），量出来就成了图标的颜色。
  // 用一个没人会写样式的元素，颜色也写成行内 !important，美化的规则压不过它
  const probe = document.createElement('stn-color-probe');
  probe.style.setProperty('color', css, 'important');
  if (!probe.style.color) return null;
  document.body.appendChild(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  const n = c.match(/[\d.]+/g)?.map(Number);
  if (!n || n.length < 3) return null;
  // color(srgb r g b / a) 是 0–1 的小数
  const k = c.startsWith('color(') ? 255 : 1;
  return [n[0] * k, n[1] * k, n[2] * k, n[3] ?? 1];
}

/**
 * 别人的主题常把「模糊色调」设成半透明：酒馆原版在它后面加模糊，看起来是毛玻璃。
 * 三栏界面的左栏、顶栏、面板用这个颜色当底色，后面没有模糊，就成了透明的，字压在聊天上看不清。
 * 所以没开自带美化时，把它垫在一层实色上（浅色字垫黑、深色字垫白），颜色还是主题的，只是不透明。
 * 星港的界面使用派生的实色，聊天区域继续使用酒馆原有的色调。
 */
let lastSolid = '';
/** 主题的关键颜色：正文、模糊色调（左栏、顶栏和面板），以及用于自动派生和谐强调色的对白/下划线/斜体色。 */
export interface SurfaceVars { body?: string; tint?: string; quote?: string; underline?: string; em?: string }
const SURFACE_INPUTS = {
  body: '--SmartThemeBodyColor',
  tint: '--SmartThemeBlurTintColor',
  quote: '--SmartThemeQuoteColor',
  underline: '--SmartThemeUnderlineColor',
  em: '--SmartThemeEmColor',
} as const;

// Inline reads don't force style/layout. Use them only as a change signal;
// actual theme colors still come from the cascade (surfaceVars).
function inlineSurfaceKey(style: CSSStyleDeclaration): string {
  return Object.values(SURFACE_INPUTS).map(k => style.getPropertyValue(k)).join('\0');
}
/** 卡的美化盖着时，用它的颜色，不用酒馆全局主题的（见 cardLook.ts）。 */
let override: SurfaceVars | null = null;
/**
 * 读主题颜色：卡的美化盖着时直接用它的颜色（不问浏览器，换卡时不用按新 CSS 当场重算整页）；
 * 平时问浏览器算好的值——全局美化可能在自定义 CSS 里用 !important 改这几个颜色，只看行内样式会读错。
 */
function surfaceVars(): Required<SurfaceVars> {
  const root = document.documentElement;
  let cs: CSSStyleDeclaration | null = null;
  const read = (k: string, o?: string) => o?.trim() || (cs ??= getComputedStyle(root)).getPropertyValue(k).trim();
  return {
    body: read(SURFACE_INPUTS.body, override?.body),
    tint: read(SURFACE_INPUTS.tint, override?.tint),
    quote: read(SURFACE_INPUTS.quote, override?.quote),
    underline: read(SURFACE_INPUTS.underline, override?.underline),
    em: read(SURFACE_INPUTS.em, override?.em),
  };
}
function solidSurface(): void {
  const root = document.documentElement;
  const setVars = (entries: [string, string][], surfaceMode: 'light' | 'dark') => {
    const key = `${surfaceMode}|${entries.map(([k, v]) => `${k}:${v}`).join('|')}`;
    if (key === lastSolid) return;
    lastSolid = key;
    if (root.dataset.stmSurface !== surfaceMode) {
      root.dataset.stmSurface = surfaceMode;
    }
    for (const [k, v] of entries) {
      if (v) root.style.setProperty(k, v);
      else root.style.removeProperty(k);
    }
  };
  const clearKeys: [string, string][] = [
    ['--stn-t2', ''],
    ['--stn-t3', ''],
    ['--stm-surface-1', ''],
    ['--stm-surface-2', ''],
    ['--stm-surface-2h', ''],
    ['--stm-surface-3', ''],
    ['--stm-ink-1', ''],
    ['--stm-ink-2', ''],
    ['--stm-ink-3', ''],
    ['--stm-hair', ''],
    ['--stm-line', ''],
  ];
  // 开着自带美化时，底色是自带美化的实色（写在 CSS 里；行内样式会压过它，所以要拿掉）
  if (lookShown() || !document.body) {
    derivedAccent.value = null;
    const eff = lookOverride.value && builtInLooks().some((l) => l.id === lookOverride.value) ? lookOverride.value : lookId.value;
    setVars(clearKeys, quoteLookKind(eff) === 'dark' ? 'dark' : 'light');
    ink('');
    return;
  }
  const v = surfaceVars();
  const text = rgba(v.body);
  const lightText = !text || (0.299 * text[0] + 0.587 * text[1] + 0.114 * text[2]) > 128;
  const base = lightText ? 0 : 255;
  const rawTint = rgba(v.tint);
  const alpha = Math.min(1, Math.max(0, rawTint?.[3] ?? 1));
  const onBase = (channel: number) =>
    Math.round(Math.min(255, Math.max(0, channel)) * alpha + base * (1 - alpha));
  const bgRgb: [number, number, number] = rawTint
    ? [onBase(rawTint[0]), onBase(rawTint[1]), onBase(rawTint[2])]
    : (lightText ? [18, 23, 32] : [242, 239, 233]);
  const surface = `rgb(${bgRgb.join(', ')})`;
  const isLightSurface = luminance(bgRgb) > 0.42;

  const fix = (bg: [number, number, number]): '' | 'dark' | 'light' => {
    if (!text) return '';
    if (contrast(text, bg) >= 3) return '';
    return isLightSurface ? 'dark' : 'light';
  };
  const panelInk = fix(bgRgb);
  ink(panelInk);

  const fgRgb: readonly number[] = panelInk
    ? INK[panelInk]
    : (text ? [Math.round(text[0]), Math.round(text[1]), Math.round(text[2])] : (isLightSurface ? INK.dark : INK.light));

  const t3 = grayNeed([[surface, fgRgb]]);
  const mixRgb = (a: readonly number[], b: readonly number[], wb: number) => [
    Math.round(a[0] * (1 - wb) + b[0] * wb),
    Math.round(a[1] * (1 - wb) + b[1] * wb),
    Math.round(a[2] * (1 - wb) + b[2] * wb),
  ];
  const cardRgb = isLightSurface ? mixRgb(bgRgb, [255, 255, 255], 0.55) : mixRgb(bgRgb, [255, 255, 255], 0.055);
  const hoverRgb = isLightSurface ? mixRgb(bgRgb, fgRgb, 0.08) : mixRgb(bgRgb, [255, 255, 255], 0.105);
  const autoAccent = deriveThemeAccent(v, bgRgb, isLightSurface, rgba);
  derivedAccent.value = autoAccent;
  const nextAccent = accentId.value === AUTO_ACCENT_ID ? (autoAccent ?? ACCENTS[0].color) : accentColor();

  setVars([
    ['--stnd-accent', nextAccent],
    ['--stnd-on-accent', onAccent(nextAccent)],
    ['--stn-t2', t3 > T3 ? `${Math.round(Math.max(T2, Math.min(1, t3 + 0.14)) * 100)}%` : ''],
    ['--stn-t3', t3 > T3 ? `${Math.round(t3 * 100)}%` : ''],
    ['--stm-surface-1', surface],
    ['--stm-surface-2', `rgb(${cardRgb[0]}, ${cardRgb[1]}, ${cardRgb[2]})`],
    ['--stm-surface-2h', `rgb(${hoverRgb[0]}, ${hoverRgb[1]}, ${hoverRgb[2]})`],
    ['--stm-surface-3', `rgba(${fgRgb[0]}, ${fgRgb[1]}, ${fgRgb[2]}, ${isLightSurface ? '0.068' : '0.10'})`],
    ['--stm-ink-1', `rgb(${fgRgb[0]}, ${fgRgb[1]}, ${fgRgb[2]})`],
    ['--stm-ink-2', `rgba(${fgRgb[0]}, ${fgRgb[1]}, ${fgRgb[2]}, ${isLightSurface ? '0.72' : '0.70'})`],
    ['--stm-ink-3', `rgba(${fgRgb[0]}, ${fgRgb[1]}, ${fgRgb[2]}, ${(Math.max(t3, isLightSurface ? 0.52 : 0.48)).toFixed(2)})`],
    ['--stm-hair', `rgba(${fgRgb[0]}, ${fgRgb[1]}, ${fgRgb[2]}, ${isLightSurface ? '0.10' : '0.085'})`],
    ['--stm-line', `rgba(${fgRgb[0]}, ${fgRgb[1]}, ${fgRgb[2]}, ${isLightSurface ? '0.16' : '0.14'})`],
  ], isLightSurface ? 'light' : 'dark');
}

/** 面板换成深色 / 浅色字时的字色（和 look.css 的 stn-ink-* 一样）。 */
const INK = { dark: [29, 29, 31], light: [236, 236, 241] } as const;
/** 灰字平时有多深（字色的百分之多少，见 look.css）。 */
const T2 = 0.66, T3 = 0.45;

/** 最浅一级灰字至少要多深，才能在这几种底色（和底色上的卡片）上都达到 4.5:1。底色不是实色的不量。 */
function grayNeed(surfaces: [string, readonly number[] | null][]): number {
  let need = T3;
  for (const [css, fg] of surfaces) {
    const bg = rgba(css);
    if (!bg || !fg || bg[3] < 0.95) continue;
    const card = bg.map((x, i) => (i < 3 ? fg[i] * 0.07 + x * 0.93 : x));
    for (const b of [bg, card]) {
      let a = need;
      while (a < 1 && contrast(fg.map((x, i) => x * a + b[i] * (1 - a)), b) < 4.5) a = Math.round((a + 0.01) * 100) / 100;
      need = a;
    }
  }
  return need;
}

/** 相对亮度（WCAG）。 */
function luminance(c: number[]): number {
  const f = (v: number) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}

/** 对比度（WCAG，1–21）。 */
function contrast(a: number[], b: number[]): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** 左栏、顶栏、面板的字要不要换成深色或浅色（CSS 见 look.css 的 stn-ink-*）。 */
function ink(panel: '' | 'dark' | 'light'): void {
  const b = document.body;
  if (!b) return;
  b.classList.toggle('stn-ink-dark', panel === 'dark');
  b.classList.toggle('stn-ink-light', panel === 'light');
}

/** 卡的美化换上 / 拿掉以后重新算一次底色。`vars`：卡的美化的颜色（拿掉时传 null，回到酒馆全局主题的）。 */
export function refreshSurface(vars?: SurfaceVars | null): void {
  if (vars !== undefined) override = vars;
  lastSolid = '';
  solidSurface();
}

/** Install once: native color inputs write inline, but geometry props also
 * change on the same element during mobile keyboard resize. */
let surfaceWatching = false;
let surfaceTimer: number | undefined;
function queueSurfaceRefresh(): void {
  clearTimeout(surfaceTimer);
  surfaceTimer = window.setTimeout(solidSurface, 100);
}
export function watchSurface(): void {
  if (surfaceWatching) return;
  surfaceWatching = true;
  const root = document.documentElement;
  let colors = inlineSurfaceKey(root.style);
  new MutationObserver(() => {
    const next = inlineSurfaceKey(root.style);
    if (next === colors) return;
    colors = next;
    queueSurfaceRefresh();
  }).observe(root, { attributes: true, attributeFilter: ['style'] });
  solidSurface();
}

export function setLook(on: boolean): void {
  settings().look = on;
  saveSettings();
  applyLook();
}

export function activePaletteKey(): string {
  if (lookShown()) return 'look:' + effectiveLookId() + (hasWallpaper.value ? ':photo' : '');
  if (paperProfile.value.reading) return paperColorKey(paperProfile.value.id || paperProfile.value.name, paperTone.value);
  return 'theme:' + currentStTheme();
}

function themeColors() {
  const s = settings();
  // Unedited themes keep the colors in use before per-theme memory was added.
  return s.themeColors?.[activePaletteKey()] ?? {
    accent: s.accent || AUTO_ACCENT_ID, quote: s.quoteColor ?? null,
  };
}

export function setThemeColors(accent: string, quote: string | null): void {
  const s = settings();
  (s.themeColors ??= {})[activePaletteKey()] = { accent: accent || AUTO_ACCENT_ID, quote };
  saveSettings();
  lastSolid = '';
  syncThemeColors();
}

export function setQuoteColor(id: string | null): void {
  setThemeColors(themeColors().accent, id);
}

export function setAccent(id: string): void {
  setThemeColors(id, themeColors().quote);
}

const WARN = LOOK_COPY.othersRisk;

/** Before switching to a theme with its own CSS: say what to expect, with 「以后不再提醒」. */
async function warnThirdParty(name: string): Promise<boolean> {
  if (settings().themeWarnOff) return true;
  const t = await loadThemeDocument(stThemes.peek().find(x => x.name === name));
  if (t && !themeHasCss(t)) return true; // 只换颜色的主题不会和布局打架
  const c = ctx();
  if (!c.Popup || !c.POPUP_TYPE) return true;
  const popup = new c.Popup(`<h3 class="stm-confirm-message">换成「${escHtml(name)}」？</h3><p>${WARN}</p><p>${LOOK_COPY.recommend}随时可以在「全局工具箱 › 美化」里换回来。</p>`, c.POPUP_TYPE.CONFIRM, '', {
    okButton: '换过去', cancelButton: '取消', customInputs: [{ id: 'stn_theme_warn_off', label: '以后不再提醒' }],
  });
  const res = await popup.show();
  if (!res) return false;
  if (popup.inputResults?.get('stn_theme_warn_off')) { settings().themeWarnOff = true; saveSettings(); }
  return true;
}

let themeSelection = 0;

// Keep the native picker choice across reloads. A manual host change wins.
function rememberShellTheme(picker:HTMLSelectElement | null, next:string) {
  if (!picker || !shellActive.peek() || picker.value === next) return;
  const prefs = settings();
  const pair = prefs.shellThemePair;
  const native = pair?.shell === picker.value ? pair.native : picker.value;
  prefs.shellThemePair = native !== next ? {native, shell:next} : undefined;
  saveSettings();
}

export function syncShellTheme(enabled:boolean) {
  const selection=++themeSelection;
  const pair = settings().shellThemePair;
  const picker = document.querySelector<HTMLSelectElement>('#themes');
  if (!pair || !picker || picker.value !== (enabled ? pair.native : pair.shell)) return;
  const target = enabled ? pair.shell : pair.native;
  const option=Array.from(picker.options).find(o=>!o.disabled && o.value===target);
  if(!option)return;
  const name=option.dataset.themeName||target;
  const apply=()=>{
    switching=true;
    try {
      picker.value=target;
      picker.dispatchEvent(new Event('change',{bubbles:true}));
    } finally { switching=false;themeTick.value++; }
  };
  if(enabled && legacyPaperName(name)){
    void canSelectPaper(name,()=>selection===themeSelection&&picker.isConnected).then(ok=>{if(ok)apply()});
  }else apply();
}

/** Shop activation also handles a fresh server save missing from the native picker. */
export async function activateShopTheme(name:string,guard:(started:boolean)=>void){
  let started=false;
  const selection=++themeSelection;
  const check=()=>{
    guard(started);
    if(!shellActive.peek() || selection!==themeSelection)throw Error('已切换其他主题，本次启用已取消。');
  };
  const row=stThemes.peek().find(t=>t.name===name&&t.source!=='builtin');
  const doc=await loadThemeDocument(row);
  check();
  if(!doc||doc.name!==name||doc.builtin)throw Error('无法读取已保存的主题，请刷新酒馆后重试。');
  if(blockOldPaper(doc)||!await warnThirdParty(name))return false;
  check();
  const picker=document.querySelector<HTMLSelectElement>('#themes');
  if(!picker)throw Error('找不到酒馆主题选择器，请刷新酒馆页面后重试。');
  const {option,added}=shopOption(picker,name,doc.source==='user');
  const host=ctx();
  try{
    switching=true;
    try{
      rememberShellTheme(picker,option.value);
      picker.value=option.value;
      if(picker.selectedOptions[0]!==option)throw Error('主题名称冲突，请在酒馆主题列表中检查。');
      started=true;
      picker.dispatchEvent(new Event('change',{bubbles:true}));
    }finally{switching=false}
    await waitForShopTheme(name,()=>{
      if(typeof host.themes?.getActive==='function')return host.themes.getActive();
      if(host.powerUserSettings?.theme!==name)return null;
      if(doc.custom_css && host.powerUserSettings?.custom_css!==doc.custom_css
         &&document.getElementById('custom-style')?.textContent!==doc.custom_css)return null;
      return {name};
    },check);
    if(lookOn.value)setLook(false);
    if(!stThemes.peek().some(t=>t.name===name))await loadThemes(true);
    return true;
  }catch(error){
    if(added&&!option.selected)option.remove();
    throw error;
  }finally{themeTick.value++}
}

/** Switch ST's UI theme (美化) by name; two looks at once fight, so the toolbox's own goes off. */
export async function useStTheme(name: string): Promise<void> {
  if (!shellActive.peek()) { toast('info','请先开启三栏界面再应用美化。'); return; }
  const $ = window.jQuery;
  if (!$) return;
  const selection = ++themeSelection;
  if (!await canSelectPaper(name,()=>selection===themeSelection)) return;
  if (!(await warnThirdParty(name)) || selection !== themeSelection) return;
  switching = true;
  try {
    const options = document.querySelector<HTMLSelectElement>('#themes')?.options;
    const matching = Array.from(options ?? []).filter(o => !o.disabled && o.dataset.themeName === name);
    const named = matching.find(o => o.dataset.themeSource === 'user') ?? matching[0];
    const target = named?.value ?? name;
    rememberShellTheme(document.querySelector<HTMLSelectElement>('#themes'),target);
    $('#themes').val(target).trigger('change');
  } finally { switching = false; }
  if (lookOn.value) setLook(false);
  themeTick.value++;
}

/** Whether the ST theme in use carries its own custom CSS (someone else's 美化). */
export function stThemeHasCss(): boolean {
  const css = String(ctx().powerUserSettings?.custom_css ?? '');
  return !!css.trim() && !css.includes('StarMap Dark');
}

// ------------------------------------------------------- ST themes ---
// 酒馆的「界面主题」就是别人做的美化（颜色 + 可选的自定义 CSS）。全局工具箱 › 美化 用这些来列出、切换、删除。

export interface StTheme {
  name: string;
  custom_css?: string;
  main_text_color?: string;
  italics_text_color?: string;
  quote_text_color?: string;
  blur_tint_color?: string;
  chat_tint_color?: string;
  [k: string]: unknown;
}

export function currentStTheme(): string {
  void themeTick.value;
  return String(ctx().powerUserSettings?.theme ?? '');
}

export function themeHasCss(t: StTheme | undefined): boolean {
  return !!t?.custom_css?.trim();
}

/** A theme without custom CSS to sit under the toolbox's own look (so two looks don't fight). */
function plainTheme(): string | null {
  const list = stThemes.value.map(themeDocument).filter((t): t is StTheme => !!t);
  const cur = list.find((t) => t.name === currentStTheme());
  if (cur && !themeHasCss(cur)) return cur.name;
  return (list.find((t) => t.name === 'Dark V 1.0' && !themeHasCss(t)) ?? list.find((t) => !themeHasCss(t)))?.name ?? null;
}

// Luker 的内置底版不可覆盖。同名用户主题的 value 不同，不能仅按名称选择。
export function nativePlainTheme(options: ArrayLike<Pick<HTMLOptionElement, 'dataset' | 'disabled' | 'value'>>): string | null {
  let fallback: string | null = null;
  for (const option of Array.from(options)) {
    if (option.disabled || option.dataset.themeSource !== 'builtin') continue;
    const name = option.dataset.themeName || option.value;
    if (name === 'Dark V 1.0') return option.value;
    if (name === 'Dark Lite') fallback = option.value;
  }
  return fallback;
}

export async function useBuiltInLook(id?: string): Promise<void> {
  if (!shellActive.peek()) { toast('info','请先开启三栏界面再使用星港美化。'); return; }
  const selection = ++themeSelection;
  if (stThemeHasCss()) {
    const native = nativePlainTheme(document.querySelector<HTMLSelectElement>('#themes')?.options ?? []);
    if (!native && (!stThemes.value.length || themesLoading.peek())) {
      await loadThemes();
      if (selection !== themeSelection) return;
    }
    const plain = native ?? plainTheme();
    const $ = window.jQuery;
    if (plain && $) {
      rememberShellTheme(document.querySelector<HTMLSelectElement>('#themes'),plain);
      switching = true; try { $('#themes').val(plain).trigger('change'); } finally { switching = false; } }
  }
  if (id) settings().lookId = id;
  setLook(true);
  themeTick.value++;
}

/**
 * 在酒馆自己的「用户设置 › 界面主题」里换主题，也算「换成别人的美化」：自带美化的颜色优先级更高，
 * 不关掉的话换了也看不出来。所以自动关掉，并说一声怎么换回来。
 */
export function watchStThemeSwitch(): void {
  watchThemeCatalogue();
  const approved=new WeakSet<HTMLSelectElement>();
  // Intercept the native user picker before its handler commits an old sheet.
  document.addEventListener('change',event=>{
    const picker=event.target;
    if(!shellActive.peek()||switching||!(picker instanceof HTMLSelectElement)||picker.id!=='themes'||approved.has(picker))return;
    const option=picker.selectedOptions[0];
    const name=option?.dataset.themeName||picker.value;
    if(!option||option.dataset.themeSource==='builtin'||!legacyPaperName(name))return;
    event.stopImmediatePropagation();
    const active=currentStTheme(),selection=++themeSelection;
    const previous=Array.from(picker.options).find(o=>(o.dataset.themeName||o.value)===active);
    picker.selectedIndex=previous?.index??-1;
    void canSelectPaper(name,()=>shellActive.peek()&&selection===themeSelection&&picker.isConnected&&option.isConnected&&currentStTheme()===active).then(ok=>{
      if(!ok)return;
      picker.selectedIndex=option.index;
      approved.add(picker);
      try{picker.dispatchEvent(new Event('change',{bubbles:true}))}finally{approved.delete(picker)}
    });
  },true);
  const $ = window.jQuery;
  if (!$) return;
  $(document).on('change', '#themes', () => {
    if (switching) return;
    if (settings().shellThemePair) {
      delete settings().shellThemePair;
      saveSettings();
    }
    themeSelection++;
    themeTick.value++;
    // A preset can change the stylesheet without touching inline colors.
    queueSurfaceRefresh();
    if (!shellActive.value || !lookOn.value) return;
    setLook(false);
    const name = String($('#themes').val() ?? '');
    const css = stThemeHasCss();
    // 这条已经说了可能错位、也能点了换回来，手机上那条「美化改了消息排版」的提醒就不再为这个主题弹
    for (const key of ['mesLayoutTipThemes', 'lookTipThemes'] as const) {
      const seen = settings()[key] ?? [];
      if (!seen.includes(name)) settings()[key] = [...seen, name];
    }
    saveSettings();
    toast('info', LOOK_COPY.switched(name, css && !settings().themeWarnOff), '美化', { onclick: () => { void useBuiltInLook(); }, timeOut: 10000 });
  });
}
