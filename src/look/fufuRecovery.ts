import {ctx} from '../st/st';
import {loadThemes,loadThemeDocument,stThemes} from './themeCatalog';
import {hasExternalStyle} from './themePackages';
import {isFufu} from './storePolicy';

// Only restore the selected document, never write to the account or the host editor.
export async function readMissingPaper(name:string){
 if(!isFufu(name))return '';
 const owner=ctx().accountStorage;
 const active=ctx().themes?.getActive?.();
 if(active && (active.name!==name||active.source==='builtin'))return '';
 const valid=(css:string)=>css.includes('--fv-hero:')&&css.includes('--ff-idle:')&&css.includes('--ff-page:');
 let css=active?.name===name?String(ctx().powerUserSettings?.custom_css??''):'';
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
 return valid(css)&&!hasExternalStyle(css)?css:'';
}
