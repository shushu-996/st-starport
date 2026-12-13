import type { StTheme } from '../look/look';
import { ctx } from '../st/st';
import { previewCssLimit } from '../ui/pages/ThemePreviewCss';
import { previewAssetHosts } from '../ui/pages/nativePreview/assets';
import { themeModsMap } from './studio/themeStudio';
import { sourceFor } from './sources';

// Only rasterize the isolated native sample, never the user's active page.
// A single preview reuses its already prepared CSS. A batch is explicitly
// started and scoped to the origins disclosed in the confirmation dialog.
type Prepared = { css:string; partial:boolean; remote?:boolean };
type Palette = { blurTint: string; chatTint: string; mainText: string; italicsText: string; quoteText: string };
type Row = { key: string; revision: string; at: number; image: Blob; partial?:boolean; artwork?:number };
const limit = 1024, maxBytes = 36 * 1024;
// Bump when the preview renderer changes: stale images must not be shown or
// counted as complete by the on-demand batch, even for unchanged theme files.
const scene = 'native-chat-150x360-assets-v5';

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
    t.hotswap_enabled, t.timer_enabled, t.timestamp_model_icon, t.message_token_count_enabled,
    t.expand_message_actions, t.show_swipe_num_all_messages, t.chat_width, t.blur_strength,
    t.builtin_stylesheet, (t.palettes as {default?:string})?.default,
    typeof window !== 'undefined' && Boolean((window as Window & {__TAURITAVERN__?:unknown}).__TAURITAVERN__),
    typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches, overrides]);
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

// Keep the newest 1024 previews per origin across all accounts (≤36 MiB of images).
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

// Pure preflight: no I/O, no decode and no hidden previews. The dialog may
// call this in chunks. Manual covers never need a network-generated replacement.
export function batchPreviewHosts(themes: readonly StTheme[]): string[] {
  const hosts = new Set<string>();
  for (const t of themes) {
    if (typeof t.custom_css !== 'string' || sourceFor('theme', t.name).preview) continue;
    for (const host of previewAssetHosts(t.custom_css)) hosts.add(host);
  }
  return [...hosts];
}

const listeners = new Set<(key: string, row?: Row) => void>();
export function observeThumb(t: StTheme, owner: string, callback: (image?: Blob, partial?:boolean) => void) {
  const key = keyFor(t, owner);
  let seq = 0;
  function refresh(changed: string, live?: Row) {
    if (changed !== key || !owner) return;
    const request = ++seq;
    // A mounted row receives the committed Blob directly. Incrementing seq
    // above also prevents an earlier empty IndexedDB read from covering it.
    if (live) {
      if (owner === thumbOwner() && usable(live, revision(t))) callback(live.image, live.partial);
      return;
    }
    void read(key).then(row => {
      if (seq !== request || owner !== thumbOwner()) return;
      if (row && usable(row, revision(t))) callback(row.image, row.partial);
      else callback();
    }).catch(() => { /* Keep the original swatches. */ });
  }
  listeners.add(refresh);
  refresh(key);
  return () => { seq++; listeners.delete(refresh); };
}

type Latest = {name:string; image:Blob};
type Problem = {index:number; name:string; reason:string};
export interface ThumbnailProgress { problems?: Problem[]; latest?: Latest; total: number; done: number; generated: number; partial: number; skipped: number; failed: number }
type Outcome = 'generated' | 'partial' | 'skipped' | 'failed';

function usable(row: Row | undefined, rev: string): boolean {
  return !!row && row.revision === rev && row.image instanceof Blob && row.image.size > 0 &&
    row.image.size <= maxBytes && /^image\/(webp|png)$/.test(row.image.type);
}

