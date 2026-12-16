import {signal} from '@preact/signals';
import yarn from './fufuYarn.webp';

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
// The same two pen strokes as the notebook preview, in the chosen ink.
const outline='M19 1.6 Q62 .7 103 1.5 T193 1.3 Q255 2 300 1.4 C324 .7 325 36.1 301 36.3 Q241 37 180 36.2 T86 36.5 L19 36.2 C-4 36.5 -6 2 19 1.6';
function pen(width:number,height:number,ink:string,paths:string){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" fill="none" stroke="${ink}" stroke-linecap="round">${paths}</svg>`;
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
}
// Draw transparent icons in the selected ink. Some WebViews ignore CSS masks
// and otherwise paint a solid rectangle over each button.
const iconPaths = {
 pin:'M7 3h10l-1.3 2.7V11l3.3 4H5l3.3-4V5.7ZM12 15v7',
 clear:'M6 6 18 18M18 6 6 18',
 folder:'M2 5h8l2 2h10v13H2ZM2 10h20',
 options:'M12 2a10 10 0 1 0 .01 0 M12 7v10M7 12h10',
 extensions:'M4 16 16 4Q19 1 22 6L9 19 3 21Z M14 6l5 5M4 16l5 3',
 vision:'M3 5h18v15H3Z M3 17l6-6 4 4 3-2 5 4M16 8a1 1 0 1 0 .01 0',
};
export function setPaper(doc:Document,id:string,save=true){
 const choice=Object.hasOwn(papers,id)?id:'seasalt';
 const p=papers[choice],root=doc.documentElement;
 root.dataset.fufuInk=inks[p.base];
 root.dataset.fufuPaper=choice;
 root.style.setProperty('--ff-paper-tone',p.paper);
 root.style.setProperty('--ff-paper-ink',p.ink);
 root.style.setProperty('--ff-paper-accent',p.accent);
 for(const [id,path] of Object.entries(iconPaths)){
  root.style.setProperty('--ff-paper-'+id,pen(24,24,p.ink,'<path stroke-width="1.35" stroke-linejoin="round" d="'+path+'"/>'));
 }
 const frame='<path stroke-width="1.55" d="M6 2.4 Q12 1.8 18 2.3 Q21.7 2.2 21.5 6.3 L21.9 17.8 Q22 21.5 18.4 21.6 L6 21.9 Q2.2 22 2.4 18.2 L2 6 Q1.9 2.5 6.9 2.3"/><path opacity=".55" stroke-width=".7" d="M3.5 3.7 Q6 2.8 13 2.9 M20.7 12 L20.9 18.2 Q21 20.3 18 20.7 L10 21.2"/>';
 root.style.setProperty('--ff-paper-check',pen(24,24,p.ink,frame));
 root.style.setProperty('--ff-paper-checked',pen(24,24,p.accent,frame));
 root.style.setProperty('--ff-paper-tick',pen(24,24,p.accent,'<g stroke-linejoin="round"><path stroke-width="2.5" d="M5.7 11.8 Q8.5 13.2 10.6 17.4 Q14.8 10.5 22.9 3.9"/><path stroke-width=".8" d="M5 11.1 Q9.1 13.1 10.9 16.3 Q15.1 9.7 23.4 3.1"/></g>'));
 root.style.setProperty('--ff-paper-search',pen(320,38,p.ink,`<path d="${outline}" stroke-width=".48" opacity=".42"/><path d="${outline}" stroke-width="1.18" stroke-dasharray="12 1.7 3 1 7 .7 22 2.3 1 1.3 8 .9 13 1.2 2 2.2"/>`));
 root.style.setProperty('--ff-paper-lens',pen(22,22,p.ink,'<path stroke-width="1.7" d="M10 2C.5 1 .1 16 9.6 16C19 16.4 19.5 2 10 2M15 14L20 19.5"/>'));
 // Keep the wound ball and the paw prints at a fixed aspect ratio. Only
 // the thread connecting them can stretch with the available panel width.
 root.style.setProperty('--ff-paper-ball',yarnArt(choice));
 root.style.setProperty('--ff-paper-rolling',rollingYarn(choice));
 root.style.setProperty('--ff-paper-string',pen(196,26,p.ink,'<path d="M1 13C17 12 24 4 32 13C41 24 21 24 27 13C34 2 52 22 81 15S117 9 138 14S168 18 168 10C168 1 151 10 161 14S184 13 195 13"/>'));
 root.style.setProperty('--ff-paper-paw',pen(24,24,p.ink,`
  <g stroke-width="1.35" fill="${p.paper}" transform="rotate(-10 12 12)">
   <ellipse cx="4.2" cy="10.3" rx="2.1" ry="2.8"/><ellipse cx="9.2" cy="5.7" rx="2.1" ry="3"/>
   <ellipse cx="15" cy="5.8" rx="2.1" ry="3"/><ellipse cx="20" cy="10.3" rx="2.1" ry="2.8"/>
   <path d="M12 11c3 0 7.7 5.4 6.9 8.2-.9 3.5-4.6.8-6.9.8s-6 2.7-6.9-.8C4.3 16.4 9 11 12 11Z"/>
   <path fill="${p.accent}" stroke="none" opacity=".68" d="M12 18.4c-8-5 0-6 0-3.6 0-2.4 8-1.4 0 3.6Z"/>
  </g>`));
 root.style.setProperty('--ff-paper-heart',pen(148,20,p.ink,'<path d="M1 13Q19 20 39 15C56 10 80 16 83 6C85 0 76 1 74 6C72 1 63 0 65 6C68 16 92 10 109 15Q129 20 147 13"/>'));
 paperId.value=choice;
 if(save)try{
  doc.defaultView?.localStorage.setItem(key,inks[p.base]);
  doc.defaultView?.localStorage.setItem(key+'.paper',choice);
 }catch{}
}
export const headerLayouts={center:'居中双行',row:'姓名日期同行',stack:'靠左双行'};
export const headerLayout=signal<keyof typeof headerLayouts>('center');
export function setHeaderLayout(doc:Document,value:string,save=true){
 const layout=value==='row'||value==='stack'?value:'center';
 doc.documentElement.dataset.fufuHeader=layout;
 headerLayout.value=layout;
 if(save)try{doc.defaultView?.localStorage.setItem(key+'.header.v2',layout)}catch{}
}
export function loadPaper(doc:Document){
 let id='seasalt',header='center';
 try{
  const storage=doc.defaultView?.localStorage;
  id=storage?.getItem(key+'.paper')||originalPaper[inks.indexOf(storage?.getItem(key)||'')]||id;
  header=storage?.getItem(key+'.header.v2')||header;
 }catch{}
 setHeaderLayout(doc,header,false);
 setPaper(doc,id,false);
}
export function clearPaper(doc:Document){
 const root=doc.documentElement;
 delete root.dataset.fufuPaper;delete root.dataset.fufuInk;delete root.dataset.fufuHeader;
 for(const k of ['tone','ink','accent','search','lens','ball','rolling','string','paw','heart','check','checked','tick',...Object.keys(iconPaths)])root.style.removeProperty('--ff-paper-'+k);
 fufuReady.value=false;
}

