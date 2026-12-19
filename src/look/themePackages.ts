const channel = typeof __TEST_PAPERS__ !== 'undefined' && Array.isArray(__TEST_PAPERS__) && __TEST_PAPERS__.length ? 'test' : 'main';
export const base='https://raw.githubusercontent.com/shushu-996/starport-themes/'+channel+'/';
export const mirror='https://cdn.jsdelivr.net/gh/shushu-996/starport-themes@'+channel+'/';
export interface Pack {version?:string;changelog?:string;previous?:string[];variant:string;file:string;bytes:number;installed:number;sha256:string;cssSha256:string}
export const PAPER_VERSION = 2;
export interface Listing {paper?:boolean;paperId?:string;description?:string;requiresPaperVersion?:number;id:string;name:string;requiresThreeColumns:boolean;previews:string[];variants:Pack[]}
const safeFile=(s:string,ext:string)=>typeof s==='string' && /^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.[a-z]+$/.test(s) && s.endsWith('.'+ext);
const maxSize=8*1024*1024;
export function parseShop(data:unknown):Listing[]{
 if(!Array.isArray(data)||data.length>200)throw Error('目录格式不支持');
 const seen=new Set<string>();
 return data.map((t:Listing)=>{
  if(!t||typeof t.id!=='string'||!/^[-a-z0-9]+$/.test(t.id)||seen.has(t.id)||typeof t.name!=='string'||!t.name.trim()||t.name.length>60||
   typeof t.requiresThreeColumns!=='boolean'||!Array.isArray(t.previews)||t.previews.length>6||!t.previews.every(x=>safeFile(x,'webp'))||
   !Array.isArray(t.variants)||!t.variants.length||t.variants.length>2||new Set(t.variants.map(v=>v.variant)).size!==t.variants.length||
   !t.variants.every(v=>['轻量版','清晰版'].includes(v.variant)&&safeFile(v.file,'stheme')&&[v.sha256,v.cssSha256].every(x=>/^[a-f0-9]{64}$/.test(x))&&[v.bytes,v.installed].every(x=>Number.isSafeInteger(x)&&x>0&&x<=maxSize)))throw Error('主题目录不完整，请稍后刷新');
  if ((t.paper!==undefined && typeof t.paper!=='boolean') ||
      (t.paperId!==undefined && (typeof t.paperId!=='string' || !/^[a-z][a-z0-9-]{0,47}$/.test(t.paperId))) ||
      (t.description!==undefined && (typeof t.description!=='string' || t.description.length>500)) ||
      (t.requiresPaperVersion!==undefined && (!Number.isSafeInteger(t.requiresPaperVersion) || t.requiresPaperVersion<1)))
    throw Error('主题适配信息无效');
  for(const v of t.variants){
   if((v.version!==undefined&&(typeof v.version!=='string'||!/^\d{1,6}(?:\.\d{1,6}){0,3}$/.test(v.version)))||
      (v.changelog!==undefined&&(typeof v.changelog!=='string'||v.changelog.length>2000))||
      (v.previous!==undefined&&(!Array.isArray(v.previous)||v.previous.length>500||!v.previous.every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)))))throw Error('主题版本信息无效');
  }
  seen.add(t.id);
  return t;
 });
}
async function limited(stream:ReadableStream<Uint8Array>|null,limit:number,progress?:(received:number)=>void){
 if(!stream)throw Error('未收到主题数据');
 const reader=stream.getReader(),chunks:Uint8Array[]=[];let size=0;
 for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();throw Error('主题数据超过大小限制')}chunks.push(value);progress?.(size)}
 const out=new Uint8Array(size);let at=0;for(const c of chunks){out.set(c,at);at+=c.length}return out;
}
type DownloadNotice = (message:string)=>void;

