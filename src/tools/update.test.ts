import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const confirm = vi.fn(async () => false);
vi.mock('../st/st', () => ({
  APP_NAME: '星港',
  ctx: () => ({ getRequestHeaders: () => ({}), extensionSettings: {} }),
  confirmText: (...args: []) => confirm(...args),
  loaded: {
    extensions: {
      extensionNames: ['third-party/StarPort'],
      extensionTypes: { 'third-party/B': 'global' },
      getExtensionManifest: () => ({ display_name: '星港', version: '1.0.0' }),
    },
  },
  toast: vi.fn(),
}));

const current = { isUpToDate: true, currentBranchName: 'main', remoteCommitHash: '1234567' };
const newer = { ...current, isUpToDate: false, remoteUrl: 'https://github.com/test/st-starport' };
const tick = () => vi.advanceTimersByTimeAsync(0);

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.stubGlobal('document', { querySelectorAll: () => [] });
  confirm.mockClear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('扩展更新检查', () => {
  it('限制并发、共享重复检查，慢项不挡其他结果；成功短缓存，失败重开可重试', async () => {
    const requests: string[] = [];
    let release!: () => void;
    const stuck = new Promise<void>((resolve) => { release = resolve; });
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      expect(url).toBe('/api/extensions/version');
      const { extensionName, global } = JSON.parse(String(init.body));
      requests.push(extensionName);
      expect(global).toBe(extensionName === 'B');
      if (extensionName === 'A') await stuck;
      else await new Promise((resolve) => setTimeout(resolve, 10));
      if (extensionName === 'G') return new Response('', { status: 503 });
      return Response.json(extensionName === 'F' ? newer : current);
    });
    const mod = await import('./update');
    const ids = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'G'];
    mod.checkPluginUpdates(ids);
    mod.checkPluginUpdates(ids, true);
    await tick();
    expect(requests).toEqual(ids.slice(0, 5));
    await vi.advanceTimersByTimeAsync(25);
    expect(mod.pluginChecks.value.get('A')).toBe('checking');
    expect(requests).toEqual(ids.slice(0, 7));
    expect(mod.pluginChecks.value.get('G')).toBe('failed');
    expect(mod.pluginStates.value.F).toBe('new');
    release();
    await tick();
    mod.checkPluginUpdates(ids);
    await tick();
    expect(requests.slice(7)).toEqual(['G']);
    await vi.advanceTimersByTimeAsync(31_000);
    mod.checkPluginUpdates(['A']);
    await tick();
    expect(requests.at(-1)).toBe('A');
  });

  it('星港顶部和列表共用宿主结果，不等 GitHub 说明；过时的说明不能点亮旧更新', async () => {
    let resolveManifest!: (response: Response) => void;
    const manifest = new Promise<Response>((resolve) => { resolveManifest = resolve; });
    let checks = 0;
    const fetch = vi.fn((url: string) => {
      if (url === '/api/extensions/version') return Promise.resolve(Response.json(++checks === 1 ? newer : current));
      return manifest;
    });
    vi.stubGlobal('fetch', fetch);
    const mod = await import('./update');
    mod.checkPluginUpdates(['StarPort']);
    const manual = mod.checkForUpdate(true);
    await tick();
    expect(mod.newVersion.value?.refKey).toBe('sha:1234567');
    expect(mod.pluginStates.value.StarPort).toBe('new');
    expect(mod.checkingUpdate.value).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(360);
    await manual;
    expect(confirm).toHaveBeenCalledTimes(1);
    mod.checkPluginUpdates(['StarPort'], true);
    await tick();
    resolveManifest(Response.json({ version: '99.0.0' }));
    await tick();
    expect(mod.newVersion.value).toBeNull();
    expect(mod.pluginStates.value.StarPort).toBeUndefined();
    expect(fetch.mock.calls.map(([url]) => url)).not.toContain('/api/extensions/update');
  });

  it('已安装的结果不被晚回的旧查询覆盖，重复点击只安装一次', async () => {
    let release!: () => void;
    const stuck = new Promise<void>((resolve) => { release = resolve; });
    let checks = 0;
    let updates = 0;
    vi.stubGlobal('fetch', async (url: string) => {
      if (url === '/api/extensions/update') {
        updates++;
        return Response.json({ isUpToDate: false });
      }
      if (url !== '/api/extensions/version') return new Response('', { status: 404 });
      if (++checks > 1) await stuck;
      return Response.json(newer);
    });
    const mod = await import('./update');
    mod.checkPluginUpdates(['StarPort']);
    await tick();
    mod.checkPluginUpdates(['StarPort'], true);
    await tick();
    const list = [{ id: 'StarPort', name: '星港' }];
    await Promise.all([mod.updatePlugins(list), mod.updatePlugins(list)]);
    release();
    await tick();
    expect(updates).toBe(1);
    expect(mod.pluginStates.value.StarPort).toBe('updated');
    expect(mod.newVersion.value).toBeNull();
  });
});
