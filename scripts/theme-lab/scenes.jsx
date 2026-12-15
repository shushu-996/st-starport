import {render} from 'preact';
import SheetBody from '../../src/shell/SheetBody';
import {Shell, shellOn, compact, homeActive, setNavOpen} from '../../src/shell/Shell';
import {Panel, panelOpen} from '../../src/ui/Panel';
import {Compass} from '../../src/shell/Compass';
import {HubMastheadSwitcher} from '../../src/ui/HubSwitcher';
import {shellActive,sheetOpen,setGlobalTab,configureViews} from '../../src/ui/views';
import {setPaper,fufuReady} from '../../src/look/fufuPalette';
import {fufuActive,customPaperLayout,selectedPaperTheme} from '../../src/look/storePolicy';
import {loaded,ctx,settings} from '../../src/st/st';
import {lookOn,stThemes} from '../../src/look/look';
import {compactViewport} from '../../src/core/paperViewport';
import {installMesActions} from '../../src/shell/mesActions';
import {installFufuPet} from '../../src/look/fufuPet';
import {renderAll,setFloorOn,setTimerOn,setTokensOn,setTimestampsOn} from '../../src/tools/flow/usage';
import {unpackTheme} from '../../src/look/themePackages';
import {compactFufu} from '../../src/look/fufuAssets';

const c=ctx(), root=document.querySelector('#stn-shell-root');
loaded.openai={openai_setting_names:{'日常叙事':0},openai_settings:[{name:'日常叙事',prompts:[],prompt_order:[]}],oai_settings:c.chatCompletionSettings};
loaded.worldInfo={world_names:['海边小镇'],selected_world_info:['海边小镇']};
loaded.personas={user_avatar:'example.png'};
loaded.extensions={extension_settings:c.extensionSettings};
stThemes.value=c.themes.list();
lookOn.value=false;
settings().shellEnabled=shellOn.value=shellActive.value=true;
settings().showBird=false;
configureViews({openInDock:v=>window.dock=v,beforeSheet:()=>{}});
window.lab = {
  ready:()=>fufuReady.value, refresh:renderAll, setFloorOn,setTimerOn,setTokensOn,setTimestampsOn,
  async start({variant,theme,ink}) {
    const style=document.querySelector('#custom-style');
    const bytes=theme==='native'?new Uint8Array():new Uint8Array(await (await fetch('/candidate')).arrayBuffer());
    const css=variant?await unpackTheme(variant,bytes):new TextDecoder().decode(bytes);
    const fufu=theme==='fufu';
    style.textContent=fufu?compactFufu(css):css;
    c.powerUserSettings.custom_css=style.textContent;
    const paper=fufu||getComputedStyle(document.documentElement).getPropertyValue('--stn-template').trim()==='paper';
    if(paper)document.documentElement.dataset.stnTemplate='paper';
    function layout(){
      const mobile=compactViewport();
      document.body.classList.toggle('stn-compact',mobile);
      compact.value=mobile;
      customPaperLayout.value=!fufu&&paper&&mobile;
    }
    layout();
    addEventListener('resize',layout);
    selectedPaperTheme.value=fufu?c.powerUserSettings.theme:'';
    fufuActive.value=fufu;
    installFufuPet();
    if(fufu)setPaper(document,ink,false);
    if(document.querySelector('#chat'))installMesActions();
  },
  show(key) {
    const tools=['left','shelf','chat','right','rail'].includes(key);
    homeActive.value=key==='shelf';
    c.characterId=homeActive.value?undefined:0;
    document.body.classList.toggle('stn-home', homeActive.value);
    sheetOpen.value=!tools;
    panelOpen.value=key==='right';
    if(tools){
      setNavOpen(key==='left');
      render(<><Shell/>{key==='right'&&<Panel/>}{key==='rail'&&<Compass shell prefs={{enabled:true,left:false,y:.52,items:['hub','paint','voice','memory','catalog']}} onChange={()=>{}} onOpen={()=>{}}/>}</>,root);
      renderAll();
    } else {
      setGlobalTab(key);
      render(<section key={key} class="stn-sheet stn-scope" data-stn-part="panel" role="dialog" aria-label="星航台">
        <SheetBody phone={compact.value} title={<HubMastheadSwitcher current="hub" subLabel="星航台" compactLabel/>}/>
      </section>,root);
    }
  },
};
