import {canRepairThumbnail, repairThumbnail, type ZoomPicture} from './themeZoomRepair';
import type { StTheme } from '../look/look';
import { readThumbFile, saveThumbFile, type Saved } from './themeThumbFiles';
import { ctx } from '../st/st';
import { hasIntroCandidate, hasSnapshotPortrait, previewCssLimit } from '../ui/pages/ThemePreviewCss';
import { type BatchPictures, previewPictures, previewAssetHosts, previewImagePaths } from '../ui/pages/nativePreview/assets';
import { themeModsMap } from './studio/themeStudio';
import { sourceFor } from './sources';

// Only rasterize the isolated native sample, never the user's active page.
// A single preview reuses its already prepared CSS. A batch is explicitly
// started and scoped to the origins disclosed in the confirmation dialog.
type Prepared = NonNullable<Awaited<ReturnType<typeof import('../ui/pages/nativePreview/prepare').preparePreview>>>;
type Palette = { blurTint: string; chatTint: string; mainText: string; italicsText: string; quoteText: string };
type Row = { online?:boolean; key: string; revision: string; at: number; image: Blob; partial?:boolean; artwork?:number; synced?:boolean; hdSynced?:boolean };
const limit = 1024, maxBytes = 36 * 1024;
// Bump when the preview renderer changes: stale images must not be shown or
// counted as complete by the on-demand batch, even for unchanged theme files.
const scene = 'native-chat-150x360-assets-v7';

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
  // Hash the resolved paths so only galleries affected by a migration
  // invalidate old snapshots, including server thumbnails and saved HD.
  const css = typeof t.custom_css === 'string' ? previewImagePaths(t.custom_css.slice(0, previewCssLimit)) : '';
  let hash = 2166136261;
  for (let i = 0; i < css.length; i++) hash = Math.imul(hash ^ css.charCodeAt(i), 16777619);
  const variant=scene+(hasIntroCandidate(css)?'-intro2':'')+(hasSnapshotPortrait(css)?'-portrait1':'');
  return JSON.stringify([variant, hash, css.length, t.avatar_style, t.border_color, t.font_scale, t.blur_tint_color, t.chat_tint_color,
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
// Keep IndexedDB keys compatible with already generated images. On the
// server, only Lens auto actually depends on this device's dark/light mode.
function remoteRevision(t:StTheme, rev:string) {
  if (t.builtin_stylesheet==='css/themes/lens.css' && (t.palettes as {default?:string})?.default==='auto') return rev;
  const values=JSON.parse(rev);
  values[values.length-2]=false;
  return JSON.stringify(values);
}
export function preferRemote(local:Saved|undefined, remote:Saved) {
  if (!local) return true;
  return !!local.partial && (!remote.partial || (remote.artwork??0)>(local.artwork??0));
}
function keyFor(t: StTheme, owner: string) { return JSON.stringify([owner, t.source, t.name]); }

// An opaque, ordered-batch fingerprint only. It never authorizes a file
// read; image lookups still require the full owner, source and revision.
export function batchItemId(t:StTheme) {
  const text=JSON.stringify([t.source,t.name,remoteRevision(t,revision(t)),!!sourceFor('theme',t.name).preview]);
  let a=2166136261,b=5381;
  for (let i=0;i<text.length;i++) {
    a=Math.imul(a^text.charCodeAt(i),16777619);
    b=Math.imul(b,33)^text.charCodeAt(i);
  }
  return (a>>>0).toString(36)+'-'+(b>>>0).toString(36);
}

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
export function observeThumb(t: StTheme, owner: string, callback: (image?: Blob, partial?:boolean, online?:boolean) => void) {
  const key = keyFor(t, owner);
  let seq = 0;
  function refresh(changed: string, live?: Row) {
    if (changed !== key || !owner) return;
    const request = ++seq;
    // A mounted row receives the committed Blob directly. Incrementing seq
    // above also prevents an earlier empty IndexedDB read from covering it.
    if (live) {
      if (owner === thumbOwner() && usable(live, revision(t))) callback(live.image, live.partial,live.online);
      return;
    }
    const valid = () => seq === request && owner === thumbOwner() && !sourceFor('theme', t.name).preview;
    void read(key).catch(() => undefined).then(async row => {
      if (!valid()) return;
      const rev = revision(t);
      const local=usable(row,rev) ? row : undefined;
      callback(local?.image,local?.partial,local?.online);
      if (local && !local.partial) return;
      const remote = await readThumbFile({owner,valid},t.source,t.name,remoteRevision(t,rev));
      if (!remote || !valid() || revision(t)!==rev || !preferRemote(local,remote)) return;
      callback(remote.image,remote.partial,remote.online);
      await write({key,revision:rev,at:Date.now(),...remote,synced:true});
    }).catch(() => { /* Keep the original swatches. */ });
  }
  listeners.add(refresh);
  refresh(key);
  return () => { seq++; listeners.delete(refresh); };
}

type Problem = {index:number; name:string; reason:string};
export interface ThumbnailProgress { synced?:number; hdSaved?:number; localOnly?:number; problems?: Problem[]; total: number; done: number; generated: number; partial: number; skipped: number; failed: number }
type Outcome = 'generated' | 'partial' | 'skipped' | 'failed' | 'keptPartial';
type BatchOptions = {retry?:boolean; resume?:ThumbnailProgress};
type Lookup = {key:string; rev:string; remote:Saved|undefined|null};

function usable(row: Row | undefined, rev: string): boolean {
  return !!row && row.revision === rev && row.image instanceof Blob && row.image.size > 0 &&
    row.image.size <= maxBytes && /^image\/(webp|png)$/.test(row.image.type);
}

// The theme revision names the CSS, not the pixels on its image host.
// Reuse identical renders without uploading both files on every preview.
async function sameFrame(old:Saved|undefined, next:Saved) {
  if (!old || !!old.partial!==!!next.partial || !!old.online!==!!next.online ||
      (old.artwork??0)!==(next.artwork??0) || old.image.size!==next.image.size ||
      old.image.type!==next.image.type) return false;
  const a=new Uint8Array(await old.image.arrayBuffer()), b=new Uint8Array(await next.image.arrayBuffer());
  return a.every((v,i)=>v===b[i]);
}

// Only same-account thumbnails, never artwork or HD. Short windows let
// readThumbFile coalesce /verify calls on a fresh browser. Re-read the
// live local row inside the queue: a single preview may have saved it.
async function lookupThumb(t:StTheme,owner:string,signal:AbortSignal):Promise<Lookup|undefined> {
  if (signal.aborted || owner!==thumbOwner() || sourceFor('theme',t.name).preview) return;
  const key=keyFor(t,owner), rev=revision(t);
  const local=await read(key).catch(()=>undefined);
  const valid=()=>!signal.aborted && owner===thumbOwner() && !sourceFor('theme',t.name).preview;
  if (!valid()) return;
  if (local?.synced && !local.partial && usable(local,rev)) return {key,rev,remote:undefined};
  const remote=await readThumbFile({owner,valid},t.source,t.name,remoteRevision(t,rev));
  return {key,rev,remote};
}

async function generate(t: StTheme, getPalette: (theme: StTheme) => Palette | undefined, owner: string,
                        signal: AbortSignal, hosts: readonly string[], prepared?: Prepared,
                        explain?: (reason:string)=>void, sync?: (ok:boolean)=>void, savedHD?:()=>void, batch?:BatchPictures,
                        prior?: Promise<Lookup|undefined>, retry=false): Promise<Outcome | undefined> {
  const cancelled = () => signal.aborted;
  if (cancelled()) return;
  if (!owner || owner !== thumbOwner()) return 'failed';
  if (sourceFor('theme', t.name).preview) return 'skipped';
  const key = keyFor(t, owner);
  const lookup=await prior;
  if (cancelled() || owner!==thumbOwner()) return;
  let existing = await read(key).catch(() => undefined);
  if (cancelled() || owner !== thumbOwner()) return;
  const rev = revision(t);
  if (sourceFor('theme',t.name).preview) return 'skipped';
  if (lookup && (lookup.key!==key || lookup.rev!==rev)) return 'failed';
  async function syncRow(row:Row, local=true) {
    if (row.synced) return true;
    const valid=()=>!cancelled() && owner===thumbOwner() && !sourceFor('theme',t.name).preview && revision(t)===rev;
    const serverRev=remoteRevision(t,rev);
    const ok=await saveThumbFile({owner,valid},t.source,t.name,serverRev,row,signal);
    if (ok && valid()) await write({...row,synced:true}).catch(()=>{});
    if (ok || local) sync?.(ok);
    return ok;
  }
  if (prior) {
    const local=existing && usable(existing,rev) ? existing : undefined;
    const remote=lookup?.remote;
    if (remote && preferRemote(local,remote)) {
      existing={key,revision:rev,at:Date.now(),...remote,synced:true};
      await write(existing).catch(()=>{});
      if (cancelled() || owner!==thumbOwner() || sourceFor('theme',t.name).preview || revision(t)!==rev) return;
      listeners.forEach(fn=>fn(key,existing));
    } else existing=local;
    // A usable thumbnail is sufficient. Leave missing HD to single
    // preview and incomplete artwork to the explicit Retry action.
    if (existing && (!existing.partial || !retry)) {
      if (!existing.synced) {
        if (remote===null || !lookup) sync?.(false);
        else if (remote && !preferRemote(remote,existing)) await write({...existing,synced:true}).catch(()=>{});
        else await syncRow(existing);
      }
      if (existing.partial) { explain?.('已保留原图，可重试缺少的素材'); return 'keptPartial'; }
      return 'skipped';
    }
  }
  // The batch skip above is intentional. Opening an individual preview,
  // however, must capture this render even for an already synced revision.
  if (!prepared && !t.custom_css && !t.builtin_stylesheet && !getPalette(t)) return 'skipped';
  const {rasterizePreview} = await import('../ui/pages/nativePreview/raster');
  if (cancelled() || owner !== thumbOwner()) return;
  const result = await rasterizePreview(t, themeModsMap.peek()[t.name]?.palette, signal, hosts, prepared, false, true, batch);
  if (cancelled() || owner !== thumbOwner()) return;
  // A second browser may have only part of the artwork, or no local
  // thumbnail yet. Never downgrade a complete account file on that basis.
  let verified=!prior || (!!lookup && lookup.remote!==null);
  const valid=()=>!cancelled() && owner===thumbOwner() && !sourceFor('theme',t.name).preview && revision(t)===rev && key===keyFor(t,owner);
  const session={owner,valid}, serverRev=remoteRevision(t,rev);
  let sameSmall=false, sameHD=false;
  if (prepared && result?.image) {
    const local=existing && usable(existing,rev) ? existing : undefined;
    const next={image:result.image,partial:!!result.issue,online:result.online,artwork:result.artwork};
    const better=(old:Saved)=> (old.artwork??0)>(next.artwork??0) ||
      (!old.partial && next.partial) ||
      (!!next.online && !old.online && (old.artwork??0)>=(next.artwork??0));
    if (!valid() || (local && better(local))) return 'skipped';
    if (local?.synced && (local.hdSynced || !result.hd) && await sameFrame(local,next)) return 'skipped';
    if (!valid()) return;
    const remote=await readThumbFile(session,t.source,t.name,serverRev);
    if (!valid()) return;
    if (remote && better(remote)) {
      if (preferRemote(local,remote)) {
        const saved={key,revision:rev,at:Date.now(),...remote,synced:true};
        await write(saved).catch(()=>{});
        if (valid()) listeners.forEach(fn=>fn(key,saved));
      }
      return 'skipped';
    }
    verified=remote!==null;
    sameSmall=await sameFrame(remote??undefined,next);
    // Check remote HD only when the small file already matches (e.g. an
    // IDB-less browser), or a partial render could replace a better file.
    if (verified && result.hd && (sameSmall || next.partial)) {
      const hd=await readThumbFile(session,t.source,t.name,serverRev,true);
      if (!valid()) return;
      if (hd && better(hd)) return 'skipped';
      verified=hd!==null;
      sameHD=await sameFrame(hd??undefined,{...next,image:result.hd});
    }
    if (!valid()) return;
  } else if (result?.issue) {
    const valid=()=>!cancelled() && owner===thumbOwner() && !sourceFor('theme',t.name).preview && revision(t)===rev;
    const remote=await readThumbFile({owner,valid},t.source,t.name,remoteRevision(t,rev));
    if (!valid()) return;
    verified=remote!==null;
    const local=usable(existing,rev) ? existing : undefined;
    if (remote && preferRemote(local,remote) &&
        (!remote.partial || !result.image || (remote.artwork??0)>=(result.artwork??0))) {
      const saved={key,revision:rev,at:Date.now(),...remote,synced:true};
      await write(saved).catch(()=>{});
      if (!valid()) return;
      listeners.forEach(fn=>fn(key,saved));
      sync?.(true);
      if (remote.partial) explain?.(result.issue);
      return remote.partial ? 'partial' : 'generated';
    }
    explain?.(result.issue);
  }
  const image = result?.image;
  // Never replace a better saved preview with fewer assets on a retry.
  if (!prepared && result?.issue && existing && usable(existing, rev) && (!existing.partial || (existing.artwork ?? 0) >= (result.artwork ?? 0))) {
    if (verified) await syncRow(existing);
    else if (!existing.synced) sync?.(false);
    return existing.partial ? 'partial' : 'skipped';
  }
  if (!result || !image?.size || image.size > maxBytes || !/^image\/(webp|png)$/.test(image.type) || rev !== revision(t)) return 'failed';
  if (sourceFor('theme', t.name).preview) return 'skipped';
  const row = { key, revision: rev, at: Date.now(), image, synced:sameSmall, hdSynced:sameHD, online:result.online, partial:!!result.issue, artwork:result.artwork };
  const zoomKey=detailKey(t,owner);
  details.delete(zoomKey);
  // Keep the accepted frame available while uploads are pending or offline.
  if (result.hd) rememberDetail(zoomKey,{image:result.hd,issue:result.issue,artwork:result.artwork});
  const local=await write(row).then(()=>true,()=>false);
  if (!valid()) return;
  listeners.forEach(fn => fn(key, row));
  if (sameSmall) sync?.(true);
  const synced=verified && await syncRow(row,local);
  if (!verified && local) sync?.(false);
  // Both entry points save the same decoded frame. Only promote HD after
  // accepting this thumbnail, never a rejected or superseded partial.
  if (sameHD) savedHD?.();
  if (synced && !sameHD && result.hd && !cancelled()) {
    const valid=()=>!cancelled() && owner===thumbOwner() && !sourceFor('theme',t.name).preview && revision(t)===rev;
    const session={owner,valid}, serverRev=remoteRevision(t,rev);
    const previous=!prepared && row.partial ? await readThumbFile(session,t.source,t.name,serverRev,true) : undefined;
    if (valid() && previous!==null && (!previous || (previous.partial && (previous.artwork??0)<(row.artwork??0))) &&
        await saveThumbFile(session,t.source,t.name,serverRev,{image:result.hd,partial:row.partial,artwork:row.artwork},signal,true) && valid()) {
      await write({...row,synced:true,hdSynced:true}).catch(()=>{});
      savedHD?.();
    }
  }
  if (!local && !synced) { explain?.('未能保存预览图'); return 'failed'; }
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
    const timer = setTimeout(() => { explain?.('生成超时'); stop(); }, 55000);
    parent.addEventListener('abort', stop, {once:true});
    try { return await Promise.race([task(child.signal), end]); }
    finally { clearTimeout(timer); parent.removeEventListener('abort', stop); }
  }).catch((): Outcome => 'failed');
  pending = work.then(() => {});
  return work;
}

