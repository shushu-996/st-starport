import {ctx} from '../st/st';
import {loadThemes,loadThemeDocument,stThemes} from './themeCatalog';
import {hasExternalStyle} from './themePackages';
export const isPaperDocument=(css:string)=>/--stn-template\s*:\s*paper\s*(?:!important\s*)?[;}]/.test(css);

// Only restore the selected document, never write to the account or the host editor.
export async function readMissingPaper(name:string){
 if(!name)return '';
 const owner=ctx().accountStorage;
 const active=ctx().themes?.getActive?.();
 if(active && (active.name!==name||active.source==='builtin'))return '';
 const valid=isPaperDocument;
 const original=String(ctx().powerUserSettings?.custom_css??'');
 let css=original;
 if(original.trim()&&!valid(original))return '';
 if(!valid(css)){
  if(!stThemes.peek().some(t=>t.name===name&&t.source!=='builtin'))await loadThemes(true);
  const row=stThemes.peek().find(t=>t.name===name&&t.source!=='builtin');
  const doc=await loadThemeDocument(row);
  if(!doc||doc.name!==name||doc.builtin)return '';
  css=String(doc.custom_css??'');
 }
 const now=ctx().themes?.getActive?.();
 if(now&&(now.name!==name||now.source==='builtin'))return '';
 if(owner!==ctx().accountStorage||name!==ctx().powerUserSettings?.theme)return '';
 if(String(ctx().powerUserSettings?.custom_css??'')!==original)return '';
 return valid(css)&&!hasExternalStyle(css)?css:'';
}
