import { useRef, useState } from 'preact/hooks';
import { hexToHsv, hsvToHex, parseColorCode, type Hsv } from '../../core/colorCode';

interface Props {
  label: string;
  value: string;
  display?: string;
  onChange: (hex: string) => void;
  note?: string;
  onClear?: () => void;
  onPreview?: (hex: string | null) => void;
}

export function CodeInput({label,value,onChange,onClear,onPreview,display}: Props) {
  const [draft,setDraft] = useState<string|null>(null);
  const [error,setError] = useState(false);
  return <div class="stm-code-input">
    <input class="stm-color-code" type="text" aria-label={label+'色号'}
      autoComplete="off" autoCapitalize="off" spellcheck={false} enterKeyHint="done"
      placeholder="#RRGGBB" title="输入 HEX 或 rgb(255, 255, 255)，回车确认，Esc 取消"
      value={draft ?? display ?? value}
      onFocus={e => { setError(false); e.currentTarget.select(); }}
      onInput={e => {
        const raw=e.currentTarget.value;
        setDraft(raw);
        setError(false);
        onPreview?.(parseColorCode(raw));
      }}
      onBlur={e => {
        const raw=e.currentTarget.value;
        setDraft(null);
        onPreview?.(null);
        if (raw === value) return;
        if (!raw.trim() && onClear) return onClear();
        const hex=parseColorCode(raw);
        setError(!hex);
        if (hex && hex !== value.toLowerCase()) onChange(hex);
      }}
      onKeyDown={e => {
        if (e.isComposing || (e.key !== 'Enter' && e.key !== 'Escape')) return;
        e.stopPropagation();
        e.preventDefault();
        if (e.key === 'Escape') e.currentTarget.value=value;
        e.currentTarget.blur();
      }}/>
    {error && <small role="alert">色号无效，已保留原色。例：#AABBCC</small>}
  </div>;
}

const clamp = (v:number) => Math.max(0,Math.min(1,v));

export function Spectrum({value,onChange,onPreview,label}: Props) {
  // Remember hue at zero saturation, and saturation at black.
  const sliding = useRef(false);
  const [last,setLast] = useState(() => hexToHsv(value));
  const hsv = hsvToHex(last) === value.toLowerCase() ? last : hexToHsv(value);
  const update = (next:Hsv, commit:boolean) => {
    setLast(next);
    const hex = hsvToHex(next);
    if (!commit && onPreview) onPreview(hex);
    else {
      onPreview?.(null);
      onChange(hex);
    }
  };
  function point(el:HTMLElement,x:number,y:number,commit:boolean) {
    const r=el.getBoundingClientRect();
    update({...hsv,s:clamp((x-r.left)/r.width),v:1-clamp((y-r.top)/r.height)},commit);
  }
  return <div class="stm-spectrum">
    <div class="stm-sv" role="group" tabIndex={0} aria-label={label+'饱和度与明度，左右调饱和度，上下调明度'}
      style={{'--hue': 'hsl('+hsv.h+' 100% 50%)'}}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        point(e.currentTarget,e.clientX,e.clientY,false);
      }}
      onPointerMove={e => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e.currentTarget,e.clientX,e.clientY,false);
      }}
      onPointerUp={e => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e.currentTarget,e.clientX,e.clientY,true);
      }}
      onPointerCancel={() => onPreview?.(null)}
      onKeyDown={e => {
        if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
        e.stopPropagation(); e.preventDefault();
        const step=e.shiftKey ? .05 : .01;
        update({...hsv,s:clamp(hsv.s+(e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0)),
          v:clamp(hsv.v+(e.key==='ArrowDown'?-step:e.key==='ArrowUp'?step:0))},true);
      }}>
      <i style={{left:hsv.s*100+'%',top:(1-hsv.v)*100+'%',background:value}}/>
    </div>
    <input data-stn-part="hue" type="range" min="0" max="360" step="1" class="stm-hue" aria-label={label+'色相'}
      value={Math.round(hsv.h)} style={{'--hue':'hsl('+hsv.h+' 100% 50%)'}}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        sliding.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onInput={e => update({...hsv,h:Number(e.currentTarget.value)},!sliding.current)}
      onPointerUp={e => {
        if (!sliding.current || !e.isPrimary) return;
        sliding.current=false;
        update({...hsv,h:Number(e.currentTarget.value)},true);
      }}
      onPointerCancel={() => { sliding.current=false; onPreview?.(null); }}/>
  </div>;
}

export function ColorCodeField(props: Props) {
  const [open,setOpen]=useState(false);
  const [preview,setPreview]=useState<string|null>(null);
  const color=preview ?? props.value;
  return <div data-stn-frame="card" class="stm-palette-picker-card stm-code-picker">
    <button type="button" data-stn-part="artwork" class="stm-color-chip" aria-label={'调节'+props.label} aria-expanded={open}
      style={{'--chip':color}} onClick={() => setOpen(!open)}/>
    <div class="stm-palette-picker-meta">
      <b>{props.label}</b>
      <CodeInput {...props} display={color} onPreview={setPreview}/>
      {props.note && <small class="stn-muted">{props.note}</small>}
    </div>
    {open && <Spectrum {...props} value={color} onPreview={setPreview}/>}
  </div>;
}
