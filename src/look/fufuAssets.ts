// Keep the plain WebP declarations usable even without the Starport runtime.
const plain = /--fv-(\w+):url\((data:image\/webp;base64,[\w+/=]+)\)/g;
const tinted = /--fv-(\w+):url\("(data:image\/svg\+xml,[^"]*?)(data:image\/webp;base64,[\w+/=]+)([^"]*)"\);/g;
const saved = /--ff-tint-(\w+):"(data:image\/svg\+xml,[^"]*?)__FF_IMAGE__([^"]*)";/g;
const indexRule = /:root\{--ff-asset-keys:([\w ]+);\}/;
function originals(css:string){
 return new Map(Array.from(css.matchAll(plain),m=>[m[1],m[2]] as const));
}
export function compactFufu(css:string){
 if(css.includes('--ff-asset-keys:'))return css;
 const images=originals(css),keys=new Set<string>();
 const result=css.replace(tinted,(all,key,prefix,image,suffix)=>{
  if(images.get(key)!==image)return all;
  keys.add(key);
  return '--ff-tint-'+key+':"'+prefix+'__FF_IMAGE__'+suffix+'";';
 });
 return keys.size?result+':root{--ff-asset-keys:'+Array.from(keys).join(' ')+';}':css;
}
export function expandFufu(css:string){
 if(!css.includes('--ff-asset-keys:'))return css;
 const images=originals(css);
 let size=css.length;
 return css.replace(saved,(all,key,prefix,suffix)=>{
  const image=images.get(key);
  if(!image)return all;
  if((size+=image.length)>8*1024*1024)throw Error('主题过大');
  return '--fv-'+key+':url("'+prefix+image+suffix+'");';
 }).replace(indexRule,'');
}

// Read only the current palette. No scanning messages or watching the document tree.
export function mountFufuAssets(doc:Document){
 const root=doc.documentElement;
 const sheet=doc.createElement('style');
 sheet.textContent='html[data-stm-fufu]{}';
 doc.head.append(sheet);
 const rule=sheet.sheet?.cssRules[0] as CSSStyleRule|undefined;
 let frame=0;
 function paint(){
  if(!rule)return;
  rule.style.cssText='';
  const values=getComputedStyle(root);
  const keys=values.getPropertyValue('--ff-asset-keys').trim().split(/\s+/);
  const updates:[string,string][]=[];
  for(const key of keys.slice(0,128)){
   if(!/^\w+$/.test(key))continue;
   const wrap=values.getPropertyValue('--ff-tint-'+key).trim();
   if(!/^"data:image\/svg\+xml,[^"]*__FF_IMAGE__[^"]*"$/.test(wrap))continue;
   const prop='--fv-'+key;
   const raw=values.getPropertyValue(prop).match(/^url\(["']?(data:image\/webp;base64,[\w+/=]+)["']?\)$/)?.[1];
   if(raw)updates.push([prop,'url('+wrap.replace('__FF_IMAGE__',raw)+')']);
  }
  for(const [key,value] of updates)rule.style.setProperty(key,value,'important');
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)}
 const observer=new MutationObserver(schedule);
 observer.observe(root,{attributes:true,attributeFilter:['data-fufu-ink']});
 const source=doc.getElementById('custom-style');
 if(source)observer.observe(source,{childList:true,characterData:true,subtree:true});
 doc.addEventListener('stm-fufu-refresh',schedule);
 schedule();
 return ()=>{cancelAnimationFrame(frame);observer.disconnect();doc.removeEventListener('stm-fufu-refresh',schedule);sheet.remove()};
}
