import { cat, flight, track } from './thoughtArt';

const dots = '<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>';
const title = '<span class="stm-fold-text"></span>';
const classic = title + '<i class="stm-rule"></i>';
export const designs = {
  whisper: ['慢半拍', '想了想', dots + title],
  flight: ['纸飞机', '', flight],
  margin: ['页边注', 'Marginalia', '<span class="snippet stm-fold-text"></span>'],
  audio: ['回声带', '', '<span class="stm-audio-toggle" aria-hidden="true"></span><span class="track" aria-hidden="true">'+track+'</span>'],
  folder: ['夹页', '随手记', '<b class="stm-fold-text"></b>'],
  cat: ['猫的秘密', '', cat],
  star: ['星芒', '思考片刻', '<span class="stm-star" aria-hidden="true">✧</span>'+classic],
  wave: ['声柱', '思考片刻', '<span class="stm-wave" aria-hidden="true"></span>'+classic],
  pill: ['圆点胶囊', '思考片刻', dots+classic],
} as const;
export type Design = keyof typeof designs;
export const choices = Object.keys(designs) as Design[];
export interface ThoughtOptions {
  design: Design;
  duration: boolean;
  titles: Partial<Record<Design,string>>;
}

export function normalizeThought(raw: unknown, legacy?: string, theme='light'): ThoughtOptions {
  const data = (raw && typeof raw === 'object' ? raw : {}) as Partial<ThoughtOptions>;
  const migrated: Record<string,Design> = {moon:'cat',echo:'audio',dawn:'star',press:'margin',memo:'whisper',index:'folder'};
  const fallback = theme==='warm'?'wave':theme==='dark'||theme==='twilight'||theme==='warmblack'?'pill':'star';
  const design = data.design && Object.hasOwn(designs,data.design) ? data.design
    : legacy && Object.hasOwn(migrated,legacy) ? migrated[legacy] : fallback;
  const titles: ThoughtOptions['titles'] = {};
  for(const key of choices) {
    const value=data.titles?.[key];
    if (designs[key][1] && typeof value==='string') titles[key]=Array.from(value).slice(0,16).join('');
  }
  return { design, duration:data.duration!==false, titles };
}

export function decorateFold(fold: HTMLElement, bar: HTMLElement, options: ThoughtOptions,
  state: string, elapsed: string, count='') {
  const key=options.design;
  const [name,fallback,art]=designs[key];
  fold.dataset.stmFold=key;
  const thinking=state==='thinking';
  fold.toggleAttribute('data-busy',thinking);
  if (bar.dataset.art!==key) {
    bar.dataset.art=key;
    bar.classList.add('stm-fold-bar');
    bar.innerHTML=art+'<time><span class="stm-fold-value"></span><i class="chev"></i></time>';
  }
  const label=bar.querySelector('.stm-fold-text');
  const message=options.titles[key] ?? fallback;
  const caption=thinking && key==='whisper'?'正在想':thinking && key==='folder'?'记录中':message;
  if(label && label.textContent!==caption)label.textContent=caption;
  let value=options.duration ? elapsed : '';
  if(key==='audio' && /^\d+(\.\d+)?s$/.test(value)) {
    const seconds=parseFloat(value);
    value=String(Math.floor(seconds/60)).padStart(2,'0')+':'+(seconds%60).toFixed(1).padStart(4,'0');
  }
  if(state==='stopped') value='已停止';
  if(thinking) value=count || (key==='whisper'||key==='folder'?'':'思考中…');
  const metric=bar.querySelector('.stm-fold-value')!;
  if(metric.textContent!==value)metric.textContent=value;
  bar.setAttribute('aria-label',[message||name,value].filter(Boolean).join(' · '));
}
