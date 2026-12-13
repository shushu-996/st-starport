import {it,expect,vi,afterEach,beforeEach} from 'vitest';
import {trash} from './trash';

const m=vi.hoisted(()=>({name:'夏日酷儿',native:vi.fn(),notice:vi.fn(),themes:{value:[] as object[]}}));
vi.mock('../st/st',()=>({ctx:()=>({powerUserSettings:{theme:'当前'},getRequestHeaders:()=>({})}),toast:vi.fn()}));
vi.mock('../look/look',()=>({stThemes:m.themes,loadThemes:vi.fn()}));
vi.mock('./cards/cards',()=>({archiveVersion:{value:1}}));
vi.mock('./env/env',()=>({refreshEnv:vi.fn()}));
vi.mock('./sources',()=>({sourceFor:()=>({}),updateSource:vi.fn()}));
vi.mock('./themeBackup',()=>({prepareThemeBackupIndex:vi.fn()}));
vi.mock('./trtThemeBatch',()=>({isTrtHost:()=>false}));
vi.mock('./nativeThemeTrash',()=>({isBuiltinOnlyTheme:()=>false,deleteNativeTheme:m.native}));
vi.mock('../ui/themeUndoNotice',()=>({showThemeUndo:m.notice}));
const events:string[]=[];
let changed=false, fail=false;
beforeEach(()=>{
  m.themes.value=[{name:m.name,source:'user',_summary:true}];
  events.length=0;changed=fail=false;
  m.native.mockImplementation(async()=>{events.push('native');return 'deleted'});
  vi.stubGlobal('document',{querySelector:()=>({options:[{dataset:{themeSource:'user'}}]})});
  vi.stubGlobal('fetch',async(path:string,init:RequestInit)=>{
    if (path==='/api/bootstrap/metadata') return Response.json({account:'a + 中文'});
    if (path.startsWith('/api/themes/get?')) {
      const q=new URL(path,'https://example.test').searchParams;
      if (q.get('account')!=='a + 中文'||q.get('source')!=='user'||q.get('name')!==m.name) return new Response(null,{status:403});
      events.push('read');
      return Response.json({name:m.name,custom_css:changed && events.includes('backup')?'changed':'body{}'});
    }
    if (path==='/api/files/upload'){
      const file=JSON.parse(String(init.body));
      if (!atob(file.data).includes('body{}') || fail) return new Response(null,{status:500});
      events.push('backup');
      return Response.json({path:'/user/files/'+file.name});
    }
    throw Error('unexpected endpoint');
  });
});
afterEach(()=>{vi.unstubAllGlobals();vi.clearAllMocks()});
it('backs up with the Luker account before native deletion and preserves undo',async()=>{
  expect(await trash('theme',[m.name])).toBe(1);
  expect(events).toEqual(['read','backup','read','native']);
  expect(m.native).toHaveBeenCalledWith(m.name);
  expect(m.notice).toHaveBeenCalledOnce();
});
it('does not delete a changed theme or proceed after backup failure',async()=>{
  changed=true;
  expect(await trash('theme',[m.name])).toBe(0);
  changed=false;fail=true;
  expect(await trash('theme',[m.name])).toBe(0);
  expect(m.native).not.toHaveBeenCalled();
});
it('respects a cancelled native dialog',async()=>{
  m.native.mockResolvedValueOnce('cancelled');
  expect(await trash('theme',[m.name])).toBe(0);
  expect(m.themes.value).toHaveLength(1);
  expect(m.notice).not.toHaveBeenCalled();
});
