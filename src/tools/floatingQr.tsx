import { acuPet, acuMenu, stablePetPath, activateBall, closeCapturedMenu } from './floatingActivation';
import { useRef, useState } from 'preact/hooks';
import { settings, saveSettings, flushSettingsNow, toast } from '../st/st';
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

type ProxyBall = {el:HTMLElement; button:HTMLElement; config:Ball; restore:()=>void; items:{key:string;label:string}[]};
const proxies = new Map<string,ProxyBall>();

// Keep the original label intact for selector verification on reload.
function ballName(b:Ball,el?:HTMLElement,menu?:HTMLElement|null) {
  const label=b.label.split(/\s+·\s+/)[0].trim();
  if(b.displayName || b.source)return b.displayName || b.source!;
  if(el?.matches(acuPet) || stablePetPath(b.selector)===acuPet)return '龙血玄黄·数据库';
  if(!label || /^(悬浮按钮|悬浮球|fab|ball|float(?:ing)?[-_]?(ball|btn|button))$/i.test(label))
    return (el && owner(el)) || (menu && owner(menu)) || label || '悬浮球';
  return label;
}

function replies(b:Ball,p:ProxyBall):Reply[] {
  const menu=findMenu(p.el,b,roots);
  if(menu) {
    const items=menuItems(menu).map(({key,label})=>({key,label}));
    if(items.length || !menu.matches(acuMenu))p.items=items;
  }
  else if(b.menu)p.items=b.menu.items;
  const label=ballName(b,p.el,menu);
  const group=p.items.length ? '悬浮球 · '+label : '悬浮球';
  const id='ball:'+b.selector;
  function live() {
    return proxies.get(b.selector)===p && p.el.isConnected && p.button.isConnected && p.config===b && available();
  }
  function open() {
    if(live())openBall(b,p);
    else syncFloatingBalls();
  }
  return [{id,group,label,image:b.icon || ballImage(p.el),run:open},...p.items.map(({key,label})=>({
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
      if(capturing)closeCapturedMenu(p.button,b.activation);
    });
  }
  activateBall(p.button,b.activation);
}

export function syncFloatingBalls() {
  observer?.disconnect();
  for(const root of roots)root.removeEventListener('load',schedule,true);
  roots.clear();
  roots.add(document);
  const saved = settings().floatingQr ?? [];
  watching = saved.length > 0 && available();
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
    proxies.set(b.selector,{el,button,config:b,items:[],restore:hide(button)});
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

// Released entries keep only personal appearance, never a live menu or an instruction to hide.
function sameBall(a:Ball,b:Ball) {
  return stablePetPath(a.selector)===stablePetPath(b.selector) && (!a.selector.includes(':nth-of-type') || a.label===b.label);
}
function rememberedBall(b:Ball) {
  const saved=settings().floatingQrReleased?.find(x=>sameBall(x,b));
  return saved ? {...b,displayName:saved.displayName,icon:saved.icon,activation:saved.activation} : b;
}

export function FloatingQrSettings() {
  const [rows,setRows] = useState<Ball[]>([]);
  const [notice,setNotice]=useState('');
  const [editing,setEditing] = useState('');
  const selected=settings().floatingQr ?? [];
  const active = new Map(floatingReplies.value.map(r=>[r.id,r]));
  function release(targets:Ball[]) {
    const prefs=settings();
    const kept=(prefs.floatingQrReleased ?? []).filter(old=>!targets.some(b=>sameBall(old,b)));
    for(const {selector,label,displayName,source,icon,activation} of targets) {
      if(displayName || source || icon || activation)kept.push({selector,label,displayName:displayName || source,icon,activation});
    }
    prefs.floatingQrReleased=kept;
    edit('');
    save((prefs.floatingQr ?? []).filter(entry=>!targets.includes(entry)));
  }
  function save(next:Ball[]){
    setNotice('');
    settings().floatingQr=next;
    setRows(old=>[...old]);
    syncFloatingBalls();
    void flushSettingsNow(true);
  }
  function collect(candidate:Ball){
    const b=rememberedBall(candidate);
    if(!available()){setNotice('请先启用星港的输入与快捷回复键盘。');return;}
    const prior=settings().floatingQr ?? [];
    if(prior.some(s=>s.selector===b.selector))return;
    const history=settings().floatingQrReleased;
    if(history)settings().floatingQrReleased=history.filter(x=>!sameBall(x,b));
    save([...prior,b]);
    const p=proxies.get(b.selector);
    if(!p) {
      settings().floatingQrReleased=history;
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
    if(p.button.matches(acuPet)){
      openBall(b,p,true);
      return;
    }
    pickElement('点选菜单中的一项（不会执行）',el=>{
      const menu=pickedMenu(el,p.el);
      if(!menu || proxies.get(b.selector)!==p)return setNotice('没有识别到菜单，请点选菜单内的按钮。');
      update(b,{menu});
    },()=>activateBall(p.button,b.activation));
  }
  const candidates=rows.filter(b=>!selected.some(s=>s.selector===b.selector));
  function edit(selector:string) {
    setNotice('');
    setEditing(selector);
  }
  return <details class="stm-appearance-fold stn-card-section stn-ball-manager" data-stn-part="card">
    <summary class="stn-card-section-head">
      <span class="stn-card-section-top">
        <span class="stn-card-section-title">悬浮球捕获</span>
        <small>{selected.length ? '已收纳 '+selected.length : ''}</small>
      </span>
    </summary>
    <section class="stm-appearance-content">
      <div class="stn-ball-actions">
        <button type="button" class={btn} onClick={()=>{
          const list=scanBalls([]).filter(b=>!selected.some(s=>s.selector===b.selector));
          setRows(list);
          setNotice(list.length ? '' : '没有发现新的悬浮球，可以试试手动捕获。');
        }}><i class="fa-solid fa-magnifying-glass" aria-hidden="true"/> 扫描悬浮球</button>
        <button type="button" class={btn} onClick={()=>captureBall(b=>{
          if(!b){setNotice('未选中可操作的悬浮按钮。跨域内容需要插件提供入口。');return;}
          collect(b);
        })}><i class="fa-solid fa-crosshairs" aria-hidden="true"/> 手动捕获</button>
      </div>
      {notice && <div class="stn-hint" role="status">{notice}</div>}
      {!!candidates.length && <div>
        <small>发现 {candidates.length} 个悬浮球</small>
        {candidates.map(candidate=>{
          const b=rememberedBall(candidate);
          const el=resolveBall(b,new Set());
          const menu=el && findMenu(el,b,new Set());
          return <div key={b.selector} class="stn-ball-row">
            <BallIcon image={b.icon || (el ? ballImage(el) : undefined)}/>
            <BallTitle name={ballName(b,el ?? undefined,menu)} count={menuItems(menu).length} missing={!el}/>
            <button type="button" class={btn} disabled={!el} onClick={()=>collect(candidate)}>收纳</button>
          </div>;
        })}
      </div>}
      {!!selected.length && <div>
        <div class="stn-ball-heading">
          <small>已收纳 · {selected.length}</small>
          <button class="stm-text-btn" type="button" data-stn-action="text" onClick={()=>{release(selected);setRows([]);}}>全部放回</button>
        </div>
        {selected.map(b=>{
          const p=proxies.get(b.selector);
          const reply=active.get('ball:'+b.selector);
          const name=reply?.label || ballName(b);
          const expanded=editing===b.selector;
          return <div key={b.selector} class="stn-ball-entry">
            <div class="stn-ball-row">
              <BallIcon image={b.icon || reply?.image}/>
              <BallTitle name={name} count={p?.items.length} missing={!reply}/>
              <button type="button" class="stm-text-btn" data-stn-action="text" aria-expanded={expanded}
                onClick={()=>edit(expanded?'':b.selector)}>{expanded?'取消':'编辑'}</button>
            </div>
            {expanded && <BallEditor ball={b} name={name} original={p && ballImage(p.el)}
              save={(displayName,icon,activation)=>{update(b,{displayName,icon,activation,source:undefined});edit('');}}
              link={p && !p.items.length ? ()=>link(b,p) : undefined}
              unlink={()=>update(b,{menu:undefined})}
              release={()=>release([b])}/>}
          </div>;
        })}
      </div>}
    </section>
  </details>;
}

const btn='stn-btn stn-btn-small';
function BallIcon({image}:{image?:string}) {
  return image ? <img class="stn-ball-icon" src={image} alt="" referrerPolicy="no-referrer"/> :
    <span class="stn-ball-icon stn-ball-placeholder"><i class="fa-regular fa-circle-dot" aria-hidden="true"/></span>;
}

function BallTitle({name,count,missing}:{name:string;count?:number;missing:boolean}) {
  return <div class="stn-ball-title"><span title={name}>{name}</span>
    {missing ? <small>暂不可用</small> : !!count && <small>{count} 个菜单项</small>}</div>;
}

async function readIcon(file:File) {
  const url=URL.createObjectURL(file);
  try {
    const image=new Image();
    image.src=url;
    await image.decode();
    const canvas=document.createElement('canvas');
    const scale=Math.min(1,128/Math.max(image.naturalWidth,image.naturalHeight));
    canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
    const ctx=canvas.getContext('2d');
    if(!ctx || !image.naturalWidth || !image.naturalHeight)throw new Error();
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/webp',0.9);
  } finally { URL.revokeObjectURL(url); }
}

function BallEditor({ball,name,original,save,link,unlink,release}:{
  ball:Ball;name:string;original?:string;save:(name:string|undefined,icon:string|undefined,activation:Ball['activation'])=>void;
  link?:(()=>void);unlink:()=>void;release:()=>void;
}) {
  const file=useRef<HTMLInputElement>(null);
  const [icon,setIcon]=useState(ball.icon);
  const [method,setMethod]=useState(ball.activation || 'auto');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  async function upload(input:HTMLInputElement) {
    const selected=input.files?.[0];
    if(!selected)return;
    input.value='';
    setBusy(true);
    setError('');
    try {setIcon(await readIcon(selected));}
    catch {setError('无法读取这张图片，请换一张试试。');}
    finally {setBusy(false);}
  }
  return <form class="stn-ball-editor" onSubmit={e=>{
    e.preventDefault();
    if(busy)return;
    const data=new FormData(e.currentTarget);
    const value=String(data.get('displayName') || '').trim();
    const mode=data.get('activation');
    save(value===name && !ball.source ? ball.displayName : value || undefined,icon,mode==='click' || mode==='enter' || mode==='pointer' ? mode : undefined);
  }}>
    <label>显示名称<input class="stn-input" data-stn-part="field" name="displayName" placeholder="留空恢复默认名称" defaultValue={name} maxLength={60}/></label>
    <details class="stn-ball-method">
      <summary>打开方式 · {{click:'普通点击',enter:'回车键',pointer:'按下并松开',auto:'自动'}[method]}</summary>
      <select aria-label="打开方式" name="activation" class="stn-select" data-stn-part="field" value={method} onChange={e=>setMethod(e.currentTarget.value as typeof method)}>
        <option value="auto">自动识别</option>
        <option value="click">普通点击</option>
        <option value="enter">回车键</option>
        <option value="pointer">按下并松开</option>
      </select>
    </details>
    <div class="stn-ball-upload">
      <BallIcon image={icon || original}/>
      <input type="file" hidden ref={file} accept="image/*" aria-label="选择图标" onChange={e=>void upload(e.currentTarget)}/>
      <button data-stn-intent="upload" type="button" class={btn} disabled={busy} onClick={()=>file.current?.click()}>{busy?'读取中…':icon?'更换图片':'上传图片'}</button>
      {icon && <button data-stn-intent="reset" type="button" class="stm-text-btn" data-stn-action="text" disabled={busy} onClick={()=>{setIcon(undefined);setError('');}}>恢复默认</button>}
      <button data-stn-intent="save" type="submit" class="stn-btn stn-btn-small stn-btn-primary" data-stn-action="primary" disabled={busy}>保存</button>
    </div>
    {error && <span role="alert" class="stn-hint">{error}</span>}
    <div class="stn-ball-links">
      {ball.menu ? <button type="button" class="stm-text-btn" data-stn-action="text" onClick={unlink}>解除菜单关联</button>
        : link && <button type="button" class="stm-text-btn" data-stn-action="text" onClick={link}>手动关联菜单</button>}
      <button type="button" class="stm-text-btn" data-stn-action="text" onClick={release}>放回桌面</button>
    </div>
  </form>;
}
