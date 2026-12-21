import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { rgba } from '../../look/look';
import { contrast } from '../../core/quote';
import type { ReadingInk } from '../../core/readingPalette';
import { InkWorkbench } from './InkWorkbench';

type Picker = HTMLElement & { hex:string; rgba:string; color:string };
type Pickers = Record<keyof ReadingInk,Picker>;
const keys = ['body','em','quote'] as const;

function read(p:Pickers): ReadingInk {
  return {body:p.body.hex.toLowerCase(),em:p.em.hex.toLowerCase(),quote:p.quote.hex.toLowerCase()};
}

function HostInkEditor({pickers,close}: {pickers:Pickers; close:()=>void}) {
  const [original,reset] = useState(() => read(pickers));
  const [ink,set] = useState(original);
  const [canvas,setCanvas] = useState(() => background(original.body));
  function background(body:string) {
    const tint = document.querySelector<Picker>('#chat-tint-color-picker');
    if (tint?.hex && (rgba(tint.rgba)?.[3] ?? 0) > .8) return tint.hex;
    return contrast(body,'#181b24') > contrast(body,'#fafafa') ? '#181b24' : '#fafafa';
  }
  useEffect(() => {
    const sync = () => {
      const next=read(pickers);
      reset(next); set(next); setCanvas(background(next.body));
    };
    const controls = [...Object.values(pickers),document.getElementById('chat-tint-color-picker')];
    controls.forEach(p=>p?.addEventListener('change',sync));
    return () => controls.forEach(p=>p?.removeEventListener('change',sync));
  },[pickers]);
  function apply() {
    // Toolcool's public setter updates its own UI and emits the host's normal change event.
    for (const key of keys) {
      if (ink[key]===original[key]) continue;
      const picker=pickers[key];
      const color=rgba(ink[key]);
      if (!color) continue;
      const alpha=rgba(picker.rgba)?.[3] ?? 1;
      picker.color='rgba('+color.slice(0,3).join(',')+','+alpha+')';
    }
    close();
  }
  return <div data-stn-part="card" class="stm-flat-card stm-host-ink">
    <InkWorkbench ink={ink} canvas={canvas} onChange={(k,v)=>set(prev=>({...prev,[k]:v}))}
      onReset={k=>set(prev=>({...prev,[k]:original[k]}))}/>
    <small>试读使用模拟底色。应用只改酒馆的文字颜色，保留透明度。星港自定义字色优先。</small>
    <div class="flex-container">
      <button type="button" class="menu_button" onClick={close}>取消</button>
      <button type="button" class="menu_button" onClick={apply}>应用到酒馆</button>
    </div>
  </div>;
}

export function installHostInkEditor() {
  const block=document.getElementById('color-picker-block');
  if (!block || document.getElementById('stm-host-ink')) return;
  const get=(id:string)=>block.querySelector<Picker>('toolcool-color-picker#'+id+'-color-picker');
  const body=get('main-text'), em=get('italics'), quote=get('quote');
  if (!body || !em || !quote || ![body,em,quote].every(p=>typeof p.hex==='string')) return;
  const details=document.createElement('details');
  details.id='stm-host-ink';
  const summary=document.createElement('summary');
  summary.className='menu_button';
  summary.textContent='星港 · 段落试色';
  const root=document.createElement('div');
  details.append(summary,root);
  details.addEventListener('toggle',()=>{
    render(details.isConnected && details.open ? <HostInkEditor pickers={{body,em,quote}} close={()=>{ details.open=false; }}/> : null,root);
  });
  block.before(details);
  return () => { render(null, root); details.remove(); };
}
