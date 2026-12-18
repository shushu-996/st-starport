/// <reference types="vite/client" />
import { type BigAvatarConfig, buildBigAvatarCss } from '../../../core/themeCssScan';
import { isSeries, type Series } from '../../../core/portraitSeries';
import { printArt, records, envelope, grain, press, smallPress, cropTicket, drawOrbit } from './art.js';
import common from './common.css?raw';
import sky from './sky.css?raw';
import paper from './paper.css?raw';
import album from './album.css?raw';

export interface Floor {
  paperPortrait?: BigAvatarConfig['paperPortrait'];
  user: boolean; small: boolean; src: string; name: string; no: string; clock: string; date?: string; count: string;
}

const sheets = new Map<string,CSSStyleSheet>();
function style(root: ShadowRoot, css: string) {
  if ('adoptedStyleSheets' in root && 'replaceSync' in CSSStyleSheet.prototype) {
    let sheet = sheets.get(css);
    if (!sheet) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      sheets.set(css,sheet);
    }
    root.adoptedStyleSheets = [sheet];
  } else {
    const el = document.createElement('style');
    el.textContent = css;
    root.prepend(el);
  }
}

const swatch = document.createElement('canvas');
swatch.width=swatch.height=1;
const rgb = swatch.getContext('2d',{willReadFrequently:true})!;
export function palette() {
  const css = getComputedStyle(document.body);
  const prop = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  // Paper themes define the visible ink on the shell, above the host palette.
  const paper = prop('--page-base', '');
  if (paper) {
    const text = prop('--page-ink', '#394559');
    return {a:prop('--page-accent',text), text, dark:prop('--stn-scheme','light')==='dark',
      panel:paper, canvas:paper, sub:prop('--page-sub',text)};
  }
  rgb.fillStyle = '#6288cc';
  rgb.fillStyle = prop('--stnd-accent', prop('--SmartThemeQuoteColor','#6288cc'));
  rgb.fillRect(0,0,1,1);
  const a = '#' + Array.from(rgb.getImageData(0,0,1,1).data.slice(0,3),x=>x.toString(16).padStart(2,'0')).join('');
  const text = prop('--stnd-text1',prop('--SmartThemeBodyColor','#394559'));
  rgb.fillStyle = text;
  rgb.fillRect(0,0,1,1);
  const dark = rgb.getImageData(0,0,1,1).data[1] > 148;
  const panel = prop('--stnd-bg2',prop('--SmartThemeBlurTintColor',dark?'#191f2c':'#fff'));
  return {a,text,dark,panel,canvas:prop('--stnd-bg1',panel),sub:prop('--stnd-text2',text)};
}

function artwork(mode: Series, user: boolean, small: boolean) {
  const pos = +user;
  const name = '<div class="name"></div>', meta = '<div class="meta"></div>';
  if (mode === 'letter' || mode === 'issue') {
    const k = mode === 'letter' ? 1 : 2;
    return ['publication', 's'+k+(user?' reply':''), small ? '<div class="mini">'+printArt.minis[k]+'</div>' : printArt.scenes[k]];
  }
  if (mode === 'celestial') {
    const portrait = '<div class="portrait"><img alt=""></div>';
    const rear = '<canvas class="rear"></canvas>', front = '<canvas></canvas>';
    const full = `<div class="starfield ${user?'horizon':'sphere'}"><div class="atmos">${portrait}</div>${user?'<div class="cut">'+portrait+'</div>':rear+portrait}${front}${name}${meta}</div>`;
    const mini = `<div class="compact ${user?'':'mini'}"><div class="echo"><img alt=""></div>${user?portrait:rear+portrait+front}<div>${name}${meta}</div></div>`;
    return ['astro',user?'user':'char',small?mini:full];
  }
  const ticket = mode === 'premiere';
  const picture = ticket ? (small ? smallPress(user) : press(user)) : records[pos+1];
  const compact = '<div class="mini">'+picture+(ticket?'':'<div class="miniInfo">'+name+meta+'</div>')+'</div>';
  const large = '<div class="scene">'+picture+'<div class="caption"><div class="head"><div class="eyebrow en"></div>'+name+'</div>'+meta+'</div></div>';
  return [ticket?'tickets':'record','s'+(pos+Number(!ticket)),small?compact:large];
}

