import {signal} from '@preact/signals';

export const inks=['海盐蓝','莓果粉','松叶绿','丁香紫','月夜蓝'];
// The theme package provides five sets of drawings. Preserve those originals
// and pair each extra paper colour with the closest drawing and its own ink.
export const papers:Record<string,{base:number;paper:string;ink:string;accent:string}>={
 light:{base:0,paper:'#fffcf8',ink:'#31425a',accent:'#48658a'},
 warm:{base:2,paper:'#f9ede0',ink:'#573d2e',accent:'#92603d'},
 peach:{base:1,paper:'#fff1e9',ink:'#703f38',accent:'#ae5545'},
 pomegranate:{base:1,paper:'#fff4f2',ink:'#622d38',accent:'#a23247'},
 sage:{base:2,paper:'#f3f8ef',ink:'#284d3e',accent:'#386b53'},
 sakura:{base:1,paper:'#fff4f8',ink:'#66334b',accent:'#9b456b'},
 lilac:{base:3,paper:'#f8f5ff',ink:'#493965',accent:'#705397'},
 seasalt:{base:0,paper:'#f3f9ff',ink:'#1e3358',accent:'#385e91'},
 frost:{base:0,paper:'#edf3f4',ink:'#334956',accent:'#496b79'},
 moonmist:{base:0,paper:'#eef0fc',ink:'#35426c',accent:'#5365a0'},
 dark:{base:4,paper:'#18273d',ink:'#f3ebde',accent:'#ffdc94'},
 twilight:{base:4,paper:'#302640',ink:'#f9edf9',accent:'#f2c3f2'},
};
export const originalPaper=['seasalt','sakura','sage','lilac','dark'];
export const paperId=signal('seasalt');
export const fufuReady=signal(false);
const key='st-starport.ff.ink';
export function setPaper(doc:Document,id:string,save=true){
 const choice=Object.hasOwn(papers,id)?id:'seasalt';
 const p=papers[choice],root=doc.documentElement;
 root.dataset.fufuInk=inks[p.base];
 root.dataset.fufuPaper=choice;
 root.style.setProperty('--ff-paper-tone',p.paper);
 root.style.setProperty('--ff-paper-ink',p.ink);
 root.style.setProperty('--ff-paper-accent',p.accent);
 paperId.value=choice;
 if(save)try{
  doc.defaultView?.localStorage.setItem(key,inks[p.base]);
  doc.defaultView?.localStorage.setItem(key+'.paper',choice);
 }catch{}
}
export function loadPaper(doc:Document){
 let id='seasalt',header='center';
 try{
  const storage=doc.defaultView?.localStorage;
  id=storage?.getItem(key+'.paper')||originalPaper[inks.indexOf(storage?.getItem(key)||'')]||id;
  header=storage?.getItem(key+'.header.v2')||header;
 }catch{}
 doc.documentElement.dataset.fufuHeader=header;
 setPaper(doc,id,false);
}
export function clearPaper(doc:Document){
 const root=doc.documentElement;
 delete root.dataset.fufuPaper;delete root.dataset.fufuInk;delete root.dataset.fufuHeader;
 for(const k of ['tone','ink','accent'])root.style.removeProperty('--ff-paper-'+k);
 fufuReady.value=false;
}

// Extra paper shades reuse the package's cool-pigment masks; warm fur stays unchanged.
const pigment:Record<string,number[]>={
 warm:[1,.62,.29],peach:[1,.44,.25],pomegranate:[1,.05,.2],frost:[.29,.72,.86],moonmist:[.34,.4,1],
 light:[.2,.54,.86],
};
export function tintWrap(wrap:string,choice:string,key:string){
 const rgb=pigment[choice];
 if(!rgb)return wrap;
 const gain=key==='paint' ? .76 : 1;
 const channels=rgb.flatMap(a=>[+(gain*(1-a)).toFixed(3),0,+(gain*a).toFixed(3),0,0]);
 const matrix=encodeURIComponent([...channels,0,0,0,1,0].join(' '));
 return wrap.replace(/values%3D%22[0-9.%-]+%22%20result%3D%22ink%22/,'values%3D%22'+matrix+'%22%20result%3D%22ink%22');
}

// Use the original brush's alpha and grain, also for pre-deduplication packages.
export function paintBrush(value:string,choice:string){
 if(!Object.hasOwn(papers,choice))return '';
 const image=value.match(/data:image\/webp;base64,[\w+/=]+/)?.[0];
 if(!image)return '';
 const color=choice==='dark'?'#425e89':choice==='twilight'?'#78518c':papers[choice].accent;
 const rows=[1,3,5].map(i=>{
  const c=parseInt(color.slice(i,i+2),16)/255;
  return '0.61 0 0 0 '+(c-.23).toFixed(3);
 });
 // Preserve the transparent edge instead of covering it with a solid rectangle.
 const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="360" height="124" preserveAspectRatio="none"><filter id="ink" color-interpolation-filters="sRGB"><feColorMatrix values="'+rows.join(' ')+' 0 0 0 1 0"/></filter><image width="360" height="124" preserveAspectRatio="none" filter="url(#ink)" xlink:href="PLACEHOLDER"/></svg>';
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg).replace('PLACEHOLDER',image)+'")';
}
