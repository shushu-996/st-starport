import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultIllustConfig } from '../../core/illust';

type Secret = { id:string; active:boolean; value:string };
const official = 'https://image.novelai.net';
const url = 'https://images.example.org/nai';
const draft = { name:'站点 A', url, apiKey:'test-nai-key-1' };
const native = {id:'native',active:true,value:'test-native-only'};
const chat = {id:'chat',mode:'cc',name:'Custom',api:'custom','api-url':url,'secret-id':'chat-key',model:'test'};
function fixture() {
  const manager = {profiles:[{...chat}],selectedProfile:'chat'};
  const host = {
    extensionSettings: {connectionManager:manager} as Record<string,any>,
    getRequestHeaders:()=>({'X-CSRF-Token':'token'}),
    saveSettings:vi.fn(async ():Promise<any>=>({ok:true})),
    saveSettingsDebounced:vi.fn(),
    mainApi:'openai',
  };
  const secrets:Record<string,Secret[]> = {
    api_key_novel:[{...native}], api_key_custom:[{id:'chat-key',active:true,value:'test-custom-only'}],
  };
  const flags = { readable:false, ignoresActivate:false };
  const fetcher = vi.fn(async (path:string, init:RequestInit) => {
    const {key,id,value,activate} = JSON.parse(String(init.body));
    if (path === '/api/secrets/read') return Response.json(Object.fromEntries(Object.entries(secrets)
      .map(([k,items])=>[k,items.map(({id,active})=>({id,active,value:'********'}))])));
    if (path === '/api/secrets/settings') return Response.json({allowKeysExposure:flags.readable});
    if (path === '/api/secrets/find' && flags.readable) return Response.json({value:secrets[key].find(x=>x.id===id)?.value});
    if (path === '/api/secrets/write') {
      const active = activate !== false || flags.ignoresActivate;
      if (active) for (const item of secrets[key]) item.active = false;
      const created = {id:'key-'+secrets[key].length,active,value};
      secrets[key].push(created);
      return Response.json({id:created.id});
    }
    if (path === '/api/secrets/rotate') {
      for (const item of secrets[key]) item.active = item.id === id;
      return Response.json({});
    }
    if (path === '/api/secrets/delete') {
      secrets[key] = secrets[key].filter(x=>x.id!==id);
      return Response.json({});
    }
    throw new Error('Unexpected request ' + path);
  });
  vi.stubGlobal('fetch',fetcher);
  vi.stubGlobal('navigator',{});
  vi.stubGlobal('window',{SillyTavern:{getContext:()=>host}});
  vi.stubGlobal('Luker',{getContext:()=>host});
  vi.stubGlobal('document',{querySelector:()=>null,getElementById:()=>null});
  return {host,flags,secrets,fetcher,manager};
}
let env: ReturnType<typeof fixture>;
const modules = async () => {
  const [v,s,n] = await Promise.all([import('./apiVault'), import('./sharedApi'), import('./naiConnection')]);
  await v.ensureApiVaultLoaded();
  return {...v,...s,...n};
};
beforeEach(()=>{vi.resetModules();env=fixture();});
afterEach(()=>vi.unstubAllGlobals());

