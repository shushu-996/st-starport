import {currentAccount} from '../tools/lukerThemeBatch';
import {isTrtHost} from '../tools/trtThemeBatch';

export async function backupKey(name:string){
 return JSON.stringify([isTrtHost()?'trt':'luker',isTrtHost()?'local':await currentAccount(),name]);
}
export type Previous={css:string;at:number;target:string};
// Keep multi-MB originals out of settings. A failed durable write must stop the update.
export async function shopSnapshot(key:string,value?:Previous):Promise<Previous|undefined>{
 const db=await new Promise<IDBDatabase>((resolve,reject)=>{
  const req=indexedDB.open('StarportThemeRollback',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('versions');
  req.onerror=()=>reject(Error('无法打开本机备份库'));
  req.onsuccess=()=>resolve(req.result);
 });
 try{
  return await new Promise<Previous|undefined>((resolve,reject)=>{
   const tx=db.transaction('versions',value?'readwrite':'readonly');
   const store=tx.objectStore('versions');
   if(value)store.put(value,key);
   const read=store.get(key);
   tx.oncomplete=()=>resolve(read.result);
   tx.onabort=()=>reject(Error('无法完成本机备份，请检查可用空间'));
  });
 }finally{db.close()}
}
