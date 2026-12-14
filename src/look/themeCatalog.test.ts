import { afterEach, expect, it, vi } from 'vitest';
import { loadThemes, loadThemeDocument, stThemes, syncThemeCatalogue, themeDocument, themesLoading } from './themeCatalog';

function mockHost(names: string[]) {
  const host = {
    themes: { list: () => names.map(name => ({ name, source:'user', key:name })) },
    accountStorage: {}, getRequestHeaders: () => ({}),
  };
  vi.stubGlobal('window', { SillyTavern:{ getContext: () => host } });
  const calls: string[] = [];
  const fetch = vi.fn(async (url: string) => {
    const {pathname, searchParams: query} = new URL(url, 'https://test.invalid');
    calls.push(pathname);
    if (pathname === '/api/bootstrap/metadata') return Response.json({account:'test + 甲'});
    if (query.get('account') !== 'test + 甲') throw Error();
    if (pathname === '/api/themes/list') return Response.json({user:names, builtin:[]});
    if (pathname !== '/api/themes/get' || query.get('source') !== 'user') throw Error();
    return Response.json({name:query.get('name'), custom_css:'body{}'});
  });
  vi.stubGlobal('fetch',fetch);
  return {host, fetch, calls};
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  stThemes.value = [];
});

it('lists 1,000 names without fetching settings, shares a single detail read, keeps loaded rows after import', async () => {
  const names = Array.from({length:1000},(_,i) => '主题 '+i);
  const {calls} = mockHost(names);
  await syncThemeCatalogue();
  expect(stThemes.peek()).toHaveLength(1000);
  expect(calls).toEqual([]);
  const row = stThemes.peek()[0];
  const first = loadThemeDocument(row);
  expect(loadThemeDocument(row)).toBe(first);
  expect(await first).toEqual({ name:row.name, source:'user', builtin:false, custom_css:'body{}' });
  expect(themeDocument(row)).toBe(await first);
  names.push('月色书房 · 星港版');
  await syncThemeCatalogue();
  const cached = stThemes.peek();
  expect(cached).toContain(row);
  expect(cached.some(t => t.name.includes('月色'))).toBe(true);
  await syncThemeCatalogue();
  expect(stThemes.peek()).toBe(cached);
  expect(calls).toEqual(['/api/bootstrap/metadata','/api/themes/get']);
});

it('coalesces a delayed native import, rename and deletion without a manual refresh', async () => {
  vi.useFakeTimers();
  const names = ['月色书房 · 手机端'];
  const {calls,host} = mockHost(names);
  let changed!: () => void;
  const picker = {options:[]};
  vi.stubGlobal('document', {querySelector: () => picker});
  vi.stubGlobal('MutationObserver', class {
    constructor(cb: () => void) { changed = cb; }
    observe() {}
    disconnect() {}
  });
  const list = vi.spyOn(host.themes, 'list');
  await syncThemeCatalogue();
  await vi.advanceTimersByTimeAsync(20000);
  names.push('月色书房 · 星港版');
  changed(); changed(); changed();
  await vi.advanceTimersByTimeAsync(150);
  expect(list).toHaveBeenCalledTimes(2);
  expect(stThemes.peek()).toHaveLength(2);
  names[1]='新名称'; changed();
  await vi.advanceTimersByTimeAsync(150);
  expect(stThemes.peek().map(t=>t.name)).toContain('新名称');
  names.pop(); changed();
  await vi.advanceTimersByTimeAsync(150);
  expect(stThemes.peek().map(t=>t.name)).toEqual(names);
  expect(calls).toHaveLength(0);
});