describe('NAI connection library',()=>{
  it('keeps NAI outside chat profiles and persists only a reference to a non-active secret', async()=>{
    const v = await modules();
    const {host,fetcher,secrets,manager} = env;
    const record = await v.saveNaiConnection(draft);
    expect(v.listNaiConnections()).toEqual([record]);
    expect(record).toMatchObject({name:draft.name,url,apiKey:'',source:'novelai',secretId:'key-1'});
    expect(v.apiVaultEntries.value.map(e=>e.id)).toEqual(['chat']);
    expect(v.auxiliaryApiEntries.value).toEqual([]);
    expect(manager).toEqual({profiles:[chat],selectedProfile:'chat'});
    expect(secrets.api_key_novel[0]).toEqual(native);
    expect(secrets.api_key_novel[1].active).toBe(false);
    expect(JSON.parse(String(fetcher.mock.calls.find(c=>c[0].endsWith('/write'))![1].body))).toMatchObject({
      key:'api_key_novel',activate:false,value:draft.apiKey,
    });
    expect(JSON.stringify(host.extensionSettings)).not.toContain(draft.apiKey);
    expect(host.saveSettings).toHaveBeenCalledOnce();
    const ref = v.vaultRef(record);
    for (const use of ['voice','image','director'] as const) {
      expect(v.sharedUrl(record,use)).toBe('');
      expect(v.sharedEntry(ref,use)).toBeUndefined();
    }
    expect(v.sharedEntry(ref,'nai')).toEqual(record);
  });

  it('retains the same secret on rename, requires a new one on URL change and invalidates stale forms',async()=>{
    const v = await modules();
    const saved = await v.saveNaiConnection(draft);
    const renamed = await v.saveNaiConnection({...saved,name:'Rename'});
    expect(renamed.secretId).toBe(saved.secretId);
    await expect(v.saveNaiConnection({...renamed,url:official})).rejects.toThrow('当前地址');
    expect(env.secrets.api_key_novel).toHaveLength(2);
    const moved = await v.saveNaiConnection({...renamed,url:official,apiKey:'test-key-2'});
    expect(moved.secretId).not.toBe(saved.secretId);
    expect(moved.id).toBe(saved.id);
    await expect(v.saveNaiConnection({...saved,updatedAt:0})).rejects.toThrow('变更');
    expect(v.listNaiConnections()).toEqual([moved]);
  });

  it('rolls back settings if the host refuses persistence',async()=>{
    const v=await modules();
    env.host.saveSettings.mockResolvedValueOnce({ok:false});
    await expect(v.saveNaiConnection(draft)).rejects.toThrow('未确认');
    expect(v.listNaiConnections()).toEqual([]);
    const saved=await v.saveNaiConnection(draft);
    env.host.saveSettings.mockRejectedValueOnce(new Error('private host error'));
    await expect(v.deleteNaiConnection(saved.id)).rejects.toThrow('未确认');
    expect(v.listNaiConnections()).toEqual([saved]);
  });

  it('restores the active NAI account if the host ignores activate:false',async()=>{
    const v=await modules();
    env.flags.ignoresActivate=true;
    await v.saveNaiConnection(draft);
    expect(env.secrets.api_key_novel.find(x=>x.active)).toEqual(native);
    expect(env.fetcher.mock.calls.filter(c=>c[0].endsWith('/rotate'))).toHaveLength(1);
  });

  it('prevents deletion while any saved scheme or current feature holds a reference',async()=>{
    const v=await modules();
    const entry=await v.saveNaiConnection(draft);
    const ref = v.vaultRef(entry);
    const settings=env.host.extensionSettings;
    settings.starmap_tools={illustProfiles:{a:{naiApiRef:ref}}};
    await expect(v.deleteNaiConnection(entry.id)).rejects.toThrow('解除绑定');
    settings.starmap_tools={illust:{naiApiRef:ref}};
    await expect(v.deleteNaiConnection(entry.id)).rejects.toThrow('解除绑定');
    settings.starmap_tools={};
    await v.deleteNaiConnection(entry.id);
    expect(v.listNaiConnections()).toEqual([]);
    expect(env.secrets.api_key_novel).toHaveLength(2);
    await expect(v.resolveSharedApi(ref,'nai')).rejects.toThrow(v.missingShared);
  });

  it('rejects credential-bearing URLs and unrelated protocols before any request',async()=>{
    const v=await modules();
    for (const invalid of ['ftp://invalid','https://user:pass@a.dev','https://a.dev/?key=test','https://a.dev/#key',
      url+'/chat/completions',url+'/audio/speech',url+'/images/generations',url+'/embeddings',url+'/rerank']) {
      await expect(v.saveNaiConnection({...draft,url:invalid})).rejects.toThrow('地址');
    }
    expect(env.fetcher).not.toHaveBeenCalled();
  });

  it('reuses a named connection after a reload if the host permits reading credentials',async()=>{
    const v=await modules();
    const entry=await v.saveNaiConnection(draft);
    const saved={...defaultIllustConfig(),...v.naiBinding(entry)};
    env.flags.readable=true;
    vi.resetModules();
    const reloaded=await modules();
    const display=reloaded.projectNaiConnection({...saved,naiApiKey:'stale'});
    expect(display.naiApiKey).toBe('');
    const {cfg}=await reloaded.resolveNaiAccess(display);
    expect(cfg.naiApiKey).toBe(draft.apiKey);
    expect(display.naiApiKey).toBe('');
    expect(JSON.stringify(env.host.extensionSettings)).not.toContain(draft.apiKey);
  });

  it('pins a native id and never substitutes a newly active key',async()=>{
    const v=await modules();
    env.flags.readable=true;
    const original=await v.currentNativeNaiConnection();
    expect(original.url).toBe(official);
    env.secrets.api_key_novel[0].active=false;
    env.secrets.api_key_novel.push({id:'other',active:true,value:'other-key'});
    const setup={...defaultIllustConfig(),...v.naiBinding(original)};
    expect((await v.resolveNaiAccess(setup)).cfg.naiApiKey).toBe(native.value);
    expect((await v.currentNativeNaiConnection()).secretId).toBe('other');
  });

  it('allows ID-only standard Luker generation, requests an explicit key for advanced use, and scopes it to one page',async()=>{
    const v=await modules();
    const entry=await v.currentNativeNaiConnection();
    const selected={...defaultIllustConfig(),...v.naiBinding(entry)};
    expect((await v.resolveNaiAccess(selected,true)).secretId).toBe(native.id);
    await expect(v.resolveNaiAccess(selected,false)).rejects.toThrow('补填');
    await expect(v.resolveNaiAccess({...selected,naiTransport:'direct'},true)).rejects.toThrow('补填');
    expect(env.fetcher.mock.calls.some(c=>c[0].endsWith('/find'))).toBe(false);
    v.rememberSharedKey(entry,'private-page-key');
    const resolved=await v.resolveNaiAccess(selected);
    expect(resolved.cfg.naiApiKey).toBe('private-page-key');
    expect(JSON.stringify(env.host.extensionSettings)).not.toContain('private-page-key');
    vi.resetModules();
    await expect((await modules()).resolveNaiAccess(selected)).rejects.toThrow('补填');
  });

  it('supports compatible custom connections and rejects a missing, edited, or swapped credential',async()=>{
    const v=await modules();
    const entry=v.sharedEntry('vault:chat','nai')!;
    const cfg={...defaultIllustConfig(),...v.naiBinding(entry)};
    expect(cfg.naiApiUrl).toBe(url);
    v.rememberSharedKey(entry,'test-temporary');
    expect((await v.resolveNaiAccess(cfg)).cfg.naiApiKey).toBe('test-temporary');
    env.manager.profiles[0]['secret-id']='different';
    await v.ensureApiVaultLoaded();
    const newOwner=structuredClone(env.host.extensionSettings);
    env.host.extensionSettings=newOwner;
    await expect(v.resolveNaiAccess(cfg)).rejects.toThrow('补填');
    expect(v.projectNaiConnection({...cfg,naiApiRef:'vault:missing',naiApiKey:'leftover'}))
      .toMatchObject({naiApiKey:'',naiApiUrl:''});
    await expect(v.resolveNaiAccess({...cfg,naiApiRef:'vault:missing'})).rejects.toThrow('已删除');
  });
});

