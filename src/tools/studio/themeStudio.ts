import { shellActive } from '../../ui/views';
import { setWallpaperColors } from '../../look/bgShade';
import type { PaletteChanges } from '../../core/readingPalette';
import { readingContext, readingOverrides, resolvedReading, scopedTypography, watchPaletteContext } from '../../look/readingColors';
import { isSeries } from '../../core/portraitSeries';
import { compact } from '../../shell/Shell';
import { computed, effect, signal } from '@preact/signals';
import {
  buildMaterialLabCss,
  DEFAULT_MATERIAL_LAB,
  normalizeMaterialLabConfig,
  rewriteCssHardcodedColors,
  type MaterialLabConfig,
} from '../../core/materialLab';
import {
  buildServerFontFileName,
  buildThemeStudioSyncSnapshot,
  hydrateThemeStudioFromSync,
  normalizeServerFontPath,
  parseThemeStudioSync,
  resolveBootThemeStudioSync,
  type LookProfile,
  type ThemeStudioSyncSnapshot,
} from '../../core/lookProfile';
import { syncSoftBreakIndentsInRoot } from '../../core/readingTools';
import {
  buildBigAvatarCss,
  buildExternalAvatarAssistCss,
  buildTypographyCss,
  typographyForLayout,
  updateLayoutTypography,
  resetLayoutTypography,
  classifyAvatarFrameMismatch,
  DEFAULT_BIG_AVATAR,
  DEFAULT_TYPOGRAPHY,
  detectExternalBigAvatarHints,
  encodeCssAssetUrl,
  escapeCssString,
  INSTANT_SLICED_FONTS,
  avatarForTheme,
  normalizeBigAvatarConfig,
  resolveHighResAvatarUrl,
  type BigAvatarConfig,
  type BigAvatarMode,
  type SlicedCloudFontPreset,
  type TypographyConfig,
} from '../../core/themeCssScan';
import { bgTick, currentChatBg } from '../../look/chatBg';
import { loadThemeDocument, themeDocument } from '../../look/themeCatalog';
import { quoteId, currentStTheme, lookOn, stThemes, refreshSurface, themeTick } from '../../look/look';
import { alwaysSmallAvatars, bigAvatarLayoutMode, portraitDates } from '../../shell/mesActions';
import { ctx, flushSettingsNow, saveSettings, settings, toast } from '../../st/st';
import { invalidatePerfFloorHeights } from '../perfEngine';
import { idbGet, idbSet } from './idb';

const FONTS_STORE_KEY = 'stm_studio_fonts_v1';
const TYPO_STORE_KEY = 'stm_studio_typo_v1';
const BIG_AVATAR_STORE_KEY = 'stm_studio_big_avatar_v1';
const MATERIAL_LAB_STORE_KEY = 'stm_studio_material_lab_v1';
const THEME_MODS_KEY = 'stm_studio_theme_mods_v1';
const SYNC_META_KEY = 'stm_studio_sync_meta_v1';
const TRANSPARENT_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export interface StoredFontRecord {
  id: string;
  name: string;
  family: string;
  kind: 'local' | 'url';
  url?: string;
  /** 酒馆服务端 `/user/files/stn-font-*` 相对路径（已同步服务端时切链接/换设备可直连加载） */
  serverPath?: string;
  blob?: Blob;
  createdAt: number;
}

export interface ReplacedCoverSlot {
  /** 'local'（默认兼容旧数据）= 本地相册上传；'st-bg' = 指定酒馆背景图片；'follow-st-bg' = 实时跟随酒馆当前背景 */
  mode?: 'local' | 'st-bg' | 'follow-st-bg';
  blob?: Blob;
  compressed?: boolean;
  origKB?: number;
  newKB?: number;
  stBgPath?: string;
  stBgLabel?: string;
}

export interface ThemeModRecord {
  palette?: PaletteChanges;
  covers?: Record<string, ReplacedCoverSlot>;
  /** 本地已上传插图缓存池（切到不含该插图的方案时不丢弃底层图片文件，切回时可原地恢复） */
  vaultCovers?: Record<string, ReplacedCoverSlot>;
  texts?: Record<string, string>;
}

export const studioFonts = signal<StoredFontRecord[]>([]);
export const activeFontId = signal<string>('');
export const studioTypo = signal<TypographyConfig>({ ...DEFAULT_TYPOGRAPHY });
export const currentTypography = computed(() => {
  const cfg = typographyForLayout(studioTypo.value, compact.value);
  const ink = readingOverrides(cfg, readingContext.value.key);
  return { ...cfg, customBodyColor: ink.body, customEmColor: ink.em, customQuoteColor: ink.quote };
});
import { paperProfile } from '../../look/paperLayout';
import { appliedCardTheme } from '../../look/cardLook';
import { pauseAvatars } from '../../look/storePolicy';
function runtimeAvatar(){
  const cfg=avatarForTheme(normalizeBigAvatarConfig(studioBigAvatar.value), paperProfile.value.portrait);
  if (!shellActive.peek()) return {...DEFAULT_BIG_AVATAR, mode:'off' as const, showDate:false, alwaysSmall:false, autoFitExternal:false};
  if (pauseAvatars.value) return {...cfg,mode:'off' as const,autoFitExternal:false,externalScale:100,focusY:50};
  return cfg.alwaysSmall || paperProfile.value.portrait ? {...cfg,autoFitExternal:false,externalScale:100} : cfg;
}
export const studioBigAvatar = signal<BigAvatarConfig>({ ...DEFAULT_BIG_AVATAR });
export const studioMaterialLab = signal<MaterialLabConfig>({ ...DEFAULT_MATERIAL_LAB });
export const themeModsMap = signal<Record<string, ThemeModRecord>>({});
export const compressCoversDefault = signal<boolean>(localStorage.getItem('stm-cover-webp') !== '0');
export const studioTick = signal(0);

const blobUrlCache = new Map<string, string>();

function ensureStyleTag(id: string): HTMLStyleElement {
  let el = document.getElementById(id) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = id;
    document.head.appendChild(el);
  }
  return el;
}

function ensureLinkTag(id: string): HTMLLinkElement {
  let el = document.getElementById(id) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.id = id;
    el.rel = 'stylesheet';
    document.head.appendChild(el);
  }
  return el;
}

function getBlobUrl(key: string, blob: Blob): string {
  const existing = blobUrlCache.get(key);
  if (existing) return existing;
  const u = URL.createObjectURL(blob);
  blobUrlCache.set(key, u);
  return u;
}

function revokeBlobKey(key: string): void {
  const u = blobUrlCache.get(key);
  if (u) {
    try { URL.revokeObjectURL(u); } catch { /* ignore */ }
    blobUrlCache.delete(key);
  }
}

export function setCompressCoversDefault(v: boolean, persist = true): void {
  compressCoversDefault.value = v;
  try { localStorage.setItem('stm-cover-webp', v ? '1' : '0'); } catch { /* ignore */ }
  if (persist) scheduleServerStudioSync();
}