// Extra paper shades reuse the package's cool-pigment masks; warm fur stays unchanged.
const pigment:Record<string,number[]>={
 warm:[1,.62,.29],peach:[1,.44,.25],pomegranate:[1,.05,.2],frost:[.29,.72,.86],moonmist:[.34,.4,1],
 light:[.2,.54,.86],
};
// The new yarn has only blue pigment, so the whole image can use one matrix.
// Keep the original navy contour, grain and transparent margins at every size.
const yarnPigment:Record<string,number[]> = {
 ...pigment, sage:[0,.78,.54], sakura:[1,0,.36], lilac:[.45,0,1],
 dark:[.08,.58,1], twilight:[.67,.17,.94],
};
function inkMatrix(rgb:number[],gain=1){
 const channels=rgb.flatMap(a=>[+(gain*(1-a)).toFixed(3),0,+(gain*a).toFixed(3),0,0]);
 return [...channels,0,0,0,1,0].join(' ');
}
function yarnArt(choice:string){
 const rgb=yarnPigment[choice];
 if(!rgb)return 'url("'+yarn+'")';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="192" height="128" viewBox="0 0 192 128"><filter id="ink" color-interpolation-filters="sRGB"><feColorMatrix values="${inkMatrix(rgb)}"/></filter><image width="192" height="128" filter="url(#ink)" xlink:href="YARN"/></svg>`;
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg).replace('YARN',yarn)+'")';
}
// One shared animated image. Only the connecting strand changes length.
// The loop stays fixed and the disk rotates by distance / radius.
function rollingYarn(choice:string){
 const {accent,ink}=papers[choice],rgb=yarnPigment[choice];
 const timing='dur="2.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".37 0 .63 1;.37 0 .63 1"';
 const long='M14.2 24 Q18.86 25.6 24.685 24.1 C30.044 22.5 32.84 24 37.5 24';
 const short='M28.8 24 Q30.54 25.1 32.715 24.1 C34.716 22.7 35.76 24 37.5 24';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="216" height="120" viewBox="0 0 54 30">
  <defs>
   <clipPath id="disc"><circle r="10.27"/></clipPath>
   ${rgb?`<filter id="ink" color-interpolation-filters="sRGB"><feColorMatrix values="${inkMatrix(rgb)}"/></filter>`:''}
   <g id="thread">
    <path d="${long}"><animate attributeName="d" values="${long};${short};${long}" ${timing}/></path>
    <path d="M37.5 24 Q41.1 24 43.5 21.5 C47 17.8 42.5 16.8 40.6 19.4 C37 24.1 46 28.2 50.8 21.9"/>
   </g>
  </defs>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
   <use xlink:href="#thread" stroke="${accent}" stroke-width="1.55"/>
   <use xlink:href="#thread" stroke="#fff" stroke-opacity=".48" stroke-width=".68"/>
  </g>
  <g transform="translate(12 14.5)">
   <animateTransform attributeName="transform" type="translate" values="12 14.5;26.6 14.5;12 14.5" ${timing}/>
   <g clip-path="url(#disc)">
    <animateTransform attributeName="transform" type="rotate" values="-38.2;41.47;-38.2" ${timing}/>
    <image x="-12.7" y="-12.7" width="37.5" height="25" ${rgb?'filter="url(#ink)"':''} xlink:href="YARN"/>
    <circle r="10.05" fill="none" stroke="${ink}" stroke-width=".37"/>
   </g>
  </g>
 </svg>`;
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg).replace('YARN',yarn)+'")';
}

