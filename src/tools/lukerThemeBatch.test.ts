import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runThemeBatch, supportsNamedThemeQueue, type ThemeCopy } from './lukerThemeBatch';
import { withThemeDeleteLock } from './nativeThemeTrash';

const { confirm, user } = vi.hoisted(() => ({ confirm: vi.fn(), user: { theme: 'active' } }));
vi.mock('../st/st', () => ({
  ctx: () => ({ powerUserSettings: user, getRequestHeaders: () => ({}) }),
  confirmText: confirm, toast: vi.fn(),
}));

function option(name: string, source = 'user') {
  return { value: name, dataset: { themeName: name, themeSource: source }, disabled: false };
}
const list = { selectedOptions: [option('active')], options: [] as ReturnType<typeof option>[] };
let docs: Map<string, object>;
let actions: string[];
let backup: ReturnType<typeof vi.fn<(items: ThemeCopy[]) => Promise<string>>>;
let status: Map<string, number>;
let recreated = '';
const handle = 'user + & 测试';
let account = handle;
let reads = 0;
let failRead = 0;
let peak = 0;
let writes = 0;
beforeEach(() => {
  list.options = ['a', 'b', 'c', 'active', 'same', 'broken'].map(x => option(x));
  docs = new Map(list.options.map(o => [o.value, { name: o.value, custom_css: 'body{}' }]));
  list.options.push(option('same', 'builtin'), option('builtin', 'builtin'));
  list.selectedOptions[0] = option('active');
  user.theme = 'active';
  account = handle;
  status = new Map();
  actions = [];
  recreated = '';
  reads = failRead = writes = peak = 0;
  confirm.mockReset().mockResolvedValue(true);
  backup = vi.fn(async () => { actions.push('backup'); return 'backup.json'; });
  vi.stubGlobal('document', { querySelector: (key: string) => key === '#themes' ? list : null });
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const { pathname, searchParams } = new URL(url, 'https://fixture.invalid');
    if (init.method !== 'POST') {
      expect(init.credentials).toBe('same-origin');
      expect(init.cache).toBe('no-store');
      if (url === '/api/bootstrap/metadata') return Response.json({ account });
      if (searchParams.get('account') !== account) return new Response(null, { status: 403 });
    }
    if (pathname === '/api/themes/list') {
      if (++reads === failRead) return new Response(null, { status: 503 });
      return Response.json({ user: [...docs.keys()], builtin: ['builtin', 'same'] });
    }
    if (url.startsWith('/api/themes/get?')) {
      const q = new URL(url, 'https://fixture.invalid').searchParams;
      expect(q.get('source')).toBe('user');
      const name = q.get('name')!;
      return docs.has(name) ? Response.json(docs.get(name)) : new Response(null, { status: 404 });
    }
    if (url !== '/api/themes/delete' || init.method !== 'POST') throw Error('unexpected request');
    const { name, source } = JSON.parse(String(init.body));
    actions.push(source + ':' + name);
    peak = Math.max(peak, ++writes);
    await Promise.resolve();
    writes--;
    const code = status.get(name) ?? 200;
    if (code === 0) throw Error('unknown outcome');
    if (code === 200) docs.delete(name);
    if (recreated === name) docs.set(name, { name, custom_css: 'new' });
    return new Response(null, { status: code });
  });
});
afterEach(() => { vi.unstubAllGlobals(); });

