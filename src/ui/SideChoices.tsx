import {createPortal} from 'preact/compat';
export const inks=['海盐蓝','莓果粉','松叶绿','丁香紫','月夜蓝'];
function inkKey(preview:boolean){return preview?'ff-demo.ink':'st-starport.ff.ink'}
export function setInk(doc:Document,value:string,preview=true){
 doc.documentElement.dataset.fufuInk=inks.includes(value)?value:inks[0];
 try{doc.defaultView?.localStorage.setItem(inkKey(preview),value)}catch{}
}
export function loadInk(doc:Document,preview=true){
 try{doc.documentElement.dataset.fufuHeader=doc.defaultView?.localStorage.getItem(inkKey(preview)+'.header.v2')||'center'}catch{}
 let value=inks[0];
 try{value=doc.defaultView?.localStorage.getItem(inkKey(preview))||value}catch{}
 doc.documentElement.dataset.fufuInk=inks.includes(value)?value:inks[0];
}
import { fufuActive } from '../look/storePolicy';
import {cloneElement, isValidElement, toChildArray, type ComponentChildren, type VNode} from 'preact';
import {useState,useEffect,useRef,useLayoutEffect} from 'preact/hooks';
import './SideChoices.css';

type Side='left'|'right';
type Node=VNode<{children?:ComponentChildren;class?:string;title?:string;hidden?:boolean;'data-side-name'?:string;'data-side-id'?:string;'data-side-art'?:string}>;
const initial={left:['预设','API','世界书','人设','美化','正则','扩展','脚本'],right:['本卡','手账','数据']};
function text(c:ComponentChildren):string {
 return toChildArray(c).map(n=>isValidElement(n)?text((n as Node).props.children):String(n)).join('').trim();
}
const remembered=new Map<string,string[]>();
function read(key:string){
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'null');
  if(Array.isArray(saved)&&saved.every(x=>typeof x==='string'))return [...new Set<string>(saved)];
 }catch{}
 return remembered.get(key);
}
type ChoicesProps={
 side:Side; extra?:VNode<{children?:ComponentChildren}>;children:ComponentChildren;viewport?:Window;visible?:boolean;preview?:boolean
};
export function SideChoices(props:ChoicesProps){
 if(!props.preview&&!fufuActive.value)return <>{props.children}</>;
 return <ActiveChoices {...props}/>;
}
function ActiveChoices({side,children,extra,viewport=window,visible=true,preview=false}:ChoicesProps){
 const left=side==='left';
 const [lower,zone]=useState(false);
 const max=left&&!lower?8:5;
 const key=(preview?'ff-demo':'st-starport')+'.choices.v1.'+side;
 const [mobile,setMobile]=useState(()=>viewport.matchMedia('(max-width:600px)').matches);
 const [saved,setSaved]=useState(()=>read(key));
 const stripKey=key+'.strip';
 const [stripSaved,storeStrip]=useState(()=>left?read(stripKey)??[]:[]);
 const [stripDraft,editStrip]=useState<string[]>([]);
 const [draft,setMain]=useState<string[]|null>(null);
 const [query,setQuery]=useState('');
 const [stars,setStars]=useState(false);
 const [tip,setTip]=useState('');
 const [header,setHeader]=useState('center');
 const [ink,setDraftInk]=useState(inks[0]);
 const [slot,setSlot]=useState<HTMLElement|null>(null);
 const anchor=useRef<HTMLSpanElement>(null);
 const modal=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  const media=viewport.matchMedia('(max-width:600px)');
  const update=()=>setMobile(media.matches);
  media.addEventListener('change',update);
  return ()=>media.removeEventListener('change',update);
 },[viewport]);
 const wrappers=toChildArray(children);
 const raw=left?wrappers.flatMap(n=>isValidElement(n)?toChildArray((n as Node).props.children):[]):[...wrappers,...toChildArray(extra?.props.children)];

 useLayoutEffect(()=>{
  if(preview)return;
  loadInk(viewport.document,false);
  return ()=>{if(!fufuActive.peek()){delete viewport.document.documentElement.dataset.fufuInk;delete viewport.document.documentElement.dataset.fufuHeader}};
 },[preview,viewport]);
 const active=mobile&&raw.every(n=>isValidElement(n)&&n.type==='button');
 const open=active&&visible&&draft!==null;
 useLayoutEffect(()=>{
  const el=modal.current;
  if(open&&!el?.open)el?.showModal();
  if(!open){if(el?.open)el.close();if(draft)setMain(null)}
 },[open]);
 useLayoutEffect(()=>{
  const parent=anchor.current?.closest(left?'.stm-left-sidebar':'.stm-current');
  setSlot(parent?.querySelector<HTMLElement>('.ff-pen-slot')??null);
 },[active,visible]);
 if(!active)return <>{children}</>;
 const entries=(raw as Node[]).filter(n=>!n.props.hidden).map((node,i)=>{
  const p=node.props;
  const name=p['data-side-name']||text(p.children).replace(/\s+\d+$/,'')||p.title||'模块 '+(i+1);
  const id=p['data-side-id']||String(node.key??name);
  return {name,id,node};
 });
 const map=new Map(entries.map(e=>[e.id,e]));
 const defaults=initial[side].map(n=>entries.find(e=>e.name===n)?.id).filter((id):id is string=>!!id);
 const available=(ids:string[],limit=max)=>ids.flatMap(id=>{const e=map.get(id);return e?[e]:[]}).slice(0,limit);
 const selected=available(saved??defaults,left?8:5),editing=available(lower?stripDraft:draft??[]);
 const strip=available(stripSaved,5);
 const setDraft=lower?editStrip:setMain;
 function switchZone(value:boolean){zone(value);setQuery('');setTip('');setStars(false);modal.current?.querySelector('.ff-choice-scroll')?.scrollTo(0,0)}
 const ids=editing.map(e=>e.id);
 function start(){setHeader(viewport.document.documentElement.dataset.fufuHeader||"center");setDraftInk(viewport.document.documentElement.dataset.fufuInk||inks[0]);setTip('');setStars(false);setQuery('');switchZone(false);editStrip(strip.map(e=>e.id));setMain(selected.map(e=>e.id))}
 function save(){
  setInk(viewport.document,ink,preview);
  viewport.document.documentElement.dataset.fufuHeader=header;
  try{viewport.localStorage.setItem(inkKey(preview)+'.header.v2',header)}catch{}
  function persist(k:string,v:string[]){
   remembered.set(k,v);
   try{localStorage.setItem(k,JSON.stringify(v))}catch{}
  }
  const main=draft??[];
  persist(key,main);setSaved(main);
  if(left){persist(stripKey,stripDraft);storeStrip(stripDraft)}
  setMain(null);
 }
 function move(i:number,step:number){
  const next=ids.slice();next.splice(i+step,0,...next.splice(i,1));setDraft(next);setTip('');
 }
 const all=entries.filter(e=>!ids.includes(e.id));
 const optional=(s:string)=>/^星[绘声忆撰航]/.test(s);
 const candidates=all.filter(e=>query.trim()? (e.name+' '+(e.node.props.title||'')).toLowerCase().includes(query.trim().toLowerCase()):stars||!optional(e.name));
 const button=(e:typeof entries[number])=>{
  const p=e.node.props,large=p.class?.split(' ').includes('stm-topbar-tile');
  const props={'data-side-art':e.name, title:p.title||e.name};
  if(!left||large)return cloneElement(e.node,props);
  return cloneElement(e.node,{...props,class:'stm-topbar-tile '+(p.class?.includes('active')?'active':'')},
   <span class="stm-topbar-tile-ico">{toChildArray(p.children).find(n=>isValidElement(n)&&['i','img','svg'].includes(String(n.type)))||'✧'}</span>,
   <span class="stm-topbar-tile-lbl">{e.name}</span>);
 };
 const edit=<button type="button" class="ff-personalize" data-side-art="自选" title={left?'自选左栏':'自选右栏'} aria-label={left?'自选左栏':'自选右栏'} onClick={start}><span aria-hidden="true">✎</span></button>;
 return <>
  <span hidden class="ff-anchor" ref={anchor}/>
  {slot?createPortal(edit,slot):edit}
  {left?<div class="stm-topbar-bento ff-personal-grid">{selected.map(button)}</div>:selected.map(button)}
  {left&&strip.length>0&&<div class="ff-mini-strip" aria-label="下方纸带">{strip.map(e=>cloneElement(e.node,{class:'ff-mini-link','data-side-art':e.name,title:e.name},<span>{e.name}</span>))}</div>}
  {open&&<dialog ref={modal} class="ff-choices" aria-label={left?'左栏自选':'右栏自选'} onCancel={()=>setMain(null)} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)setMain(null)}}}>
   <header><strong>{left?'左栏':'右栏'}自选</strong><small>{ids.length} / {max}</small><button type="button" aria-label="取消" onClick={()=>setMain(null)}>×</button></header>
   {left&&<div class="ff-zones"><button type="button" aria-pressed={!lower} onClick={()=>switchZone(false)}>大图标 {draft?.length}/8</button><button type="button" aria-pressed={lower} onClick={()=>switchZone(true)}>下方纸带 {stripDraft.length}/5</button></div>}
   <div class="ff-choice-scroll">
    <div class="ff-inks" aria-label="手账配色">{inks.map(n=><button type="button" key={n} aria-pressed={ink===n} onClick={()=>setDraftInk(n)}>{n}</button>)}</div>
    <div class="ff-zones ff-header-options"><button type="button" aria-pressed={header==='center'} onClick={()=>setHeader('center')}>居中页眉</button><button type="button" aria-pressed={header==='row'} onClick={()=>setHeader('row')}>顶栏横排</button><button type="button" aria-pressed={header==='stack'} onClick={()=>setHeader('stack')}>日期放下方</button></div>
    {editing.map((e,i)=><div class="ff-picked-tool" key={e.id}>
     <i data-side-art={e.name}/><b>{e.name}</b>
     <button type="button" disabled={!i} aria-label={'上移'+e.name} onClick={()=>move(i,-1)}>↑</button>
     <button type="button" disabled={i===ids.length-1} aria-label={'下移'+e.name} onClick={()=>move(i,1)}>↓</button>
     <button type="button" aria-label={'收起'+e.name} onClick={()=>{setDraft(ids.filter(id=>id!==e.id));setTip('')}}>−</button>
    </div>)}
    {!ids.length&&<p>{lower?'选好入口并保存，纸带就会出现在最近对话上方。':'点小铅笔，随时可以加回来。'}</p>}
    <input type="search" aria-label="搜索入口" placeholder="搜索可添加的入口…" value={query} onCompositionEnd={e=>setQuery(e.currentTarget.value)} onInput={e=>{if(!e.isComposing)setQuery(e.currentTarget.value)}}/>
    <div class="ff-available">{candidates.map(e=><button type="button" key={e.id} aria-label={'添加'+e.name} onClick={()=>{
     if(ids.length>=max){setTip('已放满，先点减号收起一项。');return}
     setDraft([...ids,e.id]);setQuery('');setTip('')
    }}>＋ {e.name}</button>)}</div>
    {!query&&all.some(e=>optional(e.name))&&<button class="ff-tucked" type="button" aria-expanded={stars} onClick={()=>setStars(!stars)}>{stars?'收起其他模块 ▴':'显示其他模块 ▾'}</button>}
    {query&&!candidates.length&&<p>没有匹配的入口</p>}
   </div>
   <small role="status">{tip||'用箭头调整顺序，减号只收起入口。'}</small>
   <footer><button type="button" onClick={()=>{setDraft(lower?[]:defaults);setTip('');setStars(false);setQuery('')}}>恢复默认</button><button type="button" onClick={save}>保存</button></footer>
  </dialog>}
 </>;
}
