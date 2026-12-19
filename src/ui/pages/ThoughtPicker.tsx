import { useEffect, useRef, useState } from 'preact/hooks';
import { choices, decorateFold, designs, normalizeThought, type Design, type ThoughtOptions } from '../../look/thoughtDesign';
import { paperPalette, paperTone } from '../../look/paperLayout';
import { builtInLooks, lookId } from '../../look/look';
import { currentCharacter, saveSettings, settings } from '../../st/st';
import { activeAvatarMode, normalizeBigAvatarConfig, type BigAvatarMode } from '../../core/themeCssScan';
import { studioBigAvatar } from '../../tools/studio/themeStudio';
import './thoughtPicker.css';

const portraits:Partial<Record<BigAvatarMode,string>> = {
  off:'普通头像',celestial:'星月同港',letter:'港口来信',issue:'人物特刊',vinyl:'黑胶夜曲',premiere:'首映票根',
  'top-left':'顶置居左','top-center':'顶置居中','side-portrait':'侧边渐隐立绘',banner:'全画幅大卡头',polaroid:'拍立得手账贴',poster:'杂志三联海报',
};

function Tabs({items,selected,pick}:{items:string[];selected:number;pick:(n:number)=>void}){
  return <div data-stn-part="segments" class="stm-ft-tabs">{items.map((text,i)=><button type="button" key={text} aria-pressed={i===selected} onClick={()=>pick(i)}>{text}</button>)}</div>;
}

function Tile({design,options,select}:{design:Design;options:ThoughtOptions;select:()=>void}) {
  const art=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const el=art.current;
    if(el) decorateFold(el,el.firstElementChild as HTMLElement,{...options,design},'','12.8s');
  },[design,options.duration,options.titles[design]]);
  return <button type="button" data-stn-frame="card" class="stm-ft-tile" aria-pressed={options.design===design} onClick={select}>
    <span class="stm-ft-art" aria-hidden="true"><span ref={art}><span/></span></span>
    <span class="stm-ft-label">{designs[design][0]}</span>
  </button>;
}

function PreviewFold({draft,state,pick}:{draft:ThoughtOptions;state:number;pick:(v:number)=>void}){
  const host=useRef<HTMLDetailsElement>(null);
  useEffect(()=>{
    const fold=host.current!;
    const bar=fold.querySelector('summary span') as HTMLElement;
    decorateFold(fold,bar,draft,state===2?'thinking':'',state===2?'':'12.8s');
  },[draft,state]);
  return <details ref={host} open={state===1} onToggle={e=>{
    const next=e.currentTarget.open;
    if(next!==(state===1))pick(next?1:0);
  }}>
    <summary aria-label="展开或收起预览"><span/></summary>
    <div class="stm-fold-body"><p>风声盖过了最后一班渡轮的广播。</p><p>口袋里还藏着一张票，边角都被捂软了。</p></div>
  </details>;
}

