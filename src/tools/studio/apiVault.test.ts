import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const dependency = vi.hoisted(() => ({
  context: {} as Record<string, any>,
  busy: false,
  legacy: [] as unknown[],
}));

vi.mock('../../st/st', () => ({
  ctx: () => dependency.context,
  loaded: {},
  chatBusy: () => dependency.busy,
  stModule: async () => null,
  toast: vi.fn(),
}));
vi.mock('../model', () => ({
  withoutModelGuard: (run: () => Promise<unknown>) => run(),
}));
vi.mock('./idb', () => ({
  idbGet: async () => dependency.legacy,
  idbDel: async () => undefined,
}));

const current = {
  id: 'main', name: 'Current', mode: 'cc', api: 'custom',
  'api-url': 'https://current.example/v1', model: 'main-model', 'secret-id': 'active-key',
};
const embedding = {
  id: 'embed', name: 'Jina', mode: 'embed', source: 'jina', model: 'jina-embeddings-v3',
  'jina-dimensions': 768, 'jina-late-chunking': 'true', 'secret-id': 'jina-secret',
};

function mockSecretApi() {
  const calls: string[] = [];
  let active = 'active-key';
  const ids = ['active-key'];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
    calls.push(url);
    const body = JSON.parse(String(init.body));
    if (url.endsWith('/read')) return Response.json({ api_key_custom: ids.map((id) => ({ id, active: id === active })) });
    if (url.endsWith('/write')) {
      active = 'new-key';
      ids.push(active);
      return Response.json({ id: active });
    }
    if (url.endsWith('/rotate')) {
      active = body.id;
      return Response.json({});
    }
    throw new Error(`Unexpected host request ${url}`);
  }));
  return { calls, active: () => active };
}

beforeEach(() => {
  vi.resetModules();
  dependency.busy = false;
  dependency.legacy = [];
  dependency.context = {
    mainApi: 'openai',
    onlineStatus: 'connected',
    chatCompletionSettings: { chat_completion_source: 'custom', custom_url: current['api-url'], custom_model: current.model },
    extensionSettings: { connectionManager: { profiles: [{ ...current }, { ...embedding }], selectedProfile: 'main' } },
    saveSettingsDebounced: vi.fn(),
    eventSource: { on: vi.fn(), emit: vi.fn() },
    eventTypes: { CONNECTION_PROFILE_CREATED: 'created', CONNECTION_PROFILE_UPDATED: 'updated' },
  };
  vi.stubGlobal('document', { querySelector: vi.fn(() => null) });
  vi.stubGlobal('navigator', {});
});

afterEach(() => vi.unstubAllGlobals());

