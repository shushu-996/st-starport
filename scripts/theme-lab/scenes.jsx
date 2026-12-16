import {ParagraphEditorDialog} from '../../src/ui/ParagraphEditorDialog';
import {paraEditorState} from '../../src/tools/paraEdit';
import {installComposer} from '../../src/tools/composer';
import {recentChats} from '../../src/shell/recent';
import {installThoughtLook} from '../../src/look/thoughtLook';
import {installThemeExtras} from '../../src/look/themeExtras';
import {useState} from 'preact/hooks';
import {render} from 'preact';
import {installStarSelect} from '../../src/ui/StarSelect';
import {SheetHost} from '../../src/shell/Sheet';
import GachaDialog from '../../src/ui/GachaDialog';
import {pet} from '../../src/look/fufuPet';
import {gachaOpen,openStarWriter} from '../../src/ui/views';
import {installDrawers} from '../../src/shell/drawers';
import {installChatSaves} from '../../src/shell/chatSaves';
import {PureReadingHost} from '../../src/ui/FloorCatalogDialog';
import {FontsTypoPanel} from '../../src/ui/pages/ThemeStudioView';
import {activeFontId,studioFonts,resetStudioTypo,updateStudioTypo,installThemeStudioRuntime,updateStudioBigAvatar,studioTypo,currentTypography} from '../../src/tools/studio/themeStudio';
import {allItems} from '../../src/core/compass';
import SheetBody from '../../src/shell/SheetBody';
import {sharpImage} from '../../src/shell/sharpImg';
import {Shell, shellOn, compact, homeActive, setNavOpen} from '../../src/shell/Shell';
import {Panel, panelOpen, openPanel} from '../../src/ui/Panel';
import {openCurrent} from '../../src/ui/current/navigation';
import {normalizeStarMemArchive} from '../../src/core/starmem';
import {currentStarMemChatKey,starMemActiveArchive,starMemTick} from '../../src/tools/starmem/engine';
import {memoryStudioTab} from '../../src/ui/views';
import {installPerfEngine} from '../../src/tools/perfEngine';
import {Compass} from '../../src/shell/Compass';
import {HubMastheadSwitcher} from '../../src/ui/HubSwitcher';
import {shellActive,sheetOpen,setGlobalTab,configureViews} from '../../src/ui/views';
import {setPaper,fufuReady} from '../../src/look/fufuPalette';
import {syncCustomPaper,paperLayout,paperStats,paperShortcuts} from '../../src/look/paperLayout';
import {fufuActive,selectedPaperTheme,pauseAvatars} from '../../src/look/storePolicy';
import {loaded,ctx,settings} from '../../src/st/st';
import {lookOn,stThemes} from '../../src/look/look';
import {compactViewport} from '../../src/core/paperViewport';
import {installMesActions} from '../../src/shell/mesActions';
import {installFufuPet} from '../../src/look/fufuPet';
import {alignUsageRow,renderAll,setFloorOn,setTimerOn,setTokensOn,setTimestampsOn} from '../../src/tools/flow/usage';
import {unpackTheme} from '../../src/look/themePackages';
import {compactFufu} from '../../src/look/fufuAssets';

const c=ctx(), root=document.querySelector('#stn-shell-root');
loaded.openai={openai_setting_names:{'日常叙事':0},openai_settings:c.getPresetManager().getPresetList().presets,oai_settings:c.chatCompletionSettings};
loaded.worldInfo={loadWorldInfo:c.loadWorldInfo,world_names:['海边小镇'],selected_world_info:['海边小镇']};
loaded.personas={user_avatar:'example.png'};
loaded.extensions={extension_settings:c.extensionSettings,extensionNames:['third-party/st-starport'],
  getExtensionManifest:()=>({version:'3.5.12-test.268',generate_interceptor:'stmThinkInterceptor'})};
