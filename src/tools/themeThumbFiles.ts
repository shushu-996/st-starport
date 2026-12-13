// Generated sample previews only. The Tavern serves /user/files relative to
// the authenticated account; never list its directory or follow returned URLs.
import {ctx} from '../st/st';

export type Saved = {image:Blob; partial?:boolean; artwork?:number};
type Session = {owner:string; valid:()=>boolean};
const prefix='/user/files/', max=36*1024;
const options = {mode:'same-origin', credentials:'same-origin', cache:'no-store', redirect:'error', referrerPolicy:'no-referrer'} as const;
async function digest(text:string) {
  const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes).slice(0,16),b=>b.toString(16).padStart(2,'0')).join('');
}
export async function fileRef(owner:string, source:unknown, name:string, revision:string) {
  const [,kind,account]=JSON.parse(owner);
  const id=await digest(JSON.stringify([kind,account,source,name]));
  return {name:'stn-theme-thumb-v1-'+id+'.json',id,rev:await digest(revision)};
}
type Ref = Awaited<ReturnType<typeof fileRef>>;
function available(s:Session) {
  return s.valid() && typeof ctx().getRequestHeaders==='function' && !!globalThis.crypto?.subtle;
}
async function check(s:Session,signal:AbortSignal) {
  if (!available(s)) throw Error();
  const [,kind,account]=JSON.parse(s.owner);
  if (kind!=='account' || ((window as any).__TAURITAVERN__?.abiVersion===2 && !ctx().accountsEnabled)) return;
  // Cookies may have changed in another tab since the page booted.
  const res=await fetch('/api/users/me',{...options,signal});
  if (!res.ok || res.redirected || (await res.json())?.handle!==account || !available(s)) throw Error();
}
async function post(path:string,body:object,s:Session,signal:AbortSignal) {
  if (!available(s)) throw Error();
  const res=await fetch(path,{...options,signal,method:'POST',headers:ctx().getRequestHeaders(),body:JSON.stringify(body)});
  if (!res.ok || res.redirected || !s.valid()) throw Error();
  return await res.json();
}

// Only accept the small, static format produced by the sample canvas. This
// applies to legacy IndexedDB migration as well as reading a Tavern file.
export function validThumb(bytes:Uint8Array,mime:string) {
  if (bytes.length<32 || bytes.length>max) return false;
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if (mime==='image/png') {
    if (v.getUint32(0)!==0x89504e47 || v.getUint32(4)!==0x0d0a1a0a || v.getUint32(12)!==0x49484452 ||
        v.getUint32(16)!==150 || v.getUint32(20)!==360) return false;
    for (let i=8;i+12<=bytes.length;) {
      const type=v.getUint32(i+4);
      if (type===0x6163544c) return false;
      i+=v.getUint32(i)+12;
      if (type===0x49454e44) return i===bytes.length;
    }
    return false;
  }
  if (mime!=='image/webp' || v.getUint32(0)!==0x52494646 || v.getUint32(4,true)+8!==bytes.length ||
      v.getUint32(8)!==0x57454250) return false;
  const format=v.getUint32(12);
  if (format===0x56503820) return v.getUint16(26,true)===150 && v.getUint16(28,true)===360;
  if (format===0x56503858) return !(bytes[20]&2) && (v.getUint32(24,true)&0xffffff)===149 && (v.getUint32(27,true)&0xffffff)===359;
  if (format===0x5650384c) return (v.getUint32(21,true)&0xfffffff)===(149+(359<<14));
  return false;
}

