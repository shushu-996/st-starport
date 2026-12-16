import {ctx} from '../st/st';
import {restoreThemeBackup} from './themeBackup';
import {importNativeThemeBackup,withThemeDeleteLock} from './nativeThemeTrash';
import {fileKey,normalName} from './trtThemeBatch';
import {isClassicThemeHost,classicTheme} from './classicThemes';

export async function installShopTheme(data:{name:string;custom_css:string},check:()=>void){
 const {name}=data;
 if(!normalName(name))throw Error('主题名称不适合保存，请检查目录。');
 if(!isClassicThemeHost()){
  const result=await restoreThemeBackup({stnDeleted:'theme',at:new Date().toISOString(),items:[{name,data}]},undefined,check);
  if(!result.restored.length)throw Error(result.skipped.get(name)||result.failed.get(name)||'保存失败，请重试');
  return true;
 }
 let syncOnReload=false;
 const locked=await withThemeDeleteLock(async()=>{
  const picker=document.querySelector<HTMLSelectElement>('#themes');
  const nativeImport=picker&&document.querySelector('#ui_preset_import_file');
  const taken=await classicTheme(name);
  check();
  if(taken||Array.from(picker?.options??[]).some(o=>fileKey(o.value)===fileKey(name))){
   throw Error('已有同名主题，请刷新目录。');
  }
  // Import through the host so its private theme array and selector agree
  // immediately. Some ST versions also set the preference without applying it.
  if(nativeImport){
   if(!await importNativeThemeBackup(name,data))throw Error('酒馆未完成导入，请刷新主题列表后查看。');
   return;
  }
  // Older builds without a file input rebuild their private list on reload.
  const res=await fetch('/api/themes/save',{method:'POST',headers:ctx().getRequestHeaders(),body:JSON.stringify(data),
   credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000)});
  if(!res.ok)throw Error('酒馆保存主题失败，请刷新目录后查看。');
  syncOnReload=true;
 });
 if(!locked)throw Error('正在整理主题，请稍后重试。');
 return !syncOnReload;
}
