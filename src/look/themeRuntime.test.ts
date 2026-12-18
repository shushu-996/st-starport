import {it,expect,vi} from 'vitest';
import { signal } from '@preact/signals';
import { customPaperLayout,pauseThoughts,pauseAvatars,policyTick } from './storePolicy';
import { paperLayout,paperShortcuts,paperStats,paperProfile,legacyPaperLoaded,changePaperPalette,quietPaper,headerLayout,paperTone } from './paperLayout';
const name=signal('原生'),built=signal(true),on=signal(false);
const prefs={pauseExternalAvatar:true,pauseExternalThought:true};
const calls=vi.fn();
vi.mock('./look',()=>({lookShown:()=>built.value,currentStTheme:()=>name.value,themeTick:signal(0),stThemeHasCss:()=>true}));
vi.mock('./cardLook',()=>({appliedCardTheme:signal(null)}));
vi.mock('../shell/Shell',()=>({shellOn:on}));
vi.mock('../tools/studio/themeStudio',()=>({applyBigAvatarToDom:()=>calls()}));
vi.mock('../st/st',()=>({ctx:()=>({eventTypes:{}}),settings:()=>prefs}));
it('restores both preferences on return, including after an opt-out and Fufu',async()=>{
 vi.stubGlobal('window',{});
 vi.stubGlobal('document',{documentElement:{dataset:{}},querySelector:()=>null,getElementById:()=>null,body:{classList:{contains:()=>on.value}}});
 const {installStorePolicy}=await import('./installStorePolicy');
 let template='';
 const prefsCss:Record<string,string>={};
 vi.stubGlobal('getComputedStyle',()=>({getPropertyValue:(key:string)=>key==='--stn-template'?template:prefsCss[key]||''}));
 const dispose=installStorePolicy();
 const root=document.documentElement;
 name.value='第三方';built.value=false;
 expect([pauseAvatars.value,pauseThoughts.value]).toEqual([true,true]);
 expect(document.documentElement.dataset.stnTemplate).toBeUndefined();
 const media={matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()};
 vi.stubGlobal('matchMedia',()=>media);
 on.value=true;
 prefsCss['--stn-controls']=' shared ';
 prefsCss['--stn-dock']='floating';
 template='paper';name.value='第三方手账';
 expect(document.documentElement.dataset.stnControls).toBe('shared');
 expect(document.documentElement.dataset.stnFrames).toBe('shared');
 expect(document.documentElement.dataset.stnDock).toBe('floating');
 expect(customPaperLayout.value).toBe(true);
 const features=()=>[paperLayout.value,paperShortcuts.value,paperStats.value];
 expect(features()).toEqual([true,true,true]);
 media.matches=false;media.addEventListener.mock.calls.at(-1)![1]();
 expect(document.documentElement.dataset.stnControls).toBeUndefined();
 expect(document.documentElement.dataset.stnFrames).toBeUndefined();
 expect(document.documentElement.dataset.stnDock).toBeUndefined();
 expect(customPaperLayout.value).toBe(false);
 expect(features()).toEqual([false,false,false]);
 media.matches=true;media.addEventListener.mock.calls.at(-1)![1]();
 expect(customPaperLayout.value).toBe(true);
 expect(document.documentElement.dataset.stnTemplate).toBe('paper');
 expect(document.documentElement.dataset.stnControls).toBe('shared');
 expect(document.documentElement.dataset.stnFrames).toBe('shared');
 expect(document.documentElement.dataset.stnDock).toBe('floating');
 delete prefsCss['--stn-controls'];
 delete prefsCss['--stn-dock'];
 prefsCss['--stn-shortcuts']=' native ';name.value='保留原快捷栏';
 expect(document.documentElement.dataset.stnControls).toBeUndefined();
 expect(document.documentElement.dataset.stnFrames).toBeUndefined();
 expect(document.documentElement.dataset.stnDock).toBeUndefined();
 expect(features()).toEqual([true,false,true]);
 delete prefsCss['--stn-shortcuts'];prefsCss['--stn-floor']='native';name.value='保留原楼层';
 expect(features()).toEqual([true,true,false]);
 on.value=false;
 expect(features()).toEqual([false,false,false]);
 on.value=true;
 expect(features()).toEqual([true,true,false]);
 template='';name.value='普通第三方';
 expect(features()).toEqual([false,false,false]);
 expect(customPaperLayout.value).toBe(false);
 expect(media.removeEventListener).toHaveBeenCalledWith('change',media.addEventListener.mock.calls[0][1]);
 on.value=false;
 expect(document.documentElement.dataset.stnTemplate).toBeUndefined();
 prefs.pauseExternalAvatar=false;policyTick.value++;
 expect([pauseAvatars.value,pauseThoughts.value]).toEqual([false,true]);
 built.value=true;expect(pauseThoughts.value).toBe(false);
 prefsCss['--stn-controls']='shared';
 name.value='芙芙的手账 · 清晰版';built.value=false;
 prefs.pauseExternalAvatar=true;policyTick.value++;
 on.value=true;
 // A matching display name, even with v1 CSS, cannot summon any skin.
 expect([paperLayout.value,pauseAvatars.value,pauseThoughts.value]).toEqual([false,true,true]);
 prefsCss['--stn-fufu-package']='1';policyTick.value++;
 expect(legacyPaperLoaded.value).toBe(true);
 expect(paperProfile.value.companion).toBe(false);
 delete prefsCss['--stn-fufu-package'];
 template='paper';
 Object.assign(prefsCss,{
   '--stn-paper-id':'demo','--stn-palette-name':'示例','--stn-paper-desktop':'on',
   '--stn-portrait-label':'自选头像','--stn-dock':'framed','--stn-default-tone':'sage',
   '--stn-tone-sage-ink-name':'spring','--stn-tone-sage-paper':'#abc123','--stn-header-layouts':'on',
 });
 name.value='改名后的主题';
 expect(root.dataset).toMatchObject({stnPaperId:'demo',stnTone:'sage',stnInk:'spring',stnControls:'shared',stnFrames:'shared',stnDock:'framed'});
 expect([pauseAvatars.value,pauseThoughts.value]).toEqual([false,true]);
 prefsCss['--stn-thought']='clock';policyTick.value++;
 expect([pauseAvatars.value,pauseThoughts.value]).toEqual([false,false]);
 changePaperPalette(root,'dark',true);
 expect(quietPaper.value).toBe(true);
 changePaperPalette(root,'__proto__',false);
 expect(paperTone.value).toBe('dark');
 media.matches=false;media.addEventListener.mock.calls.at(-1)![1]();
 expect(root.dataset.stnDock).toBeUndefined();
 expect(root.dataset.stnControls).toBe('shared');
 expect(root.dataset.stnTone).toBe('dark');
 expect(headerLayout.value).toBe('center');
 built.value=true;
 expect(root.dataset).toEqual({});
 expect(legacyPaperLoaded.value).toBe(false);
 expect(paperProfile.value.portrait).toBe('');
 expect(quietPaper.value).toBe(false);
 expect(prefs).toEqual({pauseExternalAvatar:true,pauseExternalThought:true});
 expect(calls).toHaveBeenCalled();
 dispose();
 vi.unstubAllGlobals();
});

