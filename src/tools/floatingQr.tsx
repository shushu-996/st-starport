import { useState } from 'preact/hooks';
import { settings, saveSettings, toast } from '../st/st';
import { signal } from '@preact/signals';
import type { Reply } from '../core/composer';
import { ballImage, observeOpening, findMenu, menuItems, owner, pickedMenu, trigger } from './floatingMenus';
import { pickElement, scanBalls, captureBall, resolveBall, type Ball } from './floatingTargets';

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

type ProxyBall = {el:HTMLElement; button:HTMLElement; config:Ball; restore:()=>void; source:string; items:{key:string;label:string}[]};
const proxies = new Map<string,ProxyBall>();

function replies(b:Ball,p:ProxyBall):Reply[] {
  const menu=findMenu(p.el,b,roots);
  const source=b.source || owner(p.el) || (menu && owner(menu)) || '';
  p.source=source;
  if(menu)p.items=menuItems(menu).map(({key,label})=>({key,label}));
  else if(b.menu)p.items=b.menu.items;
  const label=b.displayName || b.label;
  const group=['悬浮球',source,label!==source && p.items.length ? label : ''].filter(Boolean).join(' · ');
  const id='ball:'+b.selector;
  function live() {
    return proxies.get(b.selector)===p && p.el.isConnected && p.button.isConnected && p.config===b && available();
  }
  function open() {
    if(live())openBall(b,p);
    else syncFloatingBalls();
  }
  return [{id,group,label,image:ballImage(p.el),run:open},...p.items.map(({key,label})=>({
    id:id+'::'+key,group,label,
    async run(){
      if(!live())return syncFloatingBalls();
      let current=findMenu(p.el,b,roots);
      if(!current) {
        // A lazy popup may have been destroyed on blur. Only reopen on user action.
        open();
        for(let i=0;i<15 && live();i++){
          await new Promise(resolve=>setTimeout(resolve,50));
          current=findMenu(p.el,b,roots);
          if(menuItems(current).some(item=>item.key===key))break;
        }
      }
      const item=menuItems(current).find(item=>item.key===key);
      if(live() && item?.el.isConnected)item.el.click();
      else toast('info','菜单已变化，请重新打开悬浮球确认。');
    },
  }))];
}

let cancelOpening:(()=>void)|undefined;
function openBall(b:Ball,p:ProxyBall,capturing=false) {
  cancelOpening?.();
  cancelOpening=undefined;
  if(!b.menu && !p.items.length) {
    cancelOpening=observeOpening(p.el,b,menu=>{
      const saved=settings().floatingQr ?? [];
      if(proxies.get(b.selector)!==p || !saved.includes(b) || !p.button.isConnected)return;
      settings().floatingQr=saved.map(entry=>entry===b ? {...b,menu} : entry);
      saveSettings();
      syncFloatingBalls();
      if(capturing && p.button.getAttribute('aria-expanded')==='true')p.button.click();
    });
  }
  p.button.click();
}

export function syncFloatingBalls() {
  observer?.disconnect();
  for(const root of roots)root.removeEventListener('load',schedule,true);
  roots.clear();
  roots.add(document);
  const saved = settings().floatingQr ?? [];
  watching = saved.length > 0;
  const desired = available() ? saved : [];
  let changed=false;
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
      if(root===document) {
        const button=trigger(p.el);
        if(button!==p.button) {
          p.restore();
          p.button=button;
          p.restore=hide(button);
        }
        if(b!==p.config){
          p.items=[];
          p.config=b;
          changed=true;
        }
        continue;
      }
    }
    changed=true;
    p.restore();
    proxies.delete(key);
  }
  for (const b of desired) {
    if (proxies.has(b.selector)) continue;
    let el:HTMLElement|null;
    try { el=resolveBall(b,roots); } catch { continue; }
    if (!el)continue;
    const button=trigger(el);
    proxies.set(b.selector,{el,button,config:b,source:'',items:[],restore:hide(button)});
  }
  const next=desired.flatMap(b=>{
    const p=proxies.get(b.selector);
    return p ? replies(b,p) : [];
  });
  const prev=floatingReplies.peek();
  if(changed || prev.length!==next.length || next.some((r,i)=>r.id!==prev[i].id || r.label!==prev[i].label || r.group!==prev[i].group || r.image!==prev[i].image))floatingReplies.value=next;
  if (observer && watching) for(const root of roots) {
    observer.observe(root,{childList:true,subtree:true});
    root.addEventListener('load',schedule,true);
  }
}

export function installFloatingQr() {
  observer=new MutationObserver(schedule);
  syncFloatingBalls();
}

function preview(b:Ball) {
  const el=resolveBall(b,new Set());
  if(!el)return <>暂不可用</>;
  const menu=findMenu(el,b,new Set());
  const n=menuItems(menu).length;
  const image=ballImage(el);
  return <>{image && <img class="stn-ball-icon" src={image} alt="" referrerPolicy="no-referrer"/>}{(owner(el) || (menu && owner(menu)) || '来源未识别')+(n?' · '+n+' 个菜单项':'')}</>;
}

