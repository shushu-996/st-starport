import { type BallActivation, acuPet, stablePetPath } from './floatingActivation';
type Root = Document | ShadowRoot;
export type Ball = {selector:string;label:string;displayName?:string;icon?:string;activation?:BallActivation;manual?:boolean; source?:string; menu?:{selector:string; items:{key:string;label:string}[]}};
const excluded = '#quick-reply-rocket-button,#qr-assistant-settings,#top-bar,#send_form,dialog,[role=dialog],#stn-root,.stn-sheet,.stn-panel,[data-stn-qr-picker]';

function nested(el:Element): Root | null {
  if (el.shadowRoot) return el.shadowRoot;
  if (el.localName !== 'iframe') return null;
  try { return (el as HTMLIFrameElement).contentDocument; } catch { return null; }
}

function unique(root:Root,selector:string) {
  const all = root.querySelectorAll<HTMLElement>(selector);
  return all.length===1 ? all[0] : null;
}

function localPath(el:HTMLElement,root:Root) {
  if(el.matches(acuPet) && unique(root,acuPet)===el)return acuPet;
  const parts:string[]=[];
  for (let node:HTMLElement|null=el;node;node=node.parentElement) {
    const tag=node.localName;
    const names=[node.id && '#'+CSS.escape(node.id), ...['data-testid','name','aria-label','title'].map(k=>{
      const v=node!.getAttribute(k);
      return v && tag+'['+k+'="'+CSS.escape(v)+'"]';
    }),node.classList.length && tag+[...node.classList].map(v=>'.'+CSS.escape(v)).join('')];
    for(const name of names) if(name && unique(root,name)===node) return [name,...parts].join(' > ');
    let n=1;
    for(let prev=node.previousElementSibling;prev;prev=prev.previousElementSibling) if(prev.localName===tag)n++;
    parts.unshift(tag+':nth-of-type('+n+')');
  }
  return parts.join(' > ');
}

