import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runTrtThemeBatch, isTrtHost } from './trtThemeBatch';
import type { ThemeCopy } from './lukerThemeBatch';

const { confirm, context } = vi.hoisted(() => ({ confirm: vi.fn(), context: vi.fn() }));
vi.mock('./themeDeleteConfirm', () => ({ confirmThemeDelete: confirm, rememberDeleteChoice: vi.fn() }));
vi.mock('../st/st', () => ({ ctx: context, confirmText: confirm, toast: vi.fn() }));
const all = ['当前', '备用', '角色', '群组', '聊天', '星港卡', '脚本', '方案', 'Azure', '原生导入', 'a', 'A', 'x:y', 'xy', '悬疑', '夏夜', '只读'];
const setup = () => ({
  powerUserSettings: { theme: '当前', theme_fallback: '备用', theme_bindings: { characters: { c: '角色' }, groups: { g: '群组' } } },
  chatMetadata: { theme: '聊天' },
  accountStorage: {},
  extensionSettings: { starmap_tools: {
    themeInfo: Object.fromEntries(all.filter(n => n !== '原生导入').map(n => [n, { importedAt: 1700000000000 }])),
    profiles: { card: { theme: '星港卡' } }, lookProfiles: { style: { stTheme: '方案' } },
  } },
  getCurrentChatId: () => 'fixture', getRequestHeaders: () => ({ 'Content-Type': 'application/json' }),
});
let c: ReturnType<typeof setup>;
let docs: Map<string, { name: string; custom_css: string }>;
let writes: string[], file: ThemeCopy[], revision: string, active: string;
let bad: string, saved: ReturnType<typeof setup>, calls: string[];
let save: ReturnType<typeof vi.fn<(items: ThemeCopy[]) => Promise<string>>>;
beforeEach(() => {
  c = setup(); saved = setup();
  active = '当前'; revision = 'hash'; bad = '';
  writes = []; file = []; calls = [];
  context.mockReturnValue(c);
  confirm.mockReset().mockResolvedValue(true);
  docs = new Map(all.map(name => [name, { name, custom_css: '/* ' + name + ' */' }]));
  save = vi.fn(async items => { file = structuredClone(items); return 'backup.json'; });
  vi.stubGlobal('window', { __TAURITAVERN__: { abiVersion: 2 } });
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ 脚本: ['s'] }) });
  const list = { get value() { return active; }, options: all.map(value => ({ value, disabled: value === '只读', dataset: {} })) };
  vi.stubGlobal('document', { querySelector: (selector: string) => selector === '#themes' ? list : null });
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    calls.push(url);
    expect(init.credentials).toBe('same-origin');
    expect(init.redirect).toBe('error');
    if (url === '/api/settings/get') return Response.json({
      enable_accounts: bad === 'multi', tauritavern_settings_revision: { hash_algorithm: 'test', settings_hash: revision },
      settings: JSON.stringify({ power_user: saved.powerUserSettings, extension_settings: saved.extensionSettings, unrelated: 'do-not-export' }),
      themes: [...docs.values()],
    });
    if (url === '/api/files/verify') return Response.json({ '/user/files/backup.json': bad !== 'missing' });
    if (url === '/user/files/backup.json') return Response.json({ stnDeleted: 'theme', items: bad === 'corrupt' ? [] : file });
    if (url !== '/api/themes/delete') throw Error('unrecognized');
    const data = JSON.parse(String(init.body));
    expect(data).toEqual({ name: expect.any(String) });
    expect(init.method).toBe('POST');
    const n = data.name;
    writes.push(n);
    if (bad !== 'retained') docs.delete(n);
    if (bad === 'lost') throw Error('uncertain');
    if (bad === 'switch') { c.chatMetadata.theme = '夏夜'; }
    if (bad === 'reject') return Response.json({ok:false});
    return Response.json({ok:true});
  });
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('TauriTavern 2.5.1 private settings and by-name queue', () => {
  it('backs up only confirmed imports, protects bindings/defaults/collisions and never switches', async () => {
    const r = await runTrtThemeBatch([...all, '夏夜'], save);
    expect(r?.removed).toEqual(['悬疑', '夏夜']);
    expect(r?.skipped.size).toBe(all.length - 2);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(confirm.mock.calls[0][1]).toBe('legacy');
    expect(save).toHaveBeenCalledTimes(1);
    expect(file).toEqual(['悬疑', '夏夜'].map(name => ({ name, data: { name, custom_css: '/* ' + name + ' */' } })));
    expect(calls.indexOf('/user/files/backup.json')).toBeLessThan(calls.indexOf('/api/themes/delete'));
    expect(c.powerUserSettings.theme).toBe('当前');
    expect(writes).toEqual(['悬疑', '夏夜']);
  });
  it('accepts omitted legacy defaults only on disk, keeping live bindings protected', async () => {
    Reflect.deleteProperty(saved.powerUserSettings, 'theme_bindings');
    Reflect.deleteProperty(saved.powerUserSettings, 'theme_fallback');
    Reflect.deleteProperty(saved.extensionSettings.starmap_tools, 'lookProfiles');
    Reflect.deleteProperty(saved.extensionSettings.starmap_tools, 'profiles');
    const r = await runTrtThemeBatch(['角色','群组','方案','星港卡','备用','夏夜'],save);
    expect(r?.removed).toEqual(['夏夜']);
    expect(r?.skipped.size).toEqual(5);
  });
  it('refuses missing live binding state even on older saves', async () => {
    Reflect.deleteProperty(c.powerUserSettings, 'theme_bindings');
    await expect(runTrtThemeBatch(['夏夜'],save)).rejects.toThrow();
    expect(writes).toEqual([]);
  });
  it('skips native-only imports without confirming or backing up', async () => {
    const r = await runTrtThemeBatch(['原生导入'], save);
    expect(r?.skipped.get('原生导入')).toContain('星港导入记录');
    expect(confirm).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });
  it('cancels without uploading or deleting', async () => {
    confirm.mockResolvedValue(false);
    expect(await runTrtThemeBatch(['夏夜'], save)).toBeNull();
    expect(save).not.toHaveBeenCalled(); expect(writes).toEqual([]);
  });
  it.each(['missing','corrupt','multi'])('fails closed for %s', async flag => {
    bad = flag;
    await expect(runTrtThemeBatch(['夏夜'], save)).rejects.toThrow();
    expect(writes).toEqual([]);
  });
  it.each(['account','power','chat','binding','active','revision','content','select','scripts','state'])('rechecks changes during confirmation: %s', async flag => {
    confirm.mockImplementation(async () => {
      if (flag === 'account') c.accountStorage = {};
      if (flag === 'power') c.powerUserSettings = setup().powerUserSettings;
      if (flag === 'chat') c.chatMetadata.theme = '夏夜';
      if (flag === 'binding') saved.powerUserSettings.theme_bindings.characters.c = '夏夜';
      if (flag === 'active') c.powerUserSettings.theme = '夏夜';
      if (flag === 'select') active = '夏夜';
      if (flag === 'revision') revision = 'new';
      if (flag === 'content') docs.get('夏夜')!.custom_css = 'edited';
      if (flag === 'scripts') vi.stubGlobal('localStorage',{ getItem: () => '{' });
      if (flag === 'state') Reflect.deleteProperty(saved.powerUserSettings.theme_bindings,'groups');
      return true;
    });
    await expect(runTrtThemeBatch(['夏夜'], save)).rejects.toThrow();
    expect(save).not.toHaveBeenCalled(); expect(writes).toEqual([]);
  });
  it.each(['lost','reject'])('never retries uncertain write: %s', async flag => {
    bad = flag;
    const r = await runTrtThemeBatch(['悬疑','夏夜'], save);
    expect(r?.removed).toEqual([]); expect(writes).toEqual(['悬疑']);
    expect(r?.failed.has('悬疑')).toBe(true); expect(r?.skipped.has('夏夜')).toBe(true);
  });
  it('preserves a theme that becomes bound mid-queue', async () => {
    bad = 'switch';
    const r = await runTrtThemeBatch(['悬疑','夏夜'], save);
    expect(r?.removed).toEqual(['悬疑']); expect(r?.skipped.has('夏夜')).toBe(true);
    expect(writes).toEqual(['悬疑']);
  });
  it('does not claim success from HTTP alone', async () => {
    bad = 'retained';
    const r = await runTrtThemeBatch(['夏夜'], save);
    expect(r?.removed).toEqual([]); expect(r?.failed.has('夏夜')).toBe(true);
  });
  it('does not opt in a plain host or write on unsupported ABI', async () => {
    vi.stubGlobal('window',{}); expect(isTrtHost()).toBe(false);
    await expect(runTrtThemeBatch(['夏夜'], save)).rejects.toThrow();
    vi.stubGlobal('window',{__TAURITAVERN__:{abiVersion:1}});
    await expect(runTrtThemeBatch(['夏夜'], save)).rejects.toThrow();
    expect(calls).toEqual([]);
  });
});