export function ThoughtPicker(){
  const [saved,setSaved]=useState(()=>normalizeThought(settings().thoughtOptions,settings().thoughtDesign,lookId.value));
  const [draft,setDraft]=useState(saved);
  const [group,setGroup]=useState(+(choices.indexOf(saved.design)>=6));
  const [phase,setPhase]=useState(0);
  const [theme,setTheme]=useState(()=>paperPalette.value ? paperTone.value : lookId.value);
  const [portrait,setPortrait]=useState<BigAvatarMode>(activeAvatarMode(studioBigAvatar.value));
  const [size,setSize]=useState(0);
  const [person]=useState(()=>{
    const floors=document.querySelectorAll('#chat > .mes[is_user="false"]:not(.smallSysMes)');
    const mes=floors[floors.length-1], char=currentCharacter();
    return {name:mes?.querySelector('.name_text')?.textContent?.trim() || char?.name || '角色',
      src:mes?.querySelector<HTMLImageElement>('.avatar img')?.src || (char?.avatar?'/characters/'+encodeURIComponent(char.avatar):'img/ai4.png')};
  });
  const view=useRef<HTMLDivElement>(null);
  const library=useRef<HTMLDivElement>(null);
  const host=useRef<HTMLDivElement>(null);
  const look=builtInLooks().find(l=>l.id===theme)??builtInLooks()[0];
  const {preview:p}=look;
  const key=draft.design;
  const [label,title]=designs[key];
  const dirty=!settings().thoughtOptions || JSON.stringify(draft)!==JSON.stringify(saved);
  useEffect(()=>{
    const el=host.current!;
    let disposed=false, cleanup:(()=>void)|undefined;
    void import('../../tools/studio/portraits/render').then(({paint,release})=>{
      if(disposed)return;
      const cfg=normalizeBigAvatarConfig({...studioBigAvatar.value,mode:portrait});
      paint(el,cfg,{...person,user:false,small:!size,no:'42',clock:'19:26',date:'2026.12.15',count:'386'},
        {a:p.accent,canvas:p.canvas,panel:p.panel,text:p.text,sub:p.sub,dark:look.dark});
      cleanup=()=>release(el);
    });
    return ()=>{disposed=true;cleanup?.()};
  },[portrait,size,look,person]);
  const apply=()=>{
    const value=normalizeThought(draft);
    settings().thoughtOptions=value;
    delete settings().thoughtDesign;
    saveSettings();
    document.getElementById('chat')?.dispatchEvent(new Event('stm-thought-apply'));
    setSaved(value);setDraft(value);
  };
  return <div class="stm-ft">
    <div class="stm-ft-row"><strong>思维链样式</strong>
      <label>预览主题　<select aria-label="预览主题" class="text_pole" value={theme} onChange={e=>setTheme(e.currentTarget.value)}>
        {builtInLooks().map(l=><option key={l.id} value={l.id}>{l.label}</option>)}
      </select></label>
    </div>
    <div class="stm-ft-grid" style={{'--ft-paper':p.panel,'--ft-canvas':p.canvas,'--ft-ink':p.text,'--ft-a':p.accent}}>
      <div ref={library} data-stn-part="card" class="stm-flat-card stm-ft-library">
        <div class="stm-ft-row"><strong>样式库</strong><Tabs items={['字里行间 · 6','经典 · 3']} selected={group} pick={setGroup}/></div>
        <div class="stm-ft-tiles">{choices.slice(group?6:0,group?9:6).map(id=>
          <Tile key={id} design={id} options={draft} select={()=>{
            setDraft({...draft,design:id});
            if(view.current && getComputedStyle(view.current).order==='-1')view.current.scrollIntoView({block:'nearest'});
          }}/>)}</div>
        <small class="stn-muted">换主题时保留样式，颜色随主题更新。预览主题和头像只用于试搭。</small>
      </div>
      <div ref={view} data-stn-part="card" class="stm-flat-card stm-ft-view">
        <div class="stm-ft-row"><strong>{label}</strong>
          <button type="button" class="stm-ghost-pill stm-ft-jump" onClick={()=>library.current?.scrollIntoView({block:'start'})}>换款式 ↓</button>
          <select class="text_pole" aria-label="搭配头像" value={portrait} onChange={e=>setPortrait(e.currentTarget.value as BigAvatarMode)}>
            {Object.entries(portraits).map(([id,name])=><option value={id} key={id}>{name}</option>)}
          </select>
        </div>
        <Tabs items={['收起','展开','思考中']} selected={phase} pick={setPhase}/>
        <div data-stn-part="viewer" class="stm-ft-stage"><div class="stm-ft-chat">
          <div ref={host}/>
          <div class="stm-ft-copy">
            <PreviewFold draft={draft} state={phase} pick={setPhase}/>
            晚风把船票吹到脚边。{person.name}弯腰去捡，却迟迟没有起身。
            <div>「要不要一起去看海？」</div>
          </div>
        </div></div>
        <div class="stm-ft-row">
          <label><input data-stn-part="check" type="checkbox" checked={draft.duration} onChange={e=>setDraft({...draft,duration:e.currentTarget.checked})}/> 显示耗时</label>
          {portrait!=='off' && <Tabs items={['小头像','大头像']} selected={size} pick={setSize}/>}
        </div>
        {title && <label class="stm-ft-row">标题文字<input class="text_pole" type="text" maxLength={16} placeholder={title}
          value={draft.titles[key]??title} onInput={e=>setDraft({...draft,titles:{...draft.titles,[key]:e.currentTarget.value}})}/></label>}
        <div class="stm-ft-row stm-ft-actions">
          <small aria-live="polite">使用中 · {designs[saved.design][0]}</small>
          {dirty && <button data-stn-intent="undo" type="button" class="stm-ghost-pill" onClick={()=>{setDraft(saved);setGroup(+(choices.indexOf(saved.design)>=6))}}>撤销试调</button>}
          <button type="button" class="stn-btn stn-btn-primary" disabled={!dirty} onClick={apply}>{dirty?'应用样式':'已应用'}</button>
        </div>
      </div>
    </div>
  </div>;
}
