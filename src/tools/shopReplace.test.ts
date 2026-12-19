import {afterEach,expect,it,vi} from 'vitest';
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
 await expect(f.update()).resolves.toBe(true);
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
