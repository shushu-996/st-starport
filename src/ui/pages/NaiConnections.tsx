import { lukerNaiV5 } from '../../core/naiTransport';
import { useEffect, useState } from 'preact/hooks';
import { isNaiV5 } from '../../core/illust';
import { naiOfficial, usesAstraNai } from '../../core/naiTransport';
import { toast, type IllustConfig } from '../../st/st';
import { getIllustConfig, illustTick, naiLastSpend, naiQuotaSnap, updateIllustConfig } from '../../tools/illust/engine';
import {
  apiVaultEntries, currentNativeNaiConnection, deleteNaiConnection, ensureApiVaultLoaded,
  getApiDeletionBlocks, listNaiConnections, naiConnectionUrl, NAI_OFFICIAL_URL, saveNaiConnection, type ApiVaultEntry,
} from '../../tools/studio/apiVault';
import { canUseLukerImageKey, naiBinding, supportsNaiSecretId } from '../../tools/studio/naiConnection';
import { missingShared, naiCredentialVersion, rememberSharedKey, resolveSharedApi, sharedEntry, sharedUrl, vaultRef } from '../../tools/studio/sharedApi';
import { ApiDialog, ApiSearch } from './ApiV5Parts';

type Endpoint = { name: string; url: string; key?: string };

function checkEntry(entry: ApiVaultEntry) {
  const latest = sharedEntry(vaultRef(entry), 'nai');
  if (!latest || latest.secretId !== entry.secretId || latest.url !== entry.url || latest.source !== entry.source) {
    throw new Error('这条 NAI 连接已变更，请重新选择。');
  }
}

function useInPaint(entry: ApiVaultEntry, key = '') {
  checkEntry(entry);
  if (key) rememberSharedKey(entry, key, 'nai');
  naiQuotaSnap.value = null;
  naiLastSpend.value = null;
  updateIllustConfig({ backend:'novelai', ...naiBinding(entry) });
  toast('success', '已选用 NAI 连接。');
}

function KeyField({ value, set, placeholder }: { value:string; set:(value:string)=>void; placeholder:string }) {
  const [visible, show] = useState(false);
  return <label class="stm-api-v5-field">
    <span class="stm-api-v5-between">NovelAI 密钥
      <button type="button" class="link" onClick={()=>show(!visible)}>{visible ? '隐藏' : '显示'}</button>
    </span>
    <input type={visible ? 'text' : 'password'} value={value} autoComplete="off" spellcheck={false}
      onInput={e=>set(e.currentTarget.value)} placeholder={placeholder} />
  </label>;
}

function Supplement({ entry, onClose, onDone, replacing }: { entry:ApiVaultEntry; onClose:()=>void; onDone:()=>void; replacing?:boolean }) {
  const [key, setKey] = useState('');
  const [error, setError] = useState('');
  const cfg = getIllustConfig();
  const standard = !replacing && entry.secretId && (lukerNaiV5.value || supportsNaiSecretId()) && cfg.naiTransport !== 'direct'
    && (lukerNaiV5.value || (!isNaiV5(cfg.naiModel) && !cfg.naiPreciseRefEnabled)) && (lukerNaiV5.value || isNaiV5(cfg.naiModel) || !cfg.activeVibeIds?.length);
  function finish(token:string) {
    try { useInPaint(entry, token); onDone(); }
    catch (err) { setError((err as Error).message); }
  }
  return <ApiDialog title={replacing ? '更换本页 NAI 密钥' : '补填 NAI 密钥'} onClose={onClose} footer={<>
    {standard && <button type="button" onClick={()=>finish('')}>只用原生代发</button>}
    <button type="button" class="primary" disabled={!key.trim()} onClick={()=>finish(key.trim())}>本页使用</button>
  </>}>
    <div class="stm-api-v5-fields">
      <div class="stm-api-v5-info"><b>{entry.name}</b><small>{entry.url}</small></div>
      <p class="stm-api-v5-note">{replacing ? '只替换这个页面使用的密钥，不会修改酒馆密钥库。'
        : '填入生图站的密钥，本页即可使用。刷新后需重新填写。'}</p>
      {standard && <small>当前配置可直接点「只用原生代发」。</small>}
      <KeyField value={key} set={setKey} placeholder="填写这个站点的密钥" />
      {error && <small role="alert">{error}</small>}
    </div>
  </ApiDialog>;
}

