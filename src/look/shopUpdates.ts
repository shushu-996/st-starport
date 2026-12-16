import {signal} from '@preact/signals';
import {ctx,saveSettings,settings} from '../st/st';
import {loadThemeDocument,stThemes,syncThemeCatalogue} from './themeCatalog';
import {expandFufu} from './fufuAssets';
import {digest,getShop,type Listing,type Pack} from './themePackages';

export const label=(t:Listing,v:Pack)=>t.name+' · '+v.variant;
export const shopUpdates=signal(new Map<string,Status>());
type Status={hash:string;state:'current'|'update'|'different'|'newer';version?:string};
export const cssHash=(id:string,css:string)=>digest(new TextEncoder().encode(id==='fufu'?expandFufu(css):css));

// These two releases predate receipts and the catalogue's version field.
const firstFufu:Record<string,string>={
 '轻量版':'1d92685c3d2077f9c3b27e83a6788ae2fa7bebe65e0ae2906c630948c79ff3a3',
 '清晰版':'ea288d4add14fd0b49dafcf149d12812ee539b2d425abe985bd6f6a8e9abce69',
};
export function versionOf(id:string,v:Pack){
 return v.version??(id==='fufu'&&firstFufu[v.variant]===v.cssSha256?'1.0':undefined);
}
export function status(id:string,v:Pack,hash:string,receipt?:{hash:string;version?:string}):Status{
 const first=id==='fufu'&&firstFufu[v.variant]===hash;
 const known=receipt?.hash===hash;
 const version=(known?receipt.version:undefined)??(first?'1.0':undefined);
 const published=versionOf(id,v);
 if(hash===v.cssSha256)return {hash,state:'current',version:published??version};
 if(version&&published&&version.localeCompare(published,'en',{numeric:true})>0)return {hash,state:'newer',version};
 return {hash,version,state:first||v.previous?.includes(hash)||known?'update':'different'};
}
export function remember(t:Listing,v:Pack){
 (settings().shopReceipts??={})[label(t,v)]={hash:v.cssSha256,version:versionOf(t.id,v)};
 saveSettings();
}
let ticket=0,checked=0,owner:unknown;
export async function inspectShop(items:Listing[]){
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
