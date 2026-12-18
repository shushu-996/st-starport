import {ctx} from '../st/st';
import {isClassicThemeHost} from '../tools/classicThemes';
import {currentAccount} from '../tools/lukerThemeBatch';
import {isTrtHost} from '../tools/trtThemeBatch';

export async function backupKey(name:string,create=false){
 if(isClassicThemeHost()){
  // Keep optional undo snapshots isolated by the native account's own storage.
  const store=ctx().accountStorage, key='stn-shop-rollback-id';
  let id=store?.getItem?.(key);
  if(!id&&create){
   if(!store?.setItem)throw Error('当前酒馆不支持本机备份。请先导出原主题，再手动导入新版。');
   id=crypto.randomUUID();
   store.setItem(key,id);
  }
  return id?JSON.stringify(['st',id,name]):'';
 }
 return JSON.stringify([isTrtHost()?'trt':'luker',isTrtHost()?'local':await currentAccount(),name]);
}
export type Previous={css:string;at:number;target:string};
// Keep multi-MB originals out of settings. A failed durable write must stop the update.
export async function shopSnapshot(key:string,value?:Previous):Promise<Previous|undefined>{
 const db=await new Promise<IDBDatabase>((resolve,reject)=>{
  const unavailable=()=>reject(Error('无法打开本机备份，请检查浏览器存储权限后重试。'));
  let req: IDBOpenDBRequest;
  try { req=indexedDB.open('StarportThemeRollback',1); }
  catch { unavailable(); return; }
  req.onupgradeneeded=()=>req.result.createObjectStore('versions');
  req.onerror=unavailable;
  req.onsuccess=()=>resolve(req.result);
 });
 try{
  return await new Promise<Previous|undefined>((resolve,reject)=>{
   const tx=db.transaction('versions',value?'readwrite':'readonly');
   const store=tx.objectStore('versions');
   if(value)store.put(value,key);
   const read=store.get(key);
   tx.oncomplete=()=>resolve(read.result);
   tx.onabort=()=>reject(Error('无法保留上一版，请检查本机可用空间'));
  });
 }finally{db.close()}
}