export function FloatingQrSettings() {
  const [rows,setRows] = useState<Ball[]>([]);
  const [notice,setNotice]=useState('');
  const [editing,setEditing] = useState('');
  const selected=settings().floatingQr ?? [];
  const active = new Map(floatingReplies.value.map(r=>[r.id,r]));
  function save(next:Ball[]){
    setNotice('');
    settings().floatingQr=next;
    setRows(old=>[...old]);
    syncFloatingBalls();
    saveSettings();
  }
  function collect(b:Ball){
    if(!available()){setNotice('请先启用星港的输入与快捷回复键盘。');return;}
    const prior=settings().floatingQr ?? [];
    save([...prior.filter(s=>s.selector!==b.selector),b]);
    const p=proxies.get(b.selector);
    if(!p) {
      save(prior);
      setNotice('按钮已变化，请重新扫描。');
    } else if(!p.items.length && p.button.matches('[aria-haspopup="menu"][aria-expanded="false"],[aria-haspopup="true"][aria-expanded="false"]') &&
      !p.button.matches('a,[type=submit],:disabled') && !p.button.closest('form')) {
      openBall(b,p,true);
    }
  }
  function update(b:Ball,patch:Partial<Ball>) {
    save((settings().floatingQr ?? []).map(entry=>entry.selector===b.selector ? {...entry,...patch} : entry));
  }
  function link(b:Ball,p:ProxyBall) {
    pickElement('点选菜单中的一项（不会执行）',el=>{
      const menu=pickedMenu(el,p.el);
      if(!menu || proxies.get(b.selector)!==p)return setNotice('没有识别到菜单，请点选菜单内的按钮。');
      update(b,{menu});
    },()=>p.button.click());
  }
  const candidates=rows.filter(b=>!selected.some(s=>s.selector===b.selector));
  const btn='stn-btn stn-btn-small';
  return <div class="stn-ball-manager">
    <div class="stn-composer-line">
      <button type="button" class={btn} onClick={()=>{
        setNotice('');
        const list=scanBalls([]);
        setRows(list);
        if (!list.length) setNotice('没有发现新的悬浮球，可以试试手动捕获。');
      }}>扫描悬浮球</button>
      <button type="button" class={btn} onClick={()=>captureBall(b=>{
        if(!b){setNotice('未选中可操作的悬浮按钮。跨域内容需要插件提供入口。');return;}
        collect(b);
      })}>手动捕获</button>
      {!!selected.length && <button type="button" class={btn} onClick={()=>{save([]);setRows([]);}}>全部放回</button>}
    </div>
    {notice && <div class="stn-hint" role="status">{notice}</div>}
    {selected.map(b=>{
      const p=proxies.get(b.selector);
      const image=active.get('ball:'+b.selector)?.image;
      return <div key={b.selector} class="stn-composer-row">
        {image && <img class="stn-ball-icon" src={image} alt="" referrerPolicy="no-referrer"/>}
        <span>{b.displayName || b.label} · {p?.source || b.source || '来源未识别'}{!active.has('ball:'+b.selector) ? ' · 暂未收纳' : p?.items.length ? ' · '+p.items.length+' 个菜单项' : ''}</span>
        <button type="button" class={btn} onClick={()=>setEditing(editing===b.selector?'':b.selector)}>{editing===b.selector?'取消':'改名'}</button>
        {editing===b.selector && <form onSubmit={e=>{
          e.preventDefault();
          const data=new FormData(e.currentTarget);
          const name=String(data.get('displayName') || '').trim();
          update(b,{displayName:name===b.label ? undefined : name || undefined,source:String(data.get('source') || '').trim()});
          setEditing('');
        }}>
          <label>显示名称<input class="stn-input" name="displayName" placeholder={b.label} defaultValue={b.displayName || b.label} maxLength={60}/></label>
          <label>插件来源<input class="stn-input" name="source" aria-label="插件名称" placeholder="留空恢复自动识别" defaultValue={b.source || ''} maxLength={60}/></label>
          <button type="submit" class={btn}>保存</button>
        </form>}
        {b.menu ? <button type="button" class={btn} onClick={()=>update(b,{menu:undefined})}>解除菜单关联</button>
          : p && !p.items.length && <button type="button" class={btn} onClick={()=>link(b,p)}>手动关联菜单</button>}
        <button type="button" class={btn} onClick={()=>save(selected.filter(x=>x.selector!==b.selector))}>放回桌面</button>
      </div>;
    })}
    {candidates.map(b=><div key={b.selector} class="stn-composer-row">
      <span>{b.label} · {preview(b)}</span>
      <button type="button" class={btn} onClick={()=>collect(b)}>收进快捷回复</button>
    </div>)}
  </div>;
}