type EditorSeed = Partial<ApiVaultEntry>;
function NaiEditor({ initial, onClose, onDone, pick }: {
  initial:EditorSeed; onClose:()=>void; onDone:()=>void; pick:boolean;
}) {
  const [name, setName] = useState(initial.name ?? '');
  const [url, setUrl] = useState(initial.url ?? NAI_OFFICIAL_URL);
  const [key, setKey] = useState(initial.apiKey ?? '');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const retain = Boolean(initial.id && initial.secretId && initial.url === naiConnectionUrl(url));
  async function save() {
    if (busy) return;
    setBusy(true);
    setProblem('');
    try {
      const entry = await saveNaiConnection({ id:initial.id, updatedAt:initial.updatedAt, name, url, apiKey:key });
      if (key.trim()) rememberSharedKey(entry, key, 'stored');
      if (pick) useInPaint(entry);
      else toast('success', 'NAI 连接已保存。');
      onDone();
    } catch (err) { setProblem((err as Error).message); }
    finally { setBusy(false); }
  }
  return <ApiDialog title={initial.id ? '编辑 NAI 连接' : '新建 NAI 连接'} onClose={onClose} busy={busy}
    footer={<button data-stn-intent="save" type="button" class="primary" disabled={busy || !name.trim() || !url.trim() || (!retain && !key.trim())}
      onClick={()=>void save()}>{busy ? '保存中…' : pick ? '保存并选用' : '保存到连接库'}</button>}>
    <fieldset disabled={busy} class="stm-api-v5-fields">
      <label>连接名称<input value={name} placeholder="例如：我的 NAI 账号" onInput={e=>setName(e.currentTarget.value)} /></label>
      <label>NAI 接口地址<input value={url} spellcheck={false} autoComplete="off" placeholder={NAI_OFFICIAL_URL}
        onInput={e=>{ setUrl(e.currentTarget.value); if (key) setKey(''); }} /></label>
      <small>官方使用 {NAI_OFFICIAL_URL}，中转站填写支持 NovelAI 协议的地址。</small>
      <KeyField value={key} set={setKey} placeholder={retain ? '留空保留原密钥' : '填写此地址的 API Key 或 Token'} />
      <small>密钥单独存入酒馆密钥库。更改地址需要重填。连接可在星港内复用，不切换主聊天。</small>
      {problem && <p role="alert" class="stm-api-v5-note">{problem}</p>}
    </fieldset>
  </ApiDialog>;
}

type Panel = { edit:EditorSeed } | { remove:ApiVaultEntry } | { supplement:ApiVaultEntry };

