import type { BigAvatarConfig } from '../../../core/themeCssScan';
import { paint, palette, release, type Floor } from './render';

import { latestTwo, portraitSelector as eligible } from '../../../core/portraitSeries';
const signals = '.timestamp,.mesIDDisplay,.tokenCounterDisplay,.name_text,.avatar,.mesAvatarWrapper,.ch_name';
export function readFloor(mes: HTMLElement, small: boolean): Floor {
  const text = (sel:string) => mes.querySelector(sel)?.textContent?.trim() ?? '';
  const hidden = document.body.classList;
  return {
    small, user: mes.getAttribute('is_user')==='true',
    name: text('.name_text') || mes.getAttribute('ch_name') || '',
    src: mes.querySelector<HTMLImageElement>('.mesAvatarWrapper .avatar img')?.src || '',
    no: hidden.contains('no-mesIDDisplay') ? '' : (mes.getAttribute('mesid') || text('.mesIDDisplay').replace(/^#/,'')).replace(/\D/g,''),
    date: hidden.contains('no-timestamps') ? '' : mes.dataset.stmDay,
    clock: hidden.contains('no-timestamps') ? '' : text('.timestamp').match(/\d{1,2}:\d{2}/)?.[0] || '',
    count: mes.dataset.stmCount ?? (hidden.contains('no-tokenCount') ? '' : text('.tokenCounterDisplay').match(/[\d,.]+/)?.[0] || ''),
  };
}

export function mount(chat: HTMLElement, cfg: BigAvatarConfig) {
  let colors = palette();
  let frames = 0;
  const keys = new WeakMap<HTMLElement,string>();
  const visible = new Set<HTMLElement>();
  const tracked = new Set<HTMLElement>();
  const pending = new Set<HTMLElement>();
  let recent = new Set<HTMLElement>();
  let dirty = true;
  const remove = (mes:HTMLElement) => {
    const host=mes.querySelector<HTMLElement>(':scope > .stm-portrait');
    if (host) { release(host);host.remove() }
    keys.delete(mes);
    mes.style.removeProperty('--stm-portrait-paper');
  };
  function render(mes:HTMLElement) {
    const f=readFloor(mes,cfg.alwaysSmall || !recent.has(mes));
    if(!f.src) {remove(mes);return}
    let host=mes.querySelector<HTMLElement>(':scope > .stm-portrait');
    const key=JSON.stringify(f);
    if(host && keys.get(mes)===key)return;
    if(host && !host.shadowRoot){host.remove();host=null}
    if(!host) {
      host=document.createElement('div');
      host.className='stm-portrait';
      host.setAttribute('role','button');host.tabIndex=0;
      host.onclick=e=>{
        if (e.composedPath().some(n=>n instanceof Element && n.matches('[data-stm-metric]'))) return;
        mes.querySelector<HTMLElement>('.mesAvatarWrapper .avatar img')?.click();
      };
      host.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();host?.click()}};
      mes.insertBefore(host,mes.querySelector(':scope > .mes_block'));
    }
    host.setAttribute('aria-label',f.name+' · 头像');
    host.dataset.size=f.small?'small':'large';
    paint(host,cfg,f,colors);
    keys.set(mes,key);
  }
  // Do not populate offscreen history with hundreds of SVGs and retina canvases.
  function suspend(mes:HTMLElement) {
    const host=mes.querySelector<HTMLElement>(':scope > .stm-portrait');
    if(host && keys.has(mes)) {
      host.style.height=host.offsetHeight+'px';
      release(host);
      host.shadowRoot?.replaceChildren();
      keys.delete(mes);
    }
  }
  const io=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      const mes=entry.target as HTMLElement;
      if(!tracked.has(mes))continue;
      if(entry.isIntersecting){visible.add(mes);pending.add(mes)}
      else if(visible.delete(mes) && !recent.has(mes)) suspend(mes);
    }
    schedule();
  },{root:chat,rootMargin:'700px 0px'});
  function flush() {
    frames=0;
    if(dirty) {
      dirty=false;
      const list=Array.from(chat.querySelectorAll<HTMLElement>(':scope > '+eligible));
      const keep=new Set(list);
      visibility.disconnect();
      for (const el of chat.children) if(el.matches('.mes'))
        visibility.observe(el,{attributes:true,attributeFilter:['style','class']});
      for(const mes of tracked) if(!keep.has(mes)){
        io.unobserve(mes);tracked.delete(mes);visible.delete(mes);remove(mes);
      }
      for(const mes of list) if(!tracked.has(mes)){tracked.add(mes);io.observe(mes)}
      const previous=recent;
      recent=latestTwo(list);
      for(const mes of previous) {
        if (!tracked.has(mes)) continue;
        if (visible.has(mes)) pending.add(mes);
        else if (!recent.has(mes)) {
          suspend(mes);
          const host=mes.querySelector<HTMLElement>(':scope > .stm-portrait');
          if(host) {
            host.dataset.size='small';
            host.style.height='';
            host.style.aspectRatio=cfg.mode==='celestial'?'100 / 32':'100 / 29';
          }
        }
      }
      for(const mes of recent)pending.add(mes);
    }
    for(const mes of pending) if(tracked.has(mes) && (visible.has(mes)||recent.has(mes)||keys.has(mes))) {
      const host=mes.querySelector<HTMLElement>(':scope > .stm-portrait');
      if(host){host.style.height='';host.style.aspectRatio=''}
      render(mes);
    }
    pending.clear();
  }
  function schedule(){if(!frames)frames=requestAnimationFrame(flush)}
  const visibility = new MutationObserver(records=>{
    for (const r of records) {
      const mes=r.target as HTMLElement;
      if (tracked.has(mes)!==mes.matches(eligible)) {dirty=true;schedule();break}
    }
  });
  const changes = new MutationObserver(records=>{
    for(const r of records){
      const target=r.target instanceof Element?r.target:r.target.parentElement;
      if(!target)continue;
      if(r.attributeName==='data-stm-count'||r.attributeName==='data-stm-day'){
        pending.add(target as HTMLElement);
      }else if(target===chat || (target.parentElement===chat && r.type==='attributes')){
        dirty=true;
        if(target!==chat)pending.add(target as HTMLElement);
      }else if(target.closest(signals) || (target.matches('.mes,.mes_block') &&
          [...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element && n.matches(signals)))){
        const mes=target.closest<HTMLElement>('.mes');
        if(mes)pending.add(mes);
      }
    }
    if(dirty||pending.size)schedule();
  });
  changes.observe(chat,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-stm-day','data-stm-count','src','mesid','is_user','hidden','type','ch_name']});
  let themeKey='';
  const refresh=()=>{
    colors=palette();
    const key=JSON.stringify(colors)+['no-tokenCount','no-timestamps','no-mesIDDisplay'].map(k=>document.body.classList.contains(k)).join();
    if(themeKey===key)return;
    themeKey=key;
    for(const mes of [...visible,...recent]){keys.delete(mes);pending.add(mes)}
    schedule();
  };
  const themes=new MutationObserver(refresh);
  for(const el of [document.body,document.documentElement])themes.observe(el,{attributes:true,attributeFilter:['class','style']});
  refresh();
  return ()=>{
    cancelAnimationFrame(frames);io.disconnect();visibility.disconnect();changes.disconnect();themes.disconnect();
    for(const mes of tracked)remove(mes);
  };
}