it('rejects a stale document after refresh or an account switch and retries failed reads', async () => {
  const {host,fetch} = mockHost(['甲']);
  await syncThemeCatalogue();
  const row=stThemes.peek()[0];
  await loadThemes(true);
  expect(await loadThemeDocument(row)).toBeUndefined();
  const current = stThemes.peek()[0];
  fetch.mockResolvedValueOnce(Response.json({name:'错名', custom_css:'x'}));
  expect(await loadThemeDocument(current)).toBeUndefined();
  const pending = loadThemeDocument(current);
  host.accountStorage = {};
  expect(await pending).toBeUndefined();
  await syncThemeCatalogue();
  expect(await loadThemeDocument(stThemes.peek()[0])).toMatchObject({name:'甲',custom_css:'body{}'});
});

it('uses actual names on older Luker options, limits parallel reads and does not block on missing details',async()=>{
  const names = Array.from({length:21},(_,i)=>'主题'+i);
  const {host,fetch} = mockHost(names);
  Reflect.deleteProperty(host, 'themes');
  const options=names.map(n=>({value:'user:'+n,dataset:{themeSource:'user',themeName:n}}));
  vi.stubGlobal('document',{querySelector:()=>({options})});
  await syncThemeCatalogue();
  let active=0, peak=0;
  const read=fetch.getMockImplementation()!;
  fetch.mockImplementation(async url=>{
    if (!url.startsWith('/api/themes/get?')) return read(url);
    peak=Math.max(++active,peak);
    await new Promise(resolve=>setTimeout(resolve,1));
    active--;
    return read(url);
  });
  const docs=await Promise.all(stThemes.peek().map(loadThemeDocument));
  expect(peak).toBe(4);
  expect(docs.map(d=>d?.name).sort()).toEqual([...names].sort());
});

it('classic hosts show native names before slow settings and ignore superseded responses', async () => {
  const {host,fetch} = mockHost([]);
  Reflect.deleteProperty(host, 'themes');
  const picker={options:[{value:'A', dataset:{}}]};
  vi.stubGlobal('document',{querySelector:()=>picker});
  let resolve!: (r:Response)=>void;
  fetch.mockImplementationOnce(()=>new Promise<Response>(r=>{resolve=r;}));
  const old=syncThemeCatalogue();
  expect(stThemes.peek()[0].name).toBe('A');
  expect(themesLoading.peek()).toBe(true);
  picker.options.push({value:'B',dataset:{}});
  fetch.mockResolvedValueOnce(Response.json({themes:[{name:'A'},{name:'B',custom_css:'new'}]}));
  await syncThemeCatalogue();
  resolve(Response.json({themes:[{name:'A',custom_css:'old'}]}));
  await old;
  expect(stThemes.peek()).toEqual([{name:'A'},{name:'B',custom_css:'new'}]);
  expect(themesLoading.peek()).toBe(false);
});

it('coalesces successive classic imports and retries a failed settings read on reopen', async () => {
  vi.useFakeTimers();
  const { host, fetch } = mockHost([]);
  Reflect.deleteProperty(host, 'themes');
  const picker = { options:[{ value:'A', dataset:{} }] };
  let changed!: () => void;
  vi.stubGlobal('document', { querySelector: () => picker });
  vi.stubGlobal('MutationObserver', class {
    constructor(cb: () => void) { changed = cb; }
    observe() {}
    disconnect() {}
  });
  fetch.mockResolvedValueOnce(Response.json({themes:[{name:'A'}]}));
  await syncThemeCatalogue();
  fetch.mockResolvedValueOnce(new Response(null, { status:503 }));
  for (const value of ['B', 'C', 'D']) {
    picker.options.push({value,dataset:{}});
    changed();
    await vi.advanceTimersByTimeAsync(300);
  }
  expect(fetch).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(200);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(stThemes.peek().map(t => t.name)).toEqual(['A','B','C','D']);
  fetch.mockResolvedValueOnce(Response.json({themes:picker.options.map(o => ({name:o.value,custom_css:'done'}))}));
  await syncThemeCatalogue();
  expect(stThemes.peek().every(t => t.custom_css === 'done')).toBe(true);
  await syncThemeCatalogue();
  expect(fetch).toHaveBeenCalledTimes(3);
});
