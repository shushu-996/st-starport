import { useState } from 'preact/hooks';
import { settings, saveSettings, toast } from '../st/st';
import { signal } from '@preact/signals';
import type { Reply } from '../core/composer';
import { scanBalls, captureBall, resolveBall, type Ball } from './floatingTargets';

let watching = false;
export const floatingReplies = signal<Reply[]>([]);
const available = () => settings().composer?.enabled !== false && !!document.getElementById('stn-composer-entry');
let observer:MutationObserver;
const roots = new Set<Document|ShadowRoot>();
let pending = false;
function schedule() {
  if (pending || !watching) return;
  pending=true;
  window.setTimeout(()=>{pending=false;syncFloatingBalls();},250);
}
function hide(el:HTMLElement) {
  const inert = el.inert;
  el.inert = true;
  const prev=['opacity','pointer-events'].map(k=>[k,el.style.getPropertyValue(k),el.style.getPropertyPriority(k)]);
  el.style.setProperty('opacity','0','important');
  el.style.setProperty('pointer-events','none','important');
  return ()=>{el.inert=inert;for(const [key,value,priority] of prev) el.style.setProperty(key,value,priority);};
}

const proxies = new Map<string,{reply:Reply; el:HTMLElement;restore:()=>void}>();
export function syncFloatingBalls() {
  observer?.disconnect();
  for(const root of roots)root.removeEventListener('load',schedule,true);
  roots.clear();
  roots.add(document);
  const saved = settings().floatingQr ?? [];
  watching = saved.length > 0;
  const desired = available() ? saved : [];
  for (const [key,p] of proxies) {
    const b=desired.find(b=>b.selector===key);
    if (b && p.el.isConnected) {
      let root=p.el.getRootNode() as Document|ShadowRoot;
      while(root!==document) {
        roots.add(root);
        const parent:Element|null=('host' in root ? root.host : root.defaultView?.frameElement) ?? null;
        if(!parent?.isConnected)break;
        root=parent.getRootNode() as Document|ShadowRoot;
      }
      if(root===document)continue;
    }
    p.restore();
    proxies.delete(key);
  }
  for (const b of desired) {
    if (proxies.has(b.selector)) continue;
    let el:HTMLElement|null;
    try { el=resolveBall(b,roots); } catch { continue; }
    if (!el)continue;
    const reply:Reply = {
      id:'ball:'+b.selector, group:'悬浮球', label:b.label,
      run:()=>{
        const target=el.querySelector<HTMLElement>('button,[role=button]') ?? el;
        if(target.isConnected) target.click();
        else syncFloatingBalls();
      },
    };
    proxies.set(b.selector,{reply,el,restore:hide(el)});
  }
  const next=Array.from(proxies.values(),p=>p.reply);
  const prev=floatingReplies.peek();
  if (prev.length!==next.length || next.some((item,i)=>item!==prev[i])) floatingReplies.value=next;
  if (observer && watching) for(const root of roots) {
    observer.observe(root,{childList:true,subtree:true});
    root.addEventListener('load',schedule,true);
  }
}

export function installFloatingQr() {
  observer=new MutationObserver(schedule);
  syncFloatingBalls();
}

export function FloatingQrSettings() {
  const [rows,setRows] = useState<Ball[]>([]);
  const selected=settings().floatingQr ?? [];
  const active = new Set(floatingReplies.value.map(r=>r.id));
  function save(next:Ball[]){
    settings().floatingQr=next;
    setRows(old=>[...old]);
    syncFloatingBalls();
    saveSettings();
  }
  function collect(b:Ball){
    if(!available()){toast('info','请先启用星港的输入与快捷回复键盘。');return;}
    const prior=settings().floatingQr ?? [];
    save([...prior.filter(s=>s.selector!==b.selector),b]);
    if(!proxies.has(b.selector)) {
      save(prior);
      toast('info','按钮已变化，请重新扫描。');
    }
  }
  const candidates=rows.filter(b=>!selected.some(s=>s.selector===b.selector));
  const btn='stn-btn stn-btn-small';
  return <div class="stn-ball-manager">
    <div class="stn-composer-line">
      <button type="button" class={btn} onClick={()=>{
        const list=scanBalls([]);
        setRows(list);
        if (!list.length) toast('info','没有发现新的悬浮球，可以试试手动捕获。');
      }}>扫描悬浮球</button>
      <button type="button" class={btn} onClick={()=>captureBall(b=>{
        if(!b){toast('info','未选中可操作的悬浮按钮。跨域内容需要插件提供入口。');return;}
        collect(b);
      })}>手动捕获</button>
      {!!selected.length && <button type="button" class={btn} onClick={()=>{save([]);setRows([]);}}>全部放回</button>}
    </div>
    {selected.map(b=><div key={b.selector} class="stn-composer-row">
      <span>{b.label}{!active.has('ball:'+b.selector) && ' · 暂未收纳'}</span>
      <button type="button" class={btn} onClick={()=>save(selected.filter(x=>x.selector!==b.selector))}>放回桌面</button>
    </div>)}
    {candidates.map(b=><div key={b.selector} class="stn-composer-row">
      <span>{b.label}</span>
      <button type="button" class={btn} onClick={()=>collect(b)}>收进快捷回复</button>
    </div>)}
  </div>;
}
