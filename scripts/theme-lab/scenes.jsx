import {installViewportStyles} from '../../src/ui/viewportStyles';
import {version as labVersion} from '../../manifest.json';
import showHostDialog from './host-dialog.js';
import {importChatPreset} from '../../src/tools/importChatPreset';
import showToastDeck from './toast-deck.js';
import {ParagraphEditorDialog} from '../../src/ui/ParagraphEditorDialog';
import {paraEditorState} from '../../src/tools/paraEdit';
import {installComposer} from '../../src/tools/composer';
import {recentChats} from '../../src/shell/recent';
import {installThoughtLook} from '../../src/look/thoughtLook';
import {installThemeExtras} from '../../src/look/themeExtras';
import {useState} from 'preact/hooks';
import {render} from 'preact';
import {installStarSelect} from '../../src/ui/StarSelect';
import {PaperUpgradeDialog,PaperUpgradeHost} from '../../src/ui/PaperUpgrade';
import {currentMigration,requestedMigration} from '../../src/look/paperUpgrade';
import {SheetHost} from '../../src/shell/Sheet';
import GachaDialog from '../../src/ui/GachaDialog';
import CharFolderModal from '../../src/ui/CharFolderModal';
import {charFolderModalState} from '../../src/ui/views';
import {pet,installPaperCompanion} from '../../src/look/paperCompanion';
import BonusBoxDialog from '../../src/ui/BonusBoxDialog';
import {bonusBoxDialogState} from '../../src/tools/illust/engine';
import {
  gachaOpen,openStarWriter,sheetStandaloneOrbit,sheetStandaloneWriter,
  sheetStandaloneMemory,sheetStandaloneVoice,sheetStandaloneIllust,
} from '../../src/ui/views';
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
import {CompassHost} from '../../src/shell/CompassHost';
import {compass} from '../../src/shell/compassSettings';
import {HubMastheadSwitcher} from '../../src/ui/HubSwitcher';
import {shellActive,sheetOpen,setGlobalTab,configureViews} from '../../src/ui/views';
import {installStorePolicy} from '../../src/look/installStorePolicy';
import {paperProfile,changePaperPalette,quietPaper,paperLayout,paperStats,paperShortcuts} from '../../src/look/paperLayout';
import {appliedCardTheme} from '../../src/look/cardLook';
import {themeModsMap,applyActiveThemeModsToDom} from '../../src/tools/studio/themeStudio';
import {policyTick,pauseAvatars} from '../../src/look/storePolicy';
import {loaded,ctx,settings,confirmText} from '../../src/st/st';
import {lookOn,stThemes} from '../../src/look/look';
import {compactViewport} from '../../src/core/paperViewport';
import {installMesActions} from '../../src/shell/mesActions';
import {alignUsageRow,renderAll,watchUsageLayout,setBirdOn,setFloorOn,setTimerOn,setTokensOn,setTimestampsOn} from '../../src/tools/flow/usage';
import {unpackTheme} from '../../src/look/themePackages';

