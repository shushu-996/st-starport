/** The package supplies its own caption, glyphs, placement and artwork. */
export function decorateComposer(form:HTMLElement,input:HTMLTextAreaElement,placeholder:string,motion:string){
 const paper=form.querySelector('#nonQRFormItems');
 const old=input.getAttribute('placeholder');
 if(placeholder)input.placeholder=placeholder;
 const sleep=form.ownerDocument.createElement('span');
 sleep.className='stn-companion-motion';
 sleep.setAttribute('aria-hidden','true');
 for(const z of motion){
  const letter=form.ownerDocument.createElement('i');
  letter.textContent=z;sleep.append(letter);
 }
 if(motion)paper?.append(sleep);
 return ()=>{
  sleep.remove();
  if(placeholder && input.placeholder===placeholder){
   if(old===null)input.removeAttribute('placeholder');else input.placeholder=old;
  }
 };
}

// The companion responds only while waiting for a generation.
export function installReaction(form:HTMLElement,label:string){
 let timer:ReturnType<typeof setTimeout>|undefined;
 let taps=0;
 function reset(){
  taps=0;
  clearTimeout(timer);
  timer=undefined;
  form.removeAttribute('data-stn-reaction');
 }
 function poke(event:MouseEvent){
  event.stopPropagation();
  if(form.dataset.pose!=='wait'||taps>=3)return;
  taps++;
  clearTimeout(timer);
  if(taps===1)form.setAttribute('data-stn-reaction','curious');
  if(taps===3)form.setAttribute('data-stn-reaction','startled');
  timer=setTimeout(reset,taps===3?1200:800);
 }
 // Mobile and desktop skins can use different positioning contexts.
 const buttons=(label?[form,form.querySelector('#nonQRFormItems')]:[]).map(parent=>{
  const button=form.ownerDocument.createElement('button');
  button.type='button';
  button.className='stn-companion-trigger';
  button.setAttribute('aria-label',label);
  button.addEventListener('mousedown',e=>e.preventDefault());
  button.addEventListener('click',poke);
  parent?.append(button);
  return button;
 });
 return {reset,dispose(){reset();for(const button of buttons)button.remove()}};
}

// Update only the characters. Replacing the text node looks like streamed
// content replacement to subtree childList observers in the chat.
export function updateStatusText(node:Element,label:string){
 const text=node.firstChild;
 if(text?.nodeType===3 && !text.nextSibling){
  if(text.nodeValue!==label)text.nodeValue=label;
 }else if(node.textContent!==label)node.textContent=label;
}

// Keep the clock across streamed DOM replacements of the same message.
// Use the host's measured duration when available, never total generation time.
export function thoughtClock(){
 type Clock={node:HTMLElement;started:number;timer?:ReturnType<typeof setTimeout>};
 const running=new Map<string,Clock>();
 const durations=new WeakMap<HTMLElement,string>();
 function stop(key:string){
  const row=running.get(key);
  if(row){clearTimeout(row.timer);running.delete(key)}
  return row;
 }
 function tick(key:string,row:Clock){
  if(!row.node.isConnected){stop(key);return}
  const ms=performance.now()-row.started;
  const label='思考中 · '+Math.floor(ms/1000)+' 秒';
  updateStatusText(row.node,label);
  row.timer=setTimeout(()=>tick(key,row),Math.max(20,1000-ms%1000));
 }
 function update(key:string,node:HTMLElement,state:string,elapsed=''){
  if(state==='thinking'){
   const previous=running.get(key);
   if(previous){
    if(previous.node!==node){node.textContent=previous.node.textContent||'思考中 · 0 秒';previous.node=node}
    return;
   }
   durations.delete(node);
   const row={node,started:performance.now()};
   running.set(key,row);tick(key,row);return;
  }
  const row=stop(key);
  if(row)durations.set(node,((performance.now()-row.started)/1000).toFixed(1)+'s');
  const value=elapsed||durations.get(node);
  const label=state==='stopped'?'已停止':value?'思考了 '+value.replace(/s$/,'')+' 秒' : '思考记录';
  updateStatusText(node,label);
 }
 return {update,clear(){for(const key of running.keys())stop(key)}};
}
