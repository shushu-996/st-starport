import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { buildZipArchive, defaultIllustConfig } from '../../core/illust';
import { resetIllustGatesForTest } from '../../core/illustRateLimit';
import { settings } from '../../st/st';

const api = 'https://relay.example.org/v1';
const image = api + '/ai/generate-image';
const postUrl = '/proxy/' + encodeURIComponent(image);
const token = 'test-only';
const bytes = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]);
const zip = buildZipArchive([{ path: 'image.png', data: bytes }]);
const sample = { prompt: 'forest', cast: 'scenery', persistToServer: false, useActiveStyle: false } as const;
const room = { extensionSettings: {}, chat: [], chatMetadata: {}, getRequestHeaders: () => ({ 'X-CSRF-Token': 'tavern-only', 'Content-Type': 'application/json' }) };
let engine: typeof import('./engine');
beforeEach(async () => {
  room.extensionSettings = {};
  vi.stubGlobal('document', { addEventListener: vi.fn(), querySelectorAll: () => [], getElementById: () => null });
  vi.stubGlobal('window', { location: { origin: 'https://tavern.invalid' }, addEventListener: vi.fn(), SillyTavern: { getContext: () => room } });
  settings().illust = { ...defaultIllustConfig(), enabled: true, naiApiUrl: api, naiApiKey: token, naiModel: 'nai-diffusion-5-full' };
  engine = await import('./engine');
  engine.naiQuotaSnap.value = null;
  engine.naiLastSpend.value = null;
}, 15000);
afterEach(() => { vi.unstubAllGlobals(); resetIllustGatesForTest(); });

it.each(['auto','server','direct'] as const)('uses the selected route for actual V5 generation and both quota checks (%s)', async mode => {
  settings().illust!.naiTransport = mode;
  const f = vi.fn(async (url: string, init: RequestInit) => {
    const direct = mode === 'direct';
    expect(url.startsWith('/proxy/')).toBe(!direct);
    const headers = new Headers(init.headers);
    expect(headers.get('Authorization')).toBe('Bearer ' + token);
    if (init.method === 'GET') return Response.json({ trainingStepsLeft: {fixedTrainingStepsLeft: 100} });
    expect(url).toBe(direct ? image : postUrl);
    expect(headers.get('X-CSRF-Token')).toBe(direct ? null : 'tavern-only');
    expect(JSON.parse(String(init.body)).parameters.params_version).toBe(4);
    return new Response(new Uint8Array(zip));
  });
  vi.stubGlobal('fetch', f);
  expect((await engine.generateRawIllustration(sample)).imageUrl).toMatch(/^data:image\/png;base64,iVBOR/);
  expect(f.mock.calls.map(x => x[1].method)).toEqual(['GET','POST','GET']);
  expect(f.mock.calls.map(x => x[0])).toEqual([api + '/user/subscription', image, api + '/user/subscription']
    .map(url => mode === 'direct' ? url : '/proxy/' + encodeURIComponent(url)));
});

it('rebuilds direct headers after an explicit disabled-proxy response', async () => {
  const f = vi.fn(async (url: string, init: RequestInit) => {
    if (url.startsWith('/proxy/')) return new Response('CORS proxy is disabled.', {status: 404});
    if (init.method === 'GET') return Response.json({});
    return new Response(new Uint8Array(zip));
  });
  vi.stubGlobal('fetch',f);
  await engine.generateRawIllustration(sample);
  const posts = f.mock.calls.filter(x => x[1].method === 'POST');
  expect(posts.map(x => x[0])).toEqual([postUrl, image]);
  expect(new Headers(posts[0][1].headers).get('X-CSRF-Token')).toBe('tavern-only');
  expect(new Headers(posts[1][1].headers).has('X-CSRF-Token')).toBe(false);
});

it('does not switch routes or repeat billed work after a malformed ZIP', async () => {
  const f = vi.fn(async (_url: string, init: RequestInit) => init.method === 'GET' ? Response.json({}) : new Response('invalid'));
  vi.stubGlobal('fetch', f);
  await expect(engine.generateRawIllustration(sample)).rejects.toThrow(/酒馆.*ZIP.*未自动重发/);
  expect(f.mock.calls.filter(x => x[1].method === 'POST').map(x => x[0])).toEqual([postUrl]);
});

it('keeps standard official generation with a key already saved in the tavern', async () => {
  settings().illust = { ...defaultIllustConfig(), enabled: true, naiTransport: 'server' };
  const f = vi.fn(async (url: string) => url === '/api/novelai/status' ? Response.json({}) : new Response('iVBORw0KGgo='));
  vi.stubGlobal('fetch', f);
  await engine.generateRawIllustration(sample);
  expect(f.mock.calls.map(x => x[0])).toEqual(['/api/novelai/status', '/api/novelai/generate-image', '/api/novelai/status']);
});

it('does not submit a generation twice on network loss or a proxy gateway timeout', async () => {
  for (const error of ['network', 'gateway']) {
    resetIllustGatesForTest();
    const f = vi.fn(async (_url: string, init: RequestInit) => {
      if (init.method === 'GET') return Response.json({});
      if (error === 'network') throw new TypeError('offline');
      return new Response('timeout', { status: 504 });
    });
    vi.stubGlobal('fetch', f);
    await expect(engine.generateRawIllustration(sample)).rejects.toThrow(/酒馆.*未自动重发/);
    expect(f.mock.calls.filter(x => x[1].method === 'POST').map(x => x[0])).toEqual([postUrl]);
  }
});

it('encodes Vibe via the server without forwarding a tavern key to a third party', async () => {
  const { encodeVibeViaNovelAI } = await import('./vibeRuntime');
  const f = vi.fn().mockResolvedValueOnce(new Response(new Uint8Array(120)));
  vi.stubGlobal('fetch', f);
  await encodeVibeViaNovelAI({ ...engine.getIllustConfig(), naiApiUrl: image, naiTransport: 'server' }, 'QUJD', 'nai-diffusion-4-5-full');
  expect(f).toHaveBeenCalledTimes(1);
  const [url, init] = f.mock.calls[0];
  expect(url).toBe('/proxy/' + encodeURIComponent(api + '/ai/encode-vibe'));
  expect(init.headers.Authorization).toBe('Bearer ' + token);
  expect(JSON.parse(init.body).image).toBe('QUJD');
});
