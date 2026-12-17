import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { buildZipArchive, defaultIllustConfig } from '../../core/illust';
import { resetIllustGatesForTest } from '../../core/illustRateLimit';
import { settings } from '../../st/st';

const api = 'https://relay.example.org/v1';
const image = api + '/ai/generate-image';
const postUrl = '/proxy/' + encodeURIComponent(image);
const token = 'test-only';
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const bytes = Uint8Array.from(atob(png), c=>c.charCodeAt(0));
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

it('rebuilds direct headers silently after an explicit disabled-proxy response', async () => {
  const info = vi.fn();
  window.toastr = {info,warning:info,error:info};
  const f = vi.fn(async (url: string, init: RequestInit) => {
    if (url.startsWith('/proxy/')) return new Response('CORS proxy is disabled.', {status: 404});
    if (init.method === 'GET') return Response.json({});
    return new Response(new Uint8Array(zip));
  });
  vi.stubGlobal('fetch',f);
  await engine.generateRawIllustration(sample);
  const posts = f.mock.calls.filter(x => x[1].method === 'POST');
  expect(posts.map(x => x[0])).toEqual([postUrl, image]);
  expect(info).not.toHaveBeenCalled();
  expect(new Headers(posts[0][1].headers).get('X-CSRF-Token')).toBe('tavern-only');
  expect(new Headers(posts[1][1].headers).has('X-CSRF-Token')).toBe(false);
});

it('does not switch routes or repeat billed work after a malformed ZIP', async () => {
  const f = vi.fn(async (_url: string, init: RequestInit) => init.method === 'GET' ? Response.json({}) : new Response('invalid'));
  vi.stubGlobal('fetch', f);
  await expect(engine.generateRawIllustration(sample)).rejects.toThrow(/暂未收到图片.*生图记录/);
  expect(f.mock.calls.filter(x => x[1].method === 'POST').map(x => x[0])).toEqual([postUrl]);
});

it.each(['png','json','base64'])('uses an image returned without a ZIP (%s) without resending',async kind=>{
  const f=vi.fn(async (_url:string,init:RequestInit)=>{
    if(init.method==='GET') return Response.json({});
    if(kind==='json') return Response.json({data:[{b64_json:png}]});
    return new Response(kind==='png'?new Uint8Array(bytes):png);
  });
  vi.stubGlobal('fetch',f);
  expect((await engine.generateRawIllustration(sample)).imageUrl).toBe('data:image/png;base64,'+png);
  expect(f.mock.calls.filter(x=>x[1].method==='POST').map(x=>x[0])).toEqual([postUrl]);
});

