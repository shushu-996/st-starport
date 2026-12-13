import type { StTheme } from '../look/look';
import { ctx } from '../st/st';
import { previewCssLimit } from '../ui/pages/ThemePreviewCss';
import { themeModsMap } from './studio/themeStudio';
import { sourceFor } from './sources';

// Only a tiny, synthetic chat illustration. Never read pixels from the host,
// clone the page, load theme assets, apply raw theme CSS, or use screen capture.
type Palette = { blurTint: string; chatTint: string; mainText: string; italicsText: string; quoteText: string };
type Row = { key: string; revision: string; at: number; image: Blob };
const limit = 2048, maxBytes = 12 * 1024;
// Bump when the preview renderer changes: stale images must not be shown or
// counted as complete by the on-demand batch, even for unchanged theme files.
const scene = 'chat-390x480-css-v3';

// Exactly the names written by PreviewSection on the authenticated host.
// Reject absolute, encoded, query-bearing and non-StarPort file paths.
export function manualThumbPath(path: unknown): string {
  return typeof path === 'string' && /^\/user\/files\/stn-look-preview-[a-z0-9]{6,12}\.(?:png|jpg|gif|webp)$/.test(path) ? path : '';
}

export function thumbOwner(): string {
  try {
    const { currentUser, accountsEnabled } = ctx();
    const trt = (window as Window & { __TAURITAVERN__?: { abiVersion?: number } }).__TAURITAVERN__;
    const handle = currentUser?.handle;
    if (typeof handle === 'string' && handle.trim()) return JSON.stringify([location.origin, 'account', handle]);
    if (accountsEnabled === false || (trt?.abiVersion === 2 && !accountsEnabled)) {
      return JSON.stringify([location.origin, trt ? 'trt-single' : 'single']);
    }
  } catch { /* unknown user: no cache */ }
  return '';
}

// No raw theme code is persisted. Hash only on preview or on a visible cache hit,
// not while building the list. Include changes inside same-length CSS edits.
export function thumbRevision(t: StTheme, overrides: unknown): string {
  const css = typeof t.custom_css === 'string' ? t.custom_css.slice(0, previewCssLimit) : '';
  let hash = 2166136261;
  for (let i = 0; i < css.length; i++) hash = Math.imul(hash ^ css.charCodeAt(i), 16777619);
  return JSON.stringify([scene, hash, css.length, t.avatar_style, t.border_color, t.font_scale, t.blur_tint_color, t.chat_tint_color,
    t.chat_display, t.shadow_width, t.shadow_color, t.bot_mes_blur_tint_color, t.user_mes_blur_tint_color, t.underline_text_color,
    t.main_text_color, t.italics_text_color, t.quote_text_color, t.hideChatAvatars_enabled,
    t.mesIDDisplay_enabled, t.timestamps_enabled, t.compact_input_area, t.noShadows, t.fast_ui_mode,
    Boolean(t.builtin_stylesheet), overrides]);
}
function revision(t: StTheme) { return thumbRevision(t, themeModsMap.peek()[t.name]?.palette); }
function keyFor(t: StTheme, owner: string) { return JSON.stringify([owner, t.source, t.name]); }

let opening: Promise<IDBDatabase> | undefined;
function open() {
  return opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('StarPortThemeThumbnails', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('chat', { keyPath:'key' }).createIndex('at', 'at');
    req.onerror = req.onblocked = () => reject();
    req.onsuccess = () => {
      req.result.onversionchange = () => { req.result.close(); opening = undefined; };
      resolve(req.result);
    };
  });
}

async function read(key: string): Promise<Row | undefined> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = db.transaction('chat').objectStore('chat').get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject();
  });
}

// Keep the newest 2048 previews per origin across all accounts (≤24 MiB of images).
async function write(row: Row) {
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('chat', 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject();
    const store = tx.objectStore('chat');
    store.put(row);
    const count = store.count();
    count.onsuccess = () => {
      let extra = count.result - limit;
      if (extra <= 0) return;
      const cursor = store.index('at').openKeyCursor();
      cursor.onsuccess = () => {
        if (cursor.result && extra-- > 0) {
          store.delete(cursor.result.primaryKey);
          cursor.result.continue();
        }
      };
    };
  });
}

