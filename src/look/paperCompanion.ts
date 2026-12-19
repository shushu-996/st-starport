import {watchPaperNotices} from './paperNotices';
import {watchPaperKeyboard} from './paperKeyboard';
import {compactLayout} from '../ui/views';
import {paperLayout,paperProfile} from './paperLayout';
import {decorateComposer,installReaction} from './paperMotion';
import {computed,effect} from '@preact/signals';

type Pose='idle'|'typing'|'wait'|'happy'|'fail';
export function petController(draw:(pose:Pose)=>void,hasDraft:()=>boolean){
 let active:object|undefined, pending:object|undefined;
 let timer:ReturnType<typeof setTimeout>|undefined;
 let shown:Pose='idle', chatted=false;
 const show=(pose:Pose)=>{if(shown!==pose){shown=pose;draw(pose)}};
 const rest=()=>{clearTimeout(timer);show(hasDraft()?'typing':chatted?'happy':'idle')};
 const cancel=()=>{active=pending=undefined;rest()};
 function received(round:object){
  if(round!==active && round!==pending)return;
  chatted=true;cancel();
 }
 return {
  start(round:object){clearTimeout(timer);pending=undefined;active=round;show('wait')},
  end(round:object,failed:boolean,hasReply=false){
   if(round!==active)return;
   // GENERATION_ENDED can precede STOPPED or the actual message. An absent
   // receipt isn't a failure. Keep accepting a late reply until the next round.
   clearTimeout(timer);
   timer=setTimeout(()=>{
    if(active!==round)return;
    if(hasReply){received(round);return}
    pending=round;active=undefined;
    if(!failed||hasDraft()){rest();return}
    show('fail');
    timer=setTimeout(rest,3000);
   },failed?350:100);
  },
  received,
  input(){if(!active)rest()},
  cancel,
  enterChat(){chatted=false;cancel()},
  dispose(){clearTimeout(timer);active=pending=undefined;show('idle')}
 };
}
export let pet:ReturnType<typeof petController>|undefined;
export function installPaperCompanion(){
 const notices=computed(()=>paperProfile.value.notices.join(' '));
 effect(()=>{
  if(!paperLayout.value || !compactLayout.value)return;
  const editor=document.querySelector<HTMLTextAreaElement>('#sheld #send_textarea');
  const chat=document.getElementById('chat');
  if(editor && chat)return watchPaperKeyboard(editor,chat);
 });
 effect(()=>{
  const names=notices.value;
  if(names)return watchPaperNotices(document,names.split(' '));
 });
 effect(()=>{
  if(!paperLayout.value)return;
  const chat=document.getElementById('chat');
  if(!chat||typeof ResizeObserver==='undefined')return;
  let width=-1;
  const observer=new ResizeObserver(([entry])=>{
   if(!entry || entry.contentRect.width===width)return;
   width=entry.contentRect.width;
   const style=getComputedStyle(chat);
   const left=chat.clientLeft-parseFloat(style.borderLeftWidth);
   const right=chat.offsetWidth-chat.clientWidth-chat.clientLeft-parseFloat(style.borderRightWidth);
   const shift=Math.max(-5,Math.min(5,(right-left)/2));
   chat.style.setProperty('--stn-scroll-shift',shift+'px');
  });
  observer.observe(chat);
  return ()=>{observer.disconnect();chat.style.removeProperty('--stn-scroll-shift')};
 });
 const behavior=computed(()=>{
  const {companion,id,placeholder,motion,label}=paperProfile.value;
  return companion?JSON.stringify([id,placeholder,motion,label]):'';
 });
 effect(()=>{
  if(!behavior.value)return;
  const {placeholder,motion,label}=paperProfile.peek();
  const form=document.getElementById('send_form'),input=document.querySelector<HTMLTextAreaElement>('#send_textarea');
  if(!form||!input)return;
  const removeArt=decorateComposer(form,input,placeholder,motion);
  const poke=installReaction(form,label);
  const previous=form.getAttribute('data-pose');
  const controller=petController(pose=>{
   poke.reset();
   if(pose==='idle')form.removeAttribute('data-pose');
   else form.setAttribute('data-pose',pose);
  },()=>!!input.value);
  pet=controller;
  controller.input();
  input.addEventListener('input',controller.input);
  return ()=>{
   input.removeEventListener('input',controller.input);
   poke.dispose();
   controller.dispose();pet=undefined;removeArt();
   if(previous!==null)form.setAttribute('data-pose',previous);
   else form.removeAttribute('data-pose');
  };
 });
}