export function NaiConnectionLibrary({ onClose, endpoints = [] }: { onClose?:()=>void; endpoints?:Endpoint[] }) {
  void illustTick.value;
  const cfg = getIllustConfig();
  const [search, setSearch] = useState('');
  const [panel, setPanel] = useState<Panel>();
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(()=>{ void ensureApiVaultLoaded(); }, []);
  const entries = listNaiConnections();
  const matches = (e: {name:string; url:string}) => (e.name + ' ' + e.url).toLowerCase().includes(search.trim().toLowerCase());
  const custom = apiVaultEntries.value.filter(e=>sharedUrl(e,'nai') && matches(e));
  const active = sharedEntry(cfg.naiApiRef,'nai');
  const filtered = entries.filter(matches);
  const canSave = !cfg.naiApiRef && cfg.naiApiKey.trim() && naiConnectionUrl(cfg.naiApiUrl);
  function back() { setPanel(undefined); setProblem(''); }
  function done() { back(); onClose?.(); }
  async function run(work:()=>Promise<void>) {
    if (busy) return;
    setBusy(true);
    setProblem('');
    try { await work(); } catch (err) { setProblem((err as Error).message); }
    finally { setBusy(false); }
  }
  function choose(entry?:ApiVaultEntry) {
    void run(async () => {
      const candidate = entry ?? await currentNativeNaiConnection();
      checkEntry(candidate);
      const result = await resolveSharedApi(vaultRef(candidate),'nai',true);
      if (!result.apiKey && !(result.entry.secretId && (usesAstraNai(cfg)
          || canUseLukerImageKey({...cfg,naiApiUrl:result.url})))) { setPanel({supplement:candidate}); return; }
      useInPaint(candidate);
      done();
    });
  }
  const row = (entry:ApiVaultEntry, editable:boolean) => {
    const selected = cfg.naiApiRef === vaultRef(entry);
    return <div key={entry.id} data-stn-frame={selected ? 'focus' : undefined} class={'stm-api-v5-row' + (selected ? ' is-current' : '')}>
      <div class="stm-api-v5-info"><b>{entry.name}</b><small>{entry.url}</small></div>
      <div data-stn-part="tools" class="stm-api-v5-actions">
        {editable && <button type="button" class="link" disabled={busy} onClick={()=>setPanel({edit:entry})}>编辑</button>}
        <button type="button" disabled={busy} class={selected ? '' : 'primary'} onClick={()=>choose(entry)}>
          {selected ? '已选用' : onClose ? '选用' : '星绘选用'}</button>
        {editable && <button data-stn-intent="delete" type="button" class="link danger" disabled={busy} onClick={()=>setPanel({remove:entry})}>删除</button>}
      </div>
    </div>;
  };
  const library = <div data-stn-frame="card" class="stm-api-v5-card stm-nai-library">
    <header class="stm-api-v5-between stm-api-v5-library-head">
      <span><strong>NAI 生图</strong> <small>{entries.length} 条</small></span>
      <div data-stn-part="tools" class="stm-api-v5-actions">
        {canSave && <button type="button" disabled={busy} onClick={()=>setPanel({edit:{
          name:new URL(cfg.naiApiUrl).hostname, url:cfg.naiApiUrl, apiKey:cfg.naiApiKey,
        }})}>存入星绘当前连接</button>}
        <button data-stn-intent="create" type="button" class="primary" disabled={busy} onClick={()=>setPanel({edit:{}})}>＋ 新建</button>
      </div>
    </header>
    <ApiSearch value={search} onChange={setSearch} placeholder="搜索 NAI 连接名称或地址…" />
    {problem && !panel && <p role="alert" class="stm-api-v5-note">{problem}</p>}
    {active && <p class="stm-api-v5-caption">星绘跟随 {active.name} · 更换连接不改变生图模型</p>}
    {filtered.map(e=>row(e,true))}
    {!!entries.length && !filtered.length && <p class="stm-api-v5-empty">没有匹配的 NAI 连接。</p>}
    {!entries.length && <p class="stm-api-v5-empty">保存一次地址和密钥，即可在不同生图方案中选用。</p>}
    <div class="stm-api-v5-row">
      <div class="stm-api-v5-info"><b>酒馆原生 · NovelAI 官方</b><small>使用酒馆当前的 NAI 密钥。无法读取时会提示补填。</small></div>
      <button type="button" disabled={busy} onClick={()=>choose()}>选用原生</button>
    </div>
    {!!custom.length && <details open={Boolean(search)}>
      <summary>自定义副 API（{custom.length}）</summary>
      <p class="stm-api-v5-caption">只选明确支持 NAI 生图的站点。沿用原地址和密钥，不调用聊天模型。</p>
      {custom.map(e=>row(e,false))}
    </details>}
    {!!endpoints.length && <details open={Boolean(search)}>
      <summary>柏宝绘接入点</summary>
      {endpoints.filter(matches).map((ep,i)=><div key={i} class="stm-api-v5-row">
        <div class="stm-api-v5-info"><b>{ep.name}</b><small>{ep.url}</small></div>
        <button type="button" disabled={busy} onClick={()=>{
          updateIllustConfig({backend:'novelai', naiApiRef:'', naiApiUrl:ep.url, naiApiKey:ep.key || '',
            naiMode:!ep.key && ep.url.replace(/\/+$/,'') === NAI_OFFICIAL_URL ? 'st-proxy' : 'direct'});
          done();
        }}>独立使用</button>
        <button type="button" disabled={busy} onClick={()=>setPanel({edit:{name:ep.name,url:ep.url,apiKey:ep.key}})}>存入</button>
      </div>)}
    </details>}
  </div>;
  if (panel && 'edit' in panel) return <NaiEditor initial={panel.edit} onClose={back} onDone={done} pick={!!onClose} />;
  if (panel && 'supplement' in panel) return <Supplement entry={panel.supplement} onClose={back} onDone={done} />;
  if (panel && 'remove' in panel) {
    const id = panel.remove.id;
    const used = getApiDeletionBlocks([id]).length > 0;
    return <ApiDialog title="删除 NAI 连接" busy={busy} onClose={back} footer={<>
      <button type="button" onClick={back} disabled={busy}>取消</button>
      <button data-stn-intent="delete" type="button" class="danger" disabled={busy || used} onClick={()=>void run(async()=>{await deleteNaiConnection(id);back();})}>确认删除</button>
    </>}>
      <p>{panel.remove.name}</p>
      <p>{used ? '星绘或已保存的生图方案仍在使用这条连接，请先解除绑定。' : '仅移除连接，保留酒馆密钥库里的密钥。'}</p>
      {problem && <small role="alert">{problem}</small>}
    </ApiDialog>;
  }
  return onClose ? <ApiDialog title="选择 NAI 副 API" onClose={onClose} busy={busy}>{library}</ApiDialog> : library;
}

