import { PAPER_MEDIA } from '../../core/paperViewport';
import {fufuReady} from '../../look/fufuPalette';
import {compactFufu} from '../../look/fufuAssets';
import { useEffect,useState,useRef } from 'preact/hooks';
import { base,mirror,getShop,getPackage,type Listing,type Pack } from '../../look/themePackages';
import { shellOn,setShellEnabled } from '../../shell/Shell';
import {label,versionOf,inspectShop,shopUpdates,remember,cssHash} from '../../look/shopUpdates';
import {backupKey,shopSnapshot} from '../../look/shopSnapshot';
import {replaceShopCss} from '../../tools/shopReplace';
import {loadThemeDocument} from '../../look/themeCatalog';
import { confirmText,ctx,settings,saveSettings } from '../../st/st';
import { restoreThemeBackup } from '../../tools/themeBackup';
import { currentStTheme,loadThemes,stThemes,activateShopTheme,lookShown,lookSuspended,lookOverride } from '../../look/look';
import './themeShop.css';

const mb=(v:number)=>(v/1e6).toFixed(2)+' MB';
const three=()=>shellOn.peek()&&document.body.classList.contains('stn-shell');


function Preview({file,index,zoom}:{file:string;index:number;zoom:(url:string)=>void}){
 const [attempt,retry]=useState(0);
 const [phase,setPhase]=useState<'loading'|'ready'|'failed'>('loading');
 const [backup,setBackup]=useState(false);
 const url=(backup?mirror:base)+file;
 return <button class="stm-shop-preview" aria-busy={phase==='loading'} disabled={phase==='loading'}
   onClick={()=>{
    if(phase==='ready'){zoom(url);return}
    setBackup(false);setPhase('loading');retry(attempt+1);
   }}>
   {phase!=='ready'&&<small>{phase==='failed'?'加载失败，点此重试':'预览图正在加载中…'}</small>}
   {phase!=='failed'&&<img key={attempt+url} src={url} referrerPolicy="no-referrer" alt={'预览 '+(index+1)}
     style={{visibility:phase==='ready'?'visible':'hidden'}}
     onLoad={()=>setPhase('ready')} onError={()=>backup?setPhase('failed'):setBackup(true)}/>}
 </button>;
}
export function ThemeShop(){
 const [items,setItems]=useState<Listing[]>([]),[open,setOpen]=useState(''),[busy,setBusy]=useState(false);
 const [message,setMessage]=useState(''),[zoom,setZoom]=useState('');
 const alive=useRef(true);
 const [backup,setBackup]=useState(!!settings().shopBackup);
 const [previous,setPrevious]=useState(new Map<string,number>());
 const [retry,setRetry]=useState('');
 async function scan(data:Listing[]){
  await inspectShop(data);
  const available=new Map<string,number>();
  for(const [name,state] of shopUpdates.peek()){
   try{
    const copy=await shopSnapshot(await backupKey(name));
    if(copy?.target===state.hash)available.set(name,copy.at);
   }catch{/* A missing local backup must not prevent browsing. */}
  }
  setPrevious(available);
 }
 async function update(t:Listing,v:Pack,rollback=false){
  const name=label(t,v),store=ctx().accountStorage,info=shopUpdates.peek().get(name);
  let dispatched=false;
  const check=()=>{
   if((!dispatched&&!alive.current)||store!==ctx().accountStorage)throw Error('页面或账号已变化，请重新打开商店。');
  };
  const doc=await loadThemeDocument(stThemes.peek().find(x=>x.name===name&&x.source!=='builtin'));
  check();
  if(!info||typeof doc?.custom_css!=='string'||await cssHash(t.id,doc.custom_css)!==info.hash)throw Error('请先刷新目录');
  if(rollback&&!await confirmText('回退「'+name+'」？','用本机上次备份的主题样式替换当前版本。星港自定义 CSS 和个人设置保留。','回退'))return;
  if(!rollback&&info.state==='different'&&!await confirmText('本地样式与商店不同','无法确认是否为旧版。继续会覆盖同名主题内的 CSS，星港单独保存的自定义 CSS 不受影响。'+(backup?'将先在本机备份。':'未开启备份。'),'替换为商店版'))return;
  check();
  setMessage(rollback?'正在读取备份…':'正在下载并校验…');
  try{
   const key=rollback||backup?await backupKey(name):'';
   let css:string;
   if(rollback){
    const copy=await shopSnapshot(key);
    if(!copy||copy.target!==info.hash)throw Error('未找到匹配的本机备份');
    css=copy.css;
   }else{
    const raw=await getPackage(v);
    css=t.id==='fufu'?compactFufu(raw):raw;
   }
   check();
   dispatched=true;
   await replaceShopCss(name,doc.custom_css,css,check,!rollback&&backup?{key,target:v.cssSha256}:undefined);
   check();
   if(!rollback)remember(t,v);
   setRetry('');
   await loadThemes(true);
   await scan(items);
   setMessage((rollback?'已回退':'已更新')+'「'+name+'」。若酒馆仍显示旧版，请刷新页面。');
  }catch(e){setRetry(rollback?'':name);throw e}
 }
 async function run(fn:()=>Promise<void>){
  if(busy)return;setBusy(true);setMessage('');
  try{await fn()}catch(e){setMessage(e instanceof Error?e.message:'操作失败，请重试')}finally{setBusy(false)}
 }
 const refresh=()=>run(async()=>{
  const [data]=await Promise.all([getShop(),loadThemes(true)]);await scan(data);setItems(data);setOpen('');setRetry('');setMessage('目录已更新 · '+data.length+' 款主题');
 });
 useEffect(()=>{alive.current=true;void refresh();return ()=>{alive.current=false}},[]);
 const enabled=shellOn.value&&document.body.classList.contains('stn-shell');
 async function install(t:Listing,v:Pack,installed:boolean){
  const name=label(t,v),account=ctx().accountStorage;
  const check=(started=false)=>{
   if((!started&&!alive.current)||account!==ctx().accountStorage)throw Error('页面或账号已切换，操作已停止');
   if(t.requiresThreeColumns&&!three())throw Error('请先开启三栏模式');
  };
  check();
  if(installed){
   setMessage('正在启用「'+name+'」…');
   if(!await activateShopTheme(name,check)){setMessage('已取消启用。');return}
   if(t.id==='fufu'&&!lookSuspended.peek()&&!lookOverride.peek()){
    if(!window.matchMedia(PAPER_MEDIA).matches){setMessage('已选中芙芙。手机和平板使用手账布局，宽屏电脑保留酒馆原有外观。');return}
    for(let i=0;i<25&&!fufuReady.peek();i++)await new Promise(resolve=>setTimeout(resolve,100));
    if(!fufuReady.peek()){setMessage('已选中主题，但手账样式尚未加载。可点「重新启用」重试。');return}
   }
   setMessage(lookSuspended.peek()||lookOverride.peek()?'全局主题已切换，当前角色仍有单独绑定的美化。':'已启用「'+name+'」。关闭商店即可查看。');
   return;
  }
  if(!await confirmText('下载「'+name+'」？',(t.requiresThreeColumns?'仅适配三栏模式，启用后将保持三栏开启。':'')+(t.id==='fufu'?'适配手机和平板，电脑宽屏保留原有外观。已配荆南麦圆「轻柔」，字体随星港提供。':'')+'下载 '+mb(v.bytes)+(t.id==='fufu'?'，校验后去重保存':'，解包约 '+mb(v.installed))+'。保存到当前酒馆账号，不会自动切换。','确认下载'))return;
  check();setMessage('正在下载并校验…');
  const css=await getPackage(v);check();
  const data={name,custom_css:t.id==='fufu'?compactFufu(css):css};
  const installedBytes=new TextEncoder().encode(JSON.stringify(data)).length;
  if(installedBytes>8*1024*1024)throw Error('主题超过导出上限');
  const result=await restoreThemeBackup({stnDeleted:'theme',at:new Date().toISOString(),items:[{name,data}]},undefined,check);
  if(!result.restored.length)throw Error(result.skipped.get(name)||result.failed.get(name)||'保存失败，未自动重试');
  setMessage('已保存到酒馆 · '+mb(installedBytes)+'。点击「启用」切换主题。');
  remember(t,v);await loadThemes(true);await scan(items);
 }
 return <div class="stm-shop">
  <div class="stm-shop-row"><small>展开查看预览，确认后下载</small><button class="stn-btn" disabled={busy} onClick={refresh}>刷新目录</button></div>
  <label class="stm-shop-backup"><input type="checkbox" checked={backup} disabled={busy} onChange={e=>{
   const value=e.currentTarget.checked;setBackup(value);settings().shopBackup=value;saveSettings();
  }}/>更新前自动备份<small>每款主题的轻量版和清晰版各保留一份本机备份</small></label>
  {!open&&<small role="status">{message||(busy?'正在处理…':'')}</small>}
  {items.map(t=><section key={t.id} class="stm-flat-card">
   <button class="stm-shop-row stm-shop-title" aria-expanded={open===t.id} onClick={()=>setOpen(open===t.id?'':t.id)}>
    <span><b>{t.name}</b>{t.variants.some(v=>shopUpdates.value.get(label(t,v))?.state==='update')&&<strong> · 有更新</strong>}{t.id==='fufu'&&<small>（推荐浅色模式使用）</small>}<small>{t.id==='fufu'?'仅三栏 · 手机及平板':t.requiresThreeColumns?'仅适配三栏模式':'主题预览'} · {mb(Math.min(...t.variants.map(v=>v.bytes)))} 起</small></span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d={open===t.id?'M3 12 9 6 15 12':'M3 6 9 12 15 6'}/></svg>
   </button>
   {open===t.id&&<div>
    <div class="stm-shop-images">{t.previews.map((file,i)=><Preview key={file} file={file} index={i} zoom={setZoom}/>)}</div>
    {t.requiresThreeColumns&&<div class="stm-shop-row"><small>{enabled?'已开启三栏。启用主题后，如需关闭三栏，请先切换主题。':'未开启三栏，无法下载或启用。'}</small>
     {!enabled&&<button class="stn-btn" onClick={()=>setShellEnabled(true)}>开启三栏</button>}</div>}
    <small role="status" style={{overflowWrap:'anywhere'}}>{message||(busy?'正在处理…':'')}</small>
    {t.variants.map(v=>{
     const name=label(t,v),installed=stThemes.value.some(x=>x.name===name&&x.source!=='builtin'&&!x.builtin),selected=installed&&currentStTheme()===name&&!lookShown()&&!busy;
     const covered=selected&&!!(lookSuspended.value||lookOverride.value);
     const isActive=selected&&!covered&&(t.id!=='fufu'||fufuReady.value);
     const wide=selected&&t.id==='fufu'&&!window.matchMedia(PAPER_MEDIA).matches;
     const info=installed?shopUpdates.value.get(name):undefined;
     const canUpdate=info?.state==='update'||info?.state==='different';
     const date=previous.get(name);
     const published=versionOf(t.id,v);
     return <section class="stm-shop-version" key={v.file}>
      <div class="stm-shop-row"><span>{v.variant}<small>{mb(v.bytes)} · {v.variant==='轻量版'?'推荐':'保留更多细节'}</small></span>
      {canUpdate&&<button type="button" class="stn-btn stn-btn-primary" disabled={busy} onClick={()=>run(()=>update(t,v))}>{retry===name?'重试':info.state==='different'?'查看差异提示':'↑ 更新'}</button>}
      <button class={canUpdate?'stn-btn':'stn-btn stn-btn-primary'} disabled={busy||isActive||covered||wide||(t.requiresThreeColumns&&!enabled)} onClick={()=>run(()=>install(t,v,installed))}>{covered?'本卡已覆盖':wide?'手机及平板显示':isActive?'使用中':selected?'重新启用':installed?'启用':'下载'}</button></div>
      {info?.state==='newer'&&<small>本地版本较新</small>}
      {info?.state==='different'&&<small>本地样式不同，可能已手动修改</small>}
      {installed&&!info&&<small>未能读取本地版本，请刷新目录</small>}
      <details><summary>更新日志 · {published?'v'+published:'构建 '+v.cssSha256.slice(0,8)}</summary>
       <small>{v.changelog||(t.id==='fufu'&&published==='1.0'?'芙芙的手账首发版本。':'作者未附更新说明')}</small>
      </details>
      {date&&<button type="button" class="stn-btn" disabled={busy} onClick={()=>run(()=>update(t,v,true))}>回退到 {new Date(date).toLocaleDateString()} 的备份</button>}
     </section>
    })}
   </div>}
  </section>)}
  {zoom&&<button class="stm-shop-zoom" aria-label="收起预览" onClick={()=>setZoom('')}><img src={zoom} referrerPolicy="no-referrer" alt="主题大图"/></button>}
 </div>
}
