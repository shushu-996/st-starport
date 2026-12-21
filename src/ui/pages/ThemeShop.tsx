import {paperProfile, paperLayout} from '../../look/paperLayout';
import {ActionFeedback} from '../common';
import { currentMigration } from '../../look/paperUpgrade';
import { useEffect,useState,useRef,useMemo } from 'preact/hooks';
import { cachedShop,shopListings,testPapers,previewUrl,getShop,getPackage,type Listing,type Pack } from '../../look/themePackages';
import { shellOn } from '../../shell/Shell';
import {label,versionOf,inspectShop,type Status,remember,cssHash} from '../../look/shopUpdates';
import {backupKey,shopSnapshot} from '../../look/shopSnapshot';
import {checkVersion,updateInstalledTheme} from '../../look/shopUpgrade';
import {loadThemeDocument,themeDocument} from '../../look/themeCatalog';
import {shopSheetDiffers} from '../../look/shopLive';
import {policyTick} from '../../look/storePolicy';
import { confirmText,ctx,settings,saveSettings } from '../../st/st';
import { installShopTheme } from '../../tools/shopInstall';
import { currentStTheme,loadThemes,stThemes,activateShopTheme,lookShown,lookSuspended,lookOverride } from '../../look/look';
import './themeShop.css';

const mb=(v:number)=>(v/1e6).toFixed(2)+' MB';
const shellReminder='使用前请先开启星港三栏界面。';


const loaded = (t: Listing) => !t.paper ||
 (paperLayout.value && (!t.paperId || t.paperId === paperProfile.value.id));