// Collapse simultaneous visible cache misses into one verify. A negative
// result never triggers a GET; scroll/reopen can discover a later upload.
type Probe={ref:Ref; s:Session; resolve:(found:boolean|null)=>void};
let batch:Probe[]=[];
async function flush() {
  const items=batch.splice(0,48);
  if (batch.length) setTimeout(flush,25);
  const live=items.filter(p=>p.s.valid());
  const s=live[0]?.s;
  let verified:Record<string,unknown>={};
  try {
    if (!s) return;
    const signal=AbortSignal.timeout(4500);
    await check(s,signal);
    const urls=[...new Set(live.filter(p=>p.s.owner===s.owner).map(p=>prefix+p.ref.name))];
    verified=await post('/api/files/verify',{urls},s,signal);
  } catch { /* optional store unavailable */ }
  finally {
    for (const p of items) {
      const value=verified?.[prefix+p.ref.name];
      p.resolve(p.s.owner===s?.owner && p.s.valid() && typeof value==='boolean' ? value : null);
    }
  }
}
function exists(ref:Ref,s:Session) {
  return new Promise<boolean|null>(resolve=>{
    batch.push({ref,s,resolve});
    if (batch.length===1) setTimeout(flush,25);
  });
}
let active=0;
const waiting:Array<()=>void>=[];
async function limited<T>(task:()=>Promise<T>) {
  if (active>=2) await new Promise<void>(resolve=>waiting.push(resolve));
  else active++;
  try { return await task(); }
  finally { const next=waiting.shift(); if (next) next(); else active--; }
}
async function boundedJson(res:Response) {
  const limit=52*1024;
  if (!res.ok || res.redirected || Number(res.headers.get('content-length'))>limit || !res.body) throw Error();
  const reader=res.body.getReader(), decoder=new TextDecoder();
  let total=0,text='';
  for (;;) {
    const {done,value}=await reader.read();
    if (done) break;
    if ((total+=value.length)>limit) { void reader.cancel(); throw Error(); }
    text+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(text+decoder.decode());
}
export async function readThumbFile(s:Session,source:unknown,name:string,rev:string):Promise<Saved|undefined|null> {
  try {
    if (!available(s)) return null;
    const ref=await fileRef(s.owner,source,name,rev);
    const found=await exists(ref,s);
    if (!found) return found===false ? undefined : null;
    return await limited(async()=>{
      if (!s.valid()) return null;
      const data=await boundedJson(await fetch(prefix+ref.name,{...options,signal:AbortSignal.timeout(4500)}));
      if (!s.valid() || data?.id!==ref.id) return null;
      if (data.rev!==ref.rev) return;
      if (typeof data.data!=='string' ||
          data.data.length>max*4/3 || typeof data.partial!=='boolean') return null;
      const bytes=Uint8Array.from(atob(data.data),c=>c.charCodeAt(0));
      if (!validThumb(bytes,data.type)) return null;
      return {image:new Blob([bytes],{type:data.type}),partial:data.partial,
        artwork:Number.isInteger(data.artwork) && data.artwork>=0 && data.artwork<=32 ? data.artwork : 0};
    });
  } catch { return null; }
}
export async function saveThumbFile(s:Session,source:unknown,name:string,rev:string,row:Saved,parent:AbortSignal) {
  if (!available(s) || !row.image.size || row.image.size>max || parent.aborted) return false;
  const control=new AbortController(), stop=()=>control.abort();
  parent.addEventListener('abort',stop,{once:true});
  const timer=setTimeout(stop,5500);
  try {
    const ref=await fileRef(s.owner,source,name,rev);
    const bytes=new Uint8Array(await row.image.arrayBuffer());
    if (!validThumb(bytes,row.image.type)) return false;
    let binary='';
    for (let i=0;i<bytes.length;i+=4096) binary+=String.fromCharCode(...bytes.subarray(i,i+4096));
    const item={id:ref.id,rev:ref.rev,type:row.image.type,partial:!!row.partial,artwork:row.artwork||0,data:btoa(binary)};
    await check(s,control.signal);
    const response=await post('/api/files/upload',{name:ref.name,data:btoa(JSON.stringify(item))},s,control.signal);
    return s.valid() && (response?.path===prefix+ref.name || response?.path==='user/files/'+ref.name);
  } catch { return false; }
  finally { clearTimeout(timer); parent.removeEventListener('abort',stop); }
}
