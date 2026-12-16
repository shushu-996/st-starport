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
   if(!store?.setItem)throw Error('当前酒馆不支持本机备份，请取消勾选保留上一版。');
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
  const req=indexedDB.open('StarportThemeRollback',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('versions');
  req.onerror=()=>reject(Error('暂时读不到本机的旧版本'));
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