// Reuse the last assets
// briefly to avoid downloading them again on an immediate zoom.
type Detail = ZoomPicture;
const details = new Map<string,Detail>();
function rememberDetail(key:string,detail:Detail) {
  details.set(key,detail);
  while (details.size>3) details.delete(details.keys().next().value!);
}
let recent: {key:string; style:Prepared} | undefined;
let expiry: ReturnType<typeof setTimeout> | undefined;
function detailKey(t:StTheme,owner:string) {
  return JSON.stringify([keyFor(t,owner),revision(t)]);
}
export async function sharpThemePreview(t:StTheme,signal:AbortSignal,partial:boolean,onlineThumb=false) {
  const owner=thumbOwner();
  if (!owner || signal.aborted || sourceFor('theme',t.name).preview) return;
  const key=detailKey(t,owner);
  const valid=()=>!signal.aborted && owner===thumbOwner() && key===detailKey(t,owner) && !sourceFor('theme',t.name).preview;
  const hit=details.get(key);
  if (hit && !hit.issue) return hit;
  const saved=await readThumbFile({owner,valid},t.source,t.name,remoteRevision(t,revision(t)),true);
  if (!valid()) return;
  if (saved && !saved.partial) return {image:saved.image,artwork:saved.artwork};
  const fallback=partial ? hit ?? (saved ? {image:saved.image,issue:'部分素材未载入',artwork:saved.artwork} : undefined) : undefined;
  const recentStyle=recent?.key===key ? recent.style : undefined;
  if (fallback && !onlineThumb && !recentStyle?.displayImages.length) return fallback;

  // Failed downloads cannot be recovered by rasterizing that same CSS.
  // Reuse display-only URLs in the same isolated viewer as the preview.
  const online=async (style:Prepared)=>{
    if (!style.displayImages.length || !style.hasStyle || !valid() ||
        typeof document==='undefined' || !('credentialless' in document.createElement('iframe'))) return;
    const {nativeDocument}=await import('../ui/pages/nativePreview');
    const trt=Boolean((window as Window & {__TAURITAVERN__?:unknown}).__TAURITAVERN__);
    const html=await nativeDocument(t,style.css,0,trt,style.displayImages);
    if (valid()) return {html};
  };
  if (recentStyle?.displayImages.length) {
    const live=await online(recentStyle);
    if (live || fallback) return live ?? fallback;
  }
  const {preparePreview}=await import('../ui/pages/nativePreview/prepare');
  if (!valid()) return;
  const hosts=typeof t.custom_css==='string' ? previewAssetHosts(t.custom_css) : [];
  const mods=themeModsMap.peek()[t.name]?.palette;
  const prepared=recentStyle && !recentStyle.noPictures && (!recentStyle.partial || partial)
    ? recentStyle : await preparePreview(t,mods,signal,hosts,'thumbnail',previewPictures(owner));
  if (!prepared || !valid()) return;
  if (prepared.displayImages.length) {
    const live=await online(prepared);
    if (live) return live;
  }
  if (prepared.noPictures) return fallback;
  const {rasterizePreview}=await import('../ui/pages/nativePreview/raster');
  if (!valid()) return;
  const result=await rasterizePreview(t,mods,signal,[],prepared,true);
  if (!valid() || !result?.image || (result.issue && !partial)) return fallback;
  const out={image:result.image,issue:result.issue,artwork:result.artwork};
  rememberDetail(key,out);
  return out;
}