it('recovers a delayed selected theme once and never overwrites an existing blank sheet',async()=>{
 const append=vi.fn();
 let present=false;
 const doc={
  head:{append},documentElement:{dataset:{}},querySelector:()=>null,
  getElementById:(id:string)=>id==='custom-style' && present ? {textContent:''} : null,
  createElement:()=>({textContent:'',remove:vi.fn()}),
 };
 vi.stubGlobal('document',doc);
 vi.stubGlobal('getComputedStyle',()=>({getPropertyValue:()=>''}));
 const recover=vi.fn(async()=>':root{--stn-template:paper}');
 vi.doMock('./paperRecovery',()=>({readMissingPaper:recover,isPaperDocument:()=>false}));
 vi.doMock('../st/st',()=>({ctx:()=>({eventTypes:{},powerUserSettings:{theme:'demo',custom_css:''},
   themes:{getActive:()=>({name:'demo',source:'user'})}}),settings:()=>prefs}));
 vi.resetModules();
 const {installStorePolicy}=await import('./installStorePolicy');
 const {policyTick:tick}=await import('./storePolicy');
 name.value='demo';built.value=false;on.value=true;
 const stop=installStorePolicy();
 try {
  await Promise.resolve();
  expect(recover).toHaveBeenCalledWith('demo');
  expect(append).toHaveBeenCalledOnce();
  present=true;
  tick.value++;
  await Promise.resolve();
  expect(recover).toHaveBeenCalledOnce();
 } finally {
  stop();
  vi.doUnmock('./paperRecovery');
  vi.doUnmock('../st/st');
  vi.unstubAllGlobals();
 }
});