describe('NAI reference identity', () => {
  it('keeps page overrides separate from other consumers, including those using the very same custom profile', async()=>{
    const v = await modules();
    const entry = v.sharedEntry('vault:chat','nai')!;
    v.rememberSharedKey(entry,'director-only');
    v.rememberSharedKey(entry,'temporary-nai','nai');
    expect((await v.resolveSharedApi('vault:chat','director')).apiKey).toBe('director-only');
    const cfg = {...defaultIllustConfig(), ...v.naiBinding(entry)};
    const pending = await v.resolveNaiAccess(cfg);
    expect(pending.cfg.naiApiKey).toBe('temporary-nai');
    const unrelated = await v.saveNaiConnection(draft);
    v.rememberSharedKey(unrelated,'different','stored');
    expect(()=>pending.assertCurrent()).not.toThrow();
    v.rememberSharedKey(entry,'new-temporary-nai','nai');
    expect(()=>pending.assertCurrent()).toThrow('变更');
  });

  it('uses the newly saved ID for native generation and a matching page key for V5',async()=>{
    const v = await modules();
    const entry = await v.saveNaiConnection(draft);
    v.rememberSharedKey(entry,draft.apiKey,'stored');
    const cfg = {...defaultIllustConfig(), ...v.naiBinding(entry)};
    const simple = await v.resolveNaiAccess(cfg,true);
    expect(simple.secretId).toBe(entry.secretId);
    const advanced = await v.resolveNaiAccess(cfg,false);
    expect(advanced.cfg.naiApiKey).toBe(draft.apiKey);
    expect(advanced.secretId).toBe('');
    const moved = await v.saveNaiConnection({...entry,url:official,apiKey:'another-test-key'});
    expect(()=>simple.assertCurrent()).toThrow('变更');
    expect(v.projectNaiConnection(cfg).naiApiUrl).toBe(official);
    expect(v.sharedEntry(cfg.naiApiRef,'nai')!.secretId).toBe(moved.secretId);
    await expect(v.resolveNaiAccess(v.projectNaiConnection(cfg))).rejects.toThrow('补填');
  });

  it('stops on a removed secret ID and never silently activates the current ID instead',async()=>{
    const v=await modules();
    const entry = await v.saveNaiConnection(draft);
    env.secrets.api_key_novel = [native];
    await expect(v.resolveNaiAccess({...defaultIllustConfig(),...v.naiBinding(entry)},true)).rejects.toThrow('失效');
    expect(env.fetcher.mock.calls.some(c=>c[0].endsWith('/rotate'))).toBe(false);
  });
});