export function tintWrap(wrap:string,choice:string,key:string){
 const rgb=pigment[choice];
 if(!rgb)return wrap;
 const gain=key==='paint' ? .76 : 1;
 const matrix=encodeURIComponent(inkMatrix(rgb,gain));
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

// Reuse the exported SVG paths. Only the stationery colours change, never
// portraits, character markup, or the warm colours in the kitten paintings.
export function noteArt(raw:string,id:string,part:'punch'|'looseleaf'|'strip'|'quietframe'|'inkframe'|'chalk'|'line'|'curl'|'matte'|'write'){
 const src=raw.match(/^url\(["']?data:image\/svg\+xml;base64,([\w+/=]+)["']?\)$/)?.[1];
 if(!src||src.length>12000||!Object.hasOwn(papers,id))return '';
 const {paper,accent,base}=papers[id];
 const mix=(a:string,b:string,k:number)=>'#'+[1,3,5].map(i=>
  Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')
 ).join('');
 const shade=(k:number)=>mix(paper,accent,k);
 // The five original drawing sets already carry matching pen colours.
 // For the other seven papers, recolour the original paths, including tabs
 // and frame corners, rather than borrowing a blue line on plum paper.
 const stationery=part==='looseleaf'||part==='punch'||part==='strip';
 if(!stationery && originalPaper[base]===id)return '';
 const strength=part==='chalk'||part==='curl' ? .54 : part==='looseleaf' ? .49 : part==='line' ? .83 : base===4 ? .76 : .94;
 const colors=part==='punch'?[shade(.30),paper,base===4?paper:'#ffffff',shade(.35)]:[shade(strength)];
 try{
  const svg=atob(src);
  if(part==='strip'){
   // The downloaded strip contains two hand-drawn strokes around an opaque
   // fill. Keep the original as a silhouette and paint only the strokes here.
   const edge=svg.replace(/fill="#[a-f0-9]{6}"/gi,'fill="none"')
    .replace(/stroke="#[a-f0-9]{6}"/gi,'stroke="'+shade(base===4 ? .56 : .74)+'"');
   return 'url("data:image/svg+xml;base64,'+btoa(edge)+'")';
  }
  const slots=Array.from(new Set(svg.match(/#[\da-f]{6}\b/gi)));
  if(!slots.length||slots.length>colors.length)return '';
  const painted=svg.replace(/#[\da-f]{6}\b/gi,c=>colors[slots.indexOf(c)]);
  return 'url("data:image/svg+xml;base64,'+btoa(painted)+'")';
 }catch{return ''}
}

// The first five papers include matching outlines. Their extra variants
// share those paths, but never their blue, pink or green stroke colours.
// Restrict replacements to opaque SVG paint attributes, preserving the
// cream paper, golden stars, clip paths and all raster illustrations.
export function accentArt(raw:string,id:string){
 const src=raw.match(/^url\(["']?data:image\/svg\+xml;base64,([\w+/=]+)["']?\)$/)?.[1];
 if(!src||src.length>12000||!Object.hasOwn(papers,id))return '';
 const {base,ink,paper,accent}=papers[id];
 if(originalPaper[base]===id)return '';
 try{
  const input=atob(src);
  const tinted=input.replace(/((?:stroke|fill|stop-color)=["'])#([a-f0-9]{6})(?=["'])/gi,(all,key,hex)=>{
   const [r,g,b]=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16));
   if(r>g && g>b && base!==4)return all;
   if(r>230 && g>180 && b<170)return all;
   const light=(r+g+b)/765;
   const level=base===4?1-light:light;
   const weight=Math.min(1,Math.max(0,(level-.4)/.58));
   const color=level<.32?ink:accent;
   const out=[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*(1-weight)+
     parseInt(paper.slice(i,i+2),16)*weight).toString(16).padStart(2,'0')).join('');
   return key+'#'+out;
  });
  return input===tinted?'':'url("data:image/svg+xml;base64,'+btoa(tinted)+'")';
 }catch{return ''}
}

// Paint inside the original torn path, under every sticker and binding ring.
export function shelfGrid(raw:string,id:string){
 const src=raw.match(/^url\(["']?data:image\/svg\+xml;base64,([\w+/=]+)["']?\)$/)?.[1];
 if(!src||src.length>12000||!Object.hasOwn(papers,id))return '';
 try{
  const svg=atob(src);
  if(!svg.includes('viewBox="0 0 345 80"')||!svg.includes('fill="#fffaf1"')||svg.includes('<pattern'))return '';
  const {base,accent}=papers[id];
  const night=base===4;
  const grid=`<defs><pattern id="ff-grid" patternUnits="userSpaceOnUse" width="11" height="10"><rect width="11" height="10" fill="#fffaf1"/><path d="M0 5H11M5.5 0V10" fill="none" stroke="${night?'#92714f':accent}" stroke-opacity=".21" stroke-width=".66"/></pattern></defs>`;
  const paper=svg.replace('fill="#fffaf1"','fill="url(#ff-grid)"').replace('</svg>',grid+'</svg>');
  return 'url("data:image/svg+xml;base64,'+btoa(paper)+'")';
 }catch{return ''}
}

// A single reusable transparent tile from the actual packaged cotton. Its
// luminance becomes opacity so the fibres do not hide the selected paper tone.
export function cottonGrain(value:string,night:boolean){
 const image=value.match(/^url\(["']?(data:image\/webp;base64,[\w+/=]+)["']?\)$/)?.[1];
 if(!image)return '';
 const rgb=night?[.96,.90,.85]:[.34,.20,.13];
 const matrix=rgb.map(c=>'0 0 0 0 '+c).join(' ')+(night?' 0 -1.8 0 0 1.76':' 0 -1.68 0 0 1.65');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="480" height="480" viewBox="0 0 480 480"><filter id="grain" color-interpolation-filters="sRGB"><feColorMatrix values="${matrix}"/></filter><image width="480" height="480" filter="url(#grain)" xlink:href="COTTON"/></svg>`;
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg).replace('COTTON',image)+'")';
}
