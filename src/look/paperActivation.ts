import { signal } from '@preact/signals';
import { ctx, toast } from '../st/st';
import { cachedShop } from './themePackages';
import { legacyPaperId,legacyPaperName, needsPaperUpgrade } from './legacyPaper';
import { loadThemeDocument, stThemes, syncThemeCatalogue } from './themeCatalog';

export interface BlockedPaper { name:string; owner:unknown; card:boolean; beforeActivation:true }
export const blockedPaper=signal<BlockedPaper|null>(null);
const owner=()=>ctx().accountStorage??ctx().extensionSettings;
const prompted=new WeakSet<object>();

export function blockOldPaper(doc:{name:string;custom_css?:string},card=false){
  const version=legacyPaperName(doc.name)?cachedShop().find(t=>t.paperId===legacyPaperId())?.variants.find(v=>doc.name.endsWith(' · '+v.variant))?.version:undefined;
  if(!needsPaperUpgrade(doc.custom_css??'',version))return false;
  if(card&&prompted.has(doc))return true;
  if(card)prompted.add(doc);
  if(!legacyPaperName(doc.name)){
    toast('warning','这份旧版主题无法启用，请先在主题商店安装新版。');
  }else if(!blockedPaper.peek()){
    blockedPaper.value={name:doc.name,owner:owner(),card,beforeActivation:true};
  }
  return true;
}

export async function canSelectPaper(name:string,current:()=>boolean){
  const account=owner();
  const find=()=>stThemes.peek().find(t=>t.name===name&&t.source!=='builtin'&&!t.builtin);
  if(!find()&&legacyPaperName(name))await syncThemeCatalogue();
  const row=find();
  if(!row&&!legacyPaperName(name))return current();
  const doc=await loadThemeDocument(row);
  if(!current()||owner()!==account||row!==find())return false;
  if(!doc&&legacyPaperName(name)){
    toast('warning','无法核对主题版本，请刷新主题目录后再试。');
    return false;
  }
  return !doc||!blockOldPaper(doc);
}
