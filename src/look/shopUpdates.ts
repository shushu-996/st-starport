import {signal} from '@preact/signals';
import {ctx,saveSettings,settings} from '../st/st';
import {loadThemeDocument,stThemes,syncThemeCatalogue} from './themeCatalog';
import {expandLegacyPaper} from './legacyPaper';
import {recoverShopStyle} from './shopLive';
import {digest,getShop,type Listing,type Pack} from './themePackages';

export const label=(t:Listing,v:Pack)=>t.name+' · '+v.variant;
export const shopUpdates=signal(new Map<string,Status>());
type Status={hash:string;state:'current'|'update'|'different'|'newer';version?:string};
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
export async function inspectShop(items:Listing[],open?:()=>boolean){
 const turn=++ticket,account=ctx().accountStorage;
 const results=new Map<string,Status>();
 for(const t of items)for(const v of t.variants){
  const name=label(t,v);
  const row=stThemes.peek().find(r=>r.name===name&&r.source!=='builtin'&&!r.builtin);
  if(!row)continue;
  const doc=await loadThemeDocument(row);
  if(turn!==ticket||account!==ctx().accountStorage)return;
  if(typeof doc?.custom_css!=='string')continue;
  const hash=await cssHash(t.id,doc.custom_css);
  if(open && v.previous?.length && hash===v.cssSha256){
   await recoverShopStyle(name,doc.custom_css,v.previous,()=>
    open() && turn===ticket && account===ctx().accountStorage && stThemes.peek().includes(row));
  }
  results.set(name,status(t.id,v,hash,settings().shopReceipts?.[name]));
 }
 if(turn===ticket&&account===ctx().accountStorage){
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
 if(start===ticket&&account===ctx().accountStorage)await inspectShop(items);
}