// Explicit zoom only. Use the decoded sample, never a real chat, iframe,
// manual cover or external URL. The normal list and batch paths stay lazy.
export function zoomReconciler(t:StTheme, signal:AbortSignal) {
  const owner=thumbOwner(),key=keyFor(t,owner),rev=revision(t),serverRev=remoteRevision(t,rev);
  return async (zoom:ZoomPicture)=>{
    const valid=()=>!!owner && !signal.aborted && owner===thumbOwner() && rev===revision(t)
      && key===keyFor(t,owner) && !sourceFor('theme',t.name).preview;
    if (!valid()) return;
    const session={owner,valid};
    const local=await read(key).catch(()=>undefined);
    const old=local && usable(local,rev) ? local : await readThumbFile(session,t.source,t.name,serverRev);
    if (!valid() || !old) return;
    const image=await repairThumbnail(old,zoom);
    if (!image || !valid()) return;
    // Serialize the actual replacement with other preview writes. Once a
    // readable image has been accepted, closing the zoom needn't cancel it.
    const child=new AbortController();
    await queue(child.signal, async live=>{
      const active=()=>!live.aborted && owner===thumbOwner() && rev===revision(t)
        && key===keyFor(t,owner) && !sourceFor('theme',t.name).preview;
      if (!active()) return;
      const current=await read(key).catch(()=>undefined);
      if (!active() || current?.at!==local?.at) return;
      const row:Row={key,revision:rev,at:Date.now(),image,partial:!!zoom.issue,artwork:zoom.artwork};
      await write(row).catch(()=>{});
      if (!active()) return;
      listeners.forEach(fn=>fn(key,row));
      const check={owner,valid:active};
      const remote=old===local ? await readThumbFile(check,t.source,t.name,serverRev) : old;
      if (active() && remote!==null && (!remote || canRepairThumbnail(remote,zoom))
        && await saveThumbFile(check,t.source,t.name,serverRev,row,live) && active()) {
        await write({...row,synced:true}).catch(()=>{});
      }
      return 'generated';
    });
  };
}

