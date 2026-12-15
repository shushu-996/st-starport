type Active = {name?:string;source?:string}|null|undefined;

// Luker saves the document on the server before rebuilding its native picker.
// Its change handler reads data-theme-name/source and loads missing user docs by name.
export function shopOption(picker:HTMLSelectElement,name:string,verifiedUser:boolean){
 const all=Array.from(picker.options);
 const matches=all.filter(o=>(o.dataset.themeName||o.value)===name);
 const existing=matches.find(o=>o.dataset.themeSource==='user')??matches.find(o=>!o.dataset.themeSource);
 if(existing&&!existing.disabled)return {option:existing,added:false};
 if(!verifiedUser||matches.length||!all.some(o=>o.dataset.themeSource==='user'||o.dataset.themeSource==='builtin')){
  throw Error('主题已保存，酒馆列表尚未同步。请刷新酒馆页面后再启用，无需重新下载。');
 }
 const option=picker.ownerDocument.createElement('option');
 option.textContent=name;option.value=name;
 option.dataset.themeName=name;option.dataset.themeSource='user';
 picker.append(option);
 return {option,added:true};
}

export async function waitForShopTheme(name:string,read:()=>Active,check:()=>void){
 // The settings field changes optimistically. Wait for the committed document.
 for(let i=0;i<=100;i++){
  check();
  const current=read();
  if(current?.name===name&&current.source!=='builtin')return;
  if(i<100)await new Promise(resolve=>setTimeout(resolve,150));
 }
 throw Error('酒馆没有确认切换，请刷新页面后重试。已保存的主题无需重新下载。');
}
