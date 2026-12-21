/**
 * 首页卡片的清晰图。
 *
 * 酒馆的缩略图默认只有 96×144，首页卡片比它大，放大就糊；原图（角色卡 PNG）里嵌着整张卡的数据，常有 1–9MB，
 * 手机上一屏几张就是几十 MB。所以：先显示缩略图，卡片出现在屏幕上时，后台下载一次原图，缩到卡片够用的大小
 * （一般宽 360–600，WebP，几十 KB），存进浏览器的 IndexedDB，再换上去。以后打开首页直接用存好的，不再下载原图。
 * 不用 Cache Storage：浏览器只在 https 和 localhost 下给它，手机用局域网 IP、Tailscale 这类 http 地址打开时没有，
 * 以前就一直只显示糊的缩略图。IndexedDB 在 http 下也能用。
 *
 * - 同时最多下载 2 张，点卡片进聊天的请求不会被挤在后面太久。
 * - 换过头像：用缩略图的 Last-Modified 当版本（酒馆会在原图变了以后重新生成缩略图），版本变了就重新做一张。
 * - 浏览器开了省流量（Save-Data）、或不支持 createImageBitmap 时，只用缩略图。存不进 IndexedDB（比如无痕模式）时，
 *   这次打开页面里照样换上清晰图，只是下次还要重新做。
 */

const DB = 'stn-card-images';
const STORE = 'img';
const DESKTOP_WIDTH = 600;
const MOBILE_WIDTH = 360;
const MAX_PARALLEL = 2;

function isCoarseOrNarrowViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.matchMedia?.('(pointer: coarse), (max-width: 1000px)')?.matches);
}

function targetThumbWidth(): number {
  return isCoarseOrNarrowViewport() ? MOBILE_WIDTH : DESKTOP_WIDTH;
}

/** Bucket visible card pixels so small layout changes do not invalidate the cache. */
export function paperCardWidth(cssWidth: number, dpr: number): number {
  const pixels = Math.max(0, cssWidth) * Math.max(1, dpr);
  return pixels > 480 ? DESKTOP_WIDTH : pixels > MOBILE_WIDTH ? 480 : MOBILE_WIDTH;
}

// Keep a similar decoded-pixel budget as before even when every card is 3×.
type Ready = { url: string; target: number };
const ready = new Map<string, Ready>();
let readyCost = 0;
function forget(key: string): void {
  const old = ready.get(key);
  if (!old) return;
  ready.delete(key);
  readyCost -= old.target ** 2;
  // Existing image elements may still be switching to the higher resolution.
  setTimeout(() => URL.revokeObjectURL(old.url), 4000);
}

function rememberReadyUrl(avatar: string, image: Ready): void {
  forget(avatar);
  ready.set(avatar, image);
  readyCost += image.target ** 2;
  const budget = isCoarseOrNarrowViewport() ? 88 * MOBILE_WIDTH ** 2 : 220 * DESKTOP_WIDTH ** 2;
  while (readyCost > budget) {
    const oldest = ready.keys().next().value;
    if (oldest === undefined) break;
    forget(oldest);
  }
}
const inflight = new Map<string, { target: number; signal?: AbortSignal; task: Promise<string | null> }>();
const queue: (() => void)[] = [];
let running = 0;

function supported(): boolean {
  const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
  return typeof createImageBitmap === 'function' && !conn?.saveData;
}

function slot<T>(fn: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const run = () => {
      running++;
      fn().then(resolve, reject).finally(() => {
        running--;
        queue.shift()?.();
      });
    };
    if (running < MAX_PARALLEL) run();
    else queue.push(run);
  });
}

// ---- IndexedDB：一张表，头像文件名 → { 版本, 图片 } ----
// target is the requested width. Small source files are never upscaled or
// downloaded repeatedly. Entries created before this field remain usable.
type Saved = { v: string; blob: Blob; target?: number };
let dbp: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  return (dbp ??= new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  }));
}
async function store<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const q = fn(d.transaction(STORE, mode).objectStore(STORE));
    q.onsuccess = () => resolve(q.result);
    q.onerror = () => reject(q.error);
  });
}

