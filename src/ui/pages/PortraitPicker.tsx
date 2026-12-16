import { useEffect, useState, useRef } from 'preact/hooks';
import { series, fields, lettering, isSeries, crop, type Labels } from '../../core/portraitSeries';
import { fufuPortraits, type FufuPortrait } from '../../core/fufuPortrait';
import { avatarForTheme, DEFAULT_BIG_AVATAR, type BigAvatarConfig, type BigAvatarMode } from '../../core/themeCssScan';
import { currentCharacter } from '../../st/st';
import { currentPersona } from '../../st/personas';
import './portraitPicker.css';

const pairs: Partial<Record<BigAvatarMode,number[]>> = {
  celestial:[1], letter:[2], issue:[3], vinyl:[4,5], premiere:[6,7],
  'top-left':[8], 'top-center':[9], 'side-portrait':[10], banner:[11], polaroid:[12], poster:[13],
};
const classicFields: Partial<Record<BigAvatarMode,(keyof Labels)[]>> = {
  poster:['subtitle'],polaroid:['note'],banner:['ornament'],
};
function source(user:boolean) {
  const person = user?currentPersona():currentCharacter()?.avatar;
  const fallback=person?(user?'/User Avatars/':'/characters/')+encodeURIComponent(person):(user?'img/user-default.png':'img/ai4.png');
  const nodes=document.querySelectorAll<HTMLElement>(`#chat > .mes[is_user="${user}"]:not(.smallSysMes)`);
  const mes=nodes[nodes.length-1];
  return {
    name:mes?.querySelector('.name_text')?.textContent?.trim() || (user?'你':currentCharacter()?.name || '角色'),
    src:mes?.querySelector<HTMLImageElement>('.avatar img')?.src||fallback,
  };
}

// A miniature of the actual compact header, including classic layouts with
// fixed pixel sizes. Only the selected style needs to track live slider edits.
function SmallThumbnail({mode,user,src,name,portrait}:{portrait?:FufuPortrait;mode:BigAvatarMode;user:boolean;src:string;name:string}) {
  const host=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const target=host.current!;
    const frame=target.parentElement!;
    const size=new ResizeObserver(()=>{target.style.transform=`scale(${frame.clientWidth/360})`});
    size.observe(frame);
    let active=true;
    let cleanup:(()=>void)|undefined;
    void import('../../tools/studio/portraits/render').then(({paint,release})=>{
      if(!active)return;
      paint(target,{...DEFAULT_BIG_AVATAR,mode},{user,small:true,fufuPortrait:portrait,src,name,no:'42',clock:'19:26',count:'386'});
      cleanup=()=>release(target);
    });
    return ()=>{active=false;size.disconnect();cleanup?.()};
  },[mode,user,src,name,portrait]);
  return <span class="stm-small-thumbnail" aria-hidden="true"><span ref={host}/></span>;
}