const c=ctx(), sampleTheme=c.powerUserSettings.theme, root=document.querySelector('#stn-shell-root');
// The fixture runs in a disposable iframe. Let real plugin actions await the
// same three results as the host, without touching a Tavern account.
function fixturePopup(heading,html,options={},input){
  return new Promise(resolve=>{
    const label=document.createElement('textarea');
    label.innerHTML=heading;
    const body=document.createElement('div');
    body.innerHTML=html; // the public bridge escapes plain-text content
    const popup=showHostDialog({title:label.value,body,input,
      ok:typeof options.okButton==='string'?options.okButton:'确定',
      cancel:typeof options.cancelButton==='string'?options.cancelButton:'取消'});
    popup.addEventListener('close',()=>{
      popup.remove();
      const ok=popup.returnValue==='ok';
      resolve(input ? (ok?input.value:null) : ok?1:popup.returnValue==='cancel'?0:null);
    },{once:true});
  });
}
c.Popup??={show:{
  confirm:(title,html,options)=>fixturePopup(title,html,options),
  input:(title,html,value,options)=>{
    const input=document.createElement('textarea');
    input.rows=1;input.className='popup-input text_pole result-control';
    input.value=value;input.placeholder=options?.placeholder||'';
    return fixturePopup(title,html,options,input);
  }
}};
let chatFoldInstalled=false;
loaded.openai={openai_setting_names:{'日常叙事':0},openai_settings:c.getPresetManager().getPresetList().presets,oai_settings:c.chatCompletionSettings};
loaded.worldInfo={loadWorldInfo:c.loadWorldInfo,world_names:['海边小镇'],selected_world_info:['海边小镇']};
loaded.personas={user_avatar:'example.png'};
// The offline host has no native welcome screen or chat switching events.
if(window.mountLabChat){
  const originalId=c.getCurrentChatId;
  document.addEventListener('click',e=>{
    const btn=e.target.closest?.('button');
    if(!btn)return;
    const temporary=btn.matches('.stn-left-foot .stn-foot-btn:has(.fa-comment-dots)');
    const shelf=btn.matches('.stm-master-shelf-main');
    if(!temporary&&!shelf)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(shelf){
      c.getCurrentChatId=originalId;
      window.lab.show('shelf','shelf');
      return;
    }
    c.getCurrentChatId=()=>'';
    window.lab.show('chat','temporary');
    const title=document.querySelector('#chat .name_text');
    if(title)title.textContent='星港助手';
    const msg=document.querySelector('#chat .mes_text');
    if(msg)msg.textContent='这里是临时对话的离线预览。打开左上角菜单，点「角色书架」就能回去。';
    requestAnimationFrame(()=>{
      const name=document.querySelector('.stn-nav-who .stn-nav-name');
      if(name)name.textContent='临时对话';
    });
  },true);
}
// This offline page has the example portraits but no User Avatars directory.
document.addEventListener('error',event=>{
  const img=event.target;
  if(!(img instanceof HTMLImageElement))return;
  const match=/^User(?: |%20)Avatars\/([^?#]+)/.exec(img.getAttribute('src')||'');
  if(match){
    const photo=c.getThumbnailUrl('persona',match[1]);
    if(photo?.startsWith('data:image/'))img.src=photo;
  }
},true);
loaded.extensions={extension_settings:c.extensionSettings,extensionNames:['third-party/st-starport'],
  getExtensionManifest:()=>({version:labVersion,generate_interceptor:'stmThinkInterceptor'})};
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
  return <><SheetHost/>{gachaOpen.value&&<GachaDialog/>}{charFolderModalState.value.open&&<CharFolderModal/>}</>;
}
// The production root mounts the standalone sheets and the bonus workshop
// outside the hub. Mount their real components in the offline fixture too.
function LabHub(){
  if(sheetStandaloneOrbit.value || sheetStandaloneWriter.value || sheetStandaloneMemory.value ||
     sheetStandaloneVoice.value || sheetStandaloneIllust.value)return <SheetHost/>;
  return <>
    <section class="stn-sheet stn-scope" data-stn-part="panel" data-stn-frame="viewport" role="dialog" aria-label="星航台">
      <SheetBody phone={compact.value} title={<HubMastheadSwitcher current="hub" subLabel="星航台" compactLabel/>}/>
    </section>
    {bonusBoxDialogState.value.open && <div class="sp-bonus-host"><BonusBoxDialog/></div>}
  </>;
}
window.lab = {
  // Deterministic read-only examples. Never use the user's actual profiles.
  seedOrbit(){
    const common={floor:1,stamp:1,batchId:'offline',storyTime:'黄昏'};
    c.chatMetadata.starmap_orbit={
      facts:[{...common,id:'lamp',actors:['林彻'],where:'港口',activity:'work',
        outcome:'completed',interactionMode:'solo',summary:'点亮了灯塔的引航灯。',isSecret:false,
        lifecycle:'confirmed',surfacingChannel:'none',origin:'manual'}],
      grants:[{...common,id:'seen',factId:'lamp',holder:'沈知夏',nature:'fact',sourceType:'WITNESS',
        path:['沈知夏'],hops:0,credibility:1}],
    };
  },
  // Only the offline comparison page calls these real, read-only controls.
  async review(part) {
    if(!part)return;
    // Local, inert fixtures only. Links choose one of these fixed destinations,
    // never a selector or arbitrary action supplied in the URL.
    const settle=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const find=async (selector,index=0)=>{
      for(let i=0;i<100;i++){
        const el=document.querySelectorAll(selector)[index];
        if(el && el.getClientRects().length && !el.disabled)return el;
        await new Promise(resolve=>setTimeout(resolve,35));
      }
      throw Error('未能打开对照界面');
    };
    // Let the destination finish mounting before invoking its toolbar.
    const click=async (s,i)=>{(await find(s,i)).click();await settle()};
    const locate=async s=>{const el=await find(s);await settle();el.scrollIntoView({block:'center'})};
    await settle();
    if(['world-filter','picker-target','picker-source','world-help','sun-pair','token-rank','confirm-delete','preset-picker'].includes(part)){
      await find('.stm-embedded-host:not(:has(> .stn-empty)) .st-ps-flat-manage');
      await settle();
    }
    if(part==='writer-library'){
      await find('.stm-xz-launch-actions button');
      const open=Array.from(document.querySelectorAll('.stm-xz-launch-actions button')).find(b=>b.textContent.includes('从酒馆角色库'));
      if(!open)throw Error('找不到角色库入口');
      open.click();
      await find('.stm-xz-modal-head');
    }else if(part==='usage-trend'){
      openPanel('flow');
      await find('.stm-data .stm-current-line');
      const trend=Array.from(document.querySelectorAll('.stm-data .stm-current-line')).find(b=>b.textContent.includes('用量趋势'));
      if(!trend)throw Error('找不到用量趋势入口');
      trend.click();
      await find('.stm-data.stn-flow .stm-data-seg');
    }else if(part==='right-notes'||part==='right-quotes'){
      openPanel('notebook');
      await click('.stm-notebook.is-chat .stm-nb-subtabs [role=tab]',part==='right-notes'?0:1);
      await find('.stm-nb-filters');
    }else if(part==='right-data'||part==='right-vars'){
      openPanel(part==='right-data'?'flow':'vars');
      await find(part==='right-data'?'.stm-data:not(.stn-vars)':'.stm-data.stn-vars');
    }else if(part==='catalog'||part==='catalog-story'){
      // Use the real dock, drawer and list. Reuse the five-floor demo so jump targets exist.
      if(part==='catalog-story'){
        window.lab.show('right','desktop',true);
        c.chatMetadata.stm_bookmarks={'0':'信箱里的小岛地图','4':'退潮以后，两张船票'};
        await settle();
      }
      await click('.stn-dock-titlebar [aria-label="剧情目录与书签"]');
      await find('.stm-catalog-item');
    }else if(part==='memory-start'){
      window.lab.show('memory','mem-start',true);
      await find('.mem-cover h2');
    }else if(part==='quick-select'){
      await click('.stn-field select:has(option[value=starport])');
      await find('dialog.stn-choice-dialog[open] .stn-menu-opt');
    }else if(part==='world-filter'){
      // A refreshed book can replace its native select while the portal is mounting.
      for(let i=0;i<3;i++){
        await click('select[data-change=manage-wb-filter]');
        await settle();
        if(document.querySelector('dialog.stn-choice-dialog[open] .stn-menu-opt'))break;
      }
      await find('dialog.stn-choice-dialog[open] .stn-menu-opt');
    }else if(part==='world-help'){
      await click('.st-ps-row>.st-ps-row-head .st-ps-row-title');
      await click('.st-ps-wb-adv-help-btn');
      await find('#stm_ps_wb_adv_help_dialog[open]');
    }else if(part==='token-rank'){
      await click('[data-tk-rank]');
      await find('.st-ps-tk-dialog[open]');
    }else if(part==='sun-pair'){
      const buttons='.st-ps-group-head [role=switch]';
      await find(buttons,3);
      for(const i of [1,3])if((await find(buttons,i)).getAttribute('aria-checked')==='true')await click(buttons,i);
      await find('.st-ps-group-head [aria-checked=false]');
    }else if(part==='host-wardrobe'){
      c.powerUserSettings.personas['1.png']='云海来客';
      c.powerUserSettings.persona_descriptions['1.png']={description:'在海边等一封信。'};
      openCurrent({id:'local',view:{kind:'personas',id:'example.png'}});
      await find('#st_pw_base_description');
      await settle();
    }else if(part==='host-greeting'){
      openCurrent({id:'greetings'});
      await click('.stm-greet-head');
      const field=await find('.stm-greet-editor textarea');
      field.value='今晚的潮水，会把信送到哪里？';
      field.dispatchEvent(new Event('input',{bubbles:true}));
      await find('.stm-greet-dirty');
      await click('.stn-dock-titlebar .stn-titlebar-back');
      await find('dialog.popup[open]');
    }else if(part==='host-import'){
      // A temporary list and a no-op host save isolate this example from all user data.
      const list=c.getPresetManager().getPresetList();
      const pm={getPresetList:()=>list,savePreset:async()=>{}};
      const host={...c,getPresetManager:()=>pm};
      if(!document.getElementById('settings_preset_openai')){
        const field=document.createElement('select');
        field.id='settings_preset_openai';field.hidden=true;document.body.append(field);
      }
      const example=async()=>{
        const saved=await importChatPreset(host,'日常叙事',{name:'日常叙事',custom_url:'https://example.invalid'});
        const body=document.createElement('p');
        body.textContent=saved?(list.presets[0].custom_url?'已保留连接设置。':'已移除连接设置。')+'只更新了离线示例。':'这次没有写入或切换预设。';
        const result=showHostDialog({title:saved?'离线导入完成':'已取消导入',body,ok:'再试一次',cancel:'关闭'});
        result.addEventListener('close',()=>{result.remove();if(result.returnValue==='ok')void example()},{once:true});
      };
      void example();
      await find('dialog.popup[open]');
    }else if(part==='host-draft'){
      const draft=document.createElement('textarea');
      draft.className='text_pole';draft.rows=4;
      draft.setAttribute('aria-label','开场白草稿');
      draft.value='今晚的潮水，会把信送到哪里？';
      const editor=showHostDialog({title:'开场白 · 未保存',body:draft,ok:'试着返回',cancel:'继续写'});
      editor.id='lab-draft';
      const leave=editor.querySelector('.popup-button-ok');
      editor.querySelector('.popup-button-cancel').onclick=()=>draft.focus();
      let waiting=false;
      async function requestBack(){
        if(waiting||!editor.open)return;
        waiting=true;
        const before=draft.value;
        try{
          const discard=await confirmText('放弃未保存的开场白？','返回后，这次改动会丢失。','放弃并返回','继续编辑');
          if(discard && editor.open && draft.value===before){editor.close();editor.remove()}
          else if(editor.open)draft.focus();
        }finally{waiting=false}
      }
      editor.addEventListener('cancel',e=>{e.preventDefault();void requestBack()});
      leave.onclick=requestBack;
      draft.focus();
    }else if(['host-dialog','host-nested','host-input','host-confirm'].includes(part)){
      showHostDialog();
      const dlg=await find('#lab-tavern[open]');
      dlg.addEventListener('close',()=>dlg.remove(),{once:true});
      if(part==='host-nested'){
        await click('#lab-native-list');
        await find('.stn-choice-dialog[open] [role=option]');
      }else if(part==='host-input'||part==='host-confirm'){
        const input=part==='host-input';
        const title=input?'修改人设名称':'切换当前预设？';
        dlg.setAttribute('aria-label',title);
        dlg.querySelector('.popup-content').innerHTML='<h3 class="popup-header">'+title+'</h3>';
        if(input){
          const field=document.createElement('textarea');
          field.className='popup-input text_pole result-control';
          field.rows=1;field.value='贺明舒';field.setAttribute('aria-label',title);
          dlg.querySelector('.popup-controls').before(field);
          field.focus();
        }else dlg.querySelector('.popup-content').append('将切换到「日常叙事」。');
      }
    }else if(part==='toast-stack'||part==='toast-deck'){
      const rows=[
        ['success','保存成功','已保存对话设置'],
        ['error','保存失败','角色资料未能写入，请保留当前内容，稍后重试。'],
        ['warning','上下文即将用尽','剩余 8%，建议整理对话'],
        ['info','已切换预设','当前使用「日常叙事」'],
      ];
      if(part==='toast-deck')showToastDeck([...rows].reverse());
      else{
        window.hostPortal('toast');
        const box=document.getElementById('toast-container');
        const sample=box.firstElementChild;
        box.style.cssText+=';display:grid;gap:8px;top:76px';
        box.replaceChildren(...rows.map(([type,title,message])=>{
          const el=sample.cloneNode(true);
          el.className='toast toast-'+type;
          el.querySelector('.toast-title').textContent=title;
          el.querySelector('.toast-message').textContent=message;
          return el;
        }));
      }
      const box=document.getElementById('toast-container');
      for(const el of box.querySelectorAll('.toast')){
        const close=el.querySelector('.toast-close-button');
        close.setAttribute('aria-label','关闭通知');
        close.onclick=()=>{el.remove();if(!box.childElementCount)box.remove()};
        const mini=el.querySelector('.luker-toast-minimize-button');
        if(mini){
          mini.setAttribute('aria-label','收起或展开通知');
          mini.onclick=()=>{
            const msg=el.querySelector('.toast-message');
            msg.hidden=!msg.hidden;
            mini.textContent=msg.hidden?'+':'−';
            mini.setAttribute('aria-expanded',String(!msg.hidden));
          };
        }
      }
    }else if(part==='picker-source'||part==='picker-target'){
      await find(".st-ps-flat-manage .st-ps-picker-trigger");
      await settle();
      await click('.stm-resource-tabs[aria-label$="工作台"] [role=tab]',1);
      const side=part==='picker-source'?'source':'target';
      await click('.st-ps-picker-trigger[data-side='+side+']');
      await find('.st-ps-picker-popover .st-ps-picker-item');
    }else if(part==='picker-group'){
      await click('button[title="新建自定义分组"]');
      await find('.st-pw-group-picker-dialog');
    }else if(part==='confirm-delete'){
      await click('[data-action=toggle-manage-organize]');
      await click('[data-action=toggle-manage-wb-select]');
      await click('[data-action=execute-manage-batch-delete]');
      await find('#stm_ps_confirm_dialog[open]');
    }else if(part==='empty-personas'){
      const input=await find('.st-pw-sidebar-search');
      input.value='北岸灯塔';
      input.dispatchEvent(new Event('input',{bubbles:true}));
      await find('.st-pw-persona-list .st-pw-empty-state');
    }else if(part==='compact-personas'){
      await click('.st-pw-view-seg-btn[data-view-mode=compact]');
      await find('.is-view-compact .st-pw-persona-item');
    }else if(part==='preset-focus'){
      await click('.st-ps-group-head .st-ps-group-title',1);
      await find('.st-ps-group-card.is-open');
    }else if(part==='gacha'){
      await click('.stn-home-actions button:has(.fa-dice-five)');
      await find('.stm-fate-dialog');
    }else if(part==='shelf-many'){
      settings().charFolders=['海边小镇','夏日来信','长篇故事','沿途风景','冒险','旅行手记','旧日相册','灯塔来信'];
      c.characters.forEach((ch,i)=>{settings().cards[ch.avatar]={cardName:ch.name,folders:[settings().charFolders[i%8]],links:[],extensions:[],notes:''}});
      render(null,root);
      window.lab.show('shelf','shelf',true);
      await find('.stm-group-more');
    }else if(part==='roster'){
      const nav=await find('.stm-studio-dock[aria-label="星绘"]');
      nav.querySelectorAll('[role=tab]')[3]?.click();
      const tabs=await find('.sp-rg-tabs');
      for(const button of document.querySelectorAll('.sp-rg-card .sp-rg-heading>[aria-expanded=false]'))button.click();
      await find('.stm-bbi-ref-row');
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      tabs.scrollIntoView({block:'start'});
    }else if(part==='quick'){
      (await find('button[aria-label^="全局快搜"]')).click();
      await find('.stm-navb-search-list');
    }else if(part==='bonus-draw'){
      await click('.sp-bonus-quick button:not([role=switch]):last-child');
      await find('.bb-chip');
    }else if(part==='weaver-main'){
      await click('[aria-label="人设衣柜与AI编织"] [role=tab]',1);
      await find('.stm-pw-ctx-chip');
    }else if(part==='world-writing'){
      await click('.st-ps-row>.st-ps-row-head .st-ps-row-title');
      await locate('.st-ps-resizable-editor textarea');
    }else if(part==='world-advanced'){
      await click('.st-ps-row>.st-ps-row-head .st-ps-row-title');
      await click('.st-ps-wb-adv-trigger[aria-expanded=false]');
      await locate('.st-ps-wb-adv-panel');
    }else if(part==='preset-picker'){
      await click('.st-ps-picker-trigger');
      await find('.st-ps-picker-item-kind');
    }else if(part==='weaver-avatar'||part==='weaver-template'){
      await click('[aria-label="人设衣柜与AI编织"] [role=tab]',1);
      await click('.stm-pw-ctx-chip',part==='weaver-avatar'?1:0);
      await locate('.stm-pw-drawer-panel');
    }else if(part==='bonus-tools'||part==='bonus-editor'){
      await click('.sp-bonus-quick button:not([role=switch]):last-child');
      await click('.bb-tabs button',1);
      await find('.bb-fold');
      for(const el of document.querySelectorAll('.bb-fold[aria-expanded=false]'))el.click();
      await find('.bb-item');
      if(part==='bonus-editor'){
        await click('.bb-item button[title="编辑特典词条"]');
        await find('.bb-sheet:not(.bb-full) textarea');
      }
    }else if(part==='voice-speech'){
      await click('.sp-v-status .sp-v-summary');
      await locate('.sp-v-options');
    }else if(part==='persona-switch-detail'){
      await click('.st-pw-persona-item:not(.is-active-user)');
      await find('.st-pw-detail-switch-btn');
    }else if(part==='orbit-grants'){
      window.lab.seedOrbit();
      await click('.mem-begin:has(.mem-orbit-link)');
      await click('[aria-label="星轨工作台"] [role=tab]',2);
      await locate('.orb-holder-chip');
    }else if(part==='orbit-settings'){
      await click('.mem-begin:has(.mem-orbit-link)');
      await click('[aria-label="星轨工作台"] [role=tab]',3);
      const trigger=await find('.orb-group[aria-label="副 API 连接设置"] .orb-disclosure-btn');
      if(trigger.getAttribute('aria-expanded')==='false')trigger.click();
      await find('.orb-group[aria-label="副 API 连接设置"] .orb-drawer');
    }else if(['regex-batch','plugins-batch','scripts-batch'].includes(part)){
      await click('.stm-rsp-head-acts [data-stn-intent=organize]');
      await find('.stm-rsp-batch-top');
      for(const el of document.querySelectorAll('.stm-rsp-sec-bar[aria-expanded=false]'))el.click();
      await find('.stm-rsp-chk');
    }else if(part==='theme-organize'){
      await click('.stm-lib-card .stm-lib-card-acts [data-stn-intent=organize]');
      await find('.stm-org-row');
      await find('.stm-move-mini:not(:disabled)');
    }else if(part==='finder'){
      (await find('button[aria-haspopup=dialog][aria-label^="全部模块"]')).click();
      (await find('.stm-gtab-mod-chip[data-module=find]')).scrollIntoView({block:'nearest'});
    }
  },
  mountMigration(){
    const host=document.createElement('div');
    document.body.appendChild(host);
    render(<PaperUpgradeHost/>,host);
  },
  reopenMigration(){requestedMigration.value=currentMigration()},
  previewUpgrade(name,finish){
    if(document.querySelector('dialog.stn-paper-upgrade[open]'))return;
    const host=document.createElement('div');
    const done=()=>{render(null,host);host.remove()};
    document.body.appendChild(host);
    render(<PaperUpgradeDialog name={name} onClose={done}
      onUpdate={async()=>{finish();return {updated:true}}}/>,host);
  },
  async classicShop(){
    const {ThemeShop}=await import('../../src/ui/pages/ThemeShop');
    const {trash,trashOrganizedThemes}=await import('../../src/tools/trash');
    const {listThemeBackups,readThemeBackup,restoreThemeBackup}=await import('../../src/tools/themeBackup');
    settings().shellEnabled=shellOn.value=false;
    document.body.classList.remove('stn-shell');
    document.documentElement.removeAttribute('data-stn-shell');
    render(<ThemeShop/>,root);
    Object.assign(window.lab,{trash,trashOrganizedThemes,listThemeBackups,readThemeBackup,restoreThemeBackup});
  },
  // Test-only handles, bundled exclusively with the isolated preview.
  appliedCardTheme,themeModsMap,applyActiveThemeModsToDom,policyTick,
  togglePaper(on){
    const style=document.querySelector('#custom-style');
    // Simulate a real round trip through a native theme. The account
    // document and its sheet change together, including external-style policy.
    c.powerUserSettings.custom_css=on?style.textContent:'';
    c.powerUserSettings.theme=on?sampleTheme:'原生';
    style.media=on?'all':'not all';
    policyTick.value++;
  },
  alignUsageRow,setBirdOn,pet:()=>pet, paper:()=>paperLayout.value, stats:()=>paperStats.value, shortcuts:()=>compact.value&&paperShortcuts.value,
  ready:()=>paperProfile.value.companion, setPaper:id=>changePaperPalette(document.documentElement,id,quietPaper.value,false), refresh:renderAll, setFloorOn,setTimerOn,setTokensOn,setTimestampsOn,
  compass, sharpImage, openCurrent, openPanel, installPerfEngine, pauseAvatars, lookOn, allItems, resetStudioTypo, updateStudioTypo, installThoughtLook, installThemeStudioRuntime, updateStudioBigAvatar, studioTypo, currentTypography,
  // Compare against this theme's rendered tokens. A solid paper is valid
  // when the author did not supply a texture or a nine-slice border.
  paperSurface(node){
    const current=getComputedStyle(node);
    const probe=document.createElement('div');
    probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none';
    document.body.append(probe);
    try{
      return ['--page-paper','--page-control','--page-wash','--page-portal-paper'].some(key=>{
        probe.style.background=current.getPropertyValue(key).trim()||'none';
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
    installViewportStyles();
    document.documentElement.toggleAttribute('data-stn-shell',document.body.classList.contains('stn-shell'));
    const style=document.querySelector('#custom-style');
    const bytes=theme==='native'?new Uint8Array():new Uint8Array(await (await fetch('/candidate')).arrayBuffer());
    const css=variant?await unpackTheme(variant,bytes):new TextDecoder().decode(bytes);
    style.textContent=css;
    c.powerUserSettings.custom_css=style.textContent;
    if(variant){
      const {cssHash}=await import('../../src/look/shopUpdates');
      if(await cssHash(theme,style.textContent)!==variant.cssSha256)throw Error('安装版哈希不同');
    }
    installStorePolicy();
    function layout(){
      policyTick.value++;
      const mobile=compactViewport();
      document.body.classList.toggle('stn-compact',mobile);
      compact.value=mobile;
    }
    layout();
    addEventListener('resize',layout);
    installStarSelect();
    installThemeExtras();
    installPaperCompanion();
    if(ink)window.lab.setPaper(ink);
    if(document.querySelector('#chat')){
      installMesActions();
      watchUsageLayout();
      installComposer();
    }
  },
  show(key,detail,compare=false,character=0) {
    // In a side-by-side visit both fixtures should show the destination in
    // the same tab position, whatever the individual theme demo pinned.
    if(compare){
      const pinned=['personas','presets','worlds','models','illust','looks'];
      if(!pinned.includes(key))pinned[2]=key;
      settings().globalTabPrefs={pinned};
      if(key==='personas' && Object.keys(c.powerUserSettings.personas).length===1){
        const sample=['云海来客','沈知夏','陆屿','南风','月白','林序','李芷晴','夏至','沈岸','江屿与晚风',
          '晚棠','白榆','顾晚','林初','苏沐','海棠','叶舟','星海旅行团','闻溪','灯塔来信'];
        const thumbnail=c.getThumbnailUrl;
        c.getThumbnailUrl=(kind,id)=>thumbnail(kind,id==='example.png'?'5.png':id);
        sample.forEach((name,i)=>{c.powerUserSettings.personas[(i+1)+'.png']=name});
      }
    }
    if(detail==='looks' && !compact.value){
      settings().themeInfo={...settings().themeInfo,'海边日记':{series:'海边小镇'},'纸上旅行':{series:'海边小镇'}};
    }
    if(detail==='chat-title')c.characters[0].name=c.characters[4].name;
    const choicesKey='st-starport.paper'+(paperProfile.value.id?'.'+paperProfile.value.id:'')+'.choices.v1.left';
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
    if(tools && window.mountLabChat && !document.querySelector('#chat')){
      window.mountLabChat();
      installMesActions();
      watchUsageLayout();
      installComposer();
    }
    homeActive.value=draw||key==='shelf';
    c.characterId=homeActive.value?undefined:character;
    if(window.mountLabChat && tools){
      c.selectCharacterById=async id=>{
        if(c.characters[id])window.lab.show('chat','sample-chat',true,id);
      };
    }
    if(key==='chat' && (detail==='sample-chat'||detail==='chat'&&(compare||window.mountLabChat||window.exampleConfig)) && document.querySelector('#chat>.mes')){
      const chat=document.querySelector('#chat'),first=chat.querySelector('.mes');
      const actor=c.characters[character];
      c.name2=actor.name;
      chat.querySelectorAll('.mes').forEach(el=>{if(el!==first)el.remove()});
      const messages=['今晚的潮水，会把信送到哪里？','他把信折好，放进她的掌心。\n“不用等潮水了。收信的人，就在你面前。”'];
      c.chat=messages.map((mes,i)=>{
        const user=i===0,el=user?first:first.cloneNode(true),name=user?"User":actor.name;
        el.setAttribute('mesid',String(i));
        el.setAttribute('is_user',String(user));
        el.classList.toggle('last_mes',!user);
        el.querySelector('.name_text').textContent=name;
        el.querySelector('.avatar img').src=c.getThumbnailUrl('avatar',user?'1.png':actor.avatar);
        el.querySelector('.mes_text').replaceChildren(...mes.split('\n').map(line=>{
          const para=document.createElement('p');para.textContent=line;return para;
        }));
        const fold=el.querySelector('.mes_reasoning_details');
        if(fold){
          el.classList.toggle('reasoning',!user);
          fold.dataset.hasContent=String(!user);
          fold.dataset.state=user?'none':'done';
          fold.dataset.duration=user?'0':'12';
          fold.querySelector('.mes_reasoning').textContent=user?'':'他记得她说过，灯塔每隔十秒，就会朝海面眨一次眼。';
          fold.open=!user;
        }
        if(!user)chat.append(el);
        return {...c.chat[0],mes,name,is_user:user,send_date:'2026-12-09 @23h 0'+(6+i)+'m 00s'};
      });
    }
    if(detail==='voice-system'){
      settings().tts={...settings().tts,provider:'browser'};
      Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[
        {name:'Microsoft Huihui - Chinese (Simplified, PRC)',voiceURI:'example',lang:'zh-CN',localService:true,default:true}
      ]}});
    }
    if(key==='chat' && (detail==='sample-chat'||detail==='chat'&&(compare||window.mountLabChat||window.exampleConfig))){
      // Use the active theme’s own clock and collapse behavior.
      if(!chatFoldInstalled){installThoughtLook();chatFoldInstalled=true;}
      else document.querySelector('#chat').dispatchEvent(new Event('stm-thought-apply'));
      requestAnimationFrame(()=>{document.querySelector('#chat')?.scrollTo(0,0)});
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
      render(<><Shell key={key+":"+character}/><PureReadingHost/>{detail==='paragraph-editor'&&<ParagraphEditorDialog/>}{(draw||window.mountLabChat||compare)&&<DrawHost/>}{(key==='right'||key==='chat')&&<Panel/>}{key==='chat'&&<CompassHost/>}{key==='rail'&&<LabCompass/>}</>,root);
      renderAll();
    } else {
      setGlobalTab(key);
      render(<LabHub key={key}/>,root);
    }
  },
};