async function version(thumb: string, signal?: AbortSignal): Promise<string> {
  try {
    const r = await fetch(thumb, { method: 'HEAD', signal });
    return r.headers.get('last-modified') ?? r.headers.get('etag') ?? '';
  } catch {
    return '';
  }
}

async function shrink(blob: Blob, maxW: number, signal?: AbortSignal): Promise<Blob | null> {
  if (signal?.aborted) return null;
  const bmp = await createImageBitmap(blob);
  if (signal?.aborted) { bmp.close(); return null; }
  const w = Math.min(maxW, bmp.width);
  const h = Math.round((bmp.height * w) / bmp.width);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  try {
    if (!g) return null;
    g.imageSmoothingQuality = 'high';
    g.drawImage(bmp, 0, 0, w, h);
  } finally {
    bmp.close();
  }
  // 释放临时 canvas 像素缓冲，避免 iOS Safari 累积画布内存
  const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.82));
  canvas.width = 0;
  canvas.height = 0;
  return out;
}

async function make(avatar: string, thumb: string, target: number, signal?: AbortSignal): Promise<string | null> {
  // Keep the cache read and decoding inside the existing two-request limit.
  return slot(async () => {
    if (signal?.aborted) return null;
    const v = await version(thumb, signal);
    if (signal?.aborted) return null;
    const saved = await store<Saved | undefined>('readonly', (s) => s.get(avatar)).catch(() => undefined);
    if (signal?.aborted) return null;
    let blob = saved && (!v || saved.v === v) ? saved.blob : null;
    let resolved = saved?.target ?? MOBILE_WIDTH;
    if (blob && !saved?.target && target > MOBILE_WIDTH) {
      // An old desktop entry may already be wide enough.
      const bmp = await createImageBitmap(blob).catch(() => null);
      if (bmp) { resolved = Math.max(resolved, bmp.width); bmp.close(); }
    }
    if (!blob || resolved < target) {
      try {
        const r = await fetch(`/characters/${encodeURIComponent(avatar)}`, { signal });
        const made = r.ok ? await shrink(await r.blob(), target, signal) : null;
        if (made && !signal?.aborted) {
          blob = made;
          resolved = target;
          await store('readwrite', (s) => s.put({ v, blob: made, target } satisfies Saved, avatar))
            .catch((e) => console.warn('[StarMap] 首页清晰图没存进浏览器，下次打开还要重新做', e));
        }
      } catch (err) {
        if (!blob) throw err; // Offline upgrades retain the available preview.
      }
    }
    if (!blob || signal?.aborted) return null;
    const url = URL.createObjectURL(blob);
    rememberReadyUrl(avatar, { url, target: resolved });
    return url;
  });
}

/** 已经做好的清晰图（同一次打开页面里），没有就是 undefined。 */
export function sharpNow(avatar: string): string | undefined {
  const hit = ready.get(avatar);
  if (hit) { ready.delete(avatar); ready.set(avatar, hit); }
  return hit?.url;
}

/** 拿这张卡的清晰图；做不了就返回 null，继续用缩略图。 */
export function sharpImage(avatar: string, thumb: string, target = targetThumbWidth(), signal?: AbortSignal): Promise<string | null> {
  if (signal?.aborted || !supported()) return Promise.resolve(null);
  const done = ready.get(avatar);
  if (done && done.target >= target) return Promise.resolve(sharpNow(avatar)!);
  const pending = inflight.get(avatar);
  if (pending) {
    if (pending.target >= target) {
      if (!pending.signal || signal === pending.signal) return pending.task;
      // A different shelf (or the picker) may still need this image after unmount.
      return pending.task.then(url => !url && pending.signal?.aborted ? sharpImage(avatar, thumb, target, signal) : url);
    }
    // A list-to-grid switch can request a larger copy before the first one
    // finishes. Never let the earlier write replace the more detailed one.
    return pending.task.then(() => sharpImage(avatar, thumb, target, signal));
  }
  const task = make(avatar, thumb, target, signal)
    .catch((e) => { if (!signal?.aborted) console.warn('[StarMap] 首页清晰图没做成', avatar, e); return null; })
    .finally(() => inflight.delete(avatar));
  inflight.set(avatar, { target, task, signal });
  return task;
}