describe('V5 connection profiles', () => {
  it('writes a server secret, restores the prior active secret and keeps the live connection selected', async () => {
    const host = mockSecretApi();
    const { saveApiVaultEntry } = await import('./apiVault');
    const entry = await saveApiVaultEntry({
      name: 'Alternate', group: '', source: 'custom', model: 'new-model',
      url: 'https://another.example/v1', apiKey: 'example-credential',
    });
    expect(host.calls).toEqual(['/api/secrets/read', '/api/secrets/write', '/api/secrets/rotate']);
    expect(host.active()).toBe('active-key');
    expect(entry.secretId).toBe('new-key');
    expect(dependency.context.extensionSettings.connectionManager.selectedProfile).toBe('main');
    expect(dependency.context.chatCompletionSettings.custom_url).toBe(current['api-url']);
    expect(JSON.stringify(dependency.context.extensionSettings)).not.toContain('example-credential');
  });

  it('skips a same-source key write during a chat generation', async () => {
    dependency.busy = true;
    const host = mockSecretApi();
    const { saveApiVaultEntry } = await import('./apiVault');
    await expect(saveApiVaultEntry({
      name: 'Alternate', group: '', source: 'custom', model: 'x',
      url: 'https://another.example/v1', apiKey: 'example-credential',
    })).rejects.toThrow('正在使用密钥');
    expect(host.calls).toEqual(['/api/secrets/read']);
  });

  it('activates the bound secret and stages the destination before the host switches', async () => {
    const host = mockSecretApi();
    const { saveApiVaultEntry, switchNativeProfile } = await import('./apiVault');
    const url = 'https://another.example/v1';
    const entry = await saveApiVaultEntry({
      name: 'Alternate', group: '', source: 'custom', model: 'x', url, apiKey: 'example-credential',
    });
    const nativeSwitch = vi.fn(() => {
      expect(host.active()).toBe(entry.secretId);
      expect(dependency.context.chatCompletionSettings.custom_url).toBe(url);
      dependency.context.extensionSettings.connectionManager.selectedProfile = entry.nativeProfileId;
      return entry.name;
    });
    dependency.context.SlashCommandParser = { commands: { profile: { callback: nativeSwitch } } };
    await expect(switchNativeProfile(entry.nativeProfileId!)).resolves.toBe(true);
    expect(nativeSwitch).toHaveBeenCalledOnce();
  });

  it('preserves unedited Luker provider fields and keeps auxiliary profiles out of chat', async () => {
    const { apiVaultEntries, auxiliaryApiEntries, ensureApiVaultLoaded, saveApiVaultEntry } = await import('./apiVault');
    await ensureApiVaultLoaded();
    await saveApiVaultEntry({ ...auxiliaryApiEntries.value[0], name: 'Jina multilingual' });
    expect(apiVaultEntries.value.map((item) => item.id)).toEqual(['main']);
    const [, saved] = dependency.context.extensionSettings.connectionManager.profiles;
    expect(saved).toEqual({ ...embedding, name: 'Jina multilingual' });
    expect(dependency.context.eventSource.emit).toHaveBeenCalledWith('updated', embedding, saved);
  });

  it('keeps the old ID of a migrated native configuration and blocks references to it', async () => {
    dependency.legacy = [{
      id: 'legacy-id', nativeProfileId: 'main', name: 'Current', source: 'custom', group: '',
      model: current.model, url: current['api-url'], apiKey: '', updatedAt: 7,
    }];
    dependency.context.extensionSettings.other = { selected: 'vault:legacy-id' };
    const { apiVaultEntries, migrateLegacyApiEntries, deleteApiVaultEntries } = await import('./apiVault');
    await expect(migrateLegacyApiEntries()).resolves.toEqual({ imported: 1, failed: [] });
    expect(apiVaultEntries.value[0].id).toBe('legacy-id');
    await expect(deleteApiVaultEntries(['legacy-id'])).rejects.toThrow('正在使用的主连接');
    dependency.context.extensionSettings.connectionManager.selectedProfile = '';
    await expect(deleteApiVaultEntries(['legacy-id'])).rejects.toThrow('仍被');
  });
});