interface Props {
  fufu:boolean;
  cfg:BigAvatarConfig;
  modes: {id:BigAvatarMode;label:string;desc:string}[];
  description:string;
  applied:string;
  changed:boolean;
  choose:(mode:BigAvatarMode)=>void;
  change:(patch:Partial<BigAvatarConfig>)=>void;
  cancel:()=>void;
  apply:()=>void;
}
export function PortraitPicker({fufu,cfg,modes,description,applied,changed,choose,change,cancel,apply}:Props) {
  const {mode,labels,alwaysSmall,fufuPortrait}=avatarForTheme(cfg,fufu);
  const currentTab=fufuPortrait?2:mode==='off'||isSeries(mode)?0:1;
  const [user,setUser]=useState(false);
  const [compactPreview,setSmall]=useState(false);
  const small=alwaysSmall || compactPreview;
  const [thumbs,setThumbs]=useState<Record<number,string>>({});
  const [files,setFiles]=useState(['','']);
  const photos=useRef(['','']);
  const host=useRef<HTMLDivElement>(null);
  const preview=useRef<HTMLDivElement>(null);
  const [tab,setTab]=useState(currentTab);
  const [people]=useState(()=>[source(false),source(true)]);
  useEffect(()=>{
    setTab(currentTab);
  },[currentTab,alwaysSmall]);
  useEffect(()=>{
    let alive=true;
    if(!alwaysSmall)void import('../../tools/studio/portraits/thumbs').then(m=>{if(alive)setThumbs(m.thumbs)});
    return ()=>{alive=false};
  },[alwaysSmall]);
  useEffect(()=>()=>{photos.current.forEach(url=>{if(url)URL.revokeObjectURL(url)})},[]);
  useEffect(()=>{
    const target=host.current;
    if(!target)return;
    let cleanup:(()=>void)|undefined;
    let active=true;
    const frame=requestAnimationFrame(async()=>{
      const {paint,release}=await import('../../tools/studio/portraits/render');
      if(!active)return;
      const face=people[+user];
      paint(target,{...cfg,mode},{user,small,fufuPortrait,src:files[+user]||face.src,name:face.name,no:user?'43':'42',date:'2026.12.15',clock:user?'19:27':'19:26',count:user?'24':'386'});
      cleanup=()=>release(target);
    });
    return ()=>{active=false;cancelAnimationFrame(frame);cleanup?.()};
  },[cfg,mode,user,small,files,fufuPortrait]);
  const key=user?'userCrop':'characterCrop';
  const values=cfg[key];
  const words=isSeries(mode)?fields[mode]:alwaysSmall?[]:classicFields[mode]||[];
  const items=modes.filter(m=>m.id!=='off' && isSeries(m.id)===(tab===0)).sort((a,b)=>pairs[a.id]![0]-pairs[b.id]![0]);
  const switches = [
    {value:user,set:setUser,titles:['角色','我']},
    ...(alwaysSmall ? [] : [{value:small,set:setSmall,titles:['最新两楼','连续对话']}]),
  ];
  const select=(id:BigAvatarMode|FufuPortrait)=>{
    if(id==='photo'||id==='grid'||id==='yarn')change({fufuPortrait:id});
    else choose(id);
    if(preview.current && getComputedStyle(preview.current.parentElement!).gridTemplateColumns.split(' ').length===1)
      preview.current.scrollIntoView({block:'nearest'});
  };
  return <div class="stm-portraits">
    <div class="stm-portrait-grid">
      <div class="stm-portrait-library">
        <button type="button" class={`stm-pill ${mode==='off'?'active':''}`} onClick={()=>select('off')}>跟随当前主题</button>
        <div class="stm-folder-pills">
          {(fufu?['星港系列','经典版式','芙芙专属']:['星港系列','经典版式']).map((v,i)=><button type="button" key={v} aria-pressed={tab===i} class={`stm-pill ${tab===i?'active':''}`} onClick={()=>setTab(i)}>{v}</button>)}
        </div>
        <div class="stm-portrait-tiles">
          {tab===2 && fufu ? (Object.keys(fufuPortraits) as FufuPortrait[]).map(id=>
            <button type="button" key={id} aria-pressed={id===fufuPortrait} onClick={()=>select(id)}>
              <SmallThumbnail mode="top-left" portrait={id} user={user} src={files[+user]||people[+user].src} name={people[+user].name}/>
              {fufuPortraits[id]}
            </button>
          ) : items.map(m=><button type="button" key={m.id} aria-pressed={!fufuPortrait && mode===m.id} title={alwaysSmall?m.label+' · 小头像':m.desc} onClick={()=>select(m.id)}>
            {alwaysSmall
              ? <SmallThumbnail mode={m.id} user={user} src={files[+user]||people[+user].src} name={people[+user].name}/>
              : <span>{pairs[m.id]?.map(i=><img key={i} loading="lazy" src={thumbs[i]} alt="" />)}</span>}
            {m.label}
          </button>)}
        </div>
      </div>
      <div class="stm-portrait-inspect" ref={preview}>
        <div class="stm-portrait-switch">
          {switches.map(({value,set,titles})=><div key={titles[0]} class="stm-folder-pills">
            {titles.map((title,i)=><button type="button" key={title} aria-pressed={value===!!i}
              class={`stm-pill ${value===!!i?'active':''}`} onClick={()=>set(!!i)}>{title}</button>)}
          </div>)}
          {alwaysSmall && <small class="stn-muted">全部楼层 · 小头像</small>}
        </div>
        <div class="stm-portrait-sample"><div ref={host}/><div>{user?'我接过咖啡，放慢了脚步。':'渡轮靠岸时，他已经在灯下等了很久。'}</div></div>
        <div class="stm-portrait-row">
          <small>{fufuPortrait?fufuPortraits[fufuPortrait]:isSeries(mode)?series[mode][user?2:1]:mode==='off'?'主题示意':modes.find(m=>m.id===mode)?.label}</small>
          <label class="stm-ghost-pill">换预览图<input type="file" accept="image/*" hidden onChange={e=>{
            const file=e.currentTarget.files?.[0];if(!file)return;
            const i=+user;
            if(photos.current[i])URL.revokeObjectURL(photos.current[i]);
            photos.current[i]=URL.createObjectURL(file);
            setFiles([...photos.current]);e.currentTarget.value='';
          }}/></label>
        </div>
      </div>
    </div>
    {tab===2 ? <small class="stn-muted">芙芙专属款在所有楼层使用小头像。切换主题后恢复原来的头像设置。</small>
      : !alwaysSmall && <small class="stn-muted">{description}</small>}
    {mode!=='off' && <label><input type="checkbox" checked={cfg.showDate} onChange={e=>change({showDate:e.currentTarget.checked})}/> 在发送时间旁显示年月日</label>}
    {isSeries(mode) && <>
      <div class="stm-portrait-row"><strong>{user?'我':'角色'}的构图</strong>
        <button type="button" class="stm-ghost-pill" onClick={()=>change({[key]:crop()})}>还原构图</button>
      </div>
      <div class="stm-slider-grid">
        {(['zoom','x','y'] as const).map((k,i)=><label class="stm-slider-item" key={k}>
          <div class="stm-slider-head"><span>{['缩放','左右','上下'][i]}</span><b>{values[k]}%</b></div>
          <input type="range" min={i?0:100} max={i?100:200} value={values[k]} onInput={e=>change({[key]:{...values,[k]:Number(e.currentTarget.value)}})} />
        </label>)}
      </div>
      {mode==='premiere' && <label><input type="checkbox" checked={cfg.ticketTheme} onChange={e=>change({ticketTheme:e.currentTarget.checked})}/> 票面跟随主题配色</label>}
    </>}
    {!!words.length && <details key={mode}><summary>编辑装饰文字</summary>
      <div class="stm-portrait-fields">{words.map(k=><label class="stn-field" key={k}>
        <span class="stn-field-label">{lettering[k][0]}</span>
        <input type="text" class="text_pole" maxLength={lettering[k][2]} value={labels[k]}
          onInput={e=>change({labels:{...labels,[k]:e.currentTarget.value}})} />
      </label>)}</div>
    </details>}
    <div class="stm-portrait-row">
      <small class="stn-muted">使用中 · {applied}</small>
      {changed && <button type="button" class="stm-ghost-pill" onClick={cancel}>撤销试调</button>}
      <button type="button" class="stn-btn stn-btn-primary" disabled={!changed} onClick={apply}>{changed?'应用款式':'已应用'}</button>
    </div>
  </div>;
}