// Reuse the exact script-free example chat and allow-listed style parser.
// SVG images have no access to the active document. Do not relax the viewer
// sandbox or fall back to screen capture on WebViews that cannot export it.
async function illustrate(t: StTheme): Promise<Blob | null | undefined> {
  const [{previewDocument}, {previewStyle}] = await Promise.all([
    import('../ui/pages/ThemePreviewScenes'), import('../ui/pages/ThemePreviewStyle'),
  ]);
  // Resolve the same overrides as the viewer. Treating resolved fallback
  // colors as user overrides would mask colors declared by the theme itself.
  const { css, hasStyle, custom, cssApplied } = previewStyle(t, themeModsMap.peek()[t.name]?.palette);
  // A file that only imports external styles is not a color-only theme.
  // Don't permanently cache a misleading default illustration for it.
  if (!hasStyle || (custom && !cssApplied)) return undefined;
  const trt = Boolean((window as Window & {__TAURITAVERN__?: unknown}).__TAURITAVERN__);
  const doc = new DOMParser().parseFromString(previewDocument(t, css, 0, trt), 'text/html');
  // Move the sample HTML root under the SVG root. No real host markup or data.
  const html = new XMLSerializer().serializeToString(doc.documentElement);
  // Keep the CSS viewport phone-sized (including @media rules) until the
  // final draw. Only the stored bitmap is 156 × 192.
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="390" height="480" viewBox="0 0 390 480">'
    + '<foreignObject width="390" height="480">' + html + '</foreignObject></svg>';
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 156; canvas.height = 192;
  const g = canvas.getContext('2d', {willReadFrequently:true});
  if (!g) return null;
  g.drawImage(img, 0, 0, canvas.width, canvas.height);
  const pixels = g.getImageData(0,0,156,192).data;
  // Blank or unsupported foreignObject: keep the original swatches.
  if (!pixels.some((channel, i) => channel !== pixels[i % 4])) return null;
  return new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .84));
}

const listeners = new Set<(key: string) => void>();
export function observeThumb(t: StTheme, owner: string, callback: (image?: Blob) => void) {
  const key = keyFor(t, owner);
  let seq = 0;
  function refresh(changed: string) {
    if (changed !== key || !owner) return;
    const request = ++seq;
    void read(key).then(row => {
      if (seq !== request || owner !== thumbOwner()) return;
      callback(row && usable(row, revision(t)) ? row.image : undefined);
    }).catch(() => { /* Keep the original swatches. */ });
  }
  listeners.add(refresh);
  refresh(key);
  return () => { seq++; listeners.delete(refresh); };
}

export interface ThumbnailProgress { total: number; done: number; generated: number; skipped: number; failed: number }
type Outcome = 'generated' | 'skipped' | 'failed';

function usable(row: Row | undefined, rev: string): boolean {
  return !!row && row.revision === rev && row.image instanceof Blob && row.image.size > 0 &&
    row.image.size <= maxBytes && /^image\/(webp|png)$/.test(row.image.type);
}

async function generate(t: StTheme, getPalette: (theme: StTheme) => Palette | undefined, owner: string,
                        cancelled: () => boolean): Promise<Outcome | undefined> {
  if (cancelled()) return;
  if (!owner || owner !== thumbOwner()) return 'failed';
  if (sourceFor('theme', t.name).preview) return 'skipped';
  const key = keyFor(t, owner);
  const existing = await read(key);
  if (cancelled() || owner !== thumbOwner()) return;
  const rev = revision(t);
  if (usable(existing, rev)) return 'skipped';
  if (!getPalette(t)) return 'skipped';
  const image = await illustrate(t);
  if (cancelled() || owner !== thumbOwner()) return;
  if (image === undefined) return 'skipped';
  if (!image?.size || image.size > maxBytes || rev !== revision(t)) return 'failed';
  if (sourceFor('theme', t.name).preview) return 'skipped';
  await write({ key, revision: rev, at: Date.now(), image });
  listeners.forEach(fn => fn(key));
  return 'generated';
}

// One canvas at a time, including when opening a preview during a batch.
let pending = Promise.resolve();
function queue(task: () => Promise<Outcome | undefined>) {
  const work = pending.then(task).catch((): Outcome => 'failed');
  pending = work.then(() => {});
  return work;
}

let latest = 0;
export async function cacheThemePreview(t: StTheme, palette: Palette): Promise<void> {
  const ticket = ++latest, owner = thumbOwner();
  if (!owner) return;
  await new Promise<void>(resolve => setTimeout(resolve, 180));
  await queue(() => generate(t, () => palette, owner, () => ticket !== latest));
}

// Called only by the explicit batch action. No polling, network or hidden views.
export async function generateThemeThumbnails(themes: readonly StTheme[], paletteFor: (theme: StTheme) => Palette | undefined,
  signal: AbortSignal, progress: (state: ThumbnailProgress) => void): Promise<void> {
  const owner = thumbOwner(), items = [...themes];
  const state = { total: items.length, done: 0, generated: 0, skipped: 0, failed: 0 };
  progress({...state});
  if (!owner && !signal.aborted) {
    progress({...state, done: items.length, failed: items.length});
    return;
  }
  for (const theme of items) {
    if (signal.aborted || owner !== thumbOwner()) break;
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    const result = await queue(() => generate(theme, paletteFor, owner, () => signal.aborted));
    if (!result) break;
    state[result]++;
    state.done++;
    progress({...state});
  }
}