async function generate(t: StTheme, getPalette: (theme: StTheme) => Palette | undefined, owner: string,
                        signal: AbortSignal, hosts: readonly string[], prepared?: Prepared,
                        publish?: (latest:Latest) => void, explain?: (reason:string)=>void): Promise<Outcome | undefined> {
  const cancelled = () => signal.aborted;
  if (cancelled()) return;
  if (!owner || owner !== thumbOwner()) return 'failed';
  if (sourceFor('theme', t.name).preview) return 'skipped';
  const key = keyFor(t, owner);
  const existing = await read(key);
  if (cancelled() || owner !== thumbOwner()) return;
  const rev = revision(t);
  if (usable(existing, rev) && !existing?.partial) return 'skipped';
  if (!prepared && !t.custom_css && !t.builtin_stylesheet && !getPalette(t)) return 'skipped';
  const {rasterizePreview} = await import('../ui/pages/nativePreview/raster');
  if (cancelled() || owner !== thumbOwner()) return;
  const result = await rasterizePreview(t, themeModsMap.peek()[t.name]?.palette, signal, hosts, prepared);
  if (cancelled() || owner !== thumbOwner()) return;
  if (result?.issue) explain?.(result.issue);
  const image = result?.image;
  // Never replace a better saved preview with fewer assets on a retry.
  if (result?.issue && usable(existing, rev) && (existing?.artwork ?? 0) >= (result.artwork ?? 0)) return 'partial';
  if (!result || !image?.size || image.size > maxBytes || !/^image\/(webp|png)$/.test(image.type) || rev !== revision(t)) return 'failed';
  if (sourceFor('theme', t.name).preview) return 'skipped';
  const row = { key, revision: rev, at: Date.now(), image, partial:!!result.issue, artwork:result.artwork };
  try { await write(row); } catch { explain?.('本地保存失败'); return 'failed'; }
  if (owner !== thumbOwner()) return;
  listeners.forEach(fn => fn(key, row));
  publish?.({name:t.name, image});
  return result.issue ? 'partial' : 'generated';
}

// One canvas at a time, including when opening a preview during a batch.
let pending = Promise.resolve();
function queue(parent: AbortSignal, task: (signal:AbortSignal) => Promise<Outcome | undefined>, explain?: (reason:string)=>void) {
  const work = pending.then(async ():Promise<Outcome|undefined> => {
    if (parent.aborted) return;
    // The WebView may not settle decode()/toBlob() even after removing src.
    // Bound the whole item, and invalidate late work before advancing.
    const child = new AbortController();
    const stop = () => child.abort();
    const end = new Promise<Outcome|undefined>(resolve => {
      child.signal.addEventListener('abort', () => resolve(parent.aborted ? undefined : 'failed'), {once:true});
    });
    const timer = setTimeout(() => { explain?.('生成超时'); stop(); }, 26000);
    parent.addEventListener('abort', stop, {once:true});
    try { return await Promise.race([task(child.signal), end]); }
    finally { clearTimeout(timer); parent.removeEventListener('abort', stop); }
  }).catch((): Outcome => 'failed');
  pending = work.then(() => {});
  return work;
}

export async function cacheThemePreview(t: StTheme, palette: Palette, signal: AbortSignal,
  _displayedHosts: readonly string[], prepared: Prepared): Promise<void> {
  const owner = thumbOwner();
  if (!owner || signal.aborted || !prepared) return;
  // The loaded scene already has all its artwork. A normal viewer close
  // still aborts network work, but must not discard this purely local render.
  // Empty allowed origins also ensure this path never downloads again.
  const local = new AbortController();
  await queue(local.signal, child => generate(t, () => palette, owner, child, [], prepared));
}

// No prefetch: only the item currently being processed may request artwork.
// Cancellation propagates down to the in-flight fetch and drops unfinished data.
export async function generateThemeThumbnails(themes: readonly StTheme[], paletteFor: (theme: StTheme) => Palette | undefined,
  signal: AbortSignal, progress: (state: ThumbnailProgress) => void, displayedHosts: readonly string[]): Promise<void> {
  const owner = thumbOwner(), items = [...themes], hosts = [...displayedHosts];
  const state: ThumbnailProgress = { total: items.length, done: 0, generated: 0, partial: 0, skipped: 0, failed: 0 };
  progress({...state});
  if (!owner && !signal.aborted) {
    progress({...state, done: items.length, failed: items.length});
    return;
  }
  for (const theme of items) {
    if (signal.aborted || owner !== thumbOwner()) break;
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    let reason = '未能生成或保存预览图';
    const explain = (message:string) => { reason=message; };
    const result = await queue(signal, child => generate(theme, paletteFor, owner, child, hosts, undefined,
      latest => { state.latest = latest; }, explain), explain);
    if (!result) break;
    if (result === 'partial' || result === 'failed') {
      state.problems = [...(state.problems ?? []), {index:state.done, name:theme.name, reason}];
    }
    state[result]++;
    state.done++;
    progress({...state});
  }
}