export function NaiServiceBinding({ cfg, endpoints }: { cfg:IllustConfig; endpoints?:Endpoint[] }) {
  const [modal, show] = useState<'list'|'key'>();
  const [state, setState] = useState<'checking'|'ready'|'session'|'missing'>('checking');
  const ref = cfg.naiApiRef;
  const current = sharedEntry(ref,'nai');
  const revision = naiCredentialVersion(ref);
  const relay = usesAstraNai(cfg);
  useEffect(()=>{
    if (!ref || !current) return;
    let disposed = false;
    setState('checking');
    void resolveSharedApi(ref, 'nai', cfg.naiTransport !== 'direct').then(result=>{
      if (!disposed) setState(!result.apiKey && !(relay && result.entry.secretId) ? 'missing' : result.temporary && !result.stored ? 'session' : 'ready');
    }).catch(()=>{if (!disposed) setState('missing');});
    return ()=>{disposed = true;};
  },[ref, current?.secretId, current?.url, revision, cfg.naiTransport, relay]);
  const missing = current ? state === 'missing' : !ref && !cfg.naiApiKey.trim() && !(relay && naiOfficial(cfg));
  const nativeKey = !ref ? naiOfficial(cfg) : current?.secretId && (lukerNaiV5.value || supportsNaiSecretId());
  const needKey = !nativeKey || cfg.naiTransport === 'direct'
    || (!lukerNaiV5.value && (isNaiV5(cfg.naiModel) || cfg.naiPreciseRefEnabled))
    || (!lukerNaiV5.value && !isNaiV5(cfg.naiModel) && Boolean(cfg.activeVibeIds?.length));
  return <div class="stm-nai-binding">
    <div class="stm-api-v5-between">
      <b>{current?.name || (ref ? 'NAI 连接不可用' : '独立接口')}</b>
      <button class="stn-btn stn-btn-small" type="button" onClick={()=>show('list')}>选择 NAI 副 API ›</button>
    </div>
    {current && <small>{current.url} · {state === 'ready' ? (relay ? 'Astra 代发' : '密钥可用') : state === 'session' ? '本页已填密钥' :
      state === 'checking' ? '正在检查密钥…' : needKey ? '请补填密钥' : '使用酒馆已存密钥'}</small>}
    {ref && !current && <small role="alert">{missingShared}</small>}
    {missing && !current && needKey && <small class="stm-nai-key-hint" role="status">
      请填写当前站点的密钥，或选择已保存的 NAI 副 API。
    </small>}
    {ref && <div data-stn-part="tools" class="stm-api-v5-actions">
      {current && (relay || state === 'missing' || state === 'session') && <button type="button" class="stn-linkbtn"
        onClick={()=>show('key')}>{state === 'missing' ? '补填密钥' : '更换本页密钥'}</button>}
      <button type="button" class="stn-linkbtn" onClick={()=>updateIllustConfig({naiApiRef:'', naiApiKey:'',
        naiApiUrl:cfg.naiApiUrl || NAI_OFFICIAL_URL, naiMode:naiOfficial(cfg) ? 'st-proxy' : 'direct'})}>改为独立填写</button>
    </div>}
    {modal === 'list' && <NaiConnectionLibrary endpoints={endpoints} onClose={()=>show(undefined)} />}
    {modal === 'key' && current && <Supplement entry={current} replacing={state === 'session'} onClose={()=>show(undefined)} onDone={()=>show(undefined)} />}
  </div>;
}
