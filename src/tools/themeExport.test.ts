import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { extractAllEntriesFromZip } from '../core/illust';
import { detectJson } from '../core/importKind';
import { exportThemes } from './themeExport';

const { save, toast, env } = vi.hoisted(() => ({
  save: vi.fn(), toast: vi.fn(),
  env: {accountStorage:{},getRequestHeaders: () => ({}), powerUserSettings:{theme:'当前',custom_css:'not-saved'}},
}));
vi.mock('../st/st', () => ({ ctx: () => env, toast, confirmText: vi.fn() }));
vi.mock('../st/saveFile', () => ({ saveSingleBlob: save }));
const doc = (name:string) => ({name, custom_css: 'body{ color: #fff; } /* 中文 */', palettes:{night:[1,2]}, arbitraryField:true});
const json = (obj:unknown) => Response.json(obj);
let paths:string[], themes:Record<string,unknown>[], account:string, luker:boolean, builtin:string[], switched:boolean;
beforeEach(() => {
  account = 'mock + &'; luker = true; builtin = []; switched = false;
  paths = []; save.mockReset(); toast.mockReset(); themes = [doc('当前')];
  vi.stubGlobal('document',{querySelector:()=>({options:[{dataset:luker?{themeSource:'user'}:{}}]})});
  vi.stubGlobal('fetch',async (url:string,init:RequestInit) => {
    const {pathname, searchParams:q} = new URL(url,'https://localhost.invalid');
    paths.push(pathname);
    if (pathname === '/api/settings/get') return json({themes, settings:{api_key:'secret',chat:'private'}});
    if (pathname === '/api/bootstrap/metadata') return json({account});
    if (pathname === '/css/themes/lens.css') return new Response('.lens{}',{headers:{'Content-Type':'text/css'}});
    if (init.method || q.get('account') !== account) throw Error();
    if (pathname === '/api/themes/list') return json({user:themes.filter(d=>!d.builtin).map(d=>d.name),builtin});
    if (pathname !== '/api/themes/get') throw Error();
    const name = q.get('name');
    if (q.get('source') !== (builtin.includes(name!)?'builtin':'user')) throw Error();
    if (switched) account = 'other';
    return json(themes.find(d=>d.name === name));
  });
});
afterEach(() => vi.unstubAllGlobals());
describe('saved theme export', () => {
  it('fetches full Luker document even when selected row has only a summary; no live CSS/preview or private fields',async()=>{
    const r = await exportThemes([{name:'当前',source:'user',_summary:true,preview:'private',custom_css:'draft'}]);
    expect(r.exported).toBe(1);
    const [blob,filename] = save.mock.calls[0];
    expect(filename).toBe('当前.json');
    expect(JSON.parse(await blob.text())).toEqual(doc('当前'));
    expect(paths).toEqual(['/api/bootstrap/metadata','/api/themes/list','/api/themes/get','/api/bootstrap/metadata']);
    expect(env.powerUserSettings.theme).toBe('当前');
  });
  it('TRT: 174 portable UTF-8 entries, one download; no name collisions, unsafe paths, settings or manual previews',async()=>{
    luker = false;
    const selected = ['../x:y','x/y','X:y','con','😀'.repeat(80),...Array.from({length:169},(_,i)=>'秋雨'+i)];
    themes = selected.map(doc);
    expect((await exportThemes(selected.map(name=>({name,manualPreview:'private'})))).exported).toBe(174);
    expect(paths).toEqual(['/api/settings/get']); expect(save).toHaveBeenCalledOnce();
    const [blob,filename] = save.mock.calls[0];
    expect(filename).toMatch(/\.zip$/);
    const files = await extractAllEntriesFromZip(new Uint8Array(await blob.arrayBuffer()));
    expect(files).toHaveLength(174);
    expect(new Set(files.map(f=>f.path.toLowerCase())).size).toBe(174);
    files.forEach((f,i)=>{
      expect(f.path).not.toMatch(/[\\/:]/);
      expect(f.path.endsWith('.json')).toBe(true);
      expect(new TextEncoder().encode(f.path).length).toBeLessThan(128);
      const data = JSON.parse(new TextDecoder().decode(f.bytes));
      expect(data).toEqual(themes[i]);
      expect(detectJson(data)).toBe('theme');
    });
  });
  it('inlines only real managed built-in stylesheets and skips mixed-source collisions and summaries',async()=>{
    builtin = ['Lens','bad','同名'];
    themes = [{name:'Lens',builtin:true,builtin_stylesheet:'css/themes/lens.css'},
      {name:'bad',builtin:true,builtin_stylesheet:'https://external.invalid/file'},doc('同名'),{...doc('摘要'),_summary:true}];
    const r = await exportThemes(themes.map(t=>({name:String(t.name)})));
    expect(r.exported).toBe(1); expect(r.skipped).toHaveLength(3);
    expect(paths.filter(x=>x.startsWith('/css'))).toEqual(['/css/themes/lens.css']);
    const [file] = await extractAllEntriesFromZip(new Uint8Array(await save.mock.calls[0][0].arrayBuffer()));
    expect(JSON.parse(new TextDecoder().decode(file.bytes))).toEqual({name:'Lens',custom_css:'.lens{}'});
  });
  it('rejects duplicate TRT names, sensitive nested keys, private previews and wrong resource types',async()=>{
    luker = false;
    themes = [doc('dup'),doc('dup'),{...doc('bad'),more:{api_key:'key'}},{...doc('image'),preview:'x'},{...doc('card'),first_mes:'hello'}];
    expect((await exportThemes(['dup','bad','image','card'].map(name=>({name})))).exported).toBe(0);
    expect(save).not.toHaveBeenCalled();
  });
  it('cancels when account changes mid-read', async()=>{
    switched = true;
    await exportThemes([{name:'当前'}]);
    expect(save).not.toHaveBeenCalled();
  });
  it('aborts all downloads on excessive size instead of producing a truncated archive',async()=>{
    themes.push({name:'large',custom_css:'x'.repeat(8*1024*1024+1)});
    await exportThemes([{name:'当前'},{name:'large'}]);
    expect(save).not.toHaveBeenCalled(); expect(toast).toHaveBeenCalledWith('error',expect.stringContaining('文件过大'));
  });
});
