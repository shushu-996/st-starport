// Deliberately separate from the theme list, batch renderer and host networking.
// This is a browser CORS fetch, never a native HTTP bridge or server proxy.
import { rasterVector } from './ornaments';
import { previewCssLimit } from '../ThemePreviewCss';

const MiB = 1024 * 1024;
export const maxImages = 24;
const maxOrigins = 3, fontParts = 6, maxSheets = 4;
const vectorType = /\.svg$/i;
const imageType = /\.(?:png|jpe?g|svg)$/i;
const cssType = /\.css$/i;
type Asset = { url:string; font:boolean; slot:number };
type Plan = { urls:Map<string,Asset>; hosts:Set<string>; skipped:number; missingFont:boolean; missingImage:boolean };
const resources = /@import\s+(?:url\(\s*)?["']?(https:\/\/[^\s"')]{1,512})["']?\s*\)?\s*;|url\(\s*["']?(https:\/\/[^\s"')]{1,512})["']?\s*\)/gi;

export function staticAssetUrl(raw:string): URL | undefined {
  // No queries/fragments, auth, custom ports, escaped separators, noncanonical
  // addresses, dot segments, single-label/internal names or local origins.
  if (raw.length>512 || !/^https:\/\/[a-z0-9.-]+\/(?:[a-z0-9_@+.-]+\/)*[a-z0-9_+.-]+$/i.test(raw)) return;
  try {
    const u = new URL(raw), h=u.hostname;
    if (u.href !== raw || h.length>253 || !/\.[a-z]{2,24}$/.test(h) ||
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
  let images=0, sheets=0, skipped=0, missingFont=false, missingImage=false;
  const source = css.slice(0,previewCssLimit).replace(/\/\*[\s\S]*?\*\//g,'');
  for (const m of source.matchAll(resources)) {
    const raw=m[1] || m[2], font=!!m[1];
    if (urls.has(raw)) continue;
    const google=font && googleSheet(raw);
    const u=google ? new URL(raw) : staticAssetUrl(raw);
    if (!u || (!hosts.has(u.hostname) && hosts.size>=maxOrigins) ||
        (font ? sheets>=maxSheets || (!google && !cssType.test(u.pathname)) : images>=maxImages || !imageType.test(u.pathname))) {
      skipped++;
      if (font) missingFont=true; else missingImage=true;
      continue;
    }
    if (font) sheets++;
    hosts.add(u.hostname);
    urls.set(raw,{url:raw,font,slot:font ? -1 : images++});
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
export function staticImage(data:Uint8Array,type:string) {
  if (data.length<32) return false;
  const v=new DataView(data.buffer,data.byteOffset,data.byteLength);
  if (type==='image/png') {
    if (v.getUint32(0)!==0x89504e47 || v.getUint32(4)!==0x0d0a1a0a || v.getUint32(8)!==13 ||
      v.getUint32(12)!==0x49484452 || !validSize(v.getUint32(16),v.getUint32(20))) return false;
    for (let i=8;i+12<=data.length;) {
      const tag=v.getUint32(i+4);
      if (tag===0x6163544c) return false; // animated PNG
      i+=v.getUint32(i)+12;
      if (tag===0x49454e44) return i===data.length;
    }
    return false;
  }
  if (type!=='image/jpeg' || v.getUint16(0)!==0xffd8 || v.getUint16(data.length-2)!==0xffd9) return false;
  for (let i=2;i+9<data.length && data[i]===255;) {
    const marker=data[i+1], size=v.getUint16(i+2);
    if (size<2 || i+2+size>data.length || marker===218) return false;
    if (marker===192 || marker===194) return size>=8 && validSize(v.getUint16(i+7),v.getUint16(i+5));
    i+=size+2;
  }
  return false;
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
  const canvas=document.createElement('canvas');
  try {
    img.src=src;
    await img.decode();
    const ctx=canvas.getContext('2d');
    if (!ctx || signal.aborted) return;
    for (const side of [1440,960,640]) {
      const ratio=Math.min(1,side/Math.max(img.naturalWidth,img.naturalHeight));
      canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));
      canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const uri=canvas.toDataURL('image/webp',.90);
      if (/^data:image\/(?:webp|png);base64,/.test(uri) && uri.length<950000) return 'url("'+uri+'")';
    }
  } finally {
    canvas.width=canvas.height=1;
    signal.removeEventListener('abort',stop);stop();URL.revokeObjectURL(src);
  }
}

// Imported CSS is never injected. Reconstruct regular WOFF2 faces only, with
// same-directory filenames. Pick the ranges covering the most sample text.
const letters=Array.from(new Set('江屿你今天夜里纸袋风吹过为什么海面时间我听见了一个不会聊天角色选择预设发送消息的有是不就在着这来好吗1234567890')).map(c=>c.codePointAt(0)!);
export function fontCandidates(css:string, sheet:string) {
  const candidates=new Map<string,{url:string; family:string; range:string; score:number}>();
  const google=googleSheet(sheet);
  if (!staticAssetUrl(sheet) && !google) return [];
  for (const m of css.matchAll(/@font-face\s*\{([^{}]{1,16384})\}/gi)) {
    const block=m[1];
    const family=/\bfont-family\s*:\s*["']?([\w \u3400-\u9fff-]{1,64})["']?\s*(?:;|$)/i.exec(block)?.[1]?.trim();
    const name=google ? /url\(\s*["']?(https:\/\/fonts\.gstatic\.com\/s\/[a-z0-9]+\/v[0-9]+\/[a-z0-9_-]{1,180}\.woff2)["']?\s*\)/i.exec(block)?.[1] : /url\(\s*["']?(?:\.\/)?([a-z0-9_-]{1,100}\.woff2)["']?\s*\)/i.exec(block)?.[1];
    if (!family || !name || (google && !staticAssetUrl(name))) continue;
    const range=/\bunicode-range\s*:\s*([^;]+)/i.exec(block)?.[1].trim() || '';
    const spans=range ? range.split(',').map(s=>/^U\+([a-f\d]{1,6})(?:-([a-f\d]{1,6}))?$/i.exec(s.trim())) : [];
    if (spans.some(r=>!r)) continue;
    const score=letters.filter(cp=>!spans.length || spans.some(r=>r && parseInt(r[1],16)<=cp && cp<=parseInt(r[2]||r[1],16))).length;
    if (score) candidates.set(name,{url:new URL(name,sheet).href,family,range,score});
  }
  return [...candidates.values()].sort((a,b)=>b.score-a.score).slice(0,fontParts);
}
export function validWoff2(data:Uint8Array) {
  if (data.length<48) return false;
  const v=new DataView(data.buffer,data.byteOffset,data.byteLength);
  return v.getUint32(0)===0x774f4632 && v.getUint32(8)===data.length && v.getUint32(16)>0 && v.getUint32(16)<=4*MiB;
}

export async function loadPreviewAssets(raw:string, signal:AbortSignal, displayedHosts?: readonly string[]) {
  const css=raw.slice(0,previewCssLimit);
  const p=plan(css), images=new Map<string,string>();
  const imageBudget={left:8*MiB}, fontBudget={left:2*MiB};
  const displayImages: {url:string; slot:number}[]=[];
  let loadedSheets=0, remainingParts=12;
  const control=new AbortController(), stop=()=>control.abort();
  if (signal.aborted) stop();
  signal.addEventListener('abort',stop,{once:true});
  const timer=setTimeout(stop,10000);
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
  const retry:Asset[]=[];
  function displayOnly(a:Asset) {
    if (!signal.aborted && !vectorType.test(a.url)) displayImages.push({url:a.url,slot:a.slot});
  }
  let fonts='';
  async function worker(preferFont=false, retrying=false) {
    while (!control.signal.aborted) {
      const a=preferFont ? sheets.shift() ?? pictures.shift() : pictures.shift() ?? sheets.shift();
      if (!a) return;
      try {
        if (a.font) {
          const sheet=await read(a.url,/^text\/css$/,384*1024,fontBudget,control.signal);
          if (!sheet) continue;
          let used=false;
          for (const f of fontCandidates(new TextDecoder().decode(sheet.data),a.url)) {
            if (control.signal.aborted || remainingParts<=0) break;
            if (displayedHosts && !displayedHosts.includes(new URL(f.url).hostname)) continue;
            remainingParts--;
            try {
              const w=await read(f.url,/^(?:font\/woff2|application\/(?:font-woff2|octet-stream))$/,256*1024,fontBudget,control.signal);
              if (!w || !validWoff2(w.data)) continue;
              if (!used) {loadedSheets++;used=true;}
              fonts+='@font-face{font-family:"'+f.family+'";src:url(data:font/woff2;base64,'+encode(w.data)+') format("woff2");font-display:swap;'
                +(f.range?'unicode-range:'+f.range+';':'')+'}';
            } catch { /* A missing subset leaves system fallback glyphs. */ }
          }
        } else {
          // Vector files require readable bytes, even in the full viewer.
          // Never pass a remote SVG through a direct-display fallback.
          if (vectorType.test(a.url)) {
            const icon=await read(a.url,/^image\/svg\+xml$/,32768,imageBudget,control.signal);
            const png=icon && await rasterVector(icon.data,control.signal);
            if (png) images.set(a.url,'url("'+png+'")');
            continue;
          }
          const file=await read(a.url,/^image\/(?:png|jpeg)$/,3*MiB,imageBudget,control.signal,
            ()=>displayOnly(a),retrying ? undefined : ()=>retry.push(a));
          if (file && staticImage(file.data,file.type)) {
            const image=await previewImage(file,control.signal);
            if (image) images.set(a.url,image);
          }
        }
      } catch { /* Skip an interrupted response. */ }
    }
  }
  try {
    await Promise.all([worker(),worker(),worker(true)]);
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
    // The shared fetch deadline may expire before a queued image even gets
    // a turn. The isolated viewer can still display it, unlike the canvas.
    if (control.signal.aborted && !signal.aborted) pictures.forEach(displayOnly);
  }
  finally { clearTimeout(timer); signal.removeEventListener('abort',stop); }
  const tasksForPlan=Array.from(p.urls.values());
  const loaded=images.size+loadedSheets;
  const vars:string[]=[];
  for (const [url,value] of images) vars.push('--stn-preview-img-'+p.urls.get(url)!.slot+':'+value);
  const fallback=new Set(displayImages.map(({url})=>url));
  return {
    displayImages,
    css:css.replace(resources,(_,imported:string,url:string)=>{
      if (imported) return '';
      const entry=p.urls.get(url);
      if (!entry || (!images.has(url) && !fallback.has(url))) return 'none';
      return 'var(--stn-preview-img-'+entry.slot+(fallback.has(url)?',none':'')+')';
    }),
    fonts:fonts+(vars.length?':root{'+vars.join(';')+'}':''),
    loaded, skipped:p.skipped+p.urls.size-loaded,
    missingFont:p.missingFont || tasksForPlan.filter(a=>a.font).length>loadedSheets,
    missingImage:p.missingImage || tasksForPlan.some(a=>!a.font && !images.has(a.url)),
    imageCount:images.size,
  };
}
