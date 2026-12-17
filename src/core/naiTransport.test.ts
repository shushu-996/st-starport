import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildNaiEndpointUrl, resolveIllustConfig } from './illust';
import { resetIllustGatesForTest, runWithIllustRateLimit } from './illustRateLimit';
import { applyPreciseRefsToNaiParameters } from './naiPreciseRef';
import { NaiImageUnconfirmed, naiGenerationBody, naiNativeGeneration, naiReady, requestNai, requestNaiImage, requestNativeNai } from './naiTransport';

const endpoint = 'https://nai.example.org/v1/ai/generate-image';
const proxy = '/proxy/' + encodeURIComponent(endpoint);
const cfg = resolveIllustConfig({ naiMode: 'direct', naiApiKey: 'demo-key', naiApiUrl: endpoint });
const disabled = () => new Response('CORS proxy is disabled. Enable it in config.yaml or use the --corsProxy flag.', { status: 404 });
const ok = () => new Response(new Uint8Array([80, 75, 3, 4]));
const send = () => requestNai(cfg, '生图', endpoint, () => '{}');
afterEach(() => { vi.unstubAllGlobals(); resetIllustGatesForTest(); });

describe('NAI 发送方式', () => {
  it('defaults legacy endpoints to auto, keeps a global choice when switching endpoints', () => {
    expect(cfg.naiTransport).toBe('auto');
    const server = resolveIllustConfig({ ...cfg, naiTransport: 'server', naiMode: 'direct' });
    expect(server.naiTransport).toBe('server');
    expect(naiNativeGeneration(server, false)).toBe(false);
    const native = resolveIllustConfig({});
    expect(naiReady(native)).toBe(true);
    expect(naiNativeGeneration(native, false)).toBe(true);
    expect(naiNativeGeneration(native, true)).toBe(false);
    expect(naiReady({ ...native, naiTransport: 'direct' })).toBe(false);
    expect(naiReady({ ...server, naiApiKey: '' })).toBe(false);
    expect(naiNativeGeneration({ ...native, naiApiKey: 'a', naiTransport: 'direct' }, false)).toBe(false);
    expect(buildNaiEndpointUrl(endpoint, 'encode-vibe')).toBe('https://nai.example.org/v1/ai/encode-vibe');
  });

  it.each([2, 8, 16])('keeps V5 parameters and %i reference entries in a single server request', async count => {
    const fetcher = vi.fn().mockResolvedValue(ok());
    vi.stubGlobal('fetch', fetcher);
    const model = 'nai-diffusion-5-full';
    const parameters = { params_version: 4, seed: 12, v4_prompt: { use_coords: true } };
    const { pngBase64s } = applyPreciseRefsToNaiParameters(parameters, {
      model, refType: 'character', preferSameOutfit: true, strength: 3.25,
      preparedRefs: Array.from({ length: count }, (_, i) => ({ name: String(i), pngBase64: btoa('sample-' + i) })),
    });
    const payload = { parameters, action: 'generate', model, input: 'test' };
    const { response, route } = await requestNai(cfg, '生图', endpoint,
      direct => naiGenerationBody(direct, payload, pngBase64s, cfg.naiApiKey));
    expect(route).toBe('proxy');
    expect(Array.from(new Uint8Array(await response.arrayBuffer()))).toEqual([80,75,3,4]);
    expect(fetcher).toHaveBeenCalledTimes(1);
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toBe(proxy);
    expect(init.headers).toEqual({ Authorization: 'Bearer demo-key', 'Content-Type': 'application/json' });
    const p = JSON.parse(init.body).parameters;
    expect(p.director_reference_images).toEqual(pngBase64s);
    expect(p.director_reference_images).toHaveLength(count);
    expect(p.director_reference_images_cached).toBeUndefined();
    expect(p.director_reference_strength_values).toEqual(Array(count).fill(3.25));
    expect(p.director_reference_secondary_strength_values).toEqual(Array(count).fill(0));
    expect(p.director_reference_descriptions[0].caption.base_caption).toBe('character_mainoutfit');
    expect(p).toMatchObject({ params_version: 4, seed: 12, v4_prompt: { use_coords: true } });
    expect(parameters).toHaveProperty('director_reference_images_cached');
  });

  it('rebuilds original multipart silently on explicit proxy refusal', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(disabled()).mockResolvedValueOnce(ok());
    vi.stubGlobal('fetch', fetcher);
    const model = 'nai-diffusion-5-curated';
    const parameters = {};
    const { pngBase64s } = applyPreciseRefsToNaiParameters(parameters, {
      model, refType: 'costume', preparedRefs: [{name: 'a', pngBase64: 'QUJD'}, {name: 'b', pngBase64: 'REVG'}],
    });
    const sent = await requestNai(cfg, '生图', endpoint, direct =>
      naiGenerationBody(direct, { parameters, input: 'test', action: 'generate', model }, pngBase64s, cfg.naiApiKey),
    );
    expect(sent.route).toBe('direct');
    expect(fetcher.mock.calls.map(x => x[0])).toEqual([proxy, endpoint]);
    const init = fetcher.mock.calls[1][1];
    expect(init.headers['Content-Type']).toBeUndefined();
    expect(init.body).toBeInstanceOf(FormData);
    expect(await init.body.get('director_ref_1').text()).toBe('DEF');
    const req = JSON.parse(await init.body.get('request').text());
    expect(req.parameters.director_reference_images_cached[0].data).toBe('director_ref_0');
  });

  it.each(['生图','Vibe 编码','额度查询'] as const)('respects both forced routes for %s', async op => {
    const f = vi.fn().mockResolvedValueOnce(disabled()).mockResolvedValueOnce(ok());
    vi.stubGlobal('fetch', f);
    const body = () => op === '额度查询' ? undefined : '{}';
    await expect(requestNai({ ...cfg, naiTransport: 'server' }, op, endpoint, body)).rejects.toThrow('NAI 发送方式');
    await requestNai({ ...cfg, naiTransport: 'direct' }, op, endpoint, body);
    expect(f.mock.calls.map(x => x[0])).toEqual([proxy, endpoint]);
    expect(f.mock.calls[1][1].method).toBe(op === '额度查询' ? 'GET' : 'POST');
  });

  it.each([401, 402, 403, 404, 408, 422, 500, 502, 504])('does not resubmit after HTTP %i or expose upstream secrets', async status => {
    const f = vi.fn().mockImplementation(() => Promise.resolve(new Response('demo-key', { status })));
    vi.stubGlobal('fetch', f);
    const result = runWithIllustRateLimit('nai', send, { retryOnlyRateLimit: true, sleep: async () => {} });
    await expect(result).rejects.toMatchObject({status});
    await expect(result).rejects.not.toThrow(/HTTP|浏览器直连|通用代理|enableCorsProxy/);
    await expect(result).rejects.not.toThrow('demo-key');
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('does not resend on abort, missing key or an ambiguous network failure', async () => {
    const f = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', f);
    await expect(requestNai(cfg, '生图', endpoint, () => '{}', AbortSignal.abort())).rejects.toMatchObject({ name: 'AbortError' });
    await expect(requestNai({ ...cfg, naiApiKey: '' }, '生图', endpoint, () => '{}')).rejects.toThrow('密钥');
    await expect(send()).rejects.toBeInstanceOf(NaiImageUnconfirmed);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('retains 429 backoff on the same route', async () => {
    const f = vi.fn().mockResolvedValueOnce(new Response('', { status: 429 })).mockResolvedValueOnce(ok());
    vi.stubGlobal('fetch', f);
    let time = 0;
    await runWithIllustRateLimit('nai', send, {
      retryOnlyRateLimit: true, now: () => time, sleep: async ms => { time += ms; },
    });
    expect(f.mock.calls.map(x => x[0])).toEqual([proxy, proxy]);
    expect(time).toBeGreaterThanOrEqual(4500);
  });

  it('keeps switching details out of the player message when delivery is uncertain', async () => {
    const f = vi.fn().mockResolvedValueOnce(new Response('', { status: 413 })).mockRejectedValueOnce(new TypeError());
    vi.stubGlobal('fetch', f);
    const result = send();
    await expect(result).rejects.toBeInstanceOf(NaiImageUnconfirmed);
    await expect(result).rejects.toThrow('请先查看生图记录');
    await expect(result).rejects.not.toThrow(/413|直连|跨域|HTTP|已改用|成功/);
    expect(f).toHaveBeenCalledTimes(2);
  });

  it('does not auto-send a VPS internal address to the browser', async () => {
    const f = vi.fn().mockResolvedValueOnce(disabled());
    vi.stubGlobal('fetch', f);
    await expect(requestNai(cfg, '生图', 'http://localhost:8080/ai/generate-image', () => '{}')).rejects.toThrow('NAI 发送方式');
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('limits temporary bypass to the same page, endpoint and key and expires it after ten minutes', async () => {
    const owner = {};
    const f = vi.fn(async () => new Response('<html>not an image</html>'));
    vi.stubGlobal('fetch', f);
    const draw = (account:object, url = endpoint) => requestNaiImage(account,cfg,url,()=> '{}');
    const local = 'http://localhost:8800/ai/generate-image';
    const now = vi.spyOn(Date,'now').mockReturnValue(100);
    try {
      await expect(draw(owner)).rejects.toBeInstanceOf(NaiImageUnconfirmed);
      await expect(draw({})).rejects.toBeInstanceOf(NaiImageUnconfirmed);
      await expect(draw(owner)).rejects.toBeInstanceOf(NaiImageUnconfirmed);
      now.mockReturnValue(600101);
      await expect(draw(owner)).rejects.toBeInstanceOf(NaiImageUnconfirmed);
      await expect(draw(owner,local)).rejects.toBeInstanceOf(NaiImageUnconfirmed);
      await expect(draw(owner,local)).rejects.toBeInstanceOf(NaiImageUnconfirmed);
      const localProxy = '/proxy/' + encodeURIComponent(local);
      expect(vi.mocked(fetch).mock.calls.map(([url])=>url)).toEqual([proxy,proxy,endpoint,proxy,localProxy,localProxy]);
    } finally { now.mockRestore(); }
  });

  it('keeps the native response path separate from the generic proxy', async () => {
    const f = vi.fn().mockResolvedValueOnce(new Response('iVBOR'));
    vi.stubGlobal('fetch', f);
    const res = await requestNativeNai('生图', '/api/novelai/generate-image', {method:'POST', body:'{}'});
    expect(f.mock.calls[0][0]).toBe('/api/novelai/generate-image');
    expect(await res.text()).toBe('iVBOR');
  });
});

it('recognizes the patched build across installation methods and distinguishes missing metadata',async()=>{
  const {detectLukerNai,naiHostCheck,lukerNaiV5}=await import('./naiTransport');
  const old=naiHostCheck.peek(),supported=lukerNaiV5.peek();
  const fetcher=vi.fn();
  vi.stubGlobal('fetch',fetcher);
  try {
    for (const deploymentKind of ['docker','git','packaged','npm']) {
      fetcher.mockResolvedValueOnce(Response.json({deploymentKind,lukerVersion:'2.11.0-beta.1',gitRevision:'f75d9d38b'}));
      await detectLukerNai();
      expect(lukerNaiV5.peek()).toBe(true);
      expect(naiHostCheck.peek()).toMatchObject({state:'luker',revision:'f75d9d38b'});
    }
    fetcher.mockResolvedValueOnce(Response.json({lukerVersion:'2.11.0-beta.1.dev.20261217.24.gf75d9d3'}));
    await detectLukerNai();
    expect(lukerNaiV5.peek()).toBe(true);
    fetcher.mockResolvedValueOnce(Response.json({lukerVersion:'2.11.0-beta.1'}));
    await detectLukerNai();
    expect(lukerNaiV5.peek()).toBe(false);
    fetcher.mockRejectedValueOnce(new Error('offline'));
    await detectLukerNai();
    expect(naiHostCheck.peek().state).toBe('failed');
    expect(fetcher.mock.calls.every(([url])=>url==='/version')).toBe(true);
  } finally {naiHostCheck.value=old;lukerNaiV5.value=supported;}
});

it('prefers the installed Luker protocol over stale Docker revisions without sending a generation',async()=>{
  const api=await import('./naiTransport');
  const caps=await import('./lukerNaiCapabilities');
  const old=api.naiHostCheck.peek(), supported=api.lukerNaiV5.peek();
  const probe=vi.spyOn(caps,'readLukerNaiProtocol');
  const fetcher=vi.fn();
  vi.stubGlobal('fetch',fetcher);
  try {
    for (const [revision,full] of [['25f208909',true],['f75d9d38b',false]] as const) {
      fetcher.mockResolvedValueOnce(Response.json({lukerVersion:'2.11.0-beta.1',gitRevision:revision}));
      probe.mockResolvedValueOnce(caps.classifyLukerNai(({model})=>model.includes('4-5')
        ? {supportsStyleReference:true,maxStyleReferences:full?16:4}
        : {supportsCharacterReference:full,supportsStyleReference:full,sharedPreciseReferenceSlots:full,maxPreciseReferences:full?16:0}));
      const checking=api.detectLukerNai();
      await api.waitForLukerCheck();
      expect(api.lukerNaiV5.peek()).toBe(full);
      expect(api.lukerCachedVibeOnly()).toBe(!full);
      await checking;
    }
    expect(caps.classifyLukerNai(()=>({}))).toBe('unknown');
    expect(fetcher.mock.calls.map(([url])=>url)).toEqual(['/version','/version']);
  } finally {probe.mockRestore();api.naiHostCheck.value=old;api.lukerNaiV5.value=supported;}
});
