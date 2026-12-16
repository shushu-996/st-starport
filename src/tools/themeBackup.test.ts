import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { listThemeBackups, parseThemeBackup, prepareThemeBackupIndex, readThemeBackup, restoreThemeBackup } from './themeBackup';
const { ctx, warn, mark, flush } = vi.hoisted(() => ({ flush: vi.fn(), ctx: vi.fn(), warn: vi.fn(), mark: vi.fn() }));
vi.mock('../st/st', () => ({ ctx, flushSettingsNow: flush, confirmText: warn, toast: vi.fn() }));
vi.mock('./sources', () => ({ updateSource: mark }));

const at = '2026-12-13T00:00:00.000Z';
const file = 'stn-deleted-theme-20261213-000000-123-456.json';
const copy = (name: string, custom_css = 'p { color: blue; }') => ({ name, data: { name, custom_css } });
const pack = (...names: string[]) => ({ stnDeleted: 'theme' as const, at, items: names.map(n => copy(n)) });
const storage = () => {
  const data = new Map<string,string>();
  return { getItem: (k: string) => data.get(k), setItem: (k: string, v:string) => data.set(k,v) };
};
afterEach(() => vi.unstubAllGlobals());
describe.each(['luker','trt','classic'])('%s backup manager', host => {
  const trt = host === 'trt', classic = host === 'classic';
  let calls: string[], writes: string[], docs: Map<string, ReturnType<typeof copy>['data']>;
  let account: string, bad: string;
  let env: ReturnType<typeof getContext>;
  function getContext() {
    return {
      accountStorage: storage(), powerUserSettings: {theme:'当前', theme_fallback:'当前',theme_bindings:{characters:{},groups:{}}},
      extensionSettings:{starmap_tools:{profiles:{},lookProfiles:{},themeInfo:{}}},
      getCurrentChatId: () => 'chat',chatMetadata:{},getRequestHeaders: () => ({'Content-Type':'application/json'}),
    };
  }
  beforeEach(() => {
    calls = []; writes = []; bad = ''; account = 'test + &';
    env = getContext();
    docs = new Map(['当前','同名'].map(n => [n,copy(n).data]));
    if (classic) docs.set('Azure',copy('Azure').data);
    let persisted = '';
    flush.mockReset().mockImplementation(async () => {
      await Promise.resolve();
      if (bad !== 'unsaved') persisted = env.accountStorage.getItem('stn-theme-backups-v1') || '';
    });
    ctx.mockReturnValue(env); warn.mockReset().mockResolvedValue(true); mark.mockReset();
    vi.stubGlobal('window', trt ? {__TAURITAVERN__:{abiVersion:2}} : {});
    const list = { value:'当前', options:[{value:'当前',dataset:trt||classic?{}:{themeSource:'user'}}] };
    vi.stubGlobal('document', {querySelector: () => list});
    vi.stubGlobal('fetch', async (url:string, init:RequestInit) => {
      const {pathname,searchParams} = new URL(url,'https://example.invalid');
      calls.push(pathname);
      expect(init.credentials).toBe('same-origin');
      expect(init.cache).toBe('no-store');
      expect(init.redirect).toBe('error');
      if (pathname === '/user/files/' + file) return bad === 'missing' ? new Response(null,{status:404}) : Response.json(pack('春','夏'));
      if (pathname === '/api/themes/save') {
        const d = JSON.parse(String(init.body));
        expect(init.method).toBe('POST');
        expect(docs.has(d.name)).toBe(false);
        writes.push(d.name);
        if (bad === 'reject') return new Response(null,{status:403});
        docs.set(d.name,{custom_css:bad === 'corrupt' ? 'different' : d.custom_css, name:d.name});
        if (bad === 'race') docs.set('夏',copy('夏','other').data);
        return trt ? Response.json({ok:true}) : new Response('OK');
      }
      if (pathname === '/api/settings/get') return Response.json({
        enable_accounts:bad === 'scope',tauritavern_settings_revision:{hash_algorithm:'test',settings_hash:'rev'},
        settings:JSON.stringify({accountStorage:{'stn-theme-backups-v1':persisted},power_user:env.powerUserSettings,extension_settings:env.extensionSettings}),
        themes:bad === 'list' ? undefined : [...docs.values()],
      });
      if (classic) throw Error('Unexpected classic host endpoint: ' + pathname);
      if (!trt && pathname === '/api/bootstrap/metadata') return Response.json({account});
      if (!trt && searchParams.get('account') === account) {
        if (pathname === '/api/themes/list') return Response.json({user:bad === 'list' ? null : [...docs.keys()],builtin:['Azure']});
        if (pathname === '/api/themes/get' && searchParams.get('source') === 'user') return Response.json(docs.get(searchParams.get('name')!));
      }
      throw Error('unexpected endpoint');
    });
  });
  if (classic) it('restores a local file without requiring native account storage', async () => {
    Reflect.deleteProperty(env,'accountStorage');
    const result = await restoreThemeBackup(pack('春'));
    expect(result.restored).toEqual(['春']);
    expect(calls).not.toContain('/api/bootstrap/metadata');
  });
  it('reads only exact indexed server backups and reports missing files', async () => {
    expect(await listThemeBackups()).toEqual([]);
    const index = await prepareThemeBackupIndex();
    await expect(index('../' + file,2,at)).rejects.toThrow();
    await index(file,2,at);
    await index(file,2,at);
    expect(await listThemeBackups()).toEqual([{file,count:2,at}]);
    await expect(readThemeBackup('../' + file)).rejects.toThrow();
    expect(calls.filter(p => p.startsWith('/user/'))).toHaveLength(0);
    expect((await readThemeBackup(file)).items).toEqual(pack('春','夏').items);
    bad = 'missing';
    await expect(readThemeBackup(file)).rejects.toThrow('不存在');
    expect(writes).toEqual([]);
  });
  it('checks durable settings instead of mistaking debounced memory for disk', async () => {
    const index = await prepareThemeBackupIndex();
    bad = 'unsaved';
    await expect(index(file,2,at)).rejects.toThrow();
    expect(flush).toHaveBeenCalledWith(true);
    expect(writes).toEqual([]);
  });
  it('never reuses a remote file or index across accounts', async () => {
    const index = await prepareThemeBackupIndex();
    await index(file,2,at);
    const bundle = await readThemeBackup(file);
    env = getContext(); ctx.mockReturnValue(env); account = 'other';
    expect(await listThemeBackups()).toEqual([]);
    await expect(restoreThemeBackup(bundle)).rejects.toThrow();
    await expect(index(file,2,at)).rejects.toThrow();
    expect(writes).toEqual([]);
  });
  it('supports old local envelopes, conflicts, nested malformed names and selected subsets', async () => {
    const raw = pack('春','夏','Azure','同名','当前','a','A','../file','__proto__','broken');
    raw.items.at(-1)!.data.name = 'different';
    const parsed = parseThemeBackup(raw);
    expect(parsed.invalid).toHaveLength(5);
    expect(() => parseThemeBackup({...raw,stnDeleted:'world'})).toThrow();
    const result = await restoreThemeBackup(parsed,['夏','Azure','同名','当前']);
    expect(result.restored).toEqual(['夏']);
    expect(writes).toEqual(['夏']);
    expect(docs.get('夏')).toEqual(copy('夏').data);
    if (classic) expect(calls.every(path => ['/api/settings/get','/api/themes/save'].includes(path))).toBe(true);
    expect(mark).toHaveBeenCalledTimes(1);
    expect(mark).toHaveBeenCalledWith('theme','夏',{importedAt:expect.any(Number)});
    expect(env.powerUserSettings.theme).toBe('当前');
    expect(warn).not.toHaveBeenCalled();
  });
  it('does not overwrite another tab’s freshly restored item', async () => {
    bad = 'race';
    const r = await restoreThemeBackup(pack('春','夏','秋'));
    expect(r.restored).toEqual(['春','秋']); expect(r.skipped.has('夏')).toBe(true);
    expect(docs.get('夏')?.custom_css).toBe('other');
  });
  it.each(['corrupt','reject','list'])('stops on %s, never retries or marks unverified writes', async flag => {
    bad = flag;
    const r = await restoreThemeBackup(pack('春','夏'));
    expect(writes).toEqual(flag === 'list' ? [] : ['春']);
    expect(r.restored).toEqual([]); expect(r.skipped.has('夏')).toBe(true);
    expect(mark).not.toHaveBeenCalled();
  });
  it('respects import warning cancellation and revalidates scope before saving', async () => {
    const raw = pack('春');
    raw.items[0].data.custom_css = '@import "example.css";';
    warn.mockResolvedValueOnce(false);
    await restoreThemeBackup(raw);
    expect(warn).toHaveBeenCalledOnce(); expect(writes).toEqual([]);
    warn.mockImplementationOnce(() => { bad = 'scope'; account = 'changed'; if (classic) env.accountStorage = storage(); return true; });
    await restoreThemeBackup(raw);
    expect(writes).toEqual([]);
  });
});