it('uses one non-active Astra slot for quota, Vibe and images without requesting plaintext', async () => {
  const v = await modules();
  const record = await v.saveNaiConnection(draft);
  const cfg = { ...v.naiBinding(record), naiTransport:'auto' as const, naiApiUrl:url, naiApiKey:'' };
  vi.stubGlobal('__ASTRA_HOST__', {isAstraHost:true,hasCapability:()=>true});
  env.fetcher.mockClear();
  const quota = await v.resolveNaiQuotaAccess(cfg, new AbortController().signal);
  const advanced = await v.resolveNaiAccess(cfg, false);
  const standard = await v.resolveNaiAccess(cfg, true);
  for (const result of [quota, advanced, standard]) {
    expect(result.cfg).toMatchObject({naiApiKey:'',naiRelayAuth:{provider:'novelai',secretId:record.secretId}});
    result.assertCurrent();
  }
  expect(env.fetcher).not.toHaveBeenCalled();
});

describe('Luker independent image key',()=>{
  it('binds once across parallel generations and reloads without rotating or exposing the old secret',async()=>{
    const v=await modules();
    (await import('../../core/naiTransport')).lukerNaiV5.value=true;
    const cfg={...defaultIllustConfig(),naiTransport:'server' as const,naiApiKey:draft.apiKey,naiApiUrl:url};
    await v.resolveNaiAccess(cfg,false);
    await v.resolveNaiAccess({...cfg,naiTransport:'direct'},true);
    expect(env.fetcher).not.toHaveBeenCalled();
    vi.stubGlobal('crypto', {});
    const jobs=await Promise.all([v.resolveNaiAccess(cfg,true),v.resolveNaiAccess(cfg,true)]);
    expect(jobs.map(j=>j.secretId)).toEqual(['key-1','key-1']);
    // 首次绑定读取一次、写后核对一次，第二个请求只检查已绑定的编号。
    expect(env.fetcher.mock.calls.filter(([p])=>p.endsWith('/read'))).toHaveLength(3);
    expect(env.secrets.api_key_novel[0]).toEqual(native);
    expect(env.secrets.api_key_novel[1].active).toBe(false);
    expect(JSON.stringify(env.host.extensionSettings)).not.toContain(draft.apiKey);
    vi.resetModules();
    env.host.extensionSettings=structuredClone(env.host.extensionSettings);
    const reloaded=await modules();
    (await import('../../core/naiTransport')).lukerNaiV5.value=true;
    expect((await reloaded.resolveNaiAccess(cfg,true)).secretId).toBe('key-1');
    expect(env.fetcher.mock.calls.filter(([p])=>p.endsWith('/write'))).toHaveLength(1);
    expect((await reloaded.resolveNaiAccess({...cfg,naiApiKey:'different'},true)).secretId).toBe('key-2');
    expect((await reloaded.resolveNaiAccess({...cfg,naiApiUrl:official},true)).secretId).toBe('key-3');
    expect(env.secrets.api_key_novel[0]).toEqual(native);
    expect(v.listNaiConnections()).toHaveLength(0);
  });

  it('leaves saved connections alone and never writes a temporary page override',async()=>{
    const v=await modules();
    (await import('../../core/naiTransport')).lukerNaiV5.value=true;
    const old=await v.saveNaiConnection(draft);
    const cfg={...defaultIllustConfig(),...v.naiBinding(old)};
    env.fetcher.mockClear();
    expect((await v.resolveNaiAccess(cfg,true)).secretId).toBe(old.secretId);
    v.rememberSharedKey(old,'page-override','nai');
    expect((await v.resolveNaiAccess(cfg,true)).secretId).toBe('');
    expect(env.fetcher.mock.calls.some(([p])=>p.endsWith('/write')||p.endsWith('/find'))).toBe(false);
  });
});