stThemes.value=c.themes.list();
lookOn.value=false;
settings().shellEnabled=shellOn.value=shellActive.value=true;
settings().showBird=false;
configureViews({openInDock:v=>window.dock=v,beforeSheet:()=>{}});
function LabCompass(){
 const [prefs,set]=useState({enabled:true,left:false,y:.52,items:['hub','regex','presets','models','worlds','looks','scripts','plugins']});
 return <Compass shell prefs={prefs} onChange={v=>{window.lab.drop=v;set({...prefs,...v})}} onOpen={()=>{}}/>;
}
function DrawHost() {
  return <><SheetHost/>{gachaOpen.value&&<GachaDialog/>}</>;
}
window.lab = {
  async classicShop(){
    const {ThemeShop}=await import('../../src/ui/pages/ThemeShop');
    const {trash,trashOrganizedThemes}=await import('../../src/tools/trash');
    const {listThemeBackups,readThemeBackup,restoreThemeBackup}=await import('../../src/tools/themeBackup');
    settings().shellEnabled=shellOn.value=false;
    document.body.classList.remove('stn-shell');
    render(<ThemeShop/>,root);
    Object.assign(window.lab,{trash,trashOrganizedThemes,listThemeBackups,readThemeBackup,restoreThemeBackup});
  },
  toggleFufu(on){
    if(on)document.documentElement.dataset.stnTemplate='paper';
    else delete document.documentElement.dataset.stnTemplate;
    fufuActive.value=on;
    renderAll();
  },
  alignUsageRow,pet:()=>pet, paper:()=>paperLayout.value, stats:()=>paperStats.value, shortcuts:()=>compact.value&&paperShortcuts.value,
  ready:()=>fufuReady.value, setPaper:id=>setPaper(document,id,false), refresh:renderAll, setFloorOn,setTimerOn,setTokensOn,setTimestampsOn,
  sharpImage, openCurrent, openPanel, installPerfEngine, pauseAvatars, lookOn, allItems, resetStudioTypo, updateStudioTypo, installThoughtLook, installThemeStudioRuntime, updateStudioBigAvatar, studioTypo, currentTypography,
  // Compare against this theme's rendered tokens. A solid paper is valid
  // when the author did not supply a texture or a nine-slice border.
  paperSurface(node){
    const current=getComputedStyle(node);
    const probe=document.createElement('div');
    probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none';
    document.body.append(probe);
    try{
      return ['--page-paper','--page-control','--page-wash'].some(key=>{
        probe.style.background='var('+key+')';
        const ref=getComputedStyle(probe);
        return current.backgroundColor===ref.backgroundColor && current.backgroundImage===ref.backgroundImage &&
          (ref.backgroundImage!=='none' || ref.backgroundColor!=='rgba(0, 0, 0, 0)');
      });
    }finally{probe.remove()}
  },
  paperFrame(node){
    const css=getComputedStyle(node);
    if(css.getPropertyValue('--stn-frame').trim())return css.borderImageSource!=='none';
    return parseFloat(css.borderTopWidth)>0 && css.borderTopColor!=='rgba(0, 0, 0, 0)';
  },
  sampleFonts(id=''){
    studioFonts.value=[{id:'sample',name:'试阅字体',family:'Sample',kind:'local'},{id:'online',name:'在线字体示例',family:'Online',kind:'url'}];
    activeFontId.value=id;
  },
  readingControls() {
    const holder=document.createElement('div');
    holder.id='lab-typography';
    holder.style.cssText='position:fixed;left:-200vw;width:360px';
    document.body.append(holder);
    render(<FontsTypoPanel/>,holder);
  },
  showHost() {
    installDrawers();
    if(document.querySelector('#select_chat_div'))installChatSaves();
  },
  async start({variant,theme,ink}) {
    const style=document.querySelector('#custom-style');
    const bytes=theme==='native'?new Uint8Array():new Uint8Array(await (await fetch('/candidate')).arrayBuffer());
    const css=variant?await unpackTheme(variant,bytes):new TextDecoder().decode(bytes);
    const fufu=theme==='fufu';
    style.textContent=fufu?compactFufu(css):css;
    c.powerUserSettings.custom_css=style.textContent;
    if(fufu&&variant){
      const {cssHash}=await import('../../src/look/shopUpdates');
      if(await cssHash('fufu',style.textContent)!==variant.cssSha256)throw Error('安装版哈希不同');
    }
    const paper=fufu||getComputedStyle(document.documentElement).getPropertyValue('--stn-template').trim()==='paper';
    if(paper)document.documentElement.dataset.stnTemplate='paper';
    function layout(){
      const mobile=compactViewport();
      document.body.classList.toggle('stn-compact',mobile);
      compact.value=mobile;
      syncCustomPaper(!fufu&&paper&&mobile,document.documentElement);
    }
    layout();
    addEventListener('resize',layout);
    selectedPaperTheme.value=fufu?c.powerUserSettings.theme:'';
    pauseAvatars.value=false;
    fufuActive.value=fufu;
    installStarSelect();
    installThemeExtras();
    installFufuPet();
    if(fufu)setPaper(document,ink,false);
    if(document.querySelector('#chat')){
      installMesActions();
      installComposer();
    }
  },
  show(key,detail) {
    if(detail==='looks' && !compact.value){
      settings().themeInfo={...settings().themeInfo,'海边日记':{series:'海边小镇'},'纸上旅行':{series:'海边小镇'}};
    }
    if(detail==='chat-title')c.characters[0].name=c.characters[4].name;
    const choicesKey=(fufuReady.value?'st-starport':'st-starport.paper')+'.choices.v1.left';
    if(detail==='paragraph-editor'){
      paraEditorState.value={open:true,mesId:0,charName:'林彻',isUser:false,
        renderedPreview:'晚风吹过灯塔。',located:{rawSlice:'晚风吹过灯塔。'}};
    }
    if(detail==='paint-library'){
      settings().stylePresets={coast:{id:'coast',name:'晨光',source:'custom',tags:['海边'],prefixTags:'sunlight',suffixTags:''}};
    }
    if(detail==='desktop'){
      const messages=['昨晚海风太大，渡船停在了码头。清晨我去取信，发现信箱里多了一张手绘的小岛地图。','是你说的那座有灯塔的小岛吗？','嗯。沿着海岸一直往北走，路过一片白色的风车，就能看见那座红顶灯塔。地图背面还写着一行小字。','写了什么？','“退潮之后，沿着礁石上的猫爪印走。” 他笑了一下，从口袋里摸出两张船票。“明天一起去看看？”'];
      const first=document.querySelector('#chat>.mes');
      c.chat=messages.map((mes,i)=>{
        const el=i?first.cloneNode(true):first;
        const name=i%2?c.name1:c.name2;
        el.setAttribute('mesid',String(i));
        el.setAttribute('is_user',String(!!(i%2)));
        el.classList.toggle('last_mes',i===messages.length-1);
        el.querySelector('.mes_text').textContent=mes;
        el.querySelector('.name_text').textContent=name;
        el.querySelector('.avatar img').src=c.getThumbnailUrl('avatar',c.characters[i%2].avatar);
        if(i)first.parentElement.append(el);
        return {...c.chat[0],mes,name,is_user:!!(i%2),send_date:'2026-12-09 @19h '+(35+i)+'m 00s',extra:{token_count:Math.ceil(mes.length*1.3)}};
      });
    }
    if(key==='left'||!compact.value){
      recentChats.value=c.characters.map(({name,avatar,chat},i)=>({
        key:'sample'+i,avatar,group:'',fileName:chat+'.jsonl',chatId:chat,name,
        thumb:c.getThumbnailUrl('avatar',avatar),preview:['今天去海边走走吧。','明天见。','窗外的雨刚刚停了。'][i%3],
        time:Date.now()-(i+1)*86400000,pinned:false,messages:12+i,
      }));
      localStorage.removeItem(choicesKey);
      localStorage.removeItem(choicesKey+'.strip');
    }
    if(detail==='left-choices'){
      // Exercise a pre-migration save with the same shortcut on both rows.
      localStorage.setItem(choicesKey+'.strip',JSON.stringify(['api','星航台']));
    }
    if(detail.startsWith('thought'))settings().thoughtOptions={design:'cat',duration:true,titles:{}};
    if(detail==='api-mvu'){
      c.extensionSettings.mvu_settings={更新方式:'额外模型解析',额外模型解析配置:{
        模型来源:'自定义',api方案列表:[{名称:'默认'}],当前api方案:'默认',模型名称:'example-model-long-name-preview',
      }};
    }
    const draw=key==='gacha';
    if(!compact.value && ['cards','shelf','regex-cards'].includes(detail)){
      // Include a version badge, tags, folders and enough rows for sticky columns.
      const seed=c.characters.slice();
      const folders=['海边小镇','长篇故事','夏日来信','沿途风景'];
      settings().charFolders=folders;
      settings().cards={};
      c.tags=[{id:'t1',name:'旅行'},{id:'t2',name:'日常'}];
      c.characters=Array.from({length:204},(_,i)=>{
        const item=seed[i%seed.length],avatar=i+'.png',name=item.name+(i>7?' '+i:'');
        if(i%4===0)c.tagMap[avatar]=['t1','t2'];
        if(i<4)settings().cards[avatar]={cardName:name,notes:'',links:[],extensions:[],folders:[folders[i]]};
        return {...item,avatar,name,date_last_chat:i>=198?0:Date.now()-i*86400000,fav:i===0};
      });
    }
    if(!compact.value && detail==='cards'){
      const totals=c.characters.map((ch,i)=>[ch.avatar,{lastChat:ch.date_last_chat,total:Math.ceil(10598/(1+i*.6))}]);
      c.accountStorage={getItem:key=>key==='stn-card-floors-v1'?JSON.stringify(totals):null,setItem:()=>{}};
      localStorage.setItem('stn-ct-sort','most');
    }
    if(draw) {
      localStorage.setItem('stm-fate-mode','trio');
      const originals=c.characters.slice();
      const folders=['海边小镇','长篇故事','夏日来信','沿途风景','新朋友','旅途日记'];
      settings().charFolders=folders;
      settings().cards={};
      c.characters=Array.from({length:204},(_,i)=>{
        const item=originals[i%originals.length];
        const avatar=i+'.png',name=item.name+(i>7?' · '+i:'');
        settings().cards[avatar]={cardName:name,notes:'夏天的海风',links:[],extensions:[],folders:[folders[i%folders.length]]};
        return {...item,avatar,name,date_last_chat:i<6?0:item.date_last_chat,fav:i%13===0};
      });
      // Keep draws repeatable without changing randomness outside this fixture.
      let seed=31;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
    }
    const tools=draw||['left','shelf','chat','right','rail'].includes(key);
    homeActive.value=draw||key==='shelf';
    c.characterId=homeActive.value?undefined:0;
    if(detail==='voice-system'){
      settings().tts={...settings().tts,provider:'browser'};
      Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[
        {name:'Microsoft Huihui - Chinese (Simplified, PRC)',voiceURI:'example',lang:'zh-CN',localService:true,default:true}
      ]}});
    }
    if(detail==='mem-empty')c.getCurrentChatId=()=>'';
    if(key==='wishes')localStorage.setItem('stn-wish-history-v1',JSON.stringify([
      {id:'a',category:'bug',title:'希望世界书支持按标签批量开关',imageCount:2,createdAt:new Date().toISOString()},
      {id:'b',category:'wish',title:'为角色书架添加快捷筛选',imageCount:0,createdAt:new Date(Date.now()-86400000).toISOString()}
    ]));
    if(key==='memory'||detail==='mem-dock') {
      const people=['林彻','贺明舒','沈知夏','陆屿','林澄'];
      const facts=['旧船坞里有一张最早的地图','灯塔每晚七点准时亮灯','退潮可步行过海'];
      c.chat=Array.from({length:13},(_,i)=>({...c.chat[0],name:i%2?c.name1:c.name2,is_user:!!(i%2),
        mes:'第 '+i+' 楼。海面泛着银光，远处传来汽笛声。'}));
      const archive={
        lastRecordedFloor:10,
        stage:{date:'2026-06-01',time:'18:30',location:'海岸 · 灯塔',present:people.slice(0,3),situation:'等待退潮，准备沿小路去找旧船坞。'},
        knowing:facts.map((fact,i)=>({holder:people[i],fact,certainty:i===1?'推测':'确定',floor:i*2+2})),
        characters:Object.fromEntries(people.map((name,i)=>[name,{name,identity:['灯塔看守人','旅行者','船长','向导','摄影师'][i],
          memories:[{floor:2,summary:'约定去灯塔找一张老照片',pinned:true},{floor:4,summary:'再次相遇，结伴同行'}]}])),
        timeline:['初到小镇','约定出发','发现一张老照片','打开信封','海边短暂停留'].map((summary,i)=>({
          id:'node'+i,floor:i*2+2,location:'海岸',summary,time:'2026-06-0'+(i+1)+' 18:0'+i,participants:people.slice(0,2),
          cause:'听说灯塔有旧时留下的地图',effect:'决定趁退潮时一起过去',
        })),
        threads:['信的来历','找回老照片','灯塔的约定'].map((title,i)=>({title,status:i?'active':'resolved',progress:'发现了邮戳',startedFloor:2,updatedFloor:4})),
      };
      starMemActiveArchive.value=normalizeStarMemArchive(['mem-start','mem-wizard'].includes(detail)?{}:archive,currentStarMemChatKey(),c.name2);
      memoryStudioTab.value='archive';
      starMemTick.value++;
    }
    document.body.classList.toggle('stn-home', homeActive.value);
    sheetOpen.value=!tools;
    panelOpen.value=key==='right';
    if(detail==='writer-solo'){
      openStarWriter();
      render(<SheetHost/>,root);
    } else if(tools){
      setNavOpen(key==='left');
      render(<><Shell/><PureReadingHost/>{detail==='paragraph-editor'&&<ParagraphEditorDialog/>}{draw&&<DrawHost/>}{key==='right'&&<Panel/>}{key==='rail'&&<LabCompass/>}</>,root);
      renderAll();
    } else {
      setGlobalTab(key);
      render(<section key={key} class="stn-sheet stn-scope" data-stn-part="panel" role="dialog" aria-label="星航台">
        <SheetBody phone={compact.value} title={<HubMastheadSwitcher current="hub" subLabel="星航台" compactLabel/>}/>
      </section>,root);
    }
  },
};
