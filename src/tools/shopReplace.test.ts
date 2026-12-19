import {afterEach,expect,it,vi} from 'vitest';
import {recoverShopStyle,shopSheetDiffers,syncShopStyle} from '../look/shopLive';
import {digest} from '../look/themePackages';
import {replaceShopCss} from './shopReplace';

afterEach(()=>vi.unstubAllGlobals());
function fixture(){
 const name='夜航 · 清晰版';
 const host={accountStorage:{},powerUserSettings:{theme:name,custom_css:'old'},saveSettingsDebounced:vi.fn(),
  themes:{list:()=>[],getActive:()=>({name,source:'user'}),delete:vi.fn()},getRequestHeaders:()=>({})};
 const sheet={textContent:'old'};
 const data={name,custom_css:'old',font_scale:1.25};
 const writes:string[]=[];
 const state={fail:false,builtin:false};
 vi.stubGlobal('window',{SillyTavern:{getContext:()=>host}});
 vi.stubGlobal('document',{getElementById:()=>sheet,querySelector:()=>null});
 vi.stubGlobal('fetch',async(url:string,opt:RequestInit)=>{
  if(url.includes('metadata'))return Response.json({account:'a'});
  if(url.includes('/list'))return Response.json({user:[name],builtin:state.builtin?[name]:[]});
  if(url.includes('/get'))return Response.json(data);
  if(url.includes('/save')){
   writes.push(url);
   if(!state.fail)Object.assign(data,JSON.parse(String(opt.body)));
   return Response.json({ok:true});
  }
  throw Error(url);
 });
 return {host,data,writes,state,sheet,update:()=>replaceShopCss(name,'old','new',()=>{})};
}
it('updates the active stylesheet after readback without replacing settings or deleting',async()=>{
 const f=fixture();await f.update();
 expect(f.data.font_scale).toBe(1.25);
 expect(f.host.powerUserSettings.custom_css).toBe('new');
 expect(f.sheet.textContent).toBe('new');
 expect(f.host.themes.delete).not.toHaveBeenCalled();
});
it('stops on disk conflicts, editor changes or a built-in collision',async()=>{
 const f=fixture();f.data.custom_css='changed';await expect(f.update()).rejects.toThrow();
 f.data.custom_css='old';f.host.powerUserSettings.custom_css='draft';await expect(f.update()).rejects.toThrow();
 f.host.powerUserSettings.custom_css='old';f.state.builtin=true;await expect(f.update()).rejects.toThrow();
 expect(f.writes).toHaveLength(0);
});
it('does not apply or retry an unverified save',async()=>{
 const f=fixture();f.state.fail=true;await expect(f.update()).rejects.toThrow('无法核实');
 expect(f.writes).toHaveLength(1);
 expect(f.sheet.textContent).toBe('old');
});

it('updates classic ST without the Luker metadata endpoint and retains non-CSS fields',async()=>{
 const f=fixture();
 Reflect.deleteProperty(f.host,'themes');
 Reflect.deleteProperty(f.host,'accountStorage');
 const paths:string[]=[];
 vi.stubGlobal('fetch',async(url:string,init:RequestInit)=>{
  paths.push(url);
  if(url==='/api/settings/get')return Response.json({themes:[f.data]});
  if(url==='/api/themes/save'){
   Object.assign(f.data,JSON.parse(String(init.body)));
   return new Response('OK');
  }
  throw Error(url);
 });
 await f.update();
 expect(paths).toEqual(['/api/settings/get','/api/themes/save','/api/settings/get']);
 expect(f.data).toMatchObject({font_scale:1.25,custom_css:'new'});
 expect(f.sheet.textContent).toBe('new');
});

it('does not create a Luker editor draft after the server verifies the update',async()=>{
 const f=fixture();
 const set=vi.fn(()=>{throw new DOMException('luker_theme_css_draft exceeded the quota','QuotaExceededError')});
 Object.defineProperty(f.host.powerUserSettings,'custom_css',{get:()=> 'old',set});
 await expect(f.update()).resolves.toBe(false);
 expect(set).not.toHaveBeenCalled();
 expect(f.data.custom_css).toBe('new');
 expect(f.sheet.textContent).toBe('new');
 expect(f.writes).toHaveLength(1);
});
it('recognizes an already committed retry without saving twice',async()=>{
 const f=fixture();
 f.data.custom_css='new';
 await expect(f.update()).resolves.toBe(true);
 expect(f.writes).toHaveLength(0);
});

it('does not overwrite a different live stylesheet on Luker',async()=>{
 const f=fixture();
 f.sheet.textContent='editor overlay';
 Object.defineProperty(f.host.powerUserSettings,'custom_css',{get:()=> 'old',set:()=>{throw Error('unexpected draft')}});
 await expect(f.update()).resolves.toBe(true);
 expect(f.sheet.textContent).toBe('editor overlay');
});