it('does not resend a billed job, but uses direct for the next auto job only on the affected connection',async()=>{
  const f=vi.fn(async (url:string,init:RequestInit)=>{
    if(init.method==='GET')return Response.json({});
    return url===postUrl ? new Response('<html>login</html>') : new Response(new Uint8Array(zip));
  });
  vi.stubGlobal('fetch',f);
  const draw=()=>{resetIllustGatesForTest();return engine.generateRawIllustration(sample);};
  const posts=()=>f.mock.calls.filter(x=>x[1].method==='POST').map(x=>x[0]);
  await expect(draw()).rejects.toThrow('暂未收到图片');
  expect(posts()).toEqual([postUrl]);
  settings().illust!.naiTransport='server';
  await expect(draw()).rejects.toThrow('暂未收到图片');
  settings().illust!.naiTransport='auto';
  expect((await draw()).imageUrl).toBe('data:image/png;base64,'+png);
  settings().illust!.naiApiKey='other';
  await expect(draw()).rejects.toThrow('暂未收到图片');
  expect(posts()).toEqual([postUrl,postUrl,image,postUrl]);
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
    await expect(engine.generateRawIllustration(sample)).rejects.toThrow(/暂未收到图片.*生图记录/);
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

function libraryAccount() {
  const profile = { id:'nai:alpha', name:'A', url:api, secretId:'dedicated', updatedAt:1 };
  Object.assign(room.extensionSettings, { starmap_api_connections_v5:{ naiProfiles:[profile],profiles:{},legacyIds:{} } });
  Object.assign(settings().illust!, { naiApiRef:'vault:nai:alpha', naiApiKey:'old-key-should-never-be-used' });
  const fetcher = vi.fn(async (path:string, init:RequestInit) => {
    if (path === '/api/secrets/settings') return Response.json({allowKeysExposure:false});
    if (path === '/api/secrets/read') return Response.json({api_key_novel:[{id:'dedicated',active:false},{id:'other',active:true}]});
    if (path === '/api/novelai/generate-image') return new Response('iVBORw0KGgo=');
    if (path.endsWith('subscription')) return Response.json({trainingStepsLeft:{fixedTrainingStepsLeft:100}});
    if (path.endsWith('encode-vibe')) return new Response(new Uint8Array(120));
    if (path===postUrl) return new Response(new Uint8Array(zip));
    throw new Error('Unexpected route: '+path);
  });
  vi.stubGlobal('fetch',fetcher);
  vi.stubGlobal('Luker',{});
  return {profile,fetcher};
}

it('uses the exact saved secret ID for standard Luker requests and never queries another account', async()=>{
  const {fetcher}=libraryAccount();
  settings().illust!.naiModel='nai-diffusion-4-5-full';
  const result=await engine.generateRawIllustration(sample);
  expect(result.imageUrl).toMatch(/^data:image\/png/);
  const sent=fetcher.mock.calls.filter(([url])=>!url.startsWith('/api/secrets/'));
  expect(sent.map(c=>c[0])).toEqual(['/api/novelai/generate-image']);
  expect(JSON.parse(String(sent[0][1].body))).toMatchObject({secret_id:'dedicated',novel_url:api});
  expect(fetcher.mock.calls.some(c=>c[0].endsWith('/write'))).toBe(false);
  expect(JSON.stringify(fetcher.mock.calls)).not.toContain('old-key-should-never-be-used');
});

it('stops before generation without readable V5 credentials, then uses the page key for all three operations',async()=>{
  const {fetcher}=libraryAccount();
  const {rememberSharedKey,sharedEntry}=await import('../studio/sharedApi');
  const {encodeVibeViaNovelAI}=await import('./vibeRuntime');
  await expect(engine.generateRawIllustration(sample)).rejects.toThrow('补填');
  expect(fetcher.mock.calls.every(c=>c[0].startsWith('/api/secrets/'))).toBe(true);
  const entry=sharedEntry('vault:nai:alpha','nai')!;
  rememberSharedKey(entry,'page-supplied-only','nai');
  resetIllustGatesForTest();
  await engine.generateRawIllustration(sample);
  resetIllustGatesForTest();
  await encodeVibeViaNovelAI(engine.getIllustConfig(),'QUJD','nai-diffusion-4-5-full');
  const sent=fetcher.mock.calls.filter(([url])=>!url.startsWith('/api/secrets/'));
  expect(sent.map(c=>decodeURIComponent(c[0]).replace('/proxy/','').replace(api,'')))
    .toEqual(['/user/subscription','/ai/generate-image','/user/subscription','/ai/encode-vibe']);
  for (const [,init] of sent) expect(new Headers(init.headers).get('Authorization')).toBe('Bearer page-supplied-only');
  expect(engine.getIllustConfig().naiApiKey).toBe('');
  expect(JSON.stringify(room.extensionSettings)).not.toContain('page-supplied-only');
});

it('does not switch to native credentials when the selected NAI entry disappears',async()=>{
  const {profile,fetcher}=libraryAccount();
  profile.id='different';
  await expect(engine.generateRawIllustration(sample)).rejects.toThrow('已删除');
  expect(fetcher).not.toHaveBeenCalled();
});

it('keeps a reference in a reusable image preset and lets independent settings unlink it',async()=>{
  libraryAccount();
  Object.assign(room,{saveSettingsDebounced:vi.fn(),saveSettings:vi.fn()});
  const {rememberSharedKey,sharedEntry}=await import('../studio/sharedApi');
  rememberSharedKey(sharedEntry('vault:nai:alpha','nai')!,'private-page','nai');
  const preset=engine.saveCurrentAsIllustProfile('NAI sample');
  expect(preset.naiApiRef).toBe('vault:nai:alpha');
  expect(preset).not.toHaveProperty('naiApiKey');
  engine.updateIllustConfig({naiApiUrl:'https://other.example',naiApiKey:'standalone'});
  expect(engine.getIllustConfig().naiApiRef).toBeFalsy();
  engine.applyIllustProfile(preset.id,true);
  expect(engine.getIllustConfig()).toMatchObject({naiApiUrl:api,naiApiKey:'',naiApiRef:'vault:nai:alpha'});
  expect(JSON.stringify(room.extensionSettings)).not.toContain('private-page');
});

it('checks HTTP auth without credentials before proxying and queries via the public endpoint without login prompts', async()=>{
  vi.stubGlobal('location', {origin:'https://tavern.invalid'});
  const f=vi.fn(async (path:string, init:RequestInit)=>{
    if (path==='/') return new Response(null,{status:401,headers:{'WWW-Authenticate':'Basic realm="Luker"'}});
    return Response.json({trainingStepsLeft:{fixedTrainingStepsLeft:57}});
  });
  vi.stubGlobal('fetch', f);
  const result=await engine.refreshNaiSubscriptionQuota();
  expect(result?.totalAnlas).toBe(57);
  expect(engine.naiQuotaSnap.value?.routeLabel).toBe('浏览器直连');
  expect(f.mock.calls.map(c=>c[0])).toEqual(['/',api+'/user/subscription']);
  expect(f.mock.calls[0][1]).toMatchObject({method:'HEAD', credentials:'omit'});
  expect(f.mock.calls[0][1].headers).toBeUndefined();
  expect(f.mock.calls[1][1].credentials).toBe('omit');
  expect(new Headers(f.mock.calls[1][1].headers).get('Authorization')).toBe('Bearer '+token);
  settings().illust!.naiTransport='server';
  expect(await engine.refreshNaiSubscriptionQuota()).toBeNull();
  expect(engine.naiQuotaError.value).toContain('NAI 发送方式');
  expect(engine.naiQuotaError.value).toContain('酒馆登录检查');
  await expect(engine.generateRawIllustration(sample)).rejects.toThrow('未发送');
  expect(f).toHaveBeenCalledTimes(2);
});

it('does not announce switching or success after HTTP login plus a dropped image response', async()=>{
  const notice=vi.fn();
  window.toastr={info:notice,success:notice};
  vi.stubGlobal('location',{origin:'https://tavern.invalid'});
  const f=vi.fn(async(path:string)=>{
    if(path==='/') return new Response(null,{status:401,headers:{'WWW-Authenticate':'Basic realm="Luker"'}});
    if(path.endsWith('/user/subscription')) return Response.json({});
    throw new TypeError('Failed to fetch');
  });
  vi.stubGlobal('fetch',f);
  const result=engine.generateRawIllustration(sample);
  await expect(result).rejects.toThrow('暂未收到图片');
  await expect(result).rejects.not.toThrow(/HTTP|代理|直连|跨域|成功/);
  expect(f.mock.calls.map(([url])=>url)).toEqual(['/',api+'/user/subscription',image]);
  expect(notice).not.toHaveBeenCalled();
});

it('silently encodes Vibe when the proxy is disabled',async()=>{
  const info=vi.fn();
  window.toastr={info};
  const {encodeVibeViaNovelAI}=await import('./vibeRuntime');
  const f=vi.fn().mockResolvedValueOnce(new Response('CORS proxy is disabled.',{status:404}))
    .mockResolvedValueOnce(new Response(new Uint8Array(120)));
  vi.stubGlobal('fetch',f);
  await encodeVibeViaNovelAI(engine.getIllustConfig(),'QUJD','nai-diffusion-4-5-full');
  expect(f).toHaveBeenCalledTimes(2);
  expect(info).not.toHaveBeenCalled();
});

it('checks the pinned official account against the active ID and uses native status even without exposing the key',async()=>{
  settings().illust={...defaultIllustConfig(),naiApiRef:'vault:nai:host:active',naiModel:'nai-diffusion-5-full'};
  const f=vi.fn(async(path:string,init:RequestInit)=>{
    if(path.endsWith('/settings')) return Response.json({allowKeysExposure:false});
    if(path.endsWith('/read')) return Response.json({api_key_novel:[{active:true,id:'active'}]});
    return Response.json({trainingStepsLeft:{purchasedTrainingSteps:73}});
  });
  vi.stubGlobal('fetch',f);
  expect((await engine.refreshNaiSubscriptionQuota())?.totalAnlas).toBe(73);
  expect(engine.naiQuotaSnap.value?.routeLabel).toBe('酒馆原生代发');
  expect(f.mock.calls.map(c=>c[0])).toEqual(['/api/secrets/settings','/api/secrets/read','/api/novelai/status']);
  expect(new Headers(f.mock.calls[2][1].headers).has('Authorization')).toBe(false);
  expect(engine.naiQuotaError.value).toBe('');
});

it('reports an unsupported subscription reply in the panel and allows another manual query',async()=>{
  const f=vi.fn().mockResolvedValueOnce(Response.json({error:true}))
    .mockResolvedValueOnce(Response.json({trainingStepsLeft:{fixedTrainingStepsLeft:9}}));
  vi.stubGlobal('fetch',f);
  expect(await engine.refreshNaiSubscriptionQuota()).toBeNull();
  expect(engine.naiQuotaError.value).toContain('未返回额度');
  expect(engine.naiQuotaLoading.value).toBe(false);
  expect((await engine.refreshNaiSubscriptionQuota())?.totalAnlas).toBe(9);
  expect(engine.naiQuotaError.value).toBe('');
});

it.each(['independent','library','override','masked','different','direct'])('routes official quota safely: %s',async kind=>{
  const official='https://image.novelai.net';
  const key='pst-example-123';
  if (kind==='library') {
    libraryAccount().profile.url=official;
  } else {
    settings().illust={...defaultIllustConfig(),naiApiKey:key,naiTransport:kind==='direct'?'direct':'auto'};
  }
  if (kind==='override') {
    settings().illust!.naiApiRef='vault:nai:host:active';
    const {rememberSharedKey,sharedEntry}=await import('../studio/sharedApi');
    rememberSharedKey(sharedEntry('vault:nai:host:active','nai')!,key,'nai');
  }
  vi.stubGlobal('location',{origin:'https://tavern.invalid'});
  const f=vi.fn(async(path:string,init:RequestInit)=>{
    if(path==='/') return new Response(null,{status:401});
    if(path.endsWith('/settings')) return Response.json({allowKeysExposure:true});
    if(path.endsWith('/find')) return Response.json({value:key});
    if(path.endsWith('/read')) return Response.json({api_key_novel:[{active:true,id:'active',
      value:kind==='masked'?'*******123':['different','override'].includes(kind)?'pst-another-123':key}]});
    return Response.json({trainingStepsLeft:{fixedTrainingStepsLeft:42}});
  });
  vi.stubGlobal('fetch',f);
  expect((await engine.refreshNaiSubscriptionQuota())?.totalAnlas).toBe(42);
  const native=kind==='library'||kind==='independent';
  const calls=f.mock.calls.filter(([path])=>!path.startsWith('/api/secrets/'));
  expect(calls.map(([path])=>path)).toEqual(native?['/api/novelai/status']:
    [...(kind==='direct'?[]:['/']),official+'/user/subscription']);
  expect(new Headers(calls.at(-1)![1].headers).get('Authorization')).toBe(native?null:'Bearer '+key);
  if(native) expect(JSON.stringify(f.mock.calls)).not.toContain(key);
  if(kind==='direct') expect(f).toHaveBeenCalledTimes(1);
});

it('runs V5, quota and Vibe through Astra, retaining explicit direct mode', async () => {
  vi.stubGlobal('__ASTRA_HOST__', {isAstraHost:true,hasCapability:()=>true});
  settings().illust!.naiTransport = 'auto';
  const f = vi.fn(async (url:string,init:RequestInit)=>{
    expect(url).toBe('/api/astra/relay/novelai');
    const req = JSON.parse(String(init.body));
    expect(req.apiKey).toBe(token);
    if (req.action === 'subscription') return Response.json({ trainingStepsLeft:{fixedTrainingStepsLeft:100} });
    if (req.action === 'encode-vibe') return Response.json({b64_vibe:btoa('x'.repeat(105))});
    expect(req.payload.parameters.params_version).toBe(4);
    return Response.json({data:[{b64_json:btoa(String.fromCharCode(...bytes)),mime_type:'image/png'}]});
  });
  vi.stubGlobal('fetch', f);
  expect((await engine.generateRawIllustration(sample)).imageUrl).toMatch(/^data:image\/png;base64,iVBOR/);
  const { encodeVibeViaNovelAI } = await import('./vibeRuntime');
  expect(await encodeVibeViaNovelAI(engine.getIllustConfig(),'abcd','nai-diffusion-4-5-full')).toBe(btoa('x'.repeat(105)));
  expect(engine.naiQuotaSnap.value?.routeLabel).toBe('Astra 代发');
  expect(f.mock.calls.map(c=>JSON.parse(String(c[1].body)).action)).toEqual(['subscription',undefined,'subscription','encode-vibe']);
  settings().illust!.naiTransport = 'direct';
  const direct = vi.fn(async (_url:string, init:RequestInit)=>init.method === 'GET'? Response.json({}) : new Response(new Uint8Array(zip)));
  vi.stubGlobal('fetch', direct);
  await engine.generateRawIllustration(sample);
  expect(direct.mock.calls.some(call=>call[0]===image)).toBe(true);
});

it('keeps Astra on the server after an unreadable proxy response and hides relay error details', async () => {
  const {requestNaiImage}=await import('../../core/naiTransport');
  const owner = room.extensionSettings;
  const cfg = engine.getIllustConfig();
  const draw = () => requestNaiImage(owner, cfg, image, () => '{}');
  const f = vi.fn().mockResolvedValueOnce(new Response('<html></html>'))
    .mockResolvedValueOnce(new Response('private-site-details', {status:502}))
    .mockResolvedValueOnce(Response.json({data:[{b64_json:png}]}));
  vi.stubGlobal('fetch', f);
  await expect(draw()).rejects.toThrow('暂未收到图片');
  vi.stubGlobal('__ASTRA_HOST__', {isAstraHost:true,hasCapability:()=>true});
  await expect(draw()).rejects.toMatchObject({message:'暂未收到图片，请先查看生图记录。'});
  expect(await draw()).toMatchObject({route:'astra', base64:png});
  expect(f.mock.calls.map(call=>call[0])).toEqual([postUrl, '/api/astra/relay/novelai', '/api/astra/relay/novelai']);
});

it.each(['images','chat'] as const)('sends OpenAI %s images only through Astra', async protocol => {
  vi.stubGlobal('__ASTRA_HOST__', {isAstraHost:true,hasCapability:()=>true});
  Object.assign(settings().illust!, { backend:'openai', oaiApiKey:token, oaiApiUrl:api, oaiModel:'image-2', oaiProtocol:protocol });
  const b64 = btoa(String.fromCharCode(...bytes) + 'x'.repeat(512));
  const f = vi.fn(async (url:string, init:RequestInit) => {
    expect(url).toBe('/api/astra/relay/image');
    const req = JSON.parse(String(init.body));
    expect(req.apiUrl).toBe(api + (protocol === 'images' ? '/images/generations' : '/chat/completions'));
    expect(req.apiKey).toBe(token);
    expect(req.payload.model).toBe('image-2');
    return Response.json({data:[{b64_json:b64}]});
  });
  vi.stubGlobal('fetch', f);
  expect((await engine.generateRawIllustration(sample)).imageUrl).toContain(b64);
  expect(f).toHaveBeenCalledTimes(1);
});

it('packs a deduplicated NovelAI reference form for the host', async () => {
  const { astraRelay } = await import('../studio/astraRelay');
  const { naiGenerationBody } = await import('../../core/naiTransport');
  const body = naiGenerationBody(true,{model:'v5',input:'test',action:'generate',parameters:{
    director_reference_images_cached:[{data:''},{data:''}],
  }},['YWJj','YWJj'],'');
  const f = vi.fn(async (_url:string, _init:RequestInit) => Response.json({}));
  vi.stubGlobal('fetch', f);
  expect(body).toBeInstanceOf(FormData);
  await astraRelay('novelai',{apiUrl:image,payload:body as FormData,secretId:'nai-2'});
  const wire = JSON.parse(String(f.mock.calls[0][1].body));
  expect(wire.files).toHaveLength(2);
  expect(wire.files[0]).toEqual({name:'director_ref_0',type:'image/png',data:'YWJj'});
  expect(JSON.parse(atob(wire.files[1].data)).parameters.director_reference_images_cached)
    .toEqual([{data:'director_ref_0'},{data:'director_ref_0'}]);
});

it('routes V5 through the patched Luker host with its selected secret',async()=>{
  const {lukerNaiV5,supportsLukerV5}=await import('../../core/naiTransport');
  expect(supportsLukerV5({lukerVersion:'2.11.0-beta.1'})).toBe(false);
  expect(supportsLukerV5({lukerVersion:'2.11.0-beta.1',gitRevision:'42533a0'})).toBe(true);
  expect(supportsLukerV5({lukerVersion:'2.11.0'})).toBe(true);
  const {fetcher}=libraryAccount();
  lukerNaiV5.value=true;
  try {
    await engine.generateRawIllustration(sample);
    const requests=fetcher.mock.calls.filter(([url])=>!url.startsWith('/api/secrets/'));
    expect(requests.map(([url])=>url)).toEqual(['/api/novelai/generate-image']);
    expect(JSON.parse(String(requests[0][1].body))).toMatchObject({model:'nai-diffusion-5-full',secret_id:'dedicated'});
  } finally { lukerNaiV5.value=false; }
});

it('sends raw and previously encoded V4.5 styles through Luker with normalized strengths and no browser key', async()=>{
  const {lukerNaiV5}=await import('../../core/naiTransport');
  const {fetcher}=libraryAccount();
  const previous=fetcher.getMockImplementation()!;
  const model='nai-diffusion-4-5-full';
  const path='/user/images/_style_references/starport_123456789abc.png';
  fetcher.mockImplementation(async(url,init)=>{
    if(url==='/raw.json')return Response.json({image:png,encodings:{}});
    if(url==='/cached.json')return Response.json({image:'',encodings:{'v4-5full':{encoding:'cached',infoExtracted:1}}});
    if(url==='/api/novelai/import-vibe'){
      expect(JSON.parse(String(init.body)).content).toEqual({model,encoding:'cached'});
      return Response.json({models:[model],imagePath:path});
    }
    return previous(url,init);
  });
  const ids=['raw','cached'];
  settings().vibes=Object.fromEntries(ids.map(id=>[id,{id,name:id,dataPath:'/'+id+'.json',strength:0.8,hasImage:id==='raw',modelKeys:[],infoExtracted:id==='raw'?0.35:1,fingerprint:id,updatedAt:'2026-12-17'}]));
  Object.assign(settings().illust!,{naiModel:model,activeVibeIds:ids,naiNormalizeVibeStrength:true});
  lukerNaiV5.value=true;
  try {
    await engine.generateRawIllustration({...sample,useActiveStyle:true});
    const calls=fetcher.mock.calls.filter(([url])=>url==='/api/novelai/generate-image');
    expect(calls).toHaveLength(1);
    const body=JSON.parse(String(calls[0][1].body));
    expect(body.secret_id).toBe('dedicated');
    expect(body.references).toEqual([
      {role:'style',image:expect.stringMatching(/^iVBOR/),strength:0.5,informationExtracted:0.35},
      {role:'style',imagePath:path,strength:0.5,informationExtracted:1},
    ]);
    expect(atob(body.references[0].image)).toContain('StarportVibe\x000.35');
    expect(fetcher.mock.calls.some(([url])=>url.startsWith('/proxy/')||url.includes('encode-vibe'))).toBe(false);
  } finally {lukerNaiV5.value=false;}
});

it.each(['nai-diffusion-5-full','nai-diffusion-4-5-full'])('binds a legacy independent key for Luker %s without activating it',async model=>{
  const {lukerNaiV5}=await import('../../core/naiTransport');
  lukerNaiV5.value=true;
  const slots=[{id:'original',active:true}];
  Object.assign(settings().illust!,{naiModel:model,naiMode:'direct',naiTransport:'server'});
  const f=vi.fn(async(url:string,init:RequestInit)=>{
    if(url==='/api/secrets/read')return Response.json({api_key_novel:slots});
    if(url==='/api/secrets/write'){
      expect(JSON.parse(String(init.body))).toMatchObject({key:'api_key_novel',activate:false,value:token});
      slots.push({id:'independent',active:false});
      return Response.json({id:'independent'});
    }
    if(url==='/api/novelai/generate-image')return new Response(png);
    return Response.json({});
  });
  vi.stubGlobal('fetch',f);
  try{
    await engine.generateRawIllustration(sample);
    const imageCalls=f.mock.calls.filter(([path])=>path==='/api/novelai/generate-image');
    expect(imageCalls).toHaveLength(1);
    expect(JSON.parse(String(imageCalls[0][1].body))).toMatchObject({secret_id:'independent',model,novel_url:api});
    expect(f.mock.calls.filter(([path])=>path.endsWith('/write'))).toHaveLength(1);
    expect(slots[0].active).toBe(true);
  } finally {lukerNaiV5.value=false;}
});

it('uses an independent saved key for native Vibe and does not issue a browser encoding request',async()=>{
  const {lukerNaiV5}=await import('../../core/naiTransport');
  lukerNaiV5.value=true;
  const slots:{id:string;active:boolean}[]=[];
  Object.assign(settings().illust!,{naiModel:'nai-diffusion-4-5-full',naiMode:'direct',naiTransport:'auto',activeVibeIds:['independent']});
  settings().vibes={independent:{id:'independent',name:'test',dataPath:'/independent.json',strength:0.7,hasImage:true,modelKeys:[],fingerprint:'test',updatedAt:'2026-12-17'}};
  const f=vi.fn(async(url:string,init:RequestInit)=>{
    if(url==='/independent.json')return Response.json({image:png,encodings:{}});
    if(url==='/api/secrets/read')return Response.json({api_key_novel:slots});
    if(url==='/api/secrets/write'){
      slots.push({id:'slot',active:false});
      return Response.json({id:'slot'});
    }
    if(url==='/api/novelai/generate-image')return new Response(png);
    return Response.json({});
  });
  vi.stubGlobal('fetch',f);
  try{
    await engine.generateRawIllustration({...sample,useActiveStyle:true});
    const calls=f.mock.calls.filter(([url])=>url==='/api/novelai/generate-image');
    expect(calls).toHaveLength(1);
    expect(JSON.parse(String(calls[0][1].body))).toMatchObject({secret_id:'slot',references:[{role:'style',strength:0.7}]});
    expect(f.mock.calls.some(([url])=>url.includes('encode-vibe'))).toBe(false);
  } finally {lukerNaiV5.value=false;}
});

it('labels the successful quota route and reports both routes only if the fallback fails', async()=>{
  const ok=()=>Response.json({trainingStepsLeft:{fixedTrainingStepsLeft:5}});
  const disabled=()=>new Response('CORS proxy is disabled.',{status:404});
  const f=vi.fn().mockResolvedValueOnce(ok()).mockResolvedValueOnce(disabled()).mockResolvedValueOnce(ok())
    .mockResolvedValueOnce(disabled()).mockResolvedValueOnce(new Response('private response',{status:403}));
  vi.stubGlobal('fetch',f);
  settings().illust!.naiTransport='auto';
  expect((await engine.refreshNaiSubscriptionQuota())?.routeLabel).toBe('酒馆通用代理');
  expect((await engine.refreshNaiSubscriptionQuota())?.routeLabel).toBe('浏览器直连');
  expect(engine.naiQuotaError.value).toBe('');
  expect(await engine.refreshNaiSubscriptionQuota()).toBeNull();
  expect(engine.naiQuotaError.value).toContain('酒馆通用代理 → 浏览器直连 · HTTP 403');
  expect(engine.naiQuotaError.value).not.toMatch(/private response|test-only|relay.example/);
});

it('explains opaque native failures without claiming an invalid key or retrying with an unknown key',async()=>{
  settings().illust={...defaultIllustConfig(),naiTransport:'auto',naiApiKey:''};
  const f=vi.fn().mockResolvedValue(Response.json({error:true}));
  vi.stubGlobal('fetch',f);
  expect(await engine.refreshNaiSubscriptionQuota()).toBeNull();
  expect(engine.naiQuotaError.value).toContain('酒馆原生代发 · 酒馆只返回了失败标记');
  expect(f).toHaveBeenCalledTimes(1);
});

it('uses the old Luker V4.5 import path for a compatible cached Vibe without claiming V5 support',async()=>{
  const {naiHostCheck,lukerNaiV5}=await import('../../core/naiTransport');
  const {canImportCachedVibes}=await import('./lukerVibe');
  const old=naiHostCheck.peek();
  const {fetcher}=libraryAccount();
  const previous=fetcher.getMockImplementation()!;
  const model='nai-diffusion-4-5-full';
  const imagePath='/user/images/_style_references/starport_123456789abc.png';
  const data={image:'',encodings:{'v4-5full':{encoding:'cached',infoExtracted:1}}};
  fetcher.mockImplementation(async(url,init)=>{
    if(url==='/beta-cached.json')return Response.json(data);
    if(url==='/api/novelai/import-vibe')return Response.json({models:[model],imagePath});
    return previous(url,init);
  });
  settings().vibes={beta:{id:'beta',name:'test',dataPath:'/beta-cached.json',strength:0.7,hasImage:false,modelKeys:['v4-5full'],infoExtracted:1,fingerprint:'beta',updatedAt:'2026-12-18'}};
  Object.assign(settings().illust!,{naiModel:model,naiTransport:'server',activeVibeIds:['beta']});
  naiHostCheck.value={state:'luker',version:'2.11.0-beta.1',revision:'25f208909'};
  try {
    expect(lukerNaiV5.peek()).toBe(false);
    await engine.generateRawIllustration({...sample,useActiveStyle:true});
    expect(fetcher.mock.calls.filter(([u])=>u.startsWith('/api/novelai/')).map(([u])=>u))
      .toEqual(['/api/novelai/import-vibe','/api/novelai/generate-image']);
    const call=fetcher.mock.calls.find(([u])=>u.endsWith('/generate-image'))!;
    expect(JSON.parse(String(call[1].body))).toMatchObject({secret_id:'dedicated',references:[{role:'style',imagePath}]});
    expect(fetcher.mock.calls.some(([url])=>url.startsWith('/proxy/')||url.startsWith('https:'))).toBe(false);
    const v=settings().vibes!.beta;
    const cfg=engine.getIllustConfig();
    const payloads=new Map([['beta',{...data,thumbnail:''}]]);
    expect(canImportCachedVibes(cfg,[{...v,infoExtracted:0.5}],payloads)).toBe(false);
    expect(canImportCachedVibes(cfg,[v,v,v,v,v],payloads)).toBe(false);
    expect(canImportCachedVibes({...cfg,naiTransport:'direct'},[v],payloads)).toBe(false);
    expect(canImportCachedVibes(cfg,[v],new Map())).toBe(false);
  } finally {naiHostCheck.value=old;}
});
