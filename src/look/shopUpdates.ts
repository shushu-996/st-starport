import {signal} from '@preact/signals';
import {ctx,saveSettings,settings} from '../st/st';
import {loadThemeDocument,stThemes,syncThemeCatalogue} from './themeCatalog';
import {expandLegacyPaper} from './legacyPaper';
import {recoverShopStyle} from './shopLive';
import {digest,getShop,shopListings,type Listing,type Pack} from './themePackages';

export const label=(t:Listing,v:Pack)=>t.name+' · '+v.variant;
export const shopUpdates=signal(new Map<string,Status>());
export type Status={hash:string;state:'current'|'update'|'different'|'newer';version?:string};
export const cssHash=(_id:string,css:string)=>digest(new TextEncoder().encode(expandLegacyPaper(css)));

// Each catalogue entry lists its own older CSS hashes, including versions
// published before receipts. Unknown local edits always require confirmation.
export function versionOf(_id:string,v:Pack){ return v.version; }
export function status(id:string,v:Pack,hash:string,receipt?:{hash:string;version?:string}):Status{
 const known=receipt?.hash===hash;
 const version=known?receipt.version:undefined;
 const published=versionOf(id,v);
 if(hash===v.cssSha256)return {hash,state:'current',version:published??version};
 if(version&&published&&version.localeCompare(published,'en',{numeric:true})>0)return {hash,state:'newer',version};
 return {hash,version,state:v.previous?.includes(hash)||known?'update':'different'};
}
export function remember(t:Listing,v:Pack){
 (settings().shopReceipts??={})[label(t,v)]={hash:v.cssSha256,version:versionOf(t.id,v)};
 saveSettings();
}
let ticket=0,checked=0,owner:unknown;
export async function inspectShop(items:Listing[],open?:()=>boolean,progress?:(name:string,state:Status)=>void){
 const turn=++ticket,account=ctx().accountStorage;
 const current=()=>account===ctx().accountStorage&&(open?open():turn===ticket);
 const results=new Map<string,Status>();
 // loadThemeDocument limits simultaneous reads. A slow second theme must
 // not hold the active theme's button or prevent a retry of a failed read.
 await Promise.all(items.flatMap(t=>t.variants.map(async v=>{
  const name=label(t,v);
  const find=()=>stThemes.peek().find(r=>r.name===name&&r.source!=='builtin'&&!r.builtin);
  let row=find();
  if(!row)return;
  let doc=await loadThemeDocument(row);
  if(!current())return;
  if(open&&(!doc||row!==find())){
   row=find();
   if(!row)return;
   doc=await loadThemeDocument(row);
  }
  if(typeof doc?.custom_css!=='string'||!current())return;
  const hash=await cssHash(t.id,doc.custom_css);
  if(!current()||row!==find())return;
  if(open && v.previous?.length && hash===v.cssSha256){
   await recoverShopStyle(name,doc.custom_css,v.previous,()=>current()&&row===find());
  }
  if(!current()||row!==find())return;
  const info=status(t.id,v,hash,settings().shopReceipts?.[name]);
  results.set(name,info);
  progress?.(name,info);
 })));
 if(current()&&turn===ticket){
  owner=account;checked=Date.now();shopUpdates.value=results;
 }
}
export async function autoCheckShop(){
 const account=ctx().accountStorage;
 if(owner!==account){checked=0;owner=account;shopUpdates.value=new Map()}
 if(Date.now()-checked<15*60*1000)return;
 await syncThemeCatalogue();
 if(!stThemes.peek().some(r=>/ · (轻量版|清晰版)$/.test(r.name)))return;
 const start=ticket,items=await getShop();
 if(start===ticket&&account===ctx().accountStorage)await inspectShop(shopListings(items));
}
