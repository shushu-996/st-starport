import {watchToastCats} from './toastCats';
import {readMissingPaper} from './fufuRecovery';
import {fufuActive,selectedPaperTheme} from './storePolicy';
import {loadPaper,clearPaper,fufuReady} from './fufuPalette';
import './fufuSurfaces.css';
import './paperTemplate.css';
import './paperControls.css';
import './paperHost.css';
import './fufuModules.css';
import './paperStates.css';
import {mountFufuAssets} from './fufuAssets';
import {decorateComposer} from './fufuMotion';
import './fufuMotion.css';
import './fufuSoft.css';
import {effect} from '@preact/signals';

type Pose='idle'|'typing'|'wait'|'happy'|'fail';
export function petController(draw:(pose:Pose)=>void,hasDraft:()=>boolean){
 let active:object|undefined,settle:ReturnType<typeof setTimeout>|undefined,reset:ReturnType<typeof setTimeout>|undefined;
 let shown:Pose='idle';
 const show=(pose:Pose)=>{if(shown!==pose){shown=pose;draw(pose)}};
 const clear=()=>{clearTimeout(settle);clearTimeout(reset)};
 const rest=()=>{clear();active=undefined;show(hasDraft()?'typing':'idle')};
 function finish(round:object,ok:boolean){
  if(active!==round)return;
  clear();active=undefined;
  if(hasDraft()){show('typing');return}
  show(ok?'happy':'fail');
  reset=setTimeout(rest,ok?1600:3000);
 }
 return {
  start(round:object){clear();active=round;show('wait')},
  end(round:object,failed:boolean){
   if(round!==active)return;
   clearTimeout(settle);
   settle=setTimeout(()=>finish(round,false),failed?250:1200);
  },
  received(round:object,valid:boolean){if(valid)finish(round,true);else this.end(round,true)},
  input(){if(!active)rest()},
  cancel:rest,
  dispose(){clear();active=undefined;show('idle')}
 };
}
export let pet:ReturnType<typeof petController>|undefined;
export function installFufuPet(){
 effect(()=>{
  if(!fufuActive.value)return;
  const name=selectedPaperTheme.value;
  document.documentElement.setAttribute('data-stm-fufu','');
  loadPaper(document);
  const removeAssets=mountFufuAssets(document,()=>{
   if(document.getElementById('stn-card-look')||document.getElementById('custom-style')?.getAttribute('media')==='not all')return Promise.resolve('');
   return readMissingPaper(name);
  });
  return ()=>{
   removeAssets();clearPaper(document);
   document.documentElement.removeAttribute('data-stm-fufu');
  };
 });
 effect(()=>{
  if(!fufuReady.value)return;
  const stopCats=watchToastCats(document);
  const chat=document.getElementById('chat');
  if(!chat||typeof ResizeObserver==='undefined')return stopCats;
  const observer=new ResizeObserver(()=>{
   const style=getComputedStyle(chat);
   const left=chat.clientLeft-parseFloat(style.borderLeftWidth);
   const right=chat.offsetWidth-chat.clientWidth-chat.clientLeft-parseFloat(style.borderRightWidth);
   const shift=Math.max(-5,Math.min(5,(right-left)/2));
   chat.style.setProperty('--ff-scroll-shift',shift+'px');
  });
  observer.observe(chat);
  return ()=>{observer.disconnect();chat.style.removeProperty('--ff-scroll-shift');stopCats()};
 });
 effect(()=>{
  if(!fufuReady.value)return;
  const form=document.getElementById('send_form'),input=document.querySelector<HTMLTextAreaElement>('#send_textarea');
  if(!form||!input)return;
  const removeArt=decorateComposer(form,input);
  const previous=form.getAttribute('data-pose');
  const controller=petController(pose=>{
   if(pose==='idle')form.removeAttribute('data-pose');
   else form.setAttribute('data-pose',pose);
  },()=>!!input.value);
  pet=controller;
  controller.input();
  input.addEventListener('input',controller.input);
  return ()=>{
   input.removeEventListener('input',controller.input);
   controller.dispose();pet=undefined;removeArt();
   if(previous!==null)form.setAttribute('data-pose',previous);
  };
 });
}