export function describe(el:HTMLElement, manual=false):Ball {
  const label=(el.title || el.ariaLabel || el.innerText || el.id || String(el.className) || '悬浮按钮').replace(/[<>&"']/g,'').trim().slice(0,40);
  const path:string[]=[];
  let current:HTMLElement|null=el;
  while(current) {
    const root=current.getRootNode() as Root;
    path.unshift(localPath(current,root));
    current=('host' in root ? root.host : root.defaultView?.frameElement) as HTMLElement|null;
    if(root===document)break;
  }
  return {selector:path.length===1 ? path[0] : JSON.stringify(path),label,manual};
}

function candidate(el:HTMLElement, manual=false) {
  if (!el.style || el.matches('html,body,iframe,input,textarea,select,form')) return false;
  const win=el.ownerDocument.defaultView;
  if(!win || !win.innerWidth || !win.innerHeight)return false;
  const css=win.getComputedStyle(el);
  if(!manual && css.position!=='fixed' && css.position!=='absolute')return false;
  if(el.closest(excluded) || el.querySelector('#quick-reply-rocket-button,input,textarea,iframe')) return false;
  if(css.visibility!=='visible' || css.opacity==='0')return false;
  const r=el.getBoundingClientRect();
  if(r.width<10 || r.height<10 || Math.max(r.width,r.height)>(manual?240:128) ||
     r.right<=0 || r.bottom<=0 || r.left>=win.innerWidth || r.top>=win.innerHeight) return false;
  if(manual)return true;
  const floating=css.position==='fixed' || css.position==='absolute' && /float|ball|fab|悬浮/i.test(el.id+' '+el.className);
  return floating && (css.cursor==='pointer' || !!el.onclick || el.matches('button,[role=button]') ||
    !!el.querySelector('button,[role=button]') || /float|ball|fab|悬浮/i.test(el.id+' '+el.className));
}

export function locate(selector:string,roots:Set<Root>) {
  let root:Root|null=document;
  const path:string[]=selector.startsWith('["') ? JSON.parse(selector) : [selector];
  for(let i=0;i<path.length && root;i++){
    roots.add(root);
    const el:HTMLElement|null=unique(root,stablePetPath(path[i]));
    if(!el)return null;
    if(i===path.length-1)return el;
    root=nested(el);
  }
  return null;
}

export function resolveBall(b:Ball,roots:Set<Root>) {
  const el=locate(b.selector,roots);
  if(!el || !candidate(el,b.manual))return null;
  if(b.selector.includes(':nth-of-type') && describe(el).label!==b.label)return null;
  return el;
}

export function scanBalls(saved:Ball[]) {
  const found=new Map(saved.map(b=>[b.selector,b]));
  const visit=(root:Root)=>{
    for(const el of root.querySelectorAll<HTMLElement>('*')){
      const child=nested(el);
      if(child && (el.shadowRoot || el.getClientRects().length))visit(child);
      if(!el.style || !el.matches('button,div,a,span,img,[role=button],[style], [id]') || !candidate(el))continue;
      const b=describe(el);
      if(!found.has(b.selector))found.set(b.selector,b);
    }
  };
  visit(document);
  return [...found.values()];
}

// Hit test under a temporary overlay so picking does not activate the plugin.
export function captureBall(done:(ball:Ball|null)=>void) {
  pickElement('点选悬浮球',el=>{
    let chosen:HTMLElement|null=null;
    for(let node=el;node;node=node.parentElement) {
      if(!candidate(node,true))continue;
      const css=node.ownerDocument.defaultView!.getComputedStyle(node);
      if(css.position==='fixed'){
        if(!chosen || node.querySelectorAll('button,a,[role=button]').length<2)chosen=node;
        break;
      }
      if(!chosen && (node.matches('button,[role=button],a') || node.onclick || css.cursor==='pointer' || css.position==='absolute'))chosen=node;
    }
    const ball=chosen ? describe(chosen,true) : null;
    done(ball);
  });
}

export function pickElement(prompt:string,done:(el:HTMLElement|null)=>void,open?:()=>void) {
  const dialog=document.querySelector<HTMLDialogElement>('dialog[open]:has(.stn-composer)');
  dialog?.close();
  const overlay=document.createElement('div');
  overlay.dataset.stnQrPicker='';
  overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;cursor:crosshair;touch-action:none;text-align:center;padding-top:12px';
  const style=document.createElement('style');
  style.textContent='.stn-sheet,.stn-sheet-backdrop,.stn-panel,.stn-dock-global{visibility:hidden!important;pointer-events:none!important}';
  const cancel=document.createElement('button');
  cancel.type='button';
  const bar=document.createElement('div');
  bar.dataset.stnPart='float-tools';
  bar.className='stn-scope stm-sel-pill stn-ball-prompt';
  const message=document.createElement('span');
  message.setAttribute('role','status');
  message.textContent=prompt;
  cancel.dataset.stnAction='tool';
  cancel.className='stn-btn stn-btn-small';
  cancel.textContent='取消捕获';
  bar.append(message,cancel);
  overlay.append(style,bar);
  document.body.append(overlay);
  const close=()=>{
    window.removeEventListener('keydown',key,true);
    clearTimeout(timer);
    overlay.remove();
    if(dialog?.isConnected && !dialog.open)dialog.showModal();
  };
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopImmediatePropagation();close();}};
  const timer=window.setTimeout(close,30000);
  window.addEventListener('keydown',key,true);
  overlay.onclick=e=>{
    e.preventDefault();e.stopPropagation();
    if(e.target===cancel){close();return;}
    if(bar.contains(e.target as Node))return;
    overlay.style.pointerEvents='none';
    let x=e.clientX,y=e.clientY;
    let root:Root=document;
    let el=root.elementFromPoint(x,y) as HTMLElement|null;
    while(el) {
      const child=nested(el);
      if(!child || child===root)break;
      if(el.localName==='iframe'){
        const rect=el.getBoundingClientRect();
        x=(x-rect.left)*el.offsetWidth/rect.width-el.clientLeft;
        y=(y-rect.top)*el.offsetHeight/rect.height-el.clientTop;
      }
      root=child;
      const next=root.elementFromPoint(x,y) as HTMLElement|null;
      if(next===el)break;
      el=next;
    }
    if(el?.localName==='iframe'){close();done(null);return;}
    try { done(el); } finally { close(); }
  };
  if(open) {
    try { open(); } catch(e) { close(); throw e; }
  }
}
