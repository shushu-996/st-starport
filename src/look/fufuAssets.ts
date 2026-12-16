import { PAPER_MEDIA } from '../core/paperViewport';
import {fufuReady,tintWrap,paintBrush,noteArt,accentArt,shelfGrid,cottonGrain,papers} from './fufuPalette';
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
export function mountFufuAssets(doc:Document, recover?:()=>Promise<string>){
 const root=doc.documentElement;
 const sheet=doc.createElement('style');
 sheet.textContent='html[data-stm-fufu]{}';
 doc.head.append(sheet);
 const rule=sheet.sheet?.cssRules[0] as CSSStyleRule|undefined;
 const media=doc.defaultView!.matchMedia(PAPER_MEDIA);
 // Adjust CSSOM only. Do not rewrite the saved theme, hash, or editor.
 const savedMedia = new Map<MediaList,string>();
 let expanded = new WeakSet<CSSStyleSheet>();
 // Published phone themes put their frame on the same header node used
 // by "top-left". Scope only their photo rules to follow-theme mode.
 const photoRules = new Map<CSSStyleRule,string>();
 function scopePhotos(sheet: CSSGroupingRule | CSSStyleSheet) {
  for (const rule of Array.from(sheet.cssRules)) {
   if (rule instanceof CSSMediaRule || rule instanceof CSSSupportsRule) scopePhotos(rule);
   else if (rule instanceof CSSStyleRule) {
    const before=rule.selectorText;
    if (!before.includes('#chat') || !before.includes('[data-stm-small-avatar]')) continue;
    photoRules.set(rule,before);
    rule.selectorText=before.replaceAll('#chat','#chat:where(:not([data-stn-portrait]))');
   }
  }
 }
 function adaptCompact(style: HTMLElement | null | undefined) {
  const css=(style as HTMLStyleElement | null)?.sheet;
  if (!css || expanded.has(css) || !style?.textContent?.includes('--fv-hero:')) return;
  expanded.add(css);
  scopePhotos(css);
  for (const rule of Array.from(css.cssRules)) {
   if (rule.type !== CSSRule.MEDIA_RULE) continue;
   const media=(rule as CSSMediaRule).media;
   const before=media.mediaText;
   if (!/max-width:\s*600px/.test(before)) continue;
   savedMedia.set(media,before);
   media.mediaText=before.replace(/max-width:\s*600px/g,'max-width: 1000px')+', '+
     before.replace(/max-width:\s*600px/g,'max-width: 1440px) and (pointer: coarse');
  }
 }
 function restoreMedia() {
  for (const [list,text] of savedMedia) list.mediaText=text;
  savedMedia.clear();
  for(const [rule,before] of photoRules)rule.selectorText=before;
  photoRules.clear();
  expanded=new WeakSet();
 }
 // Replace only the two published legacy banners. Keep a later package's
 // illustration (or a user's custom drawing) intact and load no art at boot.
 let shelf: string|undefined,requestedShelf=false;
 let frame=0,closed=false,attempts=0,revision=0,reading=false;
 const delays=[500,1200,3000];
 let fallback:HTMLStyleElement|undefined;
 let retry:ReturnType<typeof setTimeout>|undefined;
 function removeFallback(){fallback?.remove();fallback=undefined}
 function missing(){
  // Published packages declare their bitmaps on :root, but --ff-idle lives
  // inside the compact media block. The desk reads the original asset.
  return !getComputedStyle(root).getPropertyValue('--fv-hero').trim() ||
    !getComputedStyle(doc.body).getPropertyValue(media.matches?'--ff-idle':'--fv-idle').trim();
 }
 async function restore(){
  if(!recover||closed||reading||!doc.body.classList.contains('stn-shell')||!missing())return;
  reading=true;
  attempts++;
  const current=revision;
  try{
   const css=await recover();
   if(!css||current!==revision||closed||!doc.body.classList.contains('stn-shell')||!missing())return;
   removeFallback();
   fallback=doc.createElement('style');
   fallback.textContent=css;
   doc.head.insertBefore(fallback,doc.getElementById('custom-style')?.parentElement===doc.head?doc.getElementById('custom-style'):sheet);
  }catch{ /* A host may not have the document ready at startup. */ }
  finally{reading=false;if(!closed)schedule()}
 }
 // Older theme packages keep the palette's artwork inside their phone
 // media queries. Copy only this ink's asset tokens, never mobile selectors.
 function desktopInk(source:HTMLElement|null|undefined,target:CSSStyleDeclaration){
  const css=(source as HTMLStyleElement|null)?.sheet;
  if(!css||css.disabled||!source?.textContent?.includes('--fv-hero:'))return;
  if(css.media.mediaText&&!doc.defaultView!.matchMedia(css.media.mediaText).matches)return;
  const selector='html[data-fufu-ink="'+root.dataset.fufuInk+'"]';
  for(const group of Array.from(css.cssRules)){
   if(group.type!==CSSRule.MEDIA_RULE)continue;
   for(const entry of Array.from((group as CSSMediaRule).cssRules)){
    if(entry.type!==CSSRule.STYLE_RULE)continue;
    const {selectorText,style}=entry as CSSStyleRule;
    if(selectorText!==selector)continue;
    for(const key of Array.from(style)){
     if(/^--(?:ff-tint-\w+|fv-\w+|fline-\d+)$/.test(key))
      target.setProperty(key,style.getPropertyValue(key),'important');
    }
   }
  }
 }
 function paint(){
  if(!rule)return;
  rule.style.cssText='';
  clearTimeout(retry);
  const mobile=media.matches&&doc.body.matches('.stn-shell.stn-compact');
  if (mobile) {
   adaptCompact(doc.getElementById('stn-card-look'));
   adaptCompact(doc.getElementById('custom-style'));
   adaptCompact(fallback);
  }
  const desktop=!media.matches && doc.body.matches('.stn-shell:not(.stn-compact)');
  const ready=(mobile||desktop) && !missing();
  doc.body.classList.toggle('stn-paper-desktop',desktop && ready);
  fufuReady.value=ready;
  if(!mobile&&!desktop)return;
  if(!fufuReady.peek()){
   if(recover&&!reading&&attempts<delays.length)retry=setTimeout(restore,delays[attempts]);
   return;
  }
  attempts=0;
  if(desktop){
   desktopInk(fallback,rule.style);
   desktopInk(doc.getElementById('custom-style'),rule.style);
   desktopInk(doc.getElementById('stn-card-look'),rule.style);
  }
  const values=getComputedStyle(root);
  const choice=root.dataset.fufuPaper||'';
  const keys=values.getPropertyValue('--ff-asset-keys').trim().split(/\s+/);
  const updates:[string,string][]=[];
  const oldShelf=/data:image\/webp;base64,UklGR(?:sjlAABXRUJQVlA4WAoAAAAwAAAAEwMA3AA|mqiAQBXRUJQVlA4WAoAAAAwAAAAGQQAJgE)/.test(values.getPropertyValue('--fv-wide'));
  if(oldShelf&&!requestedShelf){
   requestedShelf=true;
   void import('./fufuShelf.webp').then(art=>{
    if(closed)return;
    shelf=art.default;schedule();
   }).catch(()=>{/* An older host can keep displaying its packaged banner. */});
  }
  if(oldShelf&&shelf)updates.push(['--fv-wide','url("'+shelf+'")']);
  for(const part of ['punch','looseleaf','strip','quietframe','inkframe','chalk','line','curl','matte','write'] as const){
   const prop='--draw-'+part;
   const art=noteArt(values.getPropertyValue(prop).trim(),choice,part);
   if(art)updates.push([part==='strip'?'--ff-strip-edge':prop,art]);
  }
  for(const prop of ['--draw-under','--draw-wash','--draw-active','--draw-bind','--draw-spark',
   '--draw-card','--draw-deck','--draw-calendar','--draw-plane','--draw-tag','--draw-bluepaw',
   '--fline-30','--fline-31','--fline-32','--fline-33','--fline-34','--fline-35','--fline-36','--fline-37']){
   const art=accentArt(values.getPropertyValue(prop).trim(),choice);
   if(art)updates.push([prop,art]);
  }
  const grid=shelfGrid(values.getPropertyValue('--draw-banner').trim(),choice);
  if(grid)updates.push(['--draw-banner',grid]);
  const grain=root.dataset.fufuSmooth==='on'?'':cottonGrain(values.getPropertyValue('--fv-cotton').trim(),papers[choice]?.base===4);
  if(grain)updates.push(['--ff-cotton-grain',grain]);
  const brush=paintBrush(values.getPropertyValue('--fv-paint'),choice);
  if(brush)updates.push(['--fv-paint',brush]);
  for(const key of keys.slice(0,128)){
   if(!/^\w+$/.test(key))continue;
   if(key==='paint'&&brush)continue;
   const wrap=values.getPropertyValue('--ff-tint-'+key).trim();
   if(!/^"data:image\/svg\+xml,[^"]*__FF_IMAGE__[^"]*"$/.test(wrap))continue;
   const prop='--fv-'+key;
   const raw=key==='wide'&&oldShelf&&shelf?shelf:values.getPropertyValue(prop).match(/^url\(["']?(data:image\/webp;base64,[\w+/=]+)["']?\)$/)?.[1];
   if(raw)updates.push([prop,'url('+tintWrap(wrap,choice,key).replace('__FF_IMAGE__',raw)+')']);
  }
  for(const [key,value] of updates)rule.style.setProperty(key,value,'important');
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)}
 const observer=new MutationObserver(schedule);
 observer.observe(root,{attributes:true,attributeFilter:['data-fufu-ink','data-fufu-paper','data-fufu-smooth']});
 const refresh=()=>{revision++;attempts=0;schedule()};
 const changed=()=>{restoreMedia();removeFallback();refresh()};
 const sourceObserver=new MutationObserver(changed);
 function bind(){
  sourceObserver.disconnect();
  for (const source of [doc.getElementById('custom-style'),doc.getElementById('stn-card-look')]) if(source)sourceObserver.observe(source,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['media']});
 }
 bind();
 const headObserver=new MutationObserver(records=>{
  if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&(n.id==='custom-style'||n.id==='stn-card-look')))){
   bind();changed();
  }
 });
 headObserver.observe(doc.head,{childList:true});
 media.addEventListener('change',changed);
 doc.addEventListener('stm-fufu-refresh',refresh);
 schedule();
 return ()=>{
  closed=true;clearTimeout(retry);cancelAnimationFrame(frame);
  observer.disconnect();headObserver.disconnect();sourceObserver.disconnect();
  media.removeEventListener('change',changed);doc.removeEventListener('stm-fufu-refresh',refresh);
  restoreMedia();removeFallback();sheet.remove();
  doc.body.classList.remove('stn-paper-desktop');fufuReady.value=false;
 };
}