export async function cacheThemePreview(t: StTheme, palette: Palette, signal: AbortSignal,
  _displayedHosts: readonly string[], prepared: Prepared): Promise<string|undefined> {
  const owner = thumbOwner();
  if (!owner || signal.aborted || !prepared) return '未保存';
  if (sourceFor('theme',t.name).preview) return '保留手动截图';
  if (prepared.css.length<=12*1024*1024) {
    clearTimeout(expiry);
    recent={key:detailKey(t,owner),style:prepared};
    expiry=setTimeout(()=>{ recent=undefined; },60000);
  }
  // Closing cancels the viewer's pending requests. Once prepared, the
  // save needs no more third-party requests and can finish independently.
  const key=detailKey(t,owner);
  let message='未保存';
  const local = new AbortController();
  await queue(local.signal, async child => {
    if (child.aborted || owner!==thumbOwner() || key!==detailKey(t,owner) || sourceFor('theme',t.name).preview) return;
    const outcome=await generate(t,()=>palette,owner,child,[],prepared,undefined,
      ok=>{message=ok?'缩略图已存酒馆':'酒馆保存未确认';},
      ()=>{message='预览已存酒馆';});
    if (outcome==='skipped' && message==='未保存') message='已保留原图';
    if (outcome==='partial' && message==='未保存') message='保留旧缩略图';
    return outcome;
  });
  return message;
}

