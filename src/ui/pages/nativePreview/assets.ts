// Deliberately separate from the theme list, batch renderer and host networking.
// This is a browser CORS fetch, never a native HTTP bridge or server proxy.
import { rasterVector } from './ornaments';
import { previewCssLimit } from '../ThemePreviewCss';

const MiB = 1024 * 1024;
export const maxImages = 24;
const maxOrigins = 3, fontParts = 6, maxSheets = 4;
const vectorType = /\.svg$/i;
const frameType = /\.(?:webp|gif)$/i;
const imageType = /\.(?:png|jpe?g|svg|webp|gif)$/i;
const cssType = /\.css$/i;
type Asset = { url:string; font:boolean; slot:number };
type Plan = { urls:Map<string,Asset>; hosts:Set<string>; skipped:number; missingFont:boolean; missingImage:boolean };
const resources = /@import\s+(?:url\(\s*)?["']?(https:\/\/[^\s"')]{1,512})["']?\s*\)?\s*;|url\(\s*["']?(https:\/\/[^\s"')]{1,512})["']?\s*\)/gi;

export function staticAssetUrl(raw:string): URL | undefined {
  // No queries/fragments, auth, custom ports, escaped separators, noncanonical
  // addresses, dot segments, single-label/internal names or local origins.
  const match=raw.length<=512 && /^https:\/\/([a-z0-9.-]+)\/(.+)$/i.exec(raw);
  if (!match) return;
  try {
    // Validate each UTF-8 path segment separately. Encoded separators, dots,
    // double escaping and control characters must not change the URL grammar.
    const parts=match[2].split('/');
    for (const part of parts) {
      if (!/^(?:[\w@+.-]|%20|%[89a-f][\da-f]|[^\x00-\x7f])+$/i.test(part) ||
          !/^[\w@+. \p{L}\p{M}\p{N}\p{So}\p{Pd}\p{Po}-]+$/u.test(decodeURIComponent(part))) return;
    }
    const u = new URL(raw), h=u.hostname;
    if (u.href!==raw.replace(/[^\x00-\x7f]+/g,encodeURIComponent) || h.length>253 || !/\.[a-z]{2,24}$/.test(h) ||
        h.split('.').some(l=>!l || l.length>63 || l.startsWith('-') || l.endsWith('-') || l.startsWith('xn--')) ||
        /(?:^|\.)(?:localhost|local|localdomain|home|lan|corp|internal|intranet|arpa|invalid|test|example|onion|private|nip\.io|sslip\.io|localtest\.me|lvh\.me)$/.test(h) ||
        (typeof location !== 'undefined' && h===location.hostname)) return;
    return u;
  } catch { return; }
}