export async function compressImageToWebp(file: File | Blob, maxDim = 2048, quality = 0.86): Promise<{ blob: Blob; compressed: boolean }> {
  if (file.type === 'image/gif') return { blob: file, compressed: false };
  try {
    const bmp = await createImageBitmap(file);
    let w = bmp.width;
    let h = bmp.height;
    if (w > maxDim || h > maxDim) {
      const ratio = Math.min(maxDim / w, maxDim / h);
      w = Math.max(1, Math.round(w * ratio));
      h = Math.max(1, Math.round(h * ratio));
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d');
    if (!g) return { blob: file, compressed: false };
    g.drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const out = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
    if (out && out.size < file.size) return { blob: out, compressed: true };
  } catch { /* fallback raw */ }
  return { blob: file, compressed: false };
}

let stopIndentObserver: (() => void) | undefined;
let indentChat: HTMLElement | null = null;

function syncChatSoftBreakIndents(enabled: boolean): void {
  const chat = document.getElementById('chat');
  if (enabled && chat && chat === indentChat) return;
  stopIndentObserver?.();
  stopIndentObserver = undefined;
  indentChat = null;
  if (!chat) return;
  syncSoftBreakIndentsInRoot(chat, enabled, document);
  if (!enabled) return;

  indentChat = chat;
  const pending = new Set<Element>();
  let timer: number | undefined;
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.target === chat) {
        for (const node of record.addedNodes) {
          if (node instanceof Element && node.matches('.mes')) pending.add(node);
        }
      } else if (record.target instanceof Element) {
        const floor = record.target.closest('#chat > .mes');
        if (!floor) continue;
        const changes = [...record.addedNodes, ...record.removedNodes];
        if (changes.every(n => n instanceof Element && n.classList.contains('stm-br-indent'))) continue;
        if (record.target.closest('.mes_text') || changes.some(n => n instanceof Element &&
            (n.matches('.mes_text') || n.querySelector('.mes_text')))) pending.add(floor);
      }
    }
    if (!pending.size) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      for (const floor of pending) {
        if (floor.parentElement === chat && !floor.classList.contains('smallSysMes'))
          syncSoftBreakIndentsInRoot(floor, true, document);
      }
      pending.clear();
    }, 120);
  });
  observer.observe(chat, { childList: true, subtree: true });
  stopIndentObserver = () => {
    observer.disconnect();
    window.clearTimeout(timer);
    pending.clear();
  };
}

export function applyFontsAndTypoToDom(): void {
  applyReadingStyle();
  applyBigAvatarToDom();
}

// A type slider can fire on every frame. Keep the portrait layout, image
// requests and existing soft-break markers stable during those previews.
function applyReadingStyle(): void {
  if (!shellActive.peek()) {
    document.getElementById('stm-studio-font-link')?.remove();
    ensureStyleTag('stm-studio-font-style').textContent = '';
    setWallpaperColors({});
    if (indentChat) syncChatSoftBreakIndents(false);
    return;
  }
  const fontRec = studioFonts.value.find((f) => f.id === activeFontId.value) ?? null;
  const linkEl = document.getElementById('stm-studio-font-link') as HTMLLinkElement | null;
  let faceCss = '';

  if (fontRec) {
    if (fontRec.kind === 'local') {
      const cleanServerPath = normalizeServerFontPath(fontRec.serverPath);
      if (fontRec.blob) {
        if (linkEl) linkEl.href = '';
        const bUrl = getBlobUrl(`font:${fontRec.id}`, fontRec.blob);
        faceCss = `@font-face { font-family: "${fontRec.family}"; src: url("${bUrl}"); font-display: swap; }\n`;
      } else if (cleanServerPath) {
        if (linkEl) linkEl.href = '';
        faceCss = `@font-face { font-family: "${fontRec.family}"; src: url("/${cleanServerPath}"); font-display: swap; }\n`;
      }
    } else if (fontRec.kind === 'url' && fontRec.url) {
      if (fontRec.url.includes('zeoseven.com') && !document.getElementById('stm-zeoseven-preconnect')) {
        const pre = document.createElement('link');
        pre.id = 'stm-zeoseven-preconnect';
        pre.rel = 'preconnect';
        pre.href = 'https://fontsapi.zeoseven.com';
        pre.crossOrigin = 'anonymous';
        document.head.appendChild(pre);
      }
      if (/\.css(?:[?#]|$)|fonts\.googleapis|chinese-fonts|zeoseven|jsdelivr.*css/i.test(fontRec.url)) {
        ensureLinkTag('stm-studio-font-link').href = fontRec.url;
      } else {
        if (linkEl) linkEl.href = '';
        faceCss = `@font-face { font-family: "${fontRec.family}"; src: url("${fontRec.url}"); font-display: swap; }\n`;
      }
    }
  } else if (linkEl) {
    linkEl.href = '';
  }

  const ink = resolvedReading(studioTypo.value);
  setWallpaperColors(readingContext.value.photo ? ink : {});
  const typoCss = buildTypographyCss({
    ...currentTypography.value,
    customBodyColor: ink.body, customEmColor: ink.em, customQuoteColor: ink.quote,
    fontFamily: fontRec ? fontRec.family : '',
  });
  ensureStyleTag('stm-studio-font-style').textContent = `${faceCss}${typoCss}`;
  const indent = Boolean(studioTypo.value.firstLineIndent);
  if (indent || indentChat) syncChatSoftBreakIndents(indent);
}

function syncMesWatermarkVar(img: HTMLImageElement, url: string): void {
  const mes = img.closest<HTMLElement>('#chat .mes');
  if (!mes || !url) return;
  const safe = url.replace(/"/g, '\\"');
  mes.style.setProperty('--stm-mes-avatar', `url("${safe}")`);
}

// Quality belongs to the photo, not the layout. In particular, a theme may
// hide the native img and use the watermark instead. Observe the floor, and
// re-read its current image on entry so a rotation cannot be overwritten.
let visiblePhotos: { chat: HTMLElement; stop: () => void } | undefined;
const avatarSelector = '.mesAvatarWrapper .avatar img:not(.mes_text *)';
const portraitFloor = '#chat > .mes:not(.smallSysMes,[type]:not([type=""]))';

function watchChatPhotos(chat: HTMLElement): () => void {
  let stopped = false;
  const photos = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((entries, observer) => {
    if (stopped) return;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      const img = target.querySelector<HTMLImageElement>(avatarSelector);
      if (img) queue(img, true);
    }
  }, { root: chat, rootMargin: '80px' });

  function queue(img: HTMLImageElement, visible = false) {
    const floor = img.closest(portraitFloor);
    if (!floor || floor.parentElement !== chat) return;
    const src = img.getAttribute('src') ?? '';
    const failed = img.dataset.stmHiFailed && src === img.dataset.stmThumbSrc;
    const original = !failed && !img.srcset && img.src.startsWith(location.origin + '/')
      ? resolveHighResAvatarUrl(img.src) : null;
    if (!original) {
      syncMesWatermarkVar(img, img.srcset && img.currentSrc ? img.currentSrc : src);
      return;
    }
    if (photos && !visible) {
      photos.observe(floor);
      return;
    }
    delete img.dataset.stmHiFailed;
    img.dataset.stmThumbSrc = src;
    img.src = original;
    syncMesWatermarkVar(img, original);
  }
  function onError({ target }: Event) {
    if (!(target instanceof HTMLImageElement) || !target.matches(avatarSelector) || target.srcset) return;
    const thumb = target.dataset.stmThumbSrc;
    // A host may not have made the thumbnail yet. Try the original once.
    if (target.src.includes('/thumbnail?')) {
      queue(target);
      return;
    }
    // A replacement made by avatar rotation always wins over a late error.
    if (!thumb || target.getAttribute('src') !== resolveHighResAvatarUrl(new URL(thumb, document.baseURI).href)) return;
    target.dataset.stmHiFailed = '1';
    target.src = thumb;
    syncMesWatermarkVar(target, thumb);
  }
  function scan(floor: Element) {
    if (!floor.matches(portraitFloor)) return;
    const img = floor.querySelector<HTMLImageElement>(avatarSelector);
    if (img) queue(img);
  }
  // A delegated load handles source changes. Only watch direct children for
  // cached/detached history nodes, never the streaming message body.
  const loaded = ({ target }: Event) => {
    if (target instanceof HTMLImageElement && target.matches(avatarSelector)) queue(target);
  };
  const floors = new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.removedNodes) if (node instanceof Element) photos?.unobserve(node);
      for (const node of record.addedNodes) if (node instanceof Element) scan(node);
    }
  });
  floors.observe(chat, { childList: true });
  chat.addEventListener('load', loaded, true);
  chat.addEventListener('error', onError, true);
  for (const floor of chat.children) scan(floor);
  return () => {
    stopped = true;
    floors.disconnect();
    chat.removeEventListener('load', loaded, true);
    chat.removeEventListener('error', onError, true);
    photos?.disconnect();
    for (const floor of chat.querySelectorAll<HTMLElement>(':scope > .mes')) {
      floor.style.removeProperty('--stm-mes-avatar');
      const img = floor.querySelector<HTMLImageElement>(avatarSelector);
      const thumb = img?.dataset.stmThumbSrc;
      if (!img || !thumb) continue;
      if (!img.srcset && img.getAttribute('src') === resolveHighResAvatarUrl(new URL(thumb, document.baseURI).href)) {
        img.src = thumb;
      }
      delete img.dataset.stmThumbSrc;
      delete img.dataset.stmHiFailed;
    }
  };
}