// Only the item currently being processed may request third-party artwork.
// Cancellation propagates down to the in-flight fetch and drops unfinished data.
export async function generateThemeThumbnails(themes: readonly StTheme[], paletteFor: (theme: StTheme) => Palette | undefined,
  signal: AbortSignal, progress: (state: ThumbnailProgress) => void, displayedHosts: readonly string[],
  options: BatchOptions = {}): Promise<void> {
  const owner = thumbOwner(), items = [...themes], hosts = [...displayedHosts];
  const pictures = previewPictures(owner);
  const state: ThumbnailProgress = options.resume?.total===items.length ? {...options.resume}
    : { total: items.length, done: 0, generated: 0, partial: 0, skipped: 0, failed: 0 };
  progress({...state});
  if (!owner && !signal.aborted) {
    progress({...state, done: items.length, failed: items.length});
    return;
  }
  let probes:Promise<Lookup|undefined>[]=[];
  while (state.done<items.length) {
    if (signal.aborted || owner !== thumbOwner()) break;
    const theme=items[state.done];
    if (!probes.length) {
      // Don't charge an idle frame per cached image. Limit speculative
      // reads to a small block and keep rendering strictly sequential.
      await new Promise<void>(resolve=>setTimeout(resolve,0));
      if (signal.aborted || owner!==thumbOwner()) break;
      probes=items.slice(state.done,state.done+12).map(t=>lookupThumb(t,owner,signal).catch(()=>undefined));
    }
    const prior=probes.shift()!;
    let reason = '未能生成或保存预览图';
    const explain = (message:string) => { reason=message; };
    const result = await queue(signal, child => generate(theme, paletteFor, owner, child, hosts, undefined,
      explain, ok => {
        const field=ok ? 'synced' : 'localOnly';
        state[field]=(state[field] ?? 0)+1;
      }, ()=>{state.hdSaved=(state.hdSaved??0)+1;}, pictures, prior, options.retry), explain);
    if (!result) break;
    if (result === 'partial' || result === 'failed' || result==='keptPartial') {
      state.problems = [...(state.problems ?? []), {index:state.done, name:theme.name, reason}];
    }
    state[result==='keptPartial' ? 'skipped' : result]++;
    state.done++;
    progress({...state});
  }
}
