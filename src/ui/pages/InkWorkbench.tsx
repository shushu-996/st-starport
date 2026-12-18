import './InkWorkbench.css';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { contrast } from '../../core/quote';
import type { ReadingInk } from '../../core/readingPalette';
import { CodeInput, Spectrum } from './ColorCodeField';

type Role = keyof ReadingInk;
const labels = { body:'正文', em:'斜体旁白', quote:'引号对白' };
const roles = Object.keys(labels) as Role[];
interface Props {
  ink: ReadingInk;
  canvas: string;
  upright?: boolean;
  fontKey?: string;
  onChange: (key:Role, color:string) => void;
  onReset?: (key:Role) => void;
}

function chatStyle() {
  const element = document.querySelector('#chat .mes:not(.smallSysMes) .mes_text');
  if (!element) return {};
  const style = getComputedStyle(element);
  const size = parseFloat(style.fontSize);
  const height = parseFloat(style.lineHeight);
  return {
    fontFamily: style.fontFamily, fontSize:style.fontSize, fontWeight:style.fontWeight,
    lineHeight: height && size ? height / size : 1.8, letterSpacing:style.letterSpacing,
  };
}

export function InkWorkbench({ink,canvas,upright,fontKey,onChange,onReset}: Props) {
  const [role,select] = useState<Role>('body');
  const [preview,show] = useState<string|null>(null);
  const [long,expand] = useState(false);
  useLayoutEffect(() => show(null),[role,ink.body,ink.em,ink.quote]);
  const workbench = useRef<HTMLDivElement>(null);
  const [font,setFont] = useState<ReturnType<typeof chatStyle>>({});
  useLayoutEffect(() => {
    // Avoid forcing chat layout when mounting a collapsed or offscreen preview.
    const node = workbench.current!;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setFont(chatStyle()));
    };
    const observer = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) measure();
          else cancelAnimationFrame(frame);
        }) : null;
    if (observer) observer.observe(node);
    else measure();
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  },[fontKey]);
  const colors = {...ink,[role]:preview ?? ink[role]};
  const active = colors[role];
  const ratio = contrast(active,canvas);
  const pick = (key:Role) => { if (key !== role) { show(null); select(key); } };
  return <div ref={workbench} class="stm-ink-workbench">
    <div class="stm-proof" style={{'--proof-paper':canvas,'--prose':colors.body,'--proof-label':contrast('#ffffff',canvas)>4.5?'#ececf1':'#31313a'}}>
      <header><span>段落试读</span>
        <button type="button" onClick={() => expand(!long)}>{long?'读短句':'读长段'}</button>
      </header>
      <div class="stm-proof-text" style={font}>
        <span onClick={() => pick('body')}>雨停了，他把伞收起来。{long && '街对面的小店还亮着灯，她正低头翻一本书。'}</span>
        <span style={{'--proof-ink':colors.em,fontStyle:upright?'normal':'italic'}} onClick={() => pick('em')}>原来她还在等我。{long && '他想起从前两个人共撑一把伞，她总说自己这边够宽了，可每次到家，左边的肩膀都是湿的。'}</span>
        <span onClick={() => pick('body')}>他快步走过去，</span><span style={{'--proof-ink':colors.quote}} onClick={() => pick('quote')}>“走吧，我们一起回家。”</span>
      </div>
    </div>
    <div class="stm-ink-tools">
      <div class="stm-ink-tabs">
        {roles.map(key => <div key={key} class={'stm-ink-tab'+(key===role?' is-active':'')} style={{'--chip':colors[key]}}>
          <button type="button" aria-pressed={role===key} onClick={() => pick(key)}>
            <i/>{labels[key]}
          </button>
          <div onFocusIn={() => pick(key)}>
            <CodeInput label={labels[key]} value={ink[key]} display={colors[key]}
              onPreview={show} onChange={hex => onChange(key,hex)}/>
          </div>
        </div>)}
      </div>
      <Spectrum key={role} label={labels[role]} value={active} onPreview={show} onChange={hex => onChange(role,hex)}/>
      <div class="stm-ink-readout">
        <span>{labels[role]} · 对比度 {ratio.toFixed(1)}∶1 {ratio < 4.5 && '偏低'}</span>
        {onReset && <button data-stn-intent="reset" type="button" onClick={() => onReset(role)}>还原此色</button>}
      </div>
    </div>
  </div>;
}