let chatRetryTimer: number | null = null;

function syncHighResChatAvatars(): void {
  if (!shellActive.peek()) {
    visiblePhotos?.stop();
    visiblePhotos = undefined;
    return;
  }
  const chat = document.getElementById('chat');
  if (chat === visiblePhotos?.chat) return;
  visiblePhotos?.stop();
  visiblePhotos = undefined;
  if (chat) {
    visiblePhotos = { chat, stop: watchChatPhotos(chat) };
  } else if (chatRetryTimer === null) {
    chatRetryTimer = window.setTimeout(() => {
      chatRetryTimer = null;
      syncHighResChatAvatars();
    }, 800);
  }
}

export function readNativeStAvatarStyle(): number {
  const pu = ctx().powerUserSettings;
  const v = Number(pu?.avatar_style);
  if (Number.isFinite(v) && v >= 0 && v <= 3) return v;
  const sel = document.getElementById('avatar_style') as HTMLSelectElement | null;
  const sv = sel ? Number(sel.value) : 0;
  return Number.isFinite(sv) ? sv : 0;
}

export function setNativeStAvatarStyle(styleCode: number): void {
  const sel = document.getElementById('avatar_style') as HTMLSelectElement | null;
  if (sel) {
    sel.value = String(styleCode);
    if (window.jQuery) {
      window.jQuery(sel).trigger('change');
    } else {
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
  } else {
    const pu = ctx().powerUserSettings;
    if (pu) pu.avatar_style = styleCode;
    document.body.classList.toggle('big-avatars', styleCode === 1);
    document.body.classList.toggle('square-avatars', styleCode === 2);
    document.body.classList.toggle('rounded-avatars', styleCode === 3);
  }
  studioTick.value++;
  applyBigAvatarToDom();
}

export function applyMaterialLabToDom(): void {
  if (!shellActive.peek()) {
    const style = document.getElementById('stm-studio-material-lab-style');
    if (style) style.textContent = '';
    return;
  }
  const cfg = normalizeMaterialLabConfig(studioMaterialLab.value);
  let isLightHost = false;
  try {
    const sample = document.getElementById('chat') || document.body;
    const ink = window.getComputedStyle(sample).color || '';
    const m = ink.match(/rgba?\(\s*(\d+)\D+(\d+)\D+(\d+)/i);
    if (m) {
      const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
      isLightHost = lum < 0.44;
    }
  } catch { /* ignore */ }
  ensureStyleTag('stm-studio-material-lab-style').textContent = buildMaterialLabCss(cfg, isLightHost);
}

let autoRectangle = false;
let lastAutoBigTheme = '';
let extFitTimer: number | null = null;

function readActiveExternalCss(): string {
  const puCss = String(ctx().powerUserSettings?.custom_css ?? '');
  if (puCss.trim()) return puCss;
  const cur = currentStTheme();
  return themeDocument(stThemes.value.find((t) => t.name === cur))?.custom_css ?? '';
}

function clearExternalAvatarFitClasses(): void {
  document.querySelectorAll('#chat .stm-ext-fill-wrapper').forEach((el) => {
    el.classList.remove('stm-ext-fill-wrapper');
    delete (el as HTMLElement).dataset.stmExtTheme;
  });
  document.querySelectorAll('#chat .stm-ext-fill-avatar').forEach((el) => {
    el.classList.remove('stm-ext-fill-avatar');
    delete (el as HTMLElement).dataset.stmExtTheme;
  });
}

function hasVisualFrameStyle(el: HTMLElement, cssStylesContainer: boolean): boolean {
  if (cssStylesContainer) return true;
  try {
    const cs = window.getComputedStyle(el);
    if ((parseFloat(cs.borderTopWidth) || 0) >= 1 || (parseFloat(cs.borderLeftWidth) || 0) >= 1) return true;
    if (cs.transform && cs.transform !== 'none') return true;
    if (cs.boxShadow && cs.boxShadow !== 'none') return true;
    if (cs.backgroundImage && cs.backgroundImage !== 'none') return true;
    if (cs.overflow === 'hidden' || (cs.clipPath && cs.clipPath !== 'none')) return true;
    const bg = cs.backgroundColor || '';
    if (bg && bg !== 'transparent' && !/^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*0(?:\.0+)?\s*\)$/i.test(bg)) {
      return true;
    }
  } catch { /* ignore */ }
  return false;
}

function runExternalAvatarFrameScan(resetFirst = false): void {
  const cfg = runtimeAvatar();
  const externalActive = !lookOn.value && cfg.mode === 'off' && cfg.autoFitExternal;
  if (!externalActive) {
    if (autoRectangle && readNativeStAvatarStyle() !== 1) document.body.classList.remove('big-avatars');
    autoRectangle = false;
    lastAutoBigTheme = '';
    clearExternalAvatarFitClasses();
    return;
  }

  const curTheme = currentStTheme() || '__custom__';
  if (resetFirst) {
    clearExternalAvatarFitClasses();
  }

  const css = readActiveExternalCss();
  if (!css && !appliedCardTheme.peek()) return;
  const hints = detectExternalBigAvatarHints(css);

  // 1) 若外部主题 CSS 依赖 body.big-avatars 而当前酒馆未切到「长方形」，每次换上该主题时自动帮切一次
  if (hints.needsBigAvatarsClass && lastAutoBigTheme !== curTheme) {
    lastAutoBigTheme = curTheme;
    if (readNativeStAvatarStyle() !== 1) {
      document.body.classList.add('big-avatars');
      autoRectangle = true;
      toast('info', `检测到美化「${curTheme === '__custom__' ? '当前主题' : curTheme}」含大头样式，已临时适配长方形头像`);
      return;
    }
  }

  // 2) 实测聊天消息里的 .mesAvatarWrapper / .avatar / img 几何框，若出现大相框内缩成 50px 小方块则自动铺满
  const chat = document.getElementById('chat');
  if (!chat) return;

  const wrappers = chat.querySelectorAll<HTMLElement>(
    '.mes:not(.smallSysMes):not([type]:not([type=""])):not([hidden]) .mesAvatarWrapper',
  );
  const changes: { node: HTMLElement; cls: string }[] = [];
  for (const wrap of wrappers) {
    if (wrap.dataset.stmExtTheme === curTheme && wrap.classList.contains('stm-ext-fill-wrapper')) continue;
    const av = wrap.querySelector<HTMLElement>(':scope > .avatar') ?? wrap.querySelector<HTMLElement>('.avatar');
    const img = av?.querySelector<HTMLImageElement>('img');
    if (!av || !img) continue;
    if (av.dataset.stmExtTheme === curTheme && av.classList.contains('stm-ext-fill-avatar')) continue;

    // clientWidth/clientHeight 不受 rotate() 旋转外接矩形膨胀影响，精准等于相框内膛尺寸
    const wrapW = wrap.clientWidth;
    const wrapH = wrap.clientHeight;
    const avW = av.clientWidth;
    const avH = av.clientHeight;
    const imgW = img.clientWidth;
    const imgH = img.clientHeight;
    if (!wrapW || !wrapH) continue;

    const action = classifyAvatarFrameMismatch({
      wrapW,
      wrapH,
      avW,
      avH,
      imgW,
      imgH,
      wrapHasFrameStyle: hasVisualFrameStyle(wrap, hints.stylesAvatarContainer),
    });

    if (action === 'fill-wrapper') {
      changes.push({ node: wrap, cls: 'stm-ext-fill-wrapper' });
    } else if (action === 'fill-avatar') {
      changes.push({ node: av, cls: 'stm-ext-fill-avatar' });
    }
  }
  // Read all geometry before applying styles, never one layout per avatar.
  for (const { node, cls } of changes) {
    node.classList.add(cls);
    node.dataset.stmExtTheme = curTheme;
  }
}

export function scheduleExternalAvatarFit(resetFirst = false): void {
  if (extFitTimer) window.clearTimeout(extFitTimer);
  extFitTimer = null;
  const cfg = runtimeAvatar();
  if (!shellActive.peek() || lookOn.peek() || !cfg.autoFitExternal || cfg.mode !== 'off') {
    if (resetFirst || autoRectangle) runExternalAvatarFrameScan();
    return;
  }
  if (resetFirst) clearExternalAvatarFitClasses();
  extFitTimer = window.setTimeout(() => {
    extFitTimer = null;
    runExternalAvatarFrameScan(false);
  }, 220);
}

export function recheckExternalAvatarFit(): void {
  lastAutoBigTheme = '';
  scheduleExternalAvatarFit(true);
  toast('success', '已重新检测并适配当前主题的头像相框尺寸');
}

let lastBigAvatarPerfKey = '';

function estimateBigAvatarFloorHeight(cfg: BigAvatarConfig): number {
  if (cfg.mode === 'banner') return cfg.bannerHeight + 210;
  if (cfg.mode === 'poster') return cfg.posterHeight + 210;
  if (cfg.mode === 'polaroid' || cfg.mode === 'side-portrait') return Math.round(cfg.size * 1.65) + 170;
  if (cfg.mode === 'top-center' || cfg.mode === 'top-left') return cfg.size + 185;
  return 260;
}

let disposePortraits: (()=>void) | undefined;
let portraitRevision = 0;
function syncPortraits(cfg: BigAvatarConfig) {
  const revision = ++portraitRevision;
  disposePortraits?.();
  disposePortraits = undefined;
  if (!isSeries(cfg.mode)) return;
  const start = async () => {
    if (revision !== portraitRevision) return;
    const chat = document.getElementById('chat');
    if (!chat) { window.setTimeout(start, 800); return; }
    const { mount } = await import('./portraits/chat');
    if (revision === portraitRevision) disposePortraits = mount(chat,cfg);
  };
  void start();
}

export function applyBigAvatarToDom(): void {
  const cfg = runtimeAvatar();
  portraitDates.value = cfg.showDate;
  alwaysSmallAvatars.value = cfg.alwaysSmall;
  bigAvatarLayoutMode.value = cfg.mode;
  document.documentElement.toggleAttribute('data-stn-theme-portrait',shellActive.peek() && !!cfg.paperPortrait && cfg.mode !== 'off');
  syncPortraits(cfg);
  ensureStyleTag('stm-studio-big-avatar-style').textContent = shellActive.peek() ? buildBigAvatarCss(cfg,false,cfg.paperPortrait) : '';
  ensureStyleTag('stm-studio-ext-avatar-style').textContent = shellActive.peek() ? buildExternalAvatarAssistCss(cfg, !lookOn.value) : '';
  const perfKey = `${cfg.paperPortrait ?? ""}:${cfg.alwaysSmall}:${cfg.mode}:${cfg.size}:${cfg.bannerHeight}:${cfg.posterHeight}`;
  if (perfKey !== lastBigAvatarPerfKey) {
    lastBigAvatarPerfKey = perfKey;
    invalidatePerfFloorHeights(estimateBigAvatarFloorHeight(cfg));
  }
  syncHighResChatAvatars();
  scheduleExternalAvatarFit(!cfg.autoFitExternal || cfg.mode !== 'off' || lookOn.value);
}

function resolveCoverSlotCssUrl(themeName: string, origUrl: string, slot: ReplacedCoverSlot | undefined): string | null {
  if (!slot) return null;
  if (slot.mode === 'follow-st-bg') {
    const bg = currentChatBg();
    return bg.path ? encodeCssAssetUrl(bg.path) : TRANSPARENT_PIXEL;
  }
  if (slot.mode === 'st-bg' && slot.stBgPath) {
    return encodeCssAssetUrl(slot.stBgPath);
  }
  if (slot.blob) {
    return getBlobUrl(`cover:${themeName}:${origUrl}`, slot.blob);
  }
  return null;
}

export function getThemeCoverPreviewUrl(themeName: string, origUrl: string, slot?: ReplacedCoverSlot): string {
  if (!slot) return origUrl;
  if (slot.mode === 'follow-st-bg') {
    const bg = currentChatBg();
    return bg.thumb || (bg.path ? encodeCssAssetUrl(bg.path) : '');
  }
  if (slot.mode === 'st-bg' && slot.stBgPath) {
    const cleanPath = slot.stBgPath.replace(/^\/+/, '');
    if (cleanPath.startsWith('backgrounds/')) {
      let file = cleanPath.slice('backgrounds/'.length);
      try { file = decodeURIComponent(file); } catch { /* keep raw */ }
      return ctx().getThumbnailUrl?.('bg', file) ?? encodeCssAssetUrl(cleanPath);
    }
    return encodeCssAssetUrl(cleanPath);
  }
  if (slot.blob) {
    return getBlobUrl(`cover:${themeName}:${origUrl}`, slot.blob);
  }
  return origUrl;
}

export function applyActiveThemeModsToDom(): void {
  // A recoloured copy is an overlay on the live global stylesheet. Do not
  // leave a second theme mounted when a character or the native editor takes over.
  const source = document.getElementById('custom-style') as HTMLStyleElement | null;
  const tName = shellActive.peek() && !lookOn.value && !appliedCardTheme.peek() &&
    !document.getElementById('stn-card-look') && !source?.sheet?.disabled && source?.media !== 'not all'
    ? currentStTheme() : '';
  const mod = tName ? themeModsMap.value[tName] : undefined;

  // 1. 调色重映射
  const paletteStyle = ensureStyleTag('stm-studio-palette-style');
  const oldPaletteCss = paletteStyle.textContent;
  const pal = mod?.palette;
  if (pal && (pal.blurTint || pal.chatTint || pal.mainText || pal.italicsText || pal.quoteText)) {
    const vars: string[] = [];
    if (pal.blurTint) vars.push(`--SmartThemeBlurTintColor: ${pal.blurTint} !important;`);
    if (pal.chatTint) vars.push(`--SmartThemeChatTintColor: ${pal.chatTint} !important;`);
    if (pal.mainText) vars.push(`--SmartThemeBodyColor: ${pal.mainText} !important;`);
    if (pal.italicsText) vars.push(`--SmartThemeEmColor: ${pal.italicsText} !important;`);
    if (pal.quoteText) vars.push(`--SmartThemeQuoteColor: ${pal.quoteText} !important;`);

    let extra = '';
    if (pal.lockSidebarNeutral) {
      extra = `\n:is(.stn-left, .stn-panel, .stn-sheet, .stn-nav) { --stm-surface-1: #f5f4f0; --stm-surface-2: #ffffff; --stm-ink-1: #222326; --stm-ink-2: rgba(34,35,38,0.68); }`;
    }
    paletteStyle.textContent = `:root { ${vars.join(' ')} }${extra}`;
  } else {
    paletteStyle.textContent = '';
  }
  if (paletteStyle.textContent !== oldPaletteCss) setTimeout(() => refreshSurface(), 30);

  // 2. 插图替换 + 第三方 CSS 写死色彩色相旋转与单色改写
  const covers = mod?.covers ?? {};
  const hueShift = Number(pal?.hueShift || 0);
  const colorMap = pal?.colorMap ?? {};
  const hasHardcodedColorMod = hueShift !== 0 || Object.keys(colorMap).length > 0;
  const overlay = ensureStyleTag('stm-studio-covers-style');
  const needsPatch = Object.keys(covers).length > 0 || hasHardcodedColorMod;
  const rawCss = needsPatch ? source?.textContent || '' : '';
  let patched = rawCss;
  if (rawCss) {
    if (hasHardcodedColorMod) {
      patched = rewriteCssHardcodedColors(patched, { hueShift, colorMap });
    }
    for (const [origUrl, slot] of Object.entries(covers)) {
      const replacementUrl = resolveCoverSlotCssUrl(tName, origUrl, slot);
      if (!replacementUrl) continue;
      patched = patched.split(origUrl).join(replacementUrl);
    }
  }
  if (overlay.textContent !== patched) overlay.textContent = patched;

  // 3. 装饰文案替换
  const texts = mod?.texts ?? {};
  const textRules: string[] = [];
  for (const [sel, val] of Object.entries(texts)) {
    textRules.push(`${sel} { content: "${escapeCssString(val)}" !important; }`);
  }
  ensureStyleTag('stm-studio-texts-style').textContent = textRules.join('\n');
}

let studioBootReady = false;
let lastSyncedStamp = '';
let serverSyncTimer: number | null = null;

function readServerStudioSync(): ThemeStudioSyncSnapshot | null {
  try {
    return parseThemeStudioSync(settings().themeStudioSync);
  } catch {
    return null;
  }
}

function readActiveLookProfileSafe(): LookProfile | null {
  try {
    const s = settings();
    const id = s.activeLookProfileId;
    return id && s.lookProfiles?.[id] ? s.lookProfiles[id] : null;
  } catch {
    return null;
  }
}

async function writeLocalIdbCacheOnly(stamp?: string): Promise<void> {
  await Promise.all([
    idbSet(FONTS_STORE_KEY, {
      fonts: studioFonts.value,
      activeFontId: activeFontId.value,
    }),
    idbSet(TYPO_STORE_KEY, studioTypo.value),
    idbSet(BIG_AVATAR_STORE_KEY, studioBigAvatar.value),
    idbSet(MATERIAL_LAB_STORE_KEY, studioMaterialLab.value),
    idbSet(THEME_MODS_KEY, themeModsMap.value),
    ...(stamp ? [idbSet(SYNC_META_KEY, { updatedAt: stamp })] : []),
  ]);
}

function commitStudioSyncToServer(stamp = new Date().toISOString(), flushFast = true): void {
  lastSyncedStamp = stamp;
  void idbSet(SYNC_META_KEY, { updatedAt: stamp });
  try {
    const snap = buildThemeStudioSyncSnapshot(
      {
        fonts: studioFonts.value,
        activeFontId: activeFontId.value,
        studioTypo: studioTypo.value,
        bigAvatar: studioBigAvatar.value,
        materialLab: studioMaterialLab.value,
        themeMods: themeModsMap.value,
        compressCoversDefault: compressCoversDefault.value,
      },
      stamp,
    );
    settings().themeStudioSync = snap;
    if (flushFast) void flushSettingsNow();
    else saveSettings();
  } catch {
    // 非完整酒馆上下文（如离线单测环境）下安全跳过服务端写入
  }
}

function scheduleServerStudioSync(delayMs = 140): void {
  const stamp = new Date().toISOString();
  lastSyncedStamp = stamp;
  void idbSet(SYNC_META_KEY, { updatedAt: stamp });
  if (serverSyncTimer !== null) window.clearTimeout(serverSyncTimer);
  serverSyncTimer = window.setTimeout(() => {
    serverSyncTimer = null;
    commitStudioSyncToServer(stamp, true);
  }, delayMs);
}

async function applyServerSyncSnapshotToStudio(snap: ThemeStudioSyncSnapshot): Promise<void> {
  const hydrated = hydrateThemeStudioFromSync(studioFonts.value, themeModsMap.value, snap);
  studioFonts.value = hydrated.fonts as StoredFontRecord[];
  activeFontId.value = hydrated.activeFontId;
  studioTypo.value = hydrated.studioTypo;
  studioBigAvatar.value = hydrated.bigAvatar;
  studioMaterialLab.value = hydrated.materialLab;
  themeModsMap.value = hydrated.themeMods as Record<string, ThemeModRecord>;
  compressCoversDefault.value = hydrated.compressCoversDefault;
  try { localStorage.setItem('stm-cover-webp', hydrated.compressCoversDefault ? '1' : '0'); } catch { /* ignore */ }
  lastSyncedStamp = snap.updatedAt;

  applyActiveThemeModsToDom();
  applyMaterialLabToDom();
  applyFontsAndTypoToDom();
  studioTick.value++;
  await writeLocalIdbCacheOnly(snap.updatedAt);
}

/** 当 `starmap-tools.json` 异步对账合并拉回了更新的 `themeStudioSync` 时，无缝刷新内存、DOM 与本地缓存。 */
export async function reconcileThemeStudioFromServer(): Promise<void> {
  if (!studioBootReady) return;
  const serverSync = readServerStudioSync();
  if (serverSync && serverSync.updatedAt > lastSyncedStamp) {
    await applyServerSyncSnapshotToStudio(serverSync);
  }
}

async function persistFontsState(): Promise<void> {
  await idbSet(FONTS_STORE_KEY, {
    fonts: studioFonts.value,
    activeFontId: activeFontId.value,
  });
  scheduleServerStudioSync();
}

async function persistTypoState(): Promise<void> {
  await idbSet(TYPO_STORE_KEY, studioTypo.value);
  scheduleServerStudioSync();
}

async function persistBigAvatarState(): Promise<void> {
  await idbSet(BIG_AVATAR_STORE_KEY, studioBigAvatar.value);
  scheduleServerStudioSync();
}

async function persistMaterialLabState(): Promise<void> {
  await idbSet(MATERIAL_LAB_STORE_KEY, studioMaterialLab.value);
  scheduleServerStudioSync();
}

async function persistThemeMods(): Promise<void> {
  await idbSet(THEME_MODS_KEY, themeModsMap.value);
  scheduleServerStudioSync();
}

/** 将方案应用后的字体、排版、大头模式、材质实验室与主题改装快照写回浏览器本地库并同步服务端。 */
export async function persistThemeStudioState(): Promise<void> {
  const stamp = new Date().toISOString();
  await writeLocalIdbCacheOnly(stamp);
  if (serverSyncTimer !== null) {
    window.clearTimeout(serverSyncTimer);
    serverSyncTimer = null;
  }
  commitStudioSyncToServer(stamp, true);
}

const MAX_SERVER_FONT_UPLOAD_BYTES = 35 * 1024 * 1024;
const attemptedFontBackfillIds = new Set<string>();

function blobToRawBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => {
      const str = String(fr.result ?? '');
      const comma = str.indexOf(',');
      resolve(comma >= 0 ? str.slice(comma + 1) : str);
    };
    fr.onerror = () => reject(fr.error ?? new Error('读取字体文件失败'));
    fr.readAsDataURL(blob);
  });
}