// Race only slow transfers. Each source supplies a complete, independently
// verified package. Never stitch together bytes from different revisions.
async function downloadPackage(v:Pack,notice?:DownloadNotice){
 const path=v.file+'?rev='+v.sha256;
 const controller=new AbortController();
 let startFallback!:()=>void;
 const fallback=new Promise<void>(resolve=>{startFallback=resolve});
 let received=0,lastByte=Date.now(),windowStart=lastByte,windowBytes=0;
 let racing=false,shown=-1,lastUpdate=0;
 const report=(bytes:number)=>{
  const percent=Math.min(99,Math.floor(100*bytes/v.bytes));
  if(percent<=shown||Date.now()-lastUpdate<200)return;
  lastUpdate=Date.now();shown=percent;
  notice?.('正在下载 '+percent+'%'+(racing?' · 已尝试另一下载源':''));
 };
 const watch=setInterval(()=>{
  const now=Date.now(),elapsed=now-windowStart;
  if(now-lastByte>=3000){startFallback();return}
  if(elapsed<4000)return;
  const rate=(received-windowBytes)*1000/elapsed;
  if(rate<128*1024 && v.bytes-received>rate*2)startFallback();
  windowStart=now;windowBytes=received;
 },500);
 const timeout=setTimeout(()=>controller.abort(),90000);
 async function attempt(origin:string){
  const res=await fetch(origin+path,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
    redirect:'error',signal:controller.signal});
  if(!res.ok)throw Error('下载源暂时不可用');
  const bytes=await limited(res.body,v.bytes,n=>{
   if(controller.signal.aborted)return;
   if(origin===mirror){received=n;lastByte=Date.now()}
   report(n);
  });
  if(origin===mirror)clearInterval(watch);
  return unpackTheme(v,bytes);
 }
 try{
  const first=attempt(mirror).catch(err=>{startFallback();throw err});
  const second=fallback.then(()=>{
   clearInterval(watch);
   racing=true;
   notice?.('正在尝试另一下载源…');
   return attempt(base);
  });
  return await Promise.any([first,second]);
 }catch(e){
  if(e instanceof AggregateError){
   const invalid=e.errors.find(err=>err instanceof Error&&/校验|素材|格式|大小限制/.test(err.message));
   if(invalid)throw invalid;
  }
  throw Error('两个下载源均未能完成下载，请检查网络后重试。');
 }finally{
  clearInterval(watch);clearTimeout(timeout);controller.abort();
 }
}
// Test channel only. Ship the catalogue, load the separate payload on confirmation.
declare const __TEST_PAPERS__: unknown;
export const testPapers = typeof __TEST_PAPERS__ === 'undefined' ? [] : parseShop(__TEST_PAPERS__);
const moduleUrl = import.meta.url;
function localFile(file:string) {
 return new URL('../test-themes/'+file,moduleUrl).href;
}
export function previewUrl(file:string,backup:boolean,listing?:Listing){
 const local=listing ? testPapers.includes(listing) : testPapers.some(t=>t.previews.includes(file));
 return local ? localFile(file) : (backup?mirror:base)+file;
}
// Public metadata only. The cache is for rendering, never the authority for a download.
const cacheKey='st-starport.shop.v1.'+channel;
const catalogueLimit=512*1024;
let latest:Listing[]|undefined;
let pending:Promise<Listing[]>|undefined;
export function cachedShop():Listing[]{
 if(latest)return latest;
 try{
  const raw=localStorage.getItem(cacheKey);
  if(raw&&raw.length<=catalogueLimit)latest=parseShop(JSON.parse(raw));
 }catch{/* Disabled storage or a damaged entry must not block the shop. */}
 return latest??[];
}
export function shopListings(remote:Listing[],offline=false){
 // Keep the original objects so previews and downloads use the same source.
 const listings=new Map(testPapers.map(t=>[t.id,t]));
 for(const item of remote){
  const bundled=listings.get(item.id);
  if(bundled && (offline || bundled.variants.some(local=>{
   const version=item.variants.find(v=>v.variant===local.variant)?.version;
   return local.version && (!version || version.localeCompare(local.version,'en',{numeric:true})<0);
  })))continue;
  listings.set(item.id,item);
 }
 return [...listings.values()];
}
const contents='https://api.github.com/repos/shushu-996/starport-themes/contents/catalog.json?ref='+channel;
async function catalogueAt(url:string){
 const res=await fetch(url,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',
  headers:url===contents?{Accept:'application/vnd.github.raw+json'}:undefined,signal:AbortSignal.timeout(5500)});
 if(!res.ok)throw Error('目录不可用');
 return parseShop(JSON.parse(new TextDecoder().decode(await limited(res.body,catalogueLimit))));
}
function newer(a:Pack,b:Pack){
 return !!a.version&&(!b.version||a.version.localeCompare(b.version,'en',{numeric:true})>0);
}
// Only validated live entries can authorize downloads. Keep both variants independent.
function reconcile(primary:Listing[],other:Listing[]){
 return primary.map(t=>{
  const alt=other.find(x=>x.id===t.id&&x.name===t.name&&x.paperId===t.paperId);
  if(!alt)return t;
  const variants=t.variants.map(v=>{
   const next=alt.variants.find(x=>x.variant===v.variant);
   return next&&newer(next,v)?next:v;
  });
  if(variants.every((v,i)=>v===t.variants[i]))return t;
  return {...alt,variants,requiresThreeColumns:t.requiresThreeColumns||alt.requiresThreeColumns,
   requiresPaperVersion:Math.max(t.requiresPaperVersion??1,alt.requiresPaperVersion??1)};
 });
}
async function fetchCatalogue(manual:boolean){
 const path='catalog.json?refresh='+Date.now();
 const raw=catalogueAt(base+path).catch(()=>null);
 const cdn=catalogueAt(mirror+path).catch(()=>null);
 // Start the direct request early on slow mobile connections, without
 // charging every background check against the GitHub API quota.
 const slow=new Promise<null>(resolve=>setTimeout(()=>resolve(null),1000));
 const direct=manual||!await Promise.race([raw,slow]);
 const [primary,backup,api]=await Promise.all([raw,cdn,direct?catalogueAt(contents).catch(()=>null):null]);
 const first=api??primary??backup;
 if(!first)throw Error('无法读取主题目录');
 let entries=first;
 for(const remote of [primary,backup])if(remote&&remote!==first)entries=reconcile(entries,remote);
 // A stale mirror cannot turn a previously seen update into a downgrade.
 // Never install from localStorage. Recheck the live origin before falling back.
 const behind=(list:Listing[])=>cachedShop().some(old=>{
  const current=list.find(t=>t.id===old.id);
  return current&&old.variants.some(v=>current.variants.some(x=>x.variant===v.variant&&newer(v,x)));
 });
 if(behind(entries)&&!direct){
  const fresh=await catalogueAt(contents).catch(()=>null);
  if(fresh)entries=reconcile(fresh,entries);
 }
 if(behind(entries))throw Error('目录尚未同步');
 latest=entries;
 try{localStorage.setItem(cacheKey,JSON.stringify(entries))}catch{/* Keep the session copy if storage is full. */}
 return entries;
}
export function getShop(manual=false):Promise<Listing[]>{
 // Manual checks must not silently reuse a background result.
 if(manual&&pending)return pending.catch(()=>undefined).then(()=>getShop(true));
 return pending??=fetchCatalogue(manual).finally(()=>{pending=undefined});
}
export async function digest(bytes:Uint8Array){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(bytes))),x=>x.toString(16).padStart(2,'0')).join('');
}
// Font files only. No remote stylesheet, unversioned URL, query or arbitrary CDN path.
const wenkaiFile = /url\(\s*(["']?)https:\/\/cdn\.jsdelivr\.net\/npm\/lxgw-wenkai-lite-webfont@1\.7\.0\/files\/lxgwwenkailite-regular-subset-(?:[456]|2[1-9]|[3-8]\d|9[01]|9[7-9]|1[01]\d)\.woff2\1\s*\)/g;
const zhuqueFile = /url\(\s*(["']?)https:\/\/fontsapi\.zeoseven\.com\/7\/main\/[0-9a-f]{16}\.woff2\1\s*\)/g;
export function hasExternalStyle(css:string){
 const checked=css.replace(/@font-face\s*\{[^{}]*\}/gi,face=>face.replace(wenkaiFile,'').replace(zhuqueFile,''));
 return /@import\b|url\(\s*["']?(?:https?:|\/\/)/i.test(checked);
}
export async function unpackTheme(v:Pack,bytes:Uint8Array){
 if(bytes.length!==v.bytes||await digest(bytes)!==v.sha256)throw Error('下载校验失败，未安装');
 const raw=await limited(new Blob([new Uint8Array(bytes)]).stream().pipeThrough(new DecompressionStream('gzip')),maxSize);
 const data=JSON.parse(new TextDecoder().decode(raw));
 if(data.format!=='starport-css-1'||typeof data.template!=='string'||!data.assets)throw Error('不支持的主题格式');
 let size=data.template.length;
 const css:string=data.template.replace(/@@asset:(\w+)@@/g,(_:string,k:string)=>{
  const blob=data.assets[k];if(typeof blob!=='string'||(size+=blob.length+23)>maxSize)throw Error('素材异常');return 'data:image/webp;base64,'+blob;
 });
 if(css.includes('@@asset:')||hasExternalStyle(css)||await digest(new TextEncoder().encode(css))!==v.cssSha256)throw Error('样式校验失败，未安装');
 return css;
}
export async function getPackage(v:Pack,notice?:DownloadNotice){
 const local=testPapers.flatMap(t=>t.variants).find(x=>x.sha256===v.sha256&&x.cssSha256===v.cssSha256);
 if(local){
  try{
   const res=await fetch(localFile(local.file)+'?rev='+v.sha256,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000)});
   if(!res.ok)throw Error('测试主题文件未找到，请检查插件是否完整更新');
   return await unpackTheme(v,await limited(res.body,v.bytes));
  }catch(e){if(local===v)throw e}
 }
 return downloadPackage(v,notice);
}