describe('V5 connection checks', () => {
  it('lists live endpoint models separately from a test of the exact selected ID', async () => {
    dependency.context.getRequestHeaders = () => ({ 'Content-Type': 'application/json' });
    const fetcher = vi.fn(async (url: string) => url.endsWith('/status')
      ? Response.json({ data: [{ id: 'from-this-site' }, { id: 'from-this-site' }] })
      : Response.json({ choices: [{ message: { content: 'OK' } }] }));
    vi.stubGlobal('fetch', fetcher);
    const { getLiveApiState, probeChatConfiguration } = await import('./apiVault');
    const live = getLiveApiState();
    const options = { useActiveCredentials: true };
    expect(await probeChatConfiguration(live, 'models', options)).toEqual(['from-this-site']);
    expect(fetcher).toHaveBeenCalledTimes(1);
    await probeChatConfiguration({ ...live, model: 'typed-model' }, 'test', options);
    const [list, test] = fetcher.mock.calls as unknown as Array<[string, RequestInit]>;
    expect(list[0]).toMatch(/\/status$/);
    expect(JSON.parse(String(list[1].body))).toMatchObject({ custom_url: current['api-url'] });
    expect(test[0]).toMatch(/\/generate$/);
    expect(JSON.parse(String(test[1].body))).toMatchObject({ custom_url: current['api-url'], model: 'typed-model' });
    expect(dependency.context.chatCompletionSettings.custom_model).toBe(current.model);
  });

  it('reports a rejected reconnect without reapplying the saved profile or losing the live model', async () => {
    dependency.context.getRequestHeaders = () => ({ 'Content-Type': 'application/json' });
    dependency.context.chatCompletionSettings.custom_model = 'live-model';
    const applyProfile = vi.fn();
    dependency.context.SlashCommandParser = { commands: { profile: { callback: applyProfile } } };
    const fetcher = vi.fn(async (url: string, init: RequestInit) => {
      expect(url).toMatch(/\/status$/);
      expect(JSON.parse(String(init.body)).model).toBeUndefined();
      return new Response('unavailable', { status: 503 });
    });
    vi.stubGlobal('fetch', fetcher);
    const { reconnectLiveApi } = await import('./apiVault');
    await expect(reconnectLiveApi()).rejects.toThrow('HTTP 503');
    expect(applyProfile).not.toHaveBeenCalled();
    expect(dependency.context.chatCompletionSettings.custom_model).toBe('live-model');
  });

  it('preserves a 404 returned when the selected model cannot be reached', async () => {
    dependency.context.getRequestHeaders = () => ({ 'Content-Type': 'application/json' });
    vi.stubGlobal('fetch', vi.fn(async () => new Response('model not found', { status: 404 })));
    const { getLiveApiState, probeChatConfiguration } = await import('./apiVault');
    await expect(probeChatConfiguration(getLiveApiState(), 'test', { useActiveCredentials: true }))
      .rejects.toThrow('HTTP 404：model not found');
  });

  it('aborts an unresponsive reconnect at its deadline and can be retried', async () => {
    dependency.context.getRequestHeaders = () => ({ 'Content-Type': 'application/json' });
    const deadline = new AbortController();
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValueOnce(deadline.signal);
    const fetcher = vi.fn(async (_url: string, init: RequestInit) => new Promise<Response>((_resolve, reject) => {
      const signal = init.signal!;
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    }));
    vi.stubGlobal('fetch', fetcher);
    try {
      const { reconnectLiveApi } = await import('./apiVault');
      const pending = reconnectLiveApi();
      const rejected = expect(pending).rejects.toThrow('站点在 10 秒内未响应');
      deadline.abort();
      await rejected;
      expect(timeout).toHaveBeenCalledWith(10000);
      fetcher.mockResolvedValueOnce(Response.json({ data: [{ id: 'live-model' }] }));
      await expect(reconnectLiveApi()).resolves.toContain('连接成功');
    } finally {
      timeout.mockRestore();
    }
  });
});

it('matches MVU and director keys without mixing sites, voices or protected database settings', async () => {
  const { scanPluginApis } = await import('./apiImport');
  const mvu = { api地址: 'https://one.example/v1', 密钥: 'alpha', customApiKey: 'alpha', 模型名称: 'one' };
  dependency.context.extensionSettings = {
    mvu_settings: { 额外模型解析配置: mvu, duplicate: {...mvu} },
    starmap_tools: {
      illust: {directorApiUrl:'https://two.example/v1', directorApiKey:'beta', directorModel:'two'},
      tts: {apiUrl:'https://voice.example/v1',apiKey:'ignored'},
    },
    vectors_enhanced: {apiUrl:'https://embed.example/v1',apiKey:'ignored',model:'Qwen3-Embedding-8B'},
    pictures: {naiApiUrl:'https://image.example',naiApiKey:'ignored'},
    AutoCardUpdater: {apiUrl:'https://protected.example/v1',apiKey:'ignored'},
  };
  expect(scanPluginApis().map(x=>x.apiKey)).toEqual(['alpha','beta']);
  expect(scanPluginApis(true).map(x => [x.plugin, x.apiKey, x.model])).toEqual([
    ['MVU','alpha','one'], ['星绘','beta','two'],
  ]);
});