async function uploadFontBlobToServer(fontId: string, blob: Blob, origFileName?: string): Promise<string | null> {
  if (!blob || blob.size <= 0 || blob.size > MAX_SERVER_FONT_UPLOAD_BYTES) return null;
  try {
    const fileName = buildServerFontFileName(fontId, origFileName, blob.type);
    const data = await blobToRawBase64(blob);
    if (!data) return null;
    const res = await fetch('/api/files/upload', {
      method: 'POST',
      headers: ctx().getRequestHeaders(),
      body: JSON.stringify({ name: fileName, data }),
    });
    if (!res.ok) return null;
    const json = (await res.json().catch(() => null)) as { path?: unknown } | null;
    return normalizeServerFontPath(json?.path) ?? normalizeServerFontPath(`user/files/${fileName}`);
  } catch {
    return null;
  }
}

async function deleteServerFontFile(rawPath?: string): Promise<void> {
  const clean = normalizeServerFontPath(rawPath);
  if (!clean) return;
  try {
    await fetch('/api/files/delete', {
      method: 'POST',
      headers: ctx().getRequestHeaders(),
      body: JSON.stringify({ path: clean }),
    });
  } catch { /* ignore */ }
}

async function backfillLegacyLocalFontsToServer(): Promise<void> {
  const pending = studioFonts.value.filter(
    (f) => f.kind === 'local' && f.blob && !normalizeServerFontPath(f.serverPath) && !attemptedFontBackfillIds.has(f.id),
  );
  if (pending.length === 0) return;

  let anyUploaded = false;
  for (const item of pending) {
    attemptedFontBackfillIds.add(item.id);
    if (!item.blob) continue;
    const serverPath = await uploadFontBlobToServer(item.id, item.blob, item.name);
    if (!serverPath) continue;
    if (!studioFonts.value.some((f) => f.id === item.id)) {
      // 上传期间用户已删掉该字体，顺手清理刚传上去的文件
      void deleteServerFontFile(serverPath);
      continue;
    }
    studioFonts.value = studioFonts.value.map((f) => (f.id === item.id ? { ...f, serverPath } : f));
    anyUploaded = true;
  }
  if (anyUploaded) {
    studioTick.value++;
    await persistFontsState();
  }
}

