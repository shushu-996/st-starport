import { useState } from 'preact/hooks';
import { settings, saveSettings, toast } from '../st/st';
import { CheckRow } from '../ui/common';

import { scanBalls, captureBall, resolveBall, type Ball } from './floatingTargets';
type Entry = {dom_id:string; group_name:string; button_name:string};
const host = globalThis as unknown as Window & {qrAssistantExtensionApi?: Entry[]};
let watching = false;
const rocket = () => document.getElementById('quick-reply-rocket-button');
const safe = (s:string) => s.replace(/[<>&"']/g,'').trim().slice(0, 40);
let observer:MutationObserver;
const roots = new Set<Document|ShadowRoot>();
let pending = false;
function schedule() {
  if (pending || !watching) return;
  pending=true;
  window.setTimeout(()=>{pending=false;sync();},250);
}
function hide(el:HTMLElement) {
  const inert = el.inert;
  el.inert = true;
  const prev=['opacity','pointer-events'].map(k=>[k,el.style.getPropertyValue(k),el.style.getPropertyPriority(k)]);
  el.style.setProperty('opacity','0','important');
  el.style.setProperty('pointer-events','none','important');
  return ()=>{el.inert=inert;for(const [key,value,priority] of prev) el.style.setProperty(key,value,priority);};
}

const proxies = new Map<string,{entry:Entry; button:HTMLButtonElement; el:HTMLElement;restore:()=>void}>();
function sync() {
  observer?.disconnect();
  for(const root of roots)root.removeEventListener('load',schedule,true);
  roots.clear();
  roots.add(document);
  const saved = settings().floatingQr ?? [];
  watching = saved.length > 0;
  const desired = rocket() ? saved : [];
  for (const [key,p] of proxies) {
    const b=desired.find(b=>b.selector===key);
    if (b && p.el.isConnected && p.button.isConnected) {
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
    p.button.remove();
    const list = host.qrAssistantExtensionApi;
    if (list?.includes(p.entry)) list.splice(list.indexOf(p.entry),1);
    proxies.delete(key);
  }
  for (const b of desired) {
    if (proxies.has(b.selector)) continue;
    let el:HTMLElement|null;
    try { el=resolveBall(b,roots); } catch { continue; }
    if (!el)continue;
    const button = document.createElement('button');
    button.hidden = true;
    // QR Assistant uses dom_id as the persistent sorting and whitelist key.
    let hash = 2166136261;
    for (const ch of b.selector) hash = Math.imul(hash ^ ch.charCodeAt(0),16777619);
    button.id = 'stn-qr-ball-'+(hash >>> 0).toString(36);
    if (document.getElementById(button.id)) continue;
    button.onclick = () => {
      const target = el.querySelector<HTMLElement>('button,[role=button]') ?? el;
      if (target.isConnected) target.click();
    };
    const entry = {dom_id:button.id, group_name:'悬浮球', button_name:safe(b.label)};
    (host.qrAssistantExtensionApi ??= []).push(entry);
    proxies.set(b.selector,{entry,button,el,restore:hide(el)});
    document.body.append(button);
  }
  if (watching) for(const root of roots) {
    observer.observe(root,{childList:true,subtree:true});
    root.addEventListener('load',schedule,true);
  }
}

export function installFloatingQr() {
  observer=new MutationObserver(schedule);
  sync();
}

export function FloatingQrSettings() {
  const [rows,setRows] = useState<Ball[]>(settings().floatingQr ?? []);
  const [selected,setSelected] = useState(settings().floatingQr ?? []);
  function change(b:Ball,on:boolean){
    const next = (settings().floatingQr ?? []).filter(s=>s.selector!==b.selector);
    if(on)next.push(b);
    settings().floatingQr=next;
    setSelected(next);
    saveSettings();
    sync();
    if(on && !proxies.has(b.selector)) toast('info','暂时无法收纳，已保留原按钮。请确认 QR 助手已开启。');
  }
  return <div>
    <button type="button" class="stn-btn stn-btn-small" onClick={()=>{
      const list = scanBalls(settings().floatingQr ?? []);
      setRows(list);
      if (!rocket()) toast('info','未检测到 QR 助手火箭入口，原按钮会保留。');
      else if (!list.length) toast('info','当前页面没有找到可收纳的悬浮按钮。');
    }}>扫描悬浮球</button>
    <button type="button" class="stn-btn stn-btn-small" onClick={()=>captureBall(b=>{
      if(!b){toast('info','未选中可操作的悬浮按钮。跨域内容需要插件提供入口。');return;}
      setRows(prev=>[b,...prev.filter(x=>x.selector!==b.selector)]);
      change(b,true);
    })}>手动捕获</button>
    <small> 勾选后收到 QR 助手的「悬浮球」组，取消勾选即可放回。</small>
    {rows.map(b=><CheckRow key={b.selector} label={b.label} detail={b.manual?'手动捕获':b.selector.startsWith('["')?'嵌入页面或组件':'页面悬浮按钮'}
      checked={selected.some(s=>s.selector===b.selector)} onChange={on=>change(b,on)}/>)}
  </div>;
}