it('uses the verified CSS immediately and after Luker remounts its previous copy',async()=>{
 const f=fixture();
 const set=vi.fn();
 Object.defineProperty(f.host.powerUserSettings,'custom_css',{get:()=> 'old',set});
 await expect(f.update()).resolves.toBe(false);
 const owner=f.host.accountStorage;
 f.sheet.textContent='old';
 f.host.accountStorage={};
 expect(syncShopStyle()).toBe(false);
 expect(f.sheet.textContent).toBe('old');
 f.host.accountStorage=owner;
 f.host.powerUserSettings.theme='elsewhere';
 expect(syncShopStyle()).toBe(false);
 f.host.powerUserSettings.theme=f.data.name;
 expect(syncShopStyle()).toBe(true);
 expect(f.sheet.textContent).toBe('new');
 f.sheet.textContent='personal edit';
 expect(syncShopStyle()).toBe(false);
 expect(f.sheet.textContent).toBe('personal edit');
 expect(set).not.toHaveBeenCalled();
 expect(f.writes).toHaveLength(1);
});
it('allows consecutive verified updates and rollback without trusting other editor changes',async()=>{
 const f=fixture();
 let raw='old';
 Object.defineProperty(f.host.powerUserSettings,'custom_css',{get:()=>raw,set:()=>{throw Error('draft')}});
 await f.update();
 const swap=(before:string,after:string)=>replaceShopCss(f.data.name,before,after,()=>{});
 await expect(swap('new','next')).resolves.toBe(false);
 expect(f.sheet.textContent).toBe('next');
 f.sheet.textContent='old';
 expect(syncShopStyle()).toBe(true);
 expect(f.sheet.textContent).toBe('next');
 await expect(swap('next','new')).resolves.toBe(false);
 expect(f.sheet.textContent).toBe('new');
 raw='draft';
 await expect(swap('new','again')).rejects.toThrow('编辑器');
 expect(f.writes).toHaveLength(3);
});
it('repairs an already committed update on retry without writing to the account again',async()=>{
 const f=fixture();
 f.data.custom_css='new';
 Object.defineProperty(f.host.powerUserSettings,'custom_css',{get:()=> 'old',set:vi.fn()});
 await expect(f.update()).resolves.toBe(false);
 expect(f.sheet.textContent).toBe('new');
 expect(f.writes).toHaveLength(0);
});
it('waits to apply an inactive update until the host displays that precise user theme',async()=>{
 const f=fixture();
 f.host.powerUserSettings.theme='other';
 f.sheet.textContent='other sheet';
 Object.defineProperty(f.host.powerUserSettings,'custom_css',{get:()=> 'old',set:vi.fn()});
 await f.update();
 expect(f.sheet.textContent).toBe('other sheet');
 f.host.powerUserSettings.theme=f.data.name;
 f.sheet.textContent='old';
 f.host.themes.getActive=()=>({name:f.data.name,source:'builtin'});
 expect(syncShopStyle()).toBe(false);
 f.host.themes.getActive=()=>({name:f.data.name,source:'user'});
 expect(syncShopStyle()).toBe(true);
 expect(f.sheet.textContent).toBe('new');
});
it('recovers a published predecessor after a prior session saved successfully without repainting',async()=>{
 const f=fixture(),set=vi.fn();
 Object.defineProperty(f.host.powerUserSettings,'custom_css',{get:()=> 'old',set});
 const known=await digest(new TextEncoder().encode('old'));
 expect(shopSheetDiffers(f.data.name,'new')).toBe(true);
 await recoverShopStyle(f.data.name,'new',[known],()=>true);
 expect(shopSheetDiffers(f.data.name,'new')).toBe(false);
 expect(f.sheet.textContent).toBe('new');
 expect(set).not.toHaveBeenCalled();
 expect(f.writes).toHaveLength(0);
});
it('leaves unknown drafts, a closing shop, and an unrelated editor alone',async()=>{
 const f=fixture();
 Object.defineProperty(f.host.powerUserSettings,'custom_css',{get:()=> 'old',set:vi.fn()});
 const known=await digest(new TextEncoder().encode('old'));
 await recoverShopStyle(f.data.name,'new',['f'.repeat(64)],()=>true);
 expect(f.sheet.textContent).toBe('old');
 await recoverShopStyle(f.data.name,'new',[known],()=>false);
 expect(f.sheet.textContent).toBe('old');
 vi.stubGlobal('document',{getElementById:()=>f.sheet,querySelector:()=>({matches:()=>false,value:'unsaved'})});
 await recoverShopStyle(f.data.name,'new',[known],()=>true);
 expect(f.sheet.textContent).toBe('old');
 expect(f.writes).toHaveLength(0);
});