function classic(root: ShadowRoot, cfg: BigAvatarConfig, f: Floor) {
  if ('adoptedStyleSheets' in root) root.adoptedStyleSheets = [];
  const header = cfg.mode === 'top-left' || f.small || cfg.mode === 'off';
  const block = document.createElement('div');
  block.id = 'chat';
  block.innerHTML = '<div class="mes"><div class="mesAvatarWrapper"><div class="avatar"><img alt=""></div></div><div class="mes_block"><div class="ch_name"><div class="alignItemsBaseline"><span class="name_text"></span><div class="stn-mes-meta"></div></div></div></div></div>';
  block.firstElementChild!.setAttribute('is_user',String(f.user));
  if(f.paperPortrait) {
    const parts = {'.ch_name':'head','.alignItemsBaseline':'info','.name_text':'name','.stn-mes-meta':'meta',
      '.mesAvatarWrapper':'wrap','.avatar':'avatar','img':'image'};
    for (const [selector,part] of Object.entries(parts)) block.querySelector(selector)?.part.add('portrait-'+part);
  }
  if(f.small) block.firstElementChild!.setAttribute('data-stm-small-avatar','');
  if (header) block.querySelector('.ch_name')!.prepend(block.querySelector('.mesAvatarWrapper')!);
  block.querySelector('img')!.src = f.src;
  block.style.setProperty('--stm-mes-avatar','url('+JSON.stringify(f.src)+')');
  block.querySelector('.name_text')!.textContent = f.name;
  const meta=block.querySelector('.stn-mes-meta')!;
  // Let the theme preview reflect the native avatar selector without changing chat images.
  if (cfg.mode === 'off' && root.host.parentElement?.classList.contains('stm-portrait-sample')) {
    block.querySelector('img')!.part.add('native-avatar');
    meta.part.add('native-meta');
  }
  for(const part of [f.no?'#'+f.no:'', [cfg.showDate?f.date:'',f.clock].filter(Boolean).join(' '), f.count?f.count+' '+cfg.labels.unit:''].filter(Boolean)) {
    const item=document.createElement('span');
    if(f.paperPortrait)item.part.add('portrait-field');
    item.textContent=part;meta.append(item);
  }
  const el=document.createElement('style');
  const layout=buildBigAvatarCss(cfg,false,f.paperPortrait).replace(/html body #chat/g,'#chat');
  // In a shadow tree, internal !important beats the outer ::part rules.
  // Let the package paint the preview using the same values as a live floor.
  el.textContent = '*{box-sizing:border-box}.mes{display:flex;overflow:hidden;gap:8px}.ch_name{display:flex;gap:10px;align-items:center}.avatar img{width:50px;height:50px;border-radius:50%;object-fit:cover}.stn-mes-meta{font-size:12px}' +
    (f.paperPortrait ? layout.replaceAll('!important','') : layout);
  root.replaceChildren(el,block);
}

const layouts = new WeakMap<HTMLElement,()=>void>();
const sizes = new ResizeObserver(entries=>{
  for (const {target} of entries) layouts.get(target as HTMLElement)?.();
});
export function release(host: HTMLElement) {
  sizes.unobserve(host);
  layouts.delete(host);
}
export function paint(host: HTMLElement, cfg: BigAvatarConfig, f: Floor, colors=palette()) {
  release(host);
  const root = host.shadowRoot ?? host.attachShadow({mode:'open'});
  const {mode,labels:l}=cfg, {user,small}=f;
  host.toggleAttribute('data-stn-theme-portrait',!!f.paperPortrait);
  host.toggleAttribute('data-stn-user',user);
  if (!isSeries(mode)) {
    host.parentElement?.style.removeProperty('--stm-portrait-paper');
    return classic(root,cfg,f);
  }
  const texture = mode==='celestial'?'':grain();
  const [type,cl,art] = artwork(mode,user,small);
  // Only trusted, local plate markup goes through the parser. All variable data is set below.
  root.innerHTML = `<main class="${small?'short':'full'} ${user?'flip':''}" data-lunar="cycles"><div class="collection ${type}"><article class="${cl}"><div class="card ${small?'miniCard':'bigCard'}">${art}</div></article></div></main>`;
  style(root,(type==='publication'?paper:type==='astro'?sky:album)+common);
  const article=root.querySelector('article')!;
  const all=(sel:string)=>Array.from(root.querySelectorAll<HTMLElement>(sel));
  const set=(selector:string,value:string)=>all(selector).forEach(el=>el.textContent=value);
  for (const [key,value] of Object.entries(colors)) {
    if (typeof value==='string') article.style.setProperty('--'+key,value);
  }
  article.classList.toggle('night',colors.dark);
  article.classList.toggle('ticket-theme', mode==='premiere' && cfg.ticketTheme);
  const {x,y,zoom}=user?cfg.userCrop:cfg.characterCrop;
  for (const [key,value] of Object.entries({x:x+'%',y:y+'%',z:String(zoom/100),grain:'url('+texture+')',fibres:'url('+texture+')'})) article.style.setProperty('--'+key,value);
  if (type==='publication') {
    for (const img of all('img')) {
      const clip=document.createElement('span');
      clip.className='clip';img.replaceWith(clip);clip.append(img);
    }
    if (user && mode==='letter') {
      const plane=root.querySelector('.mail .plane');
      if (plane) plane.outerHTML=envelope;
      all('.post > path,.post > circle').forEach(el=>el.setAttribute('transform','translate(180 0) scale(-1 1)'));
      root.querySelector('.post g')?.setAttribute('transform','translate(80 0)');
    }
    if (user && mode==='issue') root.querySelector('.issue')?.insertAdjacentHTML('beforeend','<div class="barcode"></div>');
    set('.mast',l.mast);
    set('.folio',f.no);
    all('.folio').forEach(e=>e.dataset.prefix=f.no?l.prefix:'');
    set('.stamp small',l.stamp);
    set('.post text[y="29"]',l.post);
    set('.post text[y="55"]',f.clock);
    if (mode==='letter' && !f.clock) {
      // No timestamp: collapse the empty date box into a small circular seal.
      const post=root.querySelector('.post')!;
      const lines=post.querySelector('path')!;
      lines.setAttribute('d','M95 36c38-19 42 15 82-3M95 45c38-19 42 15 82-3M95 54c38-19 42 15 82-3');
      const mark=post.querySelector('text[y="29"]')!;
      mark.setAttribute('y','46');
      mark.setAttribute('font-size','14');
      const star=post.querySelector('text[y="78"]')!;
      star.setAttribute('y',l.post?'68':'55');
      star.setAttribute('font-size','16');
    }
  }
  const count=f.count ? [f.count,l.unit].filter(Boolean).join(' ') : '';
  const no=f.no?'#'+f.no.padStart(3,'0'):'';
  for(const name of all('.name')) {
    const span=document.createElement('span');
    span.className='fitted';
    span.textContent=f.name;
    name.replaceChildren(span);
  }
  for (const el of all('.meta')) {
    const parts=mode==='letter'?[no,count]:mode==='premiere'?[count]:mode==='celestial'?[no,f.clock,count]:[f.clock,count];
    el.replaceChildren();
    if (mode==='celestial'&&small) {
      const sub=document.createElement('small');sub.textContent=count;el.append([no,f.clock].filter(Boolean).join('　'),sub);
    } else for (const part of parts.filter(Boolean)) {
      if (el.childNodes.length) el.append(document.createElement('i'));
      el.append(part);
    }
  }
  if(mode==='vinyl'){
    set('.eyebrow',l.album);set('.sleeve em,.imprint',l.label);set('footer small',l.speed);
    set('.num',f.no);set('.letter',user?l.sideB:l.sideA);
    all('.miniInfo').forEach(e=>e.dataset.title=l.album);
    if(user && l.sideB!=='B'){
      const mark=root.querySelector('.monogram')!;
      const text=document.createElementNS('http://www.w3.org/2000/svg','text');
      text.setAttribute('transform','scale(-1 1)');text.setAttribute('text-anchor','middle');
      text.setAttribute('y','80');text.setAttribute('font-size','80');text.setAttribute('font-family','Georgia,serif');
      text.textContent=l.sideB;mark.replaceChildren(text);
    }
  }
  if(mode==='premiere'){
    set('.eyebrow',l.caption);
    for (const el of all('.letterpress text, textPath')) {
      if (el.childElementCount) continue;
      if (el.textContent==='PREMIÈRE') el.textContent=l.premiere;
      else if (el.textContent==='STARPORT') el.textContent=l.cinema;
      else if (el.textContent==='CINEMA') el.textContent=l.theatre;
    }
    set('.tn',f.no);set('.tt',f.clock);
    if(small) {
      const nick=root.querySelector('text[y="143"]')!;
      nick.textContent=f.name;
      if(Array.from(f.name).length>5){nick.setAttribute('textLength','320');nick.setAttribute('lengthAdjust','spacingAndGlyphs')}
      set('text[y="197"]',[f.clock,count].filter(Boolean).join(' · '));
    }
    const svg=root.querySelector<SVGSVGElement>('svg.press')!;
    const resize=(ratio:number)=>cropTicket(svg,ratio,zoom/100,x/100,y/100);
    resize(1);
    const image=new Image();
    image.onload=()=>{if(svg.isConnected && image.naturalHeight)resize(image.naturalWidth/image.naturalHeight)};
    image.src=f.src;
    svg.querySelector('.printPhoto')!.setAttribute('href',f.src);
  }
  if(cfg.showDate && f.date) {
    article.classList.add('dated');
    const day=document.createElement('time');
    day.textContent=f.date;
    day.className='portrait-day';
    if(mode==='premiere' && small){
      const label=root.querySelector('text[y="197"]')!;
      label.setAttribute('y','218');
      const date=label.cloneNode(false) as SVGTextElement;
      date.setAttribute('y','181');
      date.removeAttribute('textLength');
      date.textContent=f.date;
      label.before(date);
    } else if (mode==='celestial' && !small) {
      const meta=root.querySelector('.meta')!;
      meta.before(day);
    } else if(mode==='issue' && small){
      root.querySelector('.folio')!.after(day);
    } else if(mode==='issue') {
      root.querySelector('.meta')!.prepend(day,document.createElement('i'));
    } else {
      root.querySelector('.meta')!.prepend(day);
    }
  }
  if(count) for(const metric of all('.meta, .smallPress text[y="197"]')) {
    metric.dataset.stmMetric='';
    metric.title='查看本楼用量明细';
  }
  for(const img of root.querySelectorAll('img')) {img.alt=f.name;img.draggable=false;img.src=f.src}
  layouts.set(host,()=>{
    if (!host.isConnected || !host.clientWidth) return;
    const unit=host.clientWidth/100;
    for(const mast of all('.mast')) {
      if(mast.offsetWidth) mast.style.transform='scaleX('+((small?(user ? 45.5 : 43.2):89)*unit/mast.offsetWidth)+')';
    }
    // Reserve a separate line for issue metadata. Condense only after reducing
    // letter spacing and font size, so short names retain the original typography.
    const room=mode==='issue' ? (small?39:user?11:17)
      : mode==='letter' ? (small?31:34) : small ? (mode==='vinyl'?34:29) : 41;
    for(const name of all('.name')) {
      const span=name.querySelector<HTMLElement>('.fitted')!;
      name.style.width='max-content';
      span.style.cssText='';
      // The cover narrows diagonally. Set longer CJK names down the margin
      // instead of squeezing the final character into the photograph.
      if(mode==='issue' && !small && Array.from(f.name).length>=3 && /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/u.test(f.name)) {
        name.classList.add('vertical-byline');
        const maxHeight=unit*(user?26:31);
        if(span.offsetHeight>maxHeight) span.style.fontSize=Math.max(11,parseFloat(getComputedStyle(span).fontSize)*maxHeight/span.offsetHeight)+'px';
        if(span.offsetHeight>maxHeight) span.style.transform='scaleY('+maxHeight/span.offsetHeight+')';
        continue;
      }
      const limit=unit*room;
      if(span.offsetWidth>limit) span.style.letterSpacing='.035em';
      if(span.offsetWidth>limit) {
        const size=parseFloat(getComputedStyle(span).fontSize);
        span.style.fontSize=Math.min(size,Math.max(11,size*(limit-1)/span.offsetWidth))+'px';
      }
      if(span.offsetWidth>limit) {
        span.style.transform='scaleX('+limit/span.offsetWidth+')';
        name.style.width=limit+'px';
      }
    }
    for (const meta of all('.meta')) {
      const limit=unit*(mode==='letter'?(small?32:35):mode==='issue'?(small?39:48):small?(mode==='vinyl'?34:25):46);
      meta.style.fontSize='';
      if(meta.scrollWidth>limit+1) {
        meta.style.fontSize=(parseFloat(getComputedStyle(meta).fontSize)*(limit-1)/meta.scrollWidth)+'px';
      }
    }
    for(const folio of all('.publication .folio')) {
      folio.style.fontSize='';
      const digits=f.no.length;
      if(digits>2) folio.style.fontSize=((small?9:14)*2/digits)+'cqw';
    }
    root.querySelectorAll('canvas').forEach(drawOrbit);
    const sheet=getComputedStyle(root.querySelector('.card')!).backgroundColor;
    host.parentElement?.style.setProperty('--stm-portrait-paper',sheet);
  });
  sizes.observe(host);
}