function Preview({listing,file,index,zoom}:{listing:Listing;file:string;index:number;zoom:(url:string)=>void}){
 const [attempt,retry]=useState(0);
 const [phase,setPhase]=useState<'loading'|'ready'|'failed'>('loading');
 const [backup,setBackup]=useState(false);
 const url=previewUrl(file,backup,listing);
 return <button class="stm-shop-preview" aria-busy={phase==='loading'} disabled={phase==='loading'}
   onClick={()=>{
    if(phase==='ready'){zoom(url);return}
    setBackup(false);setPhase('loading');retry(attempt+1);
   }}>
   {phase!=='ready'&&<small>{phase==='failed'?'加载失败，点此重试':'预览图正在加载中…'}</small>}
   {phase!=='failed'&&<img key={attempt+url} src={url} referrerPolicy="no-referrer" alt={'预览 '+(index+1)}
     style={{visibility:phase==='ready'?'visible':'hidden'}}
     onLoad={()=>setPhase('ready')} onError={()=>backup||url===previewUrl(file,true,listing)?setPhase('failed'):setBackup(true)}/>}
 </button>;
}
export function ThemeShop(){
 const migration=currentMigration();
 const activeName=currentStTheme();
 const activeDoc=themeDocument(stThemes.value.find(x=>x.name===activeName&&x.source==='user'));
 const differentPage=useMemo(()=>shopSheetDiffers(activeName,activeDoc?.custom_css),
   [activeName,activeDoc,policyTick.value]);
 const [items,setItems]=useState<Listing[]>(()=>shopListings(cachedShop(),true)),[open,setOpen]=useState(''),[busy,setBusy]=useState(false);
 const [message,setMessage]=useState(''),[zoom,setZoom]=useState('');
 const alive=useRef(true);
 const [checking,setChecking]=useState(true);
 const [online,setOnline]=useState(false);
 const [notice,setNotice]=useState('');
 const [backup,setBackup]=useState(!!settings().shopBackup);
 const [previous,setPrevious]=useState(new Map<string,number>());
 const [retry,setRetry]=useState('');
 const [verified,setVerified]=useState(new Map<string,Status>());
 const scanId=useRef(0);
 async function scan(data:Listing[]){
  const turn=++scanId.current,account=ctx().accountStorage;
  const current=()=>alive.current&&turn===scanId.current&&account===ctx().accountStorage;
  setVerified(new Map());setPrevious(new Map());
  await inspectShop(data,current,(name,state)=>setVerified(old=>new Map(old).set(name,state)));
 }
 const [optionsOpen,setOptionsOpen]=useState(false);
 useEffect(()=>{
  if(!optionsOpen||checking||busy)return;
  const account=ctx().accountStorage;
  let cancelled=false;
  void (async()=>{
   const available=new Map<string,number>();
   for(const [name,state] of verified){
    if(cancelled||account!==ctx().accountStorage)return;
    try{
     const key=await backupKey(name);
     const copy=key?await shopSnapshot(key):undefined;
     if(copy?.target===state.hash)available.set(name,copy.at);
    }catch{/* Optional local storage. */}
   }
   if(!cancelled&&account===ctx().accountStorage)setPrevious(available);
  })();
  return ()=>{cancelled=true};
 },[optionsOpen,checking,busy,verified]);
 async function update(t:Listing,v:Pack,rollback=false){
  const name=label(t,v),store=ctx().accountStorage,info=verified.get(name);
  let dispatched=false;
  const check=()=>{
   if((!dispatched&&!alive.current)||store!==ctx().accountStorage)throw Error('页面或账号已变化，请重新打开商店。');
  };
  const doc=await loadThemeDocument(stThemes.peek().find(x=>x.name===name&&x.source!=='builtin'));
  check();
  if(!info||typeof doc?.custom_css!=='string'||await cssHash(t.id,doc.custom_css)!==info.hash)throw Error('请先刷新目录');
  if(rollback&&!await confirmText('回退「'+name+'」？','恢复上一版主题样式，保留个人设置。','回退'))return;
  if(!rollback&&info.state==='different'&&!await confirmText('替换为商店版？','将替换「'+name+'」的本地样式，保留星港自定义 CSS 和个人设置。','替换'))return;
  check();
  setMessage(rollback?'正在恢复上一版…':'正在下载…');
  try{
   const reloadRequired=await updateInstalledTheme({theme:t,variant:v,expected:doc.custom_css,backup,
    rollbackHash:rollback?info.hash:undefined,guard:check,notice:setMessage,onDispatch:()=>{dispatched=true}});
   check();
   setRetry('');
   await scan(items);
   check();
   const saved=themeDocument(stThemes.peek().find(x=>x.name===name&&x.source==='user'));
   const covered=currentStTheme()===name&&(lookSuspended.peek()||lookOverride.peek());
   if(covered){
    setMessage('「'+name+'」已保存。当前角色仍有单独绑定的美化。');
   }else if(reloadRequired||shopSheetDiffers(name,saved?.custom_css)){
    setMessage('「'+name+'」已保存，当前页面尚未载入。请先保留编辑中的内容，再刷新酒馆，无需重复下载。');
   }else{
    setMessage((rollback?'已回退':'已更新')+'「'+name+'」。');
   }
  }catch(e){setRetry(rollback?'':name);throw e}
 }
 async function run(fn:()=>Promise<void>){
  if(busy)return;setBusy(true);setMessage('');
  try{await fn()}catch(e){setMessage(e instanceof Error?e.message:'操作失败，请重试')}finally{setBusy(false)}
 }
 async function refresh(manual=false){
  const owner=ctx().accountStorage;
  const current=()=>alive.current&&owner===ctx().accountStorage;
  ++scanId.current;setVerified(new Map());setChecking(true);setNotice('正在核对商店和已安装版本…');setRetry('');
  if(manual)setMessage('');
  try{
   const local=loadThemes(true);
   let offline=false;
   const remote=await getShop(manual).catch(()=>{offline=true;return cachedShop()});
   if(!current())return;
   const data=shopListings(remote,offline);
   setItems(data);
   setOpen(id=>data.some(t=>t.id===id)?id:'');
   setOnline(!offline);
   if(!offline)setNotice('');
   if(offline)setNotice(testPapers.length?'目录暂不可用，随附主题可离线安装，其他缓存条目仅供浏览。':remote.length?'在线目录暂不可用，正在显示上次的目录。':'无法读取主题目录，请检查网络后刷新。');
   await local;
   if(!current())return;
   await scan(data);
   if(current()&&manual&&!offline)setNotice('目录已更新 · '+data.length+' 款主题');
  }catch{
   if(current())setNotice('未能核对已安装版本，请刷新目录。');
  }finally{
   if(alive.current)setChecking(false);
  }
 }
 useEffect(()=>{alive.current=true;void refresh();return ()=>{alive.current=false}},[]);
 async function install(t:Listing,v:Pack,installed:boolean){
  const name=label(t,v),account=ctx().accountStorage;
  const check=(started=false)=>{
   if((!started&&!alive.current)||account!==ctx().accountStorage)throw Error('页面或账号已切换，操作已停止');
  };
  check();
  if(installed){
   setMessage('正在启用「'+name+'」…');
   if(!await activateShopTheme(name,check)){setMessage('已取消启用。');return}
   if(t.requiresThreeColumns&&!shellOn.peek()){setMessage('已选中「'+name+'」。');return}
   if(t.paper&&!lookSuspended.peek()&&!lookOverride.peek()){
    for(let i=0;i<25&&!loaded(t);i++)await new Promise(resolve=>setTimeout(resolve,100));
    if(!loaded(t)){setMessage('已选择主题，纸张样式尚未加载。请检查版本或点「重新启用」。');return}
   }
   if(!lookSuspended.peek()&&!lookOverride.peek()){
    const row=stThemes.peek().find(x=>x.name===name&&x.source==='user');
    if(shopSheetDiffers(name,themeDocument(row)?.custom_css)){
     setMessage('本页样式与已保存版本不同，请先保留编辑中的内容，再刷新酒馆。');return;
    }
   }
   setMessage(lookSuspended.peek()||lookOverride.peek()?'全局主题已切换，当前角色仍有单独绑定的美化。':'已启用「'+name+'」。关闭商店即可查看。');
   return;
  }
  checkVersion(t);
  if(!await confirmText('下载「'+name+'」？',(t.description||'')+'下载 '+mb(v.bytes)+'。保存到当前酒馆账号，不会自动切换。','确认下载'))return;
  check();setMessage('正在下载…');
  const css=await getPackage(v,setMessage);check();
  setMessage('校验通过，正在安装主题…');
  const data={name,custom_css:css};
  const installedBytes=new TextEncoder().encode(JSON.stringify(data)).length;
  if(installedBytes>8*1024*1024)throw Error('主题超过导出上限');
  const ready=await installShopTheme(data,check);
  check(true);
  setMessage(ready?'已下载。点「启用」切换主题。':'已下载，请刷新酒馆同步主题列表后启用。');
  remember(t,v);await loadThemes(true);await scan(items);
 }
 return <div class="stm-shop">
  <div class="stm-shop-row"><small>展开查看预览，确认后下载</small><button data-stn-intent="refresh" class="stn-btn" disabled={busy||checking} onClick={()=>void refresh(true)}>刷新目录</button></div>
  {notice&&<small role="status">{notice}</small>}
  {!open && (message ? <small role="status">{message}</small> :
    (busy || (checking && !items.length)) && <ActionFeedback tone="loading" text={busy?'正在处理…':'正在加载目录…'} />)}
  {items.map(t=><section key={t.id} data-stn-frame="card" class="stm-flat-card">
   <button class="stm-shop-row stm-shop-title" aria-expanded={open===t.id} onClick={()=>setOpen(open===t.id?'':t.id)}>
    <span><b>{t.name}</b>{t.variants.some(v=>verified.get(label(t,v))?.state==='update')&&<strong> · 有更新</strong>}<small>{t.requiresThreeColumns?'仅适配三栏模式':'主题预览'} · {mb(Math.min(...t.variants.map(v=>v.bytes)))} 起</small></span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d={open===t.id?'M3 12 9 6 15 12':'M3 6 9 12 15 6'}/></svg>
   </button>
   {open===t.id&&<div>
    <div class="stm-shop-images">{t.previews.map((file,i)=><Preview listing={t} key={previewUrl(file,false,t)} file={file} index={i} zoom={setZoom}/>)}</div>
    {t.description&&<small>{t.description}</small>}
    {t.requiresThreeColumns&&<small>{shellReminder}</small>}
    {t.paper&&migration&&t.variants.some(v=>label(t,v)===migration.name)&&<small role="status">「{migration.name}」缺少独立素材，更新后可恢复完整外观。</small>}
    {(!retry||busy||!t.variants.some(v=>label(t,v)===retry))&&<small role="status" style={{overflowWrap:'anywhere'}}>{message||(busy?'正在处理…':'')}</small>}
    {t.variants.map(v=>{
     const name=label(t,v),installed=stThemes.value.some(x=>x.name===name&&x.source!=='builtin'&&!x.builtin),selected=installed&&currentStTheme()===name&&!lookShown()&&!busy;
     const covered=selected&&!!(lookSuspended.value||lookOverride.value);
     const pendingStyle=selected&&!covered&&!checking&&differentPage;
     const isActive=selected&&!covered&&!pendingStyle&&loaded(t);
     const info=installed?verified.get(name):undefined;
     const canDownload=online||testPapers.includes(t);
     const canUpdate=canDownload&&(info?.state==='update'||info?.state==='different');
     const date=optionsOpen?previous.get(name):undefined;
     const published=versionOf(t.id,v);
     return <section class="stm-shop-version" key={v.file}>
      <div class="stm-shop-row"><span>{v.variant}<small>{mb(v.bytes)} · {v.variant==='轻量版'?'推荐':'保留更多细节'}</small></span>
       <div data-stn-part="tools" class="stm-shop-actions">
        {canUpdate&&<button type="button" class="stn-btn stn-btn-primary" disabled={busy} onClick={()=>run(()=>update(t,v))}>{retry===name?'重试':info.state==='different'?'换成商店版':'↑ 更新'}</button>}
        <button class={canUpdate?'stn-btn':'stn-btn stn-btn-primary'} disabled={busy||isActive||covered||pendingStyle||(!installed&&(checking||!canDownload))} onClick={()=>run(()=>install(t,v,installed))}>{covered?'本卡已覆盖':pendingStyle?'未同步':isActive?'使用中':selected?'重新启用':installed?'启用':'下载'}</button>
       </div>
      </div>
      {retry===name&&!busy&&message&&<small role="alert">{message}</small>}
      {pendingStyle&&!message&&<small role="status">本页样式与已保存版本不同。请先保留编辑中的内容，再刷新酒馆。</small>}
      {info?.state==='newer'&&<small>本地版本较新</small>}
      {info?.state==='different'&&<small>本地样式与商店版不同</small>}
      {installed&&!info&&(checking?<small role="status">正在核对本机主题…</small>:
       <small>未能读取本机主题。<button type="button" class="stn-btn" disabled={busy} onClick={()=>void refresh(true)}>重新检测</button></small>)}
      {info?.state==='current'&&!pendingStyle&&published&&<small>已安装 v{published}</small>}
      {info?.state==='update'&&!canDownload&&<small>已发现更新，暂时无法连接商店，请刷新目录。</small>}
      <details><summary>更新日志{published?' · v'+published:''}</summary>
       <small>{v.changelog||'作者未附更新说明'}</small>
      </details>
      {date&&!checking&&<button type="button" class="stn-btn" disabled={busy} onClick={()=>run(()=>update(t,v,true))}>回退到 {new Date(date).toLocaleDateString()} 的版本</button>}
     </section>
    })}
   </div>}
  </section>)}
  <details class="stm-shop-options" onToggle={e=>setOptionsOpen(e.currentTarget.open)}><summary>更新选项</summary>
  <label class="stm-shop-backup"><input data-stn-part="check" type="checkbox" checked={backup} disabled={busy} onChange={e=>{
   const value=e.currentTarget.checked;setBackup(value);settings().shopBackup=value;saveSettings();
  }}/>在这台设备上保留上一版</label>
  </details>
  {zoom&&<button data-stn-part="viewer" class="stm-shop-zoom" aria-label="收起预览" onClick={()=>setZoom('')}><img src={zoom} referrerPolicy="no-referrer" alt="主题大图"/></button>}
 </div>
}