// Recognize only the public Google Fonts family API. The static subset origin
// is also disclosed before the click. Do not allow arbitrary query strings.
function googleSheet(url:string) {
  return /^https:\/\/fonts\.googleapis\.com\/css2?\?family=[a-z0-9+:,;@.\-]{1,200}(?:&display=(?:auto|block|swap|fallback|optional))?$/i.test(url)
    && (typeof location==='undefined'|| !['fonts.googleapis.com','fonts.gstatic.com'].includes(location.hostname));
}
function plan(css:string): Plan {
  const urls = new Map<string,Asset>(), hosts = new Set<string>();
  // The two fixed Google Fonts endpoints are disclosed together. A font
  // import must not push the final gallery out of the general origin budget.
  const origins=new Set<string>();
  let images=0, sheets=0, skipped=0, missingFont=false, missingImage=false;
  const source = css.slice(0,previewCssLimit).replace(/\/\*[\s\S]*?\*\//g,'');
  for (const m of source.matchAll(resources)) {
    const raw=m[1] || m[2], font=!!m[1];
    const google=font && googleSheet(raw);
    const u=google ? new URL(raw) : staticAssetUrl(raw);
    if (u && urls.has(u.href)) continue;
    if (!u || (!google && !origins.has(u.hostname) && origins.size>=maxOrigins) ||
        (font ? sheets>=maxSheets || (!google && !cssType.test(u.pathname)) : images>=maxImages || !imageType.test(u.pathname))) {
      skipped++;
      if (font) missingFont=true; else missingImage=true;
      continue;
    }
    if (font) sheets++;
    if (!google) origins.add(u.hostname);
    hosts.add(u.hostname);
    urls.set(u.href,{url:u.href,font,slot:font ? -1 : images++});
  }
  return {urls,hosts,skipped,missingFont,missingImage};
}
export function previewAssetHosts(css:string):string[] {
  const {urls,hosts}=plan(css);
  if ([...urls.keys()].some(googleSheet)) hosts.add('fonts.gstatic.com');
  return [...hosts];
}

type Budget = { left:number };
async function read(url:string, mime:RegExp, max:number, budget:Budget, signal:AbortSignal, onDenied?:()=>void, onUnavailable?:()=>void) {
  if (signal.aborted || budget.left<=0) return;
  let response: Response;
  try {
    response=await fetch(url,{ mode:'cors', credentials:'omit', redirect:'error', referrerPolicy:'no-referrer', signal });
  } catch (err) {
    // Only a failed fetch, never a rejected/malformed/oversized response
    // or interrupted body read, is eligible for display-only fallback.
    if (err instanceof TypeError || signal.aborted) onDenied?.();
    return;
  }
  // Only retry explicit transient gateway failures. Never retry a 4xx,
  // rejected MIME, oversized payload, a redirect, or a rate-limit response.
  if (onUnavailable && [502,503,504].includes(response.status) && !response.redirected &&
      response.type==='cors' && !response.headers.has('retry-after')) {
    await response.body?.cancel();
    onUnavailable();
    return;
  }
  const type=(response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  const length=Number(response.headers.get('content-length'));
  if (!response.ok || response.redirected || response.type!=='cors' || !mime.test(type) ||
      length>Math.min(max,budget.left) || !response.body) {
    await response.body?.cancel();
    return;
  }
  const reader=response.body.getReader();
  const chunks:Uint8Array[]=[];
  let bytes=0;
  try {
    for (;;) {
      const {value,done}=await reader.read();
      if (done) break;
      bytes+=value.byteLength;
      budget.left-=value.byteLength;
      if (signal.aborted || bytes>max || budget.left<0) { await reader.cancel(); return; }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  if (!bytes) return;
  const data=new Uint8Array(bytes);
  let offset=0;
  for (const chunk of chunks) { data.set(chunk,offset); offset+=chunk.length; }
  return {data,type};
}

function encode(data:Uint8Array) {
  let bytes='';
  for (let i=0;i<data.length;i+=8192) bytes+=String.fromCharCode(...data.subarray(i,i+8192));
  return btoa(bytes);
}
function validSize(w:number,h:number) {
  return w>0 && h>0 && w<=4096 && h<=4096 && w*h<=6*MiB;
}
// APNG retains a normal default image in its IDAT chunks. Drop only the
// animation controls and extra frames, leaving the original chunk CRCs intact.
export function pngPoster(data:Uint8Array) {
  if (data.length<32) return;
  const v=new DataView(data.buffer,data.byteOffset,data.byteLength);
  if (v.getUint32(0)!==0x89504e47 || v.getUint32(4)!==0x0d0a1a0a || v.getUint32(8)!==13 ||
      v.getUint32(12)!==0x49484452 || !validSize(v.getUint32(16),v.getUint32(20))) return;
  let poster:Uint8Array|undefined,offset=0,hasImage=false;
  for (let i=8;i+12<=data.length;) {
    const tag=v.getUint32(i+4),end=i+v.getUint32(i)+12;
    if (end>data.length) return;
    if (tag===0x6163544c || tag===0x6663544c || tag===0x66644154) { // acTL, fcTL, fdAT
      if (!poster) {
        poster=new Uint8Array(data.length);
        poster.set(data.subarray(0,i));
        offset=i;
      }
    } else if (poster) {
      poster.set(data.subarray(i,end),offset);
      offset+=end-i;
    }
    if (tag===0x49444154) hasImage=true;
    if (tag===0x49454e44) {
      if (end!==data.length || !hasImage) return;
      return poster ? poster.subarray(0,offset) : data;
    }
    i=end;
  }
}
export function staticImage(data:Uint8Array,type:string) {
  if (data.length<32) return false;
  if (type==='image/png') return pngPoster(data)===data;
  const v=new DataView(data.buffer,data.byteOffset,data.byteLength);
  if (type!=='image/jpeg' || v.getUint16(0)!==0xffd8 || v.getUint16(data.length-2)!==0xffd9) return false;
  for (let i=2;i+9<data.length && data[i]===255;) {
    const marker=data[i+1], size=v.getUint16(i+2);
    if (size<2 || i+2+size>data.length || marker===218) return false;
    if (marker===192 || marker===194) return size>=8 && validSize(v.getUint16(i+7),v.getUint16(i+5));
    i+=size+2;
  }
  return false;
}

// Decode only the default frame, never embed an animation in the example.
// Check dimensions before invoking the decoder as well as after decoding.
export function boundedFrame(data:Uint8Array,type:string) {
  const v=new DataView(data.buffer,data.byteOffset,data.byteLength);
  if (type==='image/gif') {
    if (data.length<24 || v.getUint32(0)!==0x47494638 || ![0x3761,0x3961].includes(v.getUint16(4))) return false;
    const w=v.getUint16(6,true),h=v.getUint16(8,true);
    if (!validSize(w,h)) return false;
    // Skip the optional global palette and bounded extension blocks before
    // the first image. Its rectangle must fit the logical screen.
    let i=13+(data[10]&128 ? 6<<(data[10]&7) : 0);
    while (data[i]===0x21) {
      i+=2;
      while (data[i]) i+=data[i]+1;
      i++;
    }
    if (i+10>data.length || data[i]!==0x2c) return false;
    const width=v.getUint16(i+5,true),height=v.getUint16(i+7,true);
    return width>0 && height>0 && v.getUint16(i+1,true)+width<=w && v.getUint16(i+3,true)+height<=h;
  }
  if (type!=='image/webp' || data.length<30 || v.getUint32(0)!==0x52494646 ||
      v.getUint32(4,true)+8!==data.length || v.getUint32(8)!==0x57454250 ||
      v.getUint32(16,true)+20>data.length) return false;
  switch (v.getUint32(12)) {
    case 0x56503858: // VP8X
      return validSize((v.getUint32(23,true)>>>8)+1,(v.getUint32(26,true)>>>8)+1);
    case 0x5650384c: // VP8L
      return data[20]===0x2f && validSize((v.getUint16(21,true)&0x3fff)+1,((v.getUint32(21,true)>>>14)&0x3fff)+1);
    case 0x56503820: // VP8
      return (v.getUint32(22)&0xffffff)===0x9d012a && validSize(v.getUint16(26,true)&0x3fff,v.getUint16(28,true)&0x3fff);
    default: return false;
  }
}

async function staticFrame(file:{data:Uint8Array;type:string},signal:AbortSignal) {
  if (signal.aborted || !boundedFrame(file.data,file.type)) return;
  const frame=await createImageBitmap(new Blob([Uint8Array.from(file.data)],{type:file.type}));
  try {
    if (signal.aborted || !validSize(frame.width,frame.height)) return;
    return compactImage(frame,frame.width,frame.height);
  } finally {frame.close();}
}

// Browser CSS variables have a token-size ceiling: an otherwise valid
// multi-megabyte PNG can disappear when var() substitutes the data URL.
// Rasterize only already validated, CORS-readable files to a compact local
// WebP. No third-party HTML, SVG, or remote pixels are drawn by this step.
async function previewImage(file:{data:Uint8Array;type:string},signal:AbortSignal) {
  if (file.data.length<=640*1024 || typeof document==='undefined')
    return 'url("data:'+file.type+';base64,'+encode(file.data)+'")';
  const img=new Image();
  const src=URL.createObjectURL(new Blob([Uint8Array.from(file.data)],{type:file.type}));
  const stop=()=>img.removeAttribute('src');
  signal.addEventListener('abort',stop,{once:true});
  try {
    img.src=src;
    await img.decode();
    if (!signal.aborted) return compactImage(img,img.naturalWidth,img.naturalHeight);
  } finally {
    signal.removeEventListener('abort',stop);stop();URL.revokeObjectURL(src);
  }
}
function compactImage(img:CanvasImageSource,width:number,height:number) {
  const canvas=document.createElement('canvas');
  try {
    const ctx=canvas.getContext('2d');
    if (!ctx) return;
    for (const side of [1440,960,640]) {
      const ratio=Math.min(1,side/Math.max(width,height));
      canvas.width=Math.max(1,Math.round(width*ratio));
      canvas.height=Math.max(1,Math.round(height*ratio));
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const uri=canvas.toDataURL('image/webp',.90);
      if (/^data:image\/(?:webp|png);base64,/.test(uri) && uri.length<950000) return 'url("'+uri+'")';
    }
  } finally {
    canvas.width=canvas.height=1;
  }
}

// Rank subsets against the fixed native chat example, never a live message.
// Give the visible first turn precedence over the rest of the scene.
const sample='江屿他把装着橘子汽水的纸袋搁在长椅上，抬头看了看海面。等灯塔再亮一次，就闭上眼睛。';
const letters=Array.from(new Set(sample+'为什么呀？你不会又把冰汽水往我脸上贴吧。他笑了从背后伸出手掌心躺着一枚小小的白色贝壳这次不捉弄你听听看里面有没有潮声好像真的有晚风吹过轻轻响了一声那就把这片海也带回家吧好呀那你呢远处的灯塔又亮了我的那一枚等你下次来的时候给我聊天角色选择预设发送消息ChTokensTime1234567890:'),
  c=>({cp:c.codePointAt(0)!,weight:sample.includes(c)?3:1}));
type Face = {url:string;family:string;range:string;score:number;style:string;weight:string;ttf:boolean};
export function fontCandidates(css:string, sheet:string) {
  const candidates=new Map<string,Face>();
  const google=googleSheet(sheet);
  if (!staticAssetUrl(sheet) && !google) return [];
  for (const m of css.matchAll(/@font-face\s*\{([^{}]{1,16384})\}/gi)) {
    const block=m[1];
    const family=/\bfont-family\s*:\s*["']?([\w \u3400-\u9fff-]{1,64})["']?\s*(?:;|$)/i.exec(block)?.[1]?.trim();
    const name=google ? /url\(\s*["']?(https:\/\/fonts\.gstatic\.com\/s\/[a-z0-9]+\/v[0-9]+\/[a-z0-9_-]{1,180}\.(?:woff2|ttf))["']?\s*\)/i.exec(block)?.[1] : /url\(\s*["']?(?:\.\/)?([a-z0-9_-]{1,100}\.woff2)["']?\s*\)/i.exec(block)?.[1];
    if (!family || !name || (google && !staticAssetUrl(name))) continue;
    const range=/\bunicode-range\s*:\s*([^;]+)/i.exec(block)?.[1].trim() || '';
    const spans=range ? range.split(',').map(s=>/^U\+([a-f\d]{1,6})(?:-([a-f\d]{1,6}))?$/i.exec(s.trim())) : [];
    if (spans.some(r=>!r)) continue;
    const score=letters.reduce((n,{cp,weight})=>n+(!spans.length || spans.some(r=>r && parseInt(r[1],16)<=cp && cp<=parseInt(r[2]||r[1],16)) ? weight : 0),0);
    if (!score) continue;
    const style=/\bfont-style\s*:\s*italic\s*(?:;|$)/i.test(block)?'italic':'normal';
    const weight=/\bfont-weight\s*:\s*([1-9]00(?: [1-9]00)?)\s*(?:;|$)/i.exec(block)?.[1] || '400';
    const ttf=google && name.endsWith('.ttf');
    // Some Google responses contain a complete TTF per weight instead of
    // WOFF2 subsets. Retain the closest regular weight of each style.
    const key=ttf ? family+':'+style+':'+range : name;
    const prev=candidates.get(key);
    if (prev && Math.abs(parseInt(prev.weight)-400)<=Math.abs(parseInt(weight)-400)) continue;
    candidates.set(key,{url:new URL(name,sheet).href,family,range,score,style,weight,ttf});
  }
  return [...candidates.values()].sort((a,b)=>b.score-a.score || Number(a.style==='italic')-Number(b.style==='italic')).slice(0,fontParts);
}

// Only for public Google Fonts subsets on the declared static origin.
// Reject collections, truncated tables and unbounded offsets before use.
export function validTrueType(data:Uint8Array) {
  if (data.length<12) return false;
  const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
  const count=view.getUint16(4), end=12+count*16;
  if (view.getUint32(0)!==0x00010000 || count<4 || count>128 || end>data.length) return false;
  const required=new Set([0x68656164,0x636d6170,0x676c7966,0x6d617870]); // head, cmap, glyf, maxp
  for (let i=12;i<end;i+=16) {
    const offset=view.getUint32(i+8),length=view.getUint32(i+12);
    if (offset<end || offset+length>data.length) return false;
    if (length) required.delete(view.getUint32(i));
  }
  return required.size===0;
}
export function validWoff2(data:Uint8Array) {
  if (data.length<48) return false;
  const v=new DataView(data.buffer,data.byteOffset,data.byteLength);
  return v.getUint32(0)===0x774f4632 && v.getUint32(8)===data.length && v.getUint32(16)>0 && v.getUint32(16)<=4*MiB;
}

export async function loadPreviewAssets(raw:string, signal:AbortSignal, displayedHosts?: readonly string[],
  mode:'viewer'|'thumbnail'='thumbnail') {
  const css=raw.slice(0,previewCssLimit);
  const p=plan(css), images=new Map<string,string>();
  const imageBudget={left:8*MiB}, fontBudget={left:2*MiB};
  const displayImages: {url:string; slot:number}[]=[];
  const loadedSheets=new Set<Asset>();
  let remainingParts=12;
  const control=new AbortController(), stop=()=>control.abort();
  if (signal.aborted) stop();
  signal.addEventListener('abort',stop,{once:true});
  // The viewer can already show the local sheet while a cold image host
  // connects. Keep batch timeouts and concurrency independent of that UI.
  const timer=setTimeout(stop,mode==='viewer' ? 35000 : 10000);
  // A font sheet can itself require several sequential subset downloads.
  // Never let font sheets occupy all three workers while art is waiting.
  // Round-robin image origins so one slow gallery cannot hide the others.
  const sheets:Asset[]=[], galleries=new Map<string,Asset[]>(), pictures:Asset[]=[];
  for (const a of p.urls.values()) {
    const host=new URL(a.url).hostname;
    if (displayedHosts && !displayedHosts.includes(host)) continue;
    if (a.font) { sheets.push(a); continue; }
    if (!galleries.has(host)) galleries.set(host,[]);
    galleries.get(host)!.push(a);
  }
  for (let i=0;i<maxImages;i++) {
    for (const gallery of galleries.values()) if (gallery[i]) pictures.push(gallery[i]);
  }
  // Reserve a fair share before the workers race. Previously the first
  // two sheets could exhaust all twelve slots, starving later families.
  const share=Math.min(fontParts,Math.floor(remainingParts/Math.max(1,sheets.length)));
  const sheetOrder=sheets.slice(),extra=new Map<Asset,Face[]>();
  const retry:Asset[]=[];
  function displayOnly(a:Asset) {
    if (!signal.aborted && !vectorType.test(a.url) && !frameType.test(a.url)) displayImages.push({url:a.url,slot:a.slot});
  }
  let fonts='';
  async function loadFaces(a:Asset,faces:Face[]) {
    remainingParts-=faces.length;
    for (const f of faces) {
      if (control.signal.aborted) break;
      try {
        const w=await read(f.url,f.ttf ? /^font\/ttf$/ : /^(?:font\/woff2|application\/(?:font-woff2|octet-stream))$/,256*1024,fontBudget,control.signal);
        if (!w || !(f.ttf ? validTrueType(w.data) : validWoff2(w.data))) continue;
        const format=f.ttf?'truetype':'woff2',mime=f.ttf?'ttf':'woff2';
        loadedSheets.add(a);
        fonts+='@font-face{font-family:"'+f.family+'";src:url(data:font/'+mime+';base64,'+encode(w.data)+') format("'+format+'");font-style:'+f.style+';font-weight:'+f.weight+';font-display:swap;'
          +(f.range?'unicode-range:'+f.range+';':'')+'}';
      } catch { /* A missing subset leaves system fallback glyphs. */ }
    }
  }
  async function worker(preferFont=false, retrying=false) {
    while (!control.signal.aborted) {
      const a=preferFont ? sheets.shift() ?? pictures.shift() : pictures.shift() ?? sheets.shift();
      if (!a) return;
      try {
        if (a.font) {
          const sheet=await read(a.url,/^text\/css$/,384*1024,fontBudget,control.signal);
          if (!sheet) continue;
          const faces=fontCandidates(new TextDecoder().decode(sheet.data),a.url)
            .filter(f=>!displayedHosts || displayedHosts.includes(new URL(f.url).hostname));
          if (faces.length>share) extra.set(a,faces.slice(share));
          await loadFaces(a,faces.slice(0,share));
        } else {
          // Vector files require readable bytes, even in the full viewer.
          // Never pass a remote SVG through a direct-display fallback.
          if (vectorType.test(a.url)) {
            const icon=await read(a.url,/^image\/svg\+xml$/,32768,imageBudget,control.signal);
            const png=icon && await rasterVector(icon.data,control.signal);
            if (png) images.set(a.url,'url("'+png+'")');
            continue;
          }
          if (frameType.test(a.url)) {
            const file=await read(a.url,/^image\/(?:gif|webp)$/,3*MiB,imageBudget,control.signal);
            const still=file && await staticFrame(file,control.signal);
            if (still) images.set(a.url,still);
            continue;
          }
          const file=await read(a.url,/^image\/(?:png|jpeg)$/,3*MiB,imageBudget,control.signal,
            ()=>displayOnly(a),retrying ? undefined : ()=>retry.push(a));
          if (!file) continue;
          const data=file.type==='image/png' ? pngPoster(file.data) : staticImage(file.data,file.type) ? file.data : undefined;
          if (data) {
            const image=await previewImage({data,type:file.type},control.signal);
            if (image) images.set(a.url,image);
          }
        }
      } catch { /* Skip an interrupted response. */ }
    }
  }
  try {
    const workers=[worker(),worker(),worker(true)];
    if (mode==='viewer' && pictures.length) workers.push(worker(),worker());
    await Promise.all(workers);
    if (retry.length && !control.signal.aborted) {
      await new Promise<void>(resolve=>{
        const finish=()=>{clearTimeout(wait);control.signal.removeEventListener('abort',finish);resolve();};
        const wait=setTimeout(finish,400);
        control.signal.addEventListener('abort',finish,{once:true});
      });
      if (!control.signal.aborted) {
        pictures.push(...retry);
        await Promise.all([worker(false,true),worker(false,true),worker(false,true)]);
      }
    }
    // Redistribute unused slots in stylesheet order, not response order.
    for (const a of sheetOrder) {
      if (remainingParts<=0 || control.signal.aborted) break;
      const spare=extra.get(a);
      if (spare) await loadFaces(a,spare.slice(0,remainingParts));
    }
    // The shared fetch deadline may expire before a queued image even gets
    // a turn. The isolated viewer can still display it, unlike the canvas.
    if (control.signal.aborted && !signal.aborted) pictures.forEach(displayOnly);
  }
  finally { clearTimeout(timer); signal.removeEventListener('abort',stop); }
  const tasksForPlan=Array.from(p.urls.values());
  const loaded=images.size+loadedSheets.size;
  const vars:string[]=[];
  for (const [url,value] of images) vars.push('--stn-preview-img-'+p.urls.get(url)!.slot+':'+value);
  const fallback=new Set(displayImages.map(({url})=>url));
  return {
    displayImages,
    css:css.replace(resources,(_,imported:string,url:string)=>{
      if (imported) return '';
      const entry=p.urls.get(staticAssetUrl(url)?.href ?? '');
      if (!entry || (!images.has(entry.url) && !fallback.has(entry.url))) return 'none';
      return 'var(--stn-preview-img-'+entry.slot+(fallback.has(entry.url)?',none':'')+')';
    }),
    fonts:fonts+(vars.length?':root{'+vars.join(';')+'}':''),
    loaded, skipped:p.skipped+p.urls.size-loaded,
    missingFont:p.missingFont || tasksForPlan.filter(a=>a.font).length>loadedSheets.size,
    missingImage:p.missingImage || tasksForPlan.some(a=>!a.font && !images.has(a.url)),
    imageCount:images.size,
  };
}