describe('Luker 主题整理：按名备份和批量删除', () => {
  it('不在普通 ST 启动；多选仅确认一次，先备份、串行按名删、不切换主题', async () => {
    expect(supportsNamedThemeQueue()).toBe(true);
    const old = list.options;
    list.options = [option('no-marker', '')];
    expect(supportsNamedThemeQueue()).toBe(false);
    list.options = old;
    const result = await runThemeBatch(['a', 'a', 'b', 'active', 'same', 'builtin'], backup, ['locked']);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(confirm.mock.calls[0][1]).toBe('删除前将自动备份，不影响当前美化。删除后可通过导入备份恢复，但无法一键撤销。删除完成后，请刷新酒馆页面。');
    expect(backup.mock.calls[0][0].map(c => c.name)).toEqual(['a','b']);
    expect(actions).toEqual(['backup', 'user:a', 'user:b']);
    expect(peak).toBe(1);
    expect(result?.removed).toEqual(['a','b']);
    expect(result?.skipped.size).toBe(4);
    expect(user.theme).toBe('active');
    expect(list.selectedOptions[0].value).toBe('active');
  });
  it('取消、异常目录、没保存备份都不会发起删除', async () => {
    confirm.mockResolvedValueOnce(false);
    expect(await runThemeBatch(['a'], backup)).toBeNull();
    failRead = 2;
    await expect(runThemeBatch(['a'], backup)).rejects.toThrow();
    backup.mockRejectedValueOnce(Error('no backup'));
    await expect(runThemeBatch(['a'], backup)).rejects.toThrow('备份上传失败');
    expect(actions).toEqual([]);
  });
  it('保护残缺、错名、变更及确认期间改为在用的条目', async () => {
    docs.set('a', { name: 'a' });
    docs.set('broken', { name: 'different', custom_css: 'body{}' });
    backup.mockImplementationOnce(async () => {
      docs.set('b', { name: 'b', custom_css: 'new' });
      list.selectedOptions[0] = option('c');
      user.theme = 'c';
      return 'backup.json';
    });
    const r = await runThemeBatch(['a','b','broken','c'], backup);
    expect(r?.skipped.size).toBe(4);
    expect(actions).toEqual([]);
  });
  it('逐项汇报失败或未知，保留重建的同名条目，绝不重试', async () => {
    status.set('a', 403); status.set('b', 0); recreated = 'c';
    const r = await runThemeBatch(['a','b','c','broken'], backup);
    expect([...r!.failed.keys()]).toEqual(['a','b','c']);
    expect(r?.removed).toEqual(['broken']);
    expect(actions).toEqual(['backup','user:a','user:b','user:c','user:broken']);
    expect(docs.get('c')).toEqual({ name: 'c', custom_css: 'new' });
  });
  it('目录复核失败不移除界面项目，仍可下载备份', async () => {
    failRead = 3;
    const r = await runThemeBatch(['a'], backup);
    expect(r?.removed).toEqual([]);
    expect(r?.failed.has('a')).toBe(true);
    expect(r?.copies[0].name).toBe('a');
  });
  it('模拟 Luker 私有资源：缺少账号返回 403，带账号时所有目录和内容请求正常', async () => {
    for (const path of ['/api/themes/list', '/api/themes/get?name=a&source=user']) {
      expect((await fetch(path, { credentials: 'same-origin', cache: 'no-store' })).status).toBe(403);
    }
    expect((await runThemeBatch(['a'], backup))?.removed).toEqual(['a']);
    expect(reads).toBe(3);
  });
  it('账号缺失、确认时切换、备份后切换均不删除，不泄露账号', async () => {
    account = '';
    await expect(runThemeBatch(['a'], backup)).rejects.toThrow('账号');
    account = handle;
    confirm.mockImplementationOnce(() => { account = 'other'; return true; });
    await expect(runThemeBatch(['a'], backup)).rejects.toThrow('账号');
    expect(backup).not.toHaveBeenCalled();
    account = handle;
    backup.mockImplementationOnce(async () => { account = 'other'; return 'backup.json'; });
    await expect(runThemeBatch(['a'], backup)).rejects.toThrow('目录失败（HTTP 403）');
    expect(actions).toEqual([]);
  });
  it('逐项复核时拦截账号切换，不泄露会话', async () => {
    const real = globalThis.fetch;
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      const res = await real(url, init);
      if (url.startsWith('/api/themes/get?') && reads === 2) account = 'other';
      return res;
    });
    const r = await runThemeBatch(['a','b'], backup);
    expect(r?.skipped.get('a')).toContain('账号');
    expect(r?.skipped.get('b')).toContain('HTTP 403');
    expect(JSON.stringify([...r!.skipped])).not.toContain('other');
    expect(actions).toEqual(['backup']);
  });
  it('并发重入被拦截，异常后解锁', async () => {
    const action = vi.fn(async () => {});
    await expect(withThemeDeleteLock(async () => {
      expect(await withThemeDeleteLock(action)).toBe(false);
      throw Error('mock');
    })).rejects.toThrow('mock');
    expect(action).not.toHaveBeenCalled();
    expect(await withThemeDeleteLock(action)).toBe(true);
  });
});