export async function addLocalFontFile(file: File): Promise<void> {
  const baseName = file.name.replace(/\.(?:ttf|otf|woff2?)$/i, '').trim() || '自定义字体';
  const id = `f_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
  const family = `StmFont_${Date.now().toString(36)}`;
  const rec: StoredFontRecord = {
    id,
    name: baseName,
    family,
    kind: 'local',
    blob: file,
    createdAt: Date.now(),
  };
  attemptedFontBackfillIds.add(id);
  studioFonts.value = [rec, ...studioFonts.value];
  activeFontId.value = rec.id;
  applyFontsAndTypoToDom();
  await persistFontsState();

  const serverPath = await uploadFontBlobToServer(id, file, file.name);
  if (serverPath) {
    if (studioFonts.value.some((f) => f.id === id)) {
      studioFonts.value = studioFonts.value.map((f) => (f.id === id ? { ...f, serverPath } : f));
      studioTick.value++;
      await persistFontsState();
      toast('success', `已导入并同步字体「${baseName}」（切链接、换设备不丢）`);
    } else {
      void deleteServerFontFile(serverPath);
    }
  } else {
    toast('success', `已导入并启用字体「${baseName}」（受限于文件体积或反代上限，仅保存在当前链接本地）`);
  }
}

export async function addCloudFontUrl(name: string, url: string, familyHint?: string): Promise<void> {
  const cleanUrl = url.trim();
  if (!cleanUrl) return;
  const family = familyHint?.trim() || name.trim() || `StmWebFont_${Date.now().toString(36)}`;
  const rec: StoredFontRecord = {
    id: `f_${Date.now().toString(36)}`,
    name: name.trim() || family,
    family,
    kind: 'url',
    url: cleanUrl,
    createdAt: Date.now(),
  };
  studioFonts.value = [rec, ...studioFonts.value];
  activeFontId.value = rec.id;
  applyFontsAndTypoToDom();
  await persistFontsState();
  toast('success', `已添加网络字体「${rec.name}」`);
}

export async function useInstantSlicedFont(preset: SlicedCloudFontPreset): Promise<void> {
  const existing = studioFonts.value.find((f) => f.id === preset.id || (f.kind === 'url' && f.url === preset.url));
  const targetId = existing ? existing.id : preset.id;
  if (!existing) {
    const rec: StoredFontRecord = {
      id: preset.id,
      name: preset.name,
      family: preset.family,
      kind: 'url',
      url: preset.url,
      createdAt: Date.now(),
    };
    studioFonts.value = [rec, ...studioFonts.value];
  }
  activeFontId.value = targetId;
  applyFontsAndTypoToDom();
  await persistFontsState();
  toast('success', `已启用按字分片云字体「${preset.name}」`);
}

export { INSTANT_SLICED_FONTS };

export async function selectStudioFont(id: string): Promise<void> {
  activeFontId.value = id;
  applyFontsAndTypoToDom();
  await persistFontsState();
}

export async function deleteStudioFont(id: string): Promise<void> {
  const target = studioFonts.value.find((f) => f.id === id);
  revokeBlobKey(`font:${id}`);
  studioFonts.value = studioFonts.value.filter((f) => f.id !== id);
  if (activeFontId.value === id) activeFontId.value = '';
  applyFontsAndTypoToDom();
  await persistFontsState();
  if (target?.serverPath) {
    void deleteServerFontFile(target.serverPath);
  }
}

let typoSaveTimer: number | null = null;
// 拖动滑块时同一帧只应用最后一次样式，持久化仍使用原来的定时器。
const pendingPreviews = new Set<() => void>();
function previewNextFrame(apply: () => void): void {
  if (typeof requestAnimationFrame !== 'function') return apply();
  if (pendingPreviews.has(apply)) return;
  pendingPreviews.add(apply);
  requestAnimationFrame(() => {
    pendingPreviews.delete(apply);
    apply();
  });
}

export function updateStudioTypo(patch: Partial<TypographyConfig>): void {
  studioTypo.value = updateLayoutTypography(studioTypo.value, scopedTypography(studioTypo.value, patch, readingContext.value.key), compact.peek());
  previewNextFrame(applyReadingStyle);
  if (typoSaveTimer) window.clearTimeout(typoSaveTimer);
  typoSaveTimer = window.setTimeout(() => { void persistTypoState(); }, 260);
}

export function resetStudioTypo(): void {
  const cfg = studioTypo.value;
  studioTypo.value = { ...resetLayoutTypography(cfg, compact.peek()), readingColors: {
    ...cfg.readingColors, [readingContext.value.key]: {},
  }};
  applyFontsAndTypoToDom();
  void persistTypoState();
}

const MODE_DEFAULT_RADIUS: Partial<Record<BigAvatarMode, number>> = {
  'top-center': 50,
  'top-left': 22,
  'side-portrait': 14,
};
const NATURAL_PRESET_RADII = new Set<number>([50, 22, 14]);

let bigAvatarSaveTimer: number | null = null;
export function updateStudioBigAvatar(patch: Partial<BigAvatarConfig>): void {
  studioBigAvatar.value = normalizeBigAvatarConfig({ ...studioBigAvatar.value, ...patch });
  applyBigAvatarToDom();
  if (bigAvatarSaveTimer) window.clearTimeout(bigAvatarSaveTimer);
  bigAvatarSaveTimer = window.setTimeout(() => { void persistBigAvatarState(); }, 240);
}

export function setStudioBigAvatarMode(nextMode: BigAvatarMode): void {
  updateStudioBigAvatar(switchAvatarDraft(studioBigAvatar.value, nextMode));
}

export function switchAvatarDraft(cur: BigAvatarConfig, nextMode: BigAvatarMode): BigAvatarConfig {
  if (cur.paperPortrait && cur.paperPortrait === paperProfile.peek().portrait) return {...cur, paperPortrait:undefined, alwaysSmall:true, smallMode:nextMode};
  if (cur.alwaysSmall) return {...cur, smallMode: nextMode};
  let nextRadius = cur.radius;
  const presetR = MODE_DEFAULT_RADIUS[nextMode];
  if (presetR !== undefined && (cur.mode === 'off' || cur.mode === 'banner' || NATURAL_PRESET_RADII.has(cur.radius))) {
    nextRadius = presetR;
  }
  const nextCardFrame = nextMode === 'banner'
    ? true
    : (nextMode === 'side-portrait' || cur.mode === 'banner' ? false : cur.cardFrame);
  return {...cur, mode: nextMode, radius: nextRadius, cardFrame: nextCardFrame };
}

export function resetStudioBigAvatar(): void {
  const curMode = studioBigAvatar.value.mode;
  studioBigAvatar.value = normalizeBigAvatarConfig({
    ...DEFAULT_BIG_AVATAR,
    mode: curMode,
    radius: MODE_DEFAULT_RADIUS[curMode] ?? DEFAULT_BIG_AVATAR.radius,
    watermarkOpacity: curMode === 'side-portrait' ? 12 : 0,
    cardFrame: curMode === 'side-portrait' || curMode === 'banner',
  });
  applyBigAvatarToDom();
  void persistBigAvatarState();
}

let labSaveTimer: number | null = null;
export function updateStudioMaterialLab(patch: Partial<MaterialLabConfig>): void {
  studioMaterialLab.value = normalizeMaterialLabConfig({ ...studioMaterialLab.value, ...patch });
  previewNextFrame(applyMaterialLabToDom);
  if (labSaveTimer) window.clearTimeout(labSaveTimer);
  labSaveTimer = window.setTimeout(() => { void persistMaterialLabState(); }, 240);
}

export function resetStudioMaterialLab(): void {
  studioMaterialLab.value = { ...DEFAULT_MATERIAL_LAB };
  applyMaterialLabToDom();
  void persistMaterialLabState();
}

let paletteSaveTimer: number | null = null;
// A paper owns a different reading palette for each tone. Both editors
// must read and write the same keys, including when an override is cleared.
function usesToneInk(name: string) {
  const c = readingContext.value;
  return c.paper && c.theme === name && paperProfile.value.followDayInks;
}
export function currentPaperSwatches(name: string): PaletteChanges {
  if (!usesToneInk(name)) return {};
  const ink = resolvedReading(studioTypo.value);
  return { mainText: ink.body, italicsText: ink.em, quoteText: ink.quote };
}

export function updateThemePalette(
  themeName: string,
  patch: PaletteChanges | null,
  replace = false,
): void {
  if (patch && !replace && usesToneInk(themeName)) {
    const colors: Partial<TypographyConfig> = {};
    const rest = { ...patch };
    for (const [field, key] of [
      ['mainText','customBodyColor'], ['italicsText','customEmColor'], ['quoteText','customQuoteColor'],
    ] as const) {
      if (!(field in patch)) continue;
      colors[key] = patch[field] ?? '';
      delete rest[field];
    }
    if (Object.keys(colors).length) {
      updateStudioTypo(colors);
      if (!Object.keys(rest).length) return;
      patch = rest;
    }
  }
  const map = { ...themeModsMap.value };
  const cur = { ...(map[themeName] ?? {}) };
  if (patch === null) {
    delete cur.palette;
  } else {
    cur.palette = { ...(replace ? {} : cur.palette), ...patch };
  }
  map[themeName] = cur;
  themeModsMap.value = map;
  studioTick.value++;
  previewNextFrame(applyActiveThemeModsToDom);
  if (paletteSaveTimer !== null) window.clearTimeout(paletteSaveTimer);
  paletteSaveTimer = window.setTimeout(() => {
    paletteSaveTimer = null;
    void persistThemeMods();
  }, 240);
}

export async function replaceThemeCoverSlot(themeName: string, origUrl: string, file: File): Promise<void> {
  const origKB = Math.max(1, Math.round(file.size / 1024));
  const res = compressCoversDefault.value
    ? await compressImageToWebp(file)
    : { blob: file, compressed: false };
  const newKB = Math.max(1, Math.round(res.blob.size / 1024));
  revokeBlobKey(`cover:${themeName}:${origUrl}`);

  const map = { ...themeModsMap.value };
  const cur = { ...(map[themeName] ?? {}) };
  const slot: ReplacedCoverSlot = { mode: 'local', blob: res.blob, compressed: res.compressed, origKB, newKB };
  cur.covers = {
    ...(cur.covers ?? {}),
    [origUrl]: slot,
  };
  cur.vaultCovers = {
    ...(cur.vaultCovers ?? {}),
    [origUrl]: slot,
  };
  map[themeName] = cur;
  themeModsMap.value = map;
  studioTick.value++;
  applyActiveThemeModsToDom();
  await persistThemeMods();
  toast('success', res.compressed ? `已替换为 WebP（${origKB}KB → ${newKB}KB）` : '已替换主题插图');
}

export async function replaceThemeCoverWithStBg(
  themeName: string,
  origUrl: string,
  stBgPath: string,
  stBgLabel?: string,
): Promise<void> {
  const cleanPath = stBgPath.trim().replace(/^\/+/, '');
  if (!cleanPath) return;
  revokeBlobKey(`cover:${themeName}:${origUrl}`);

  const map = { ...themeModsMap.value };
  const cur = { ...(map[themeName] ?? {}) };
  const label = stBgLabel?.trim() || (cleanPath.split('/').pop() ?? cleanPath).replace(/\.[^.]+$/, '');
  const slot: ReplacedCoverSlot = { mode: 'st-bg', stBgPath: cleanPath, stBgLabel: label };
  cur.covers = {
    ...(cur.covers ?? {}),
    [origUrl]: slot,
  };
  cur.vaultCovers = {
    ...(cur.vaultCovers ?? {}),
    [origUrl]: slot,
  };
  map[themeName] = cur;
  themeModsMap.value = map;
  studioTick.value++;
  applyActiveThemeModsToDom();
  await persistThemeMods();
  toast('success', `已换为酒馆背景「${label}」`);
}

export async function setThemeCoverFollowStBg(themeName: string, origUrl: string): Promise<void> {
  revokeBlobKey(`cover:${themeName}:${origUrl}`);

  const map = { ...themeModsMap.value };
  const cur = { ...(map[themeName] ?? {}) };
  const slot: ReplacedCoverSlot = { mode: 'follow-st-bg' };
  cur.covers = {
    ...(cur.covers ?? {}),
    [origUrl]: slot,
  };
  cur.vaultCovers = {
    ...(cur.vaultCovers ?? {}),
    [origUrl]: slot,
  };
  map[themeName] = cur;
  themeModsMap.value = map;
  studioTick.value++;
  applyActiveThemeModsToDom();
  await persistThemeMods();
  toast('success', '已绑定跟随酒馆当前背景（在酒馆背景面板切图会自动同步）');
}

export async function resetThemeCoverSlot(themeName: string, origUrl?: string): Promise<void> {
  const map = { ...themeModsMap.value };
  const cur = { ...(map[themeName] ?? {}) };
  if (!origUrl) {
    for (const k of Object.keys(cur.covers ?? {})) revokeBlobKey(`cover:${themeName}:${k}`);
    delete cur.covers;
  } else if (cur.covers) {
    revokeBlobKey(`cover:${themeName}:${origUrl}`);
    const nextCovers = { ...cur.covers };
    delete nextCovers[origUrl];
    cur.covers = nextCovers;
  }
  map[themeName] = cur;
  themeModsMap.value = map;
  studioTick.value++;
  applyActiveThemeModsToDom();
  await persistThemeMods();
}

let textSaveTimer: number | null = null;
export function updateThemeDecorText(themeName: string, selector: string, nextVal: string | null): void {
  const map = { ...themeModsMap.value };
  const cur = { ...(map[themeName] ?? {}) };
  const nextTexts = { ...(cur.texts ?? {}) };
  if (nextVal === null) delete nextTexts[selector];
  else nextTexts[selector] = nextVal;
  cur.texts = nextTexts;
  map[themeName] = cur;
  themeModsMap.value = map;
  studioTick.value++;
  applyActiveThemeModsToDom();
  if (textSaveTimer) window.clearTimeout(textSaveTimer);
  textSaveTimer = window.setTimeout(() => { void persistThemeMods(); }, 300);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result ?? ''));
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(blob);
  });
}

async function resolveSlotForThemeExport(slot: ReplacedCoverSlot | undefined): Promise<string | null> {
  if (!slot) return null;
  if (slot.blob) return blobToDataUrl(slot.blob);
  const livePath = slot.mode === 'follow-st-bg'
    ? currentChatBg().path
    : slot.mode === 'st-bg'
      ? (slot.stBgPath ?? '')
      : '';
  if (!livePath) {
    return slot.mode === 'follow-st-bg' ? TRANSPARENT_PIXEL : null;
  }
  const encodedUrl = encodeCssAssetUrl(livePath);
  try {
    const res = await fetch(encodedUrl);
    if (res.ok) {
      const rawBlob = await res.blob();
      const finalBlob = compressCoversDefault.value
        ? (await compressImageToWebp(rawBlob)).blob
        : rawBlob;
      return await blobToDataUrl(finalBlob);
    }
  } catch { /* fallback to relative URL */ }
  return encodedUrl;
}

export async function exportModifiedStTheme(themeName: string): Promise<void> {
  const base = await loadThemeDocument(stThemes.peek().find((x) => x.name === themeName));
  if (!base) {
    toast('warning', '未找到当前酒馆主题数据，请先切到一套第三方美化');
    return;
  }
  const mod = themeModsMap.value[themeName] ?? {};
  const exported: Record<string, unknown> = {
    ...base,
    name: `${themeName} (星航改装)`,
  };
  if (mod.palette?.blurTint) exported.blur_tint_color = mod.palette.blurTint;
  if (mod.palette?.chatTint) exported.chat_tint_color = mod.palette.chatTint;
  if (mod.palette?.mainText) exported.main_text_color = mod.palette.mainText;
  if (mod.palette?.italicsText) exported.italics_text_color = mod.palette.italicsText;
  if (mod.palette?.quoteText) exported.quote_text_color = mod.palette.quoteText;

  let css = String(base.custom_css ?? '');
  if ((mod.palette?.hueShift && mod.palette.hueShift !== 0) || (mod.palette?.colorMap && Object.keys(mod.palette.colorMap).length > 0)) {
    css = rewriteCssHardcodedColors(css, {
      hueShift: mod.palette.hueShift,
      colorMap: mod.palette.colorMap,
    });
  }
  for (const [origUrl, slot] of Object.entries(mod.covers ?? {})) {
    const exportedUrl = await resolveSlotForThemeExport(slot);
    if (!exportedUrl) continue;
    css = css.split(origUrl).join(exportedUrl);
  }
  const textExtras: string[] = [];
  for (const [sel, val] of Object.entries(mod.texts ?? {})) {
    textExtras.push(`${sel} { content: "${escapeCssString(val)}" !important; }`);
  }
  if (textExtras.length) css = `${css}\n\n/* 星港装饰文案改写 */\n${textExtras.join('\n')}`;
  exported.custom_css = css;

  const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${themeName}-星航改装.json`.replace(/[\\/:*?"<>|\x00-\x1f\x7f]+/g, '_');
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 1200);
  setTimeout(() => URL.revokeObjectURL(a.href), 300_000);
  toast('success', `已导出改装美化「${String(exported.name)}」`);
}

let bootInstalled = false;
export async function installThemeStudioRuntime(): Promise<void> {
  if (bootInstalled) return;
  bootInstalled = true;

  const [fontsData, typoData, bigAvatarData, labData, modsData, syncMeta] = await Promise.all([
    idbGet<{ fonts?: StoredFontRecord[]; activeFontId?: string }>(FONTS_STORE_KEY),
    idbGet<TypographyConfig>(TYPO_STORE_KEY),
    idbGet<Partial<BigAvatarConfig>>(BIG_AVATAR_STORE_KEY),
    idbGet<Partial<MaterialLabConfig>>(MATERIAL_LAB_STORE_KEY),
    idbGet<Record<string, ThemeModRecord>>(THEME_MODS_KEY),
    idbGet<{ updatedAt?: string }>(SYNC_META_KEY),
  ]);

  if (fontsData) {
    if (Array.isArray(fontsData.fonts)) studioFonts.value = fontsData.fonts;
    if (typeof fontsData.activeFontId === 'string') activeFontId.value = fontsData.activeFontId;
  }
  if (typoData && typeof typoData === 'object') {
    studioTypo.value = { ...DEFAULT_TYPOGRAPHY, ...typoData };
  }
  if (bigAvatarData && typeof bigAvatarData === 'object') {
    studioBigAvatar.value = normalizeBigAvatarConfig(bigAvatarData);
  }
  if (labData && typeof labData === 'object') {
    studioMaterialLab.value = normalizeMaterialLabConfig(labData);
  }
  if (modsData && typeof modsData === 'object') {
    themeModsMap.value = modsData;
  }

  const hasLocalIdbData = Boolean(
    fontsData !== undefined ||
    typoData !== undefined ||
    bigAvatarData !== undefined ||
    labData !== undefined ||
    modsData !== undefined,
  );
  const serverSync = readServerStudioSync();
  const decision = resolveBootThemeStudioSync({
    hasLocalIdbData,
    localSyncUpdatedAt: syncMeta?.updatedAt,
    serverSync,
    activeProfile: readActiveLookProfileSafe(),
  });

  if (decision.action === 'use-server') {
    await applyServerSyncSnapshotToStudio(decision.snapshot);
    if (!serverSync) {
      commitStudioSyncToServer(decision.snapshot.updatedAt, false);
    }
  } else {
    if (decision.action === 'backfill-server') {
      commitStudioSyncToServer(decision.updatedAt, false);
    } else {
      lastSyncedStamp = syncMeta?.updatedAt || serverSync?.updatedAt || '';
    }
    applyActiveThemeModsToDom();
    applyMaterialLabToDom();
    applyFontsAndTypoToDom();
  }

  // The shell owns the breakpoint. Resizing only changes the rendered CSS,
  // never the saved preference or the sync timestamp.
  let previousLayout = compact.peek();
  compact.subscribe(next => {
    if (next === previousLayout) return;
    previousLayout = next;
    previewNextFrame(applyReadingStyle);
  });
  watchPaletteContext();
  effect(() => {
    void readingContext.value;
    void quoteId.value;
    previewNextFrame(applyReadingStyle);
  });
  studioBootReady = true;
  const latestServer = readServerStudioSync();
  if (latestServer && latestServer.updatedAt > lastSyncedStamp) {
    await applyServerSyncSnapshotToStudio(latestServer);
  }
  void backfillLegacyLocalFontsToServer();

  effect(() => {
    void bgTick.value;
    const tName = !lookOn.value ? currentStTheme() : '';
    const covers = tName ? themeModsMap.value[tName]?.covers : undefined;
    if (covers && Object.values(covers).some((s) => s?.mode === 'follow-st-bg')) {
      applyActiveThemeModsToDom();
      studioTick.value++;
    }
  });

  const es = ctx().eventSource;
  const et = ctx().eventTypes;
  if (es && et) {
    for (const ev of ['CHAT_CHANGED', 'CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED']) {
      if (et[ev]) es.on(et[ev], () => { if (shellActive.peek() && !lookOn.peek()) scheduleExternalAvatarFit(false); });
    }
    if (et.CHAT_CHANGED) {
      es.on(et.CHAT_CHANGED, () => { bgTick.value++; syncHighResChatAvatars(); });
    }
  }

  // Clear global modifications immediately during a card or theme change.
  // The stylesheet observer handles edits that keep the same theme name.
  effect(() => {
    void appliedCardTheme.value;
    void themeTick.value;
    void shellActive.value;
    applyActiveThemeModsToDom();
  });

  let themeTimer = 0;
  let prevTheme = '';
  let prevLook = lookOn.value;
  shellActive.subscribe(active => {
    clearInterval(themeTimer);
    if (!active) return;
    prevTheme = !lookOn.peek() ? currentStTheme() : '';
    prevLook = lookOn.peek();
    themeTimer = window.setInterval(checkTheme, 1600);
  });
  function checkTheme() {
    const cur = !lookOn.value ? currentStTheme() : '';
    if (cur !== prevTheme || lookOn.value !== prevLook) {
      prevTheme = cur;
      themeTick.value++;
      prevLook = lookOn.value;
      clearExternalAvatarFitClasses();
      applyActiveThemeModsToDom();
      applyMaterialLabToDom();
      applyBigAvatarToDom();
    }
  }
}
