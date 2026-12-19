import {ctx,saveSettings} from '../st/st';
import {currentAccount,directory,snapshot} from './lukerThemeBatch';
import {begin,builtins,fileKey,isTrtHost,normalName} from './trtThemeBatch';
import {withThemeDeleteLock} from './nativeThemeTrash';
import {canonical,parseThemeBackup} from './themeBackup';
import {backupKey,shopSnapshot} from '../look/shopSnapshot';
import {isClassicThemeHost,classicTheme} from './classicThemes';

// Update only the stylesheet. Never delete/recreate a theme with character bindings.
export async function replaceShopCss(name:string,expected:string,css:string,guard:()=>void,
 backup?:{key:string;target:string}){
 const host=ctx(),store=host.accountStorage,active=host.powerUserSettings?.theme;
 const changed=()=>Error('主题或账号已变化，请刷新目录后再试。');
 let reloadRequired=false;
 const locked=await withThemeDeleteLock(async()=>{
  const trt=isTrtHost()?begin():null;
  const classic=isClassicThemeHost();
  if(!normalName(name)||(!classic&&(!store||!active)))throw changed();
  const account=trt||classic?'':await currentAccount();
  const key=fileKey(name);
  const check=()=>{
   guard();trt?.check();
   const c=ctx();
   if(classic!==isClassicThemeHost()||c.accountStorage!==store||c.powerUserSettings?.theme!==active||!!trt!==isTrtHost())throw changed();
   if(active===name){
    const live=c.themes?.getActive?.();
    if(live&&(live.name!==name||live.source==='builtin'))throw changed();
    const raw=c.powerUserSettings?.custom_css;
    const editor=document.querySelector<HTMLTextAreaElement>('#custom_css, #customCSS');
    if ((raw && raw!==expected && raw!==css) || (editor && editor.value!==expected && editor.value!==css && (editor.value || editor.matches(':focus'))))
      throw Error('酒馆编辑器里还有其他 CSS，请先保存并重新载入主题。');
   }
  };
  async function read(){
   check();
   let data:Record<string,unknown>|undefined;
   if(classic){
    data=await classicTheme(name);
   }else if(trt){
    const live=await trt.read();
    if(builtins.some(n=>fileKey(n)===key))throw changed();
    data=live.docs.get(key);
   }else{
    await currentAccount(account);
    const dir=await directory(account);
    if(!dir.user.has(name)||[...dir.builtin,...dir.user].filter(n=>fileKey(n)===key).length!==1)throw changed();
    data=(await snapshot(name,account))?.data;
   }
   check();
   if(!data||data.name!==name||typeof data.custom_css!=='string')throw changed();
   parseThemeBackup({stnDeleted:'theme',at:new Date().toISOString(),items:[{name,data}]});
   if(!trt&&!classic)for(const field of ['builtin','_summary','source','builtin_stylesheet'])delete data[field];
   return data;
  }
  let old=await read();
  // A previous request may have committed before its client-side sync failed.
  // Do not overwrite the rollback copy or repeat the POST in that case.
  if(old.custom_css===css && expected!==css){
   reloadRequired=active===name;
   return;
  }
  if(old.custom_css!==expected)throw Error('服务器上的主题已变化，请刷新目录后核对版本。');
  if(backup){
   if(!backup.key||backup.key!==await backupKey(name))throw changed();
   const saved=await shopSnapshot(backup.key,{css:expected,at:Date.now(),target:backup.target})
    .catch(()=>{throw Error('备份失败，未更新主题。请检查本机存储空间和浏览器权限。')});
   if(saved?.css!==expected||saved.target!==backup.target)throw Error('未能保留上一版，更新已暂停');
   old=await read();
   if(old.custom_css!==expected)throw changed();
  }
  const next={...old,custom_css:css};
  const body=JSON.stringify(next);
  if(new TextEncoder().encode(body).length>8*1024*1024)throw Error('主题超过 8 MiB，未保存');
  check();
  try{
   const response=await fetch('/api/themes/save',{method:'POST',headers:host.getRequestHeaders(),body,
    credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000)});
   if(response.status!==200||response.redirected||(trt&&!(await response.json())?.ok))throw changed();
   if(canonical(await read())!==canonical(next))throw changed();
  }catch{throw Error('无法核实保存结果，请刷新目录核对后再试。')}
  if(active===name){
   const power=ctx().powerUserSettings!;
   // Luker treats the setter as an editor change and stores the entire CSS
   // in account localStorage. Paint the verified copy only if the active
   // stylesheet still matches the old document. Reload for the host editor.
   if(!classic&&!trt&&Object.getOwnPropertyDescriptor(power,'custom_css')?.set){
    const sheet=document.getElementById('custom-style');
    if(sheet && sheet.textContent===expected)sheet.textContent=css;
    reloadRequired=true;
    return;
   }
   power.custom_css=css;
   const sheet=document.getElementById('custom-style');
   if(sheet)sheet.textContent=css;
   const editor=document.querySelector<HTMLTextAreaElement>('#custom_css, #customCSS');
   if(editor&&editor.value===expected)editor.value=css;
   saveSettings();
  }
 });
 if(!locked)throw Error('正在整理主题，请稍后重试。');
 return reloadRequired;
}
