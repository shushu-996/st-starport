import { stModelList } from '../../tools/model';
import { looksLikeServiceAccount, validateVertexAccount, vertexAccountKey } from '../../tools/studio/vertex';
import { useEffect, useId, useState } from 'preact/hooks';
import { toast } from '../../st/st';
import { rememberSharedKey, sharedUrl, type SharedUse } from '../../tools/studio/sharedApi';
import { parseApiPaste } from '../../tools/studio/apiImport';
import {
  activeVertexAccountId, verifyApiSecretBinding, apiModelHistory, applyApiVaultEntry, probeChatConfiguration, saveApiVaultEntry,
  type ApiMode, type ApiVaultEntry,
} from '../../tools/studio/apiVault';
import { API_SOURCES, COMMON_API_SOURCE_COUNT, getApiSourceMeta, getAvailableApiSources } from '../../tools/studio/apiSources';
import { ApiChoiceField, ApiDialog } from './ApiV5Parts';
import { IllustMobileSheet, IllustSheetConfirm } from '../IllustMobileSheet';
import { ActionFeedback, type ActionResult } from '../common';

const EXAMPLES = [
  '【薄荷公益站】\n接口地址：https://mint-relay.example.com/v1\nAPI Key：sk-mint-example-not-a-real-key\n推荐模型：claude-sonnet-4-5-20250929',
  '火山方舟\n地址：https://ark.cn-beijing.volces.com/api/v3\n令牌：7f3a9c12-4b8e-4d21-9e0a-123456789abc\n模型：deepseek-r1-250120',
  'https://relay.example.com/v1 a8f9e2c4b6d103948576a1b2c3d4e5f6 gemini-2.5-pro',
];

export function ApiV5Editor({ initial, mode = 'cc', onClose, onApplyMvu, onSaved, onStored, searchable = Boolean(onStored), studioDirector, onStudioDelete, purpose }: {
  purpose?: SharedUse;
  studioDirector?: boolean; onStudioDelete?: () => Promise<void>;
  initial?: Partial<ApiVaultEntry>; mode?: ApiMode; onClose: () => void;
  searchable?: boolean;
  onStored?: (entry: ApiVaultEntry) => void;
  onSaved?: (entry: ApiVaultEntry, key: string) => void | Promise<void>;
  onApplyMvu?: (entry: ApiVaultEntry, key: string) => void | Promise<void>;
}) {
  const fieldId = useId();
  const [confirmRemoval,setConfirmRemoval] = useState(false);
  const use = purpose ?? (studioDirector || onApplyMvu ? 'director' : undefined);
  const sources = getAvailableApiSources(mode).filter(({value}) => !use || value === 'custom' || sharedUrl({
    id:'', name:'', model:'', url:'', source:value, group:'', apiKey:'', updatedAt:0, mode,
  }, use));
  const [entry, setEntry] = useState({
    name: '', group: '', model: '', url: '', apiKey: '',
    source: sources[0]?.value ?? '', ...initial,
  });
  const [accountJson, setAccountJson] = useState('');
  const [apply, setApply] = useState(Boolean(onApplyMvu));
  const [visible, setVisible] = useState(false);
  const [raw, setRaw] = useState('');
  const [sample, setSample] = useState(0);
  const [status, setStatus] = useState<ActionResult | null>(null);
  const changeRaw = (text: string) => {
    setRaw(text);
    setStatus(null);
  };
  const [busy, setBusy] = useState('');
  const def = getApiSourceMeta(entry.source, mode);
  const chat = mode === 'cc';
  const [models, setModels] = useState(() => chat ? apiModelHistory({ ...entry, mode }).ids : []);
  const vertex = chat && entry.source === 'vertexai';
  const full = vertex && entry.vertexAuth === 'full';
  const nativeModels = chat && !models.length && entry.source !== 'custom' ? stModelList(entry.source).map(o => o.id) : [];
  const manual = entry.manualModels ?? [];
  const choices = models.length ? models : nativeModels;
  const listLabel = models.length ? '接口模型' : '酒馆模型（未验证可用性）';
  useEffect(() => {
    if (!vertex || entry.vertexAuth || !entry.secretId) return;
    let cancelled = false;
    void verifyApiSecretBinding('vertexai', entry.secretId).then(key => {
      if (!cancelled) setEntry(old => ({ ...old, vertexAuth: key === vertexAccountKey ? 'full' : 'express' }));
    }).catch(() => { if (!cancelled) setStatus({ text: '无法确认原密钥类型，请重新选择验证模式和密钥', tone: 'error' }); });
    return () => { cancelled = true; };
  }, [vertex, entry.secretId, entry.vertexAuth]);
  const [pendingList, setPendingList] = useState(false);
  const sourceSupported = sources.some(({ value }) => value === entry.source);
  const changedAddress = Boolean((initial?.id || initial?.secretId || initial?.apiKey) && (entry.source !== initial.source || entry.url.trim() !== (initial.url || '').trim()));
  const keyHint = changedAddress ? '地址已变，需重新填写密钥' : entry.secretId || entry.id ? '留空保留现有密钥' : '输入密钥';
  const patch = (values: Partial<ApiVaultEntry>) => {
    if (values.source && values.source !== entry.source) {
      setAccountJson('');
      values = { vertexAuth: undefined, vertexRegion: undefined, ...values };
    }
    if (('url' in values && values.url !== entry.url) || ('source' in values && values.source !== entry.source)) {
      // An automatic parse or paste can also change the endpoint. Never reuse the previous site's credential.
      values = {manualModels: [], secretId:undefined, ...((initial?.secretId || initial?.apiKey) ? {apiKey:''} : {}), ...values};
    }
    setEntry((old) => ({ ...old, ...values }));
    setStatus(null);
    const connectionFields = ['url', 'source', 'apiKey', 'secretId', 'vertexAuth', 'vertexRegion', 'azureDeployment', 'azureApiVersion', 'workersAccountId'] as const;
    if (chat && connectionFields.some((key) => Object.hasOwn(values, key) && values[key] !== entry[key])) {
      setModels(apiModelHistory({ ...entry, ...values, mode }).ids);
      setPendingList(false);
    }
  };

  const importAccount = (text: string) => {
    try {
      if (!chat || !sources.some(s => s.value === 'vertexai')) throw new Error('此处不支持 Vertex AI 服务账号');
      const json = validateVertexAccount(text);
      patch({ source: 'vertexai', vertexAuth: 'full', vertexRegion: entry.vertexRegion || 'global',
        secretId: undefined, apiKey: '', url: '', model: vertex ? entry.model : '' });
      setVisible(false);
      setAccountJson(json);
      setRaw('');
      setStatus({ text: 'JSON 格式检查通过，保存后可测试连通', tone: 'success' });
    } catch (e) { setStatus({ text: (e as Error).message, tone: 'error' }); }
  };
  const parse = () => {
    if (looksLikeServiceAccount(raw)) { importAccount(raw); return; }
    const result = parseApiPaste(raw);
    if (!Object.keys(result).length) { setStatus({ text: '未识别到地址、密钥或模型', tone: 'error' }); return; }
    if (!chat || !sources.some(({ value }) => value === result.source)) delete result.source;
    patch({
      ...result,
      ...(result.source && result.source !== entry.source ? { secretId: undefined } : {}),
    });
    setStatus({ text: '已填入识别到的字段，请核对后保存', tone: 'success' });
  };

  async function run(action: 'models' | 'test' | 'save') {
    if (busy) return;
    setBusy(action);
    setStatus(null);
    try {
      if (action === 'save') {
        if (!sourceSupported) throw new Error('当前酒馆不支持这个服务来源');
        const draft = {id:'', updatedAt:0, ...entry, mode};
        if ((use === 'image' || use === 'voice') && (!entry.nativeProfileId || changedAddress) && !sharedUrl(draft,'director')) {
          throw new Error('此地址是专用接口，不能作为酒馆聊天连接。请填写兼容聊天补全的基础地址。');
        }
        if (use && !sharedUrl(draft, use)) {
          throw new Error('该地址或来源不支持当前功能，请使用兼容的副 API。');
        }
        if (!entry.name.trim()) throw new Error('请填写连接名称');
        if (!full && changedAddress && (initial?.secretId || initial?.apiKey) && (def.secretKey || def.proxyKey) && !entry.apiKey.trim()) {
          throw new Error('接口地址或来源已变，请为新地址重新填写密钥，避免沿用旧站的认证。');
        }
        if (apply && onApplyMvu && !entry.apiKey.trim()) throw new Error('请填写 MVU 副 API 的密钥');
        const saved = await saveApiVaultEntry({ ...entry, mode }, { activate: apply && !onApplyMvu, serviceAccountJson: full ? accountJson : undefined });
        if (chat && saved.source === 'custom') rememberSharedKey(saved, entry.apiKey, 'stored');
        setAccountJson('');
        setEntry({...saved,apiKey:entry.apiKey}); // A failed downstream apply must not create a duplicate on retry.
        // A new or edited connection only gets its final profile/secret IDs when saved.
        if (pendingList) apiModelHistory(saved).remember(models, entry.apiKey);
        if (apply && onApplyMvu) await onApplyMvu(saved, entry.apiKey);
        else if (apply && !await applyApiVaultEntry(saved, entry.apiKey)) throw new Error('已存入酒馆，但无法切换当前主连接。');
        await onSaved?.(saved, entry.apiKey);
        onStored?.(saved);
        toast('success', chat ? '已保存到酒馆' : '已保存到 Luker');
        onClose();
      } else {
        if (full && (accountJson || !entry.secretId)) throw new Error('在线请求需先保存并启用账号。现在可选酒馆模型或手填 ID');
        const history = apiModelHistory({ ...entry, mode });
        const found = await probeChatConfiguration({ ...entry, model: entry.model.trim() }, action, {
          useActiveCredentials: Boolean(!vertex && initial?.nativeProfileId && initial.source === entry.source && initial.url === entry.url),
        });
        if (action === 'models' && found.length) {
          setPendingList(!history.remember(found));
          setModels(found);
        }
        setStatus({ tone: action === 'test' || found.length ? 'success' : 'info',
          text: action === 'test' ? `连通成功 · ${entry.model}`
          : found.length ? `已拉取 ${found.length} 个模型`
          : models.length ? '接口未返回模型，已保留上次列表' : '接口未返回模型列表，可手动填写模型 ID' });
      }
    } catch (error) {
      const message = (error as Error).message + (action === 'models' && !vertex ? '。可直接手填模型 ID 并保存。' : '');
      setStatus({ text: entry.apiKey.trim() ? message.replaceAll(entry.apiKey.trim(), '••••') : message, tone: 'error' });
    } finally { setBusy(''); }
  }

  const sourceOption = (source: typeof def) => <option key={source.value} value={source.value}>{source.label}</option>;
  const modeName = mode === 'embed' ? '嵌入配置' : '重排序配置';
  const chooseSource = (source: string) => {
    patch({ source, apiKey: '', secretId: undefined, url: '', model: '',
      ...(source === 'vertexai' ? { vertexAuth: 'express' as const, vertexRegion: 'global' } : {}),
      azureDeployment: undefined, azureApiVersion: undefined, workersAccountId: undefined });
    setVisible(false);
  };
  const sourceSelect = <select class={studioDirector ? 'sp-im-input' : undefined} value={entry.source}
    onChange={event => chooseSource(event.currentTarget.value)}>
    {!sourceSupported && <option value={entry.source} disabled>{def.label}</option>}
    {chat ? <>
      <optgroup label="常用来源">{sources.filter((source) => API_SOURCES.indexOf(source) < COMMON_API_SOURCE_COUNT).map(sourceOption)}</optgroup>
      <optgroup label="更多官方来源">{sources.filter((source) => API_SOURCES.indexOf(source) >= COMMON_API_SOURCE_COUNT).map(sourceOption)}</optgroup>
    </> : sources.map(sourceOption)}
  </select>;
  if (studioDirector) {
    const remove = async () => {
      if (!onStudioDelete || busy) return;
      setConfirmRemoval(false);
      setBusy('delete');
      try { await onStudioDelete(); }
      catch (e) { setStatus({text:(e as Error).message,tone:'error'}); }
      finally { setBusy(''); }
    };
    return <IllustMobileSheet title={entry.id?'编辑副 API 渠道':'新建副 API 渠道'} onClose={onClose} busy={!!busy}
      footer={<>
        {status && <ActionFeedback {...status} />}
        {onStudioDelete ? <button data-stn-intent="delete" type="button" class="sp-im-btn danger" disabled={!!busy} onClick={()=>setConfirmRemoval(true)}>删除</button>
          : <button type="button" class="sp-im-btn" disabled={!!busy} onClick={onClose}>取消</button>}
        <button data-stn-intent="save" type="button" class="sp-im-btn primary" disabled={!!busy} onClick={()=>void run('save')}>
          {busy==='save'?'保存中…':'存入酒馆并选用'}
        </button>
      </>}>
      <fieldset data-stn-part="card" class="sp-im-card" disabled={!!busy} style={{margin:0,border:0}}>
        <small class="sp-im-hint">保存到酒馆原生连接库，已填密钥会一同保存。所有引用此连接的功能都会跟随修改。</small>
        <div class="sp-im-grid">
          <label class="sp-im-field">预设名称<input class="sp-im-input" value={entry.name} placeholder="如：DeepSeek 副 API" onInput={e=>patch({name:e.currentTarget.value})}/></label>
          <label class="sp-im-field">分组标签<input class="sp-im-input" value={entry.group} placeholder="DeepSeek / Gemini" onInput={e=>patch({group:e.currentTarget.value})}/></label>
        </div>
        <label class="sp-im-field">接口类型{sourceSelect}</label>
        {def.urlMode!=='hidden' && <label class="sp-im-field">接口地址 / 反代 URL
          <input class="sp-im-input" type="url" value={entry.url}
            placeholder={def.urlMode==='required'?'https://api.example.com/v1':'选填，留空直连官方'}
            onInput={e=>patch({url:e.currentTarget.value})}/>
        </label>}
        {entry.source==='azure_openai' && <div class="sp-im-grid">
          <label class="sp-im-field">部署名称<input class="sp-im-input" value={entry.azureDeployment??''} placeholder="默认使用模型 ID"
            onInput={e=>patch({azureDeployment:e.currentTarget.value})}/></label>
          <label class="sp-im-field">API 版本<input class="sp-im-input" value={entry.azureApiVersion??''} placeholder="2024-02-15-preview"
            onInput={e=>patch({azureApiVersion:e.currentTarget.value})}/></label>
        </div>}
        {entry.source==='workers_ai' && <label class="sp-im-field">Cloudflare 账户 ID
          <input class="sp-im-input" value={entry.workersAccountId??''} onInput={e=>patch({workersAccountId:e.currentTarget.value})}/>
        </label>}
        {(def.secretKey || def.proxyKey) && <div class="sp-im-field">
          <div class="sp-im-between">
            <label htmlFor={`${fieldId}-key`}>API 密钥 (Key)</label>
            <button class="sp-im-link" type="button" onClick={()=>setVisible(!visible)}>{visible?'隐藏':'显示'}</button>
          </div>
          <input id={`${fieldId}-key`} class="sp-im-input" type={visible?'text':'password'} autocomplete="off"
            value={entry.apiKey} placeholder={keyHint}
            onInput={e=>patch({apiKey:e.currentTarget.value})}/>
          {def.proxyKey && <small class="sp-im-hint">自定义地址密钥随 Luker 配置保存，此处默认掩码显示</small>}
        </div>}
        <div class="sp-im-field">
          <div class="sp-im-between">
            <label htmlFor={`${fieldId}-model`}>模型 ID</label>
            <button type="button" class="sp-im-link" onClick={()=>void run('models')}>
              {busy==='models'?'拉取中…':models.length?'重新拉取':'从接口拉取模型'}
            </button>
          </div>
          <input class="sp-im-input" id={`${fieldId}-model`} autoCapitalize="off" autocorrect="off" spellcheck={false} value={entry.model} placeholder={def.defaultModel?`默认：${def.defaultModel}`:'如 deepseek-chat / gemini-2.5-flash'}
            onInput={e=>patch({model:e.currentTarget.value})}/>
          {models.length>0 && <div class="sp-im-chips" aria-label="已拉取的模型" style={{maxHeight:144,overflowY:'auto'}}>
            {models.map(model=><button key={model} type="button" data-stn-action="choice" class="sp-im-chip" aria-pressed={model===entry.model} title={model}
              onClick={()=>patch({model})}><span>{model}</span></button>)}
          </div>}
        </div>
        <details class="sp-im-extra">
          <summary>智能识别与连通测试</summary>
          <div>
            <div class="sp-im-between">
              <button type="button" class="sp-im-link" onClick={()=>{changeRaw(EXAMPLES[sample]);setSample((sample+1)%EXAMPLES.length);}}>填入示例</button>
              <button type="button" class="sp-im-link" disabled={!entry.model.trim()} onClick={()=>void run('test')}>{busy==='test'?'测试中…':'测试连通'}</button>
            </div>
            <textarea class="sp-im-input" value={raw} placeholder="粘贴整段配置文本，自动拆填名称、地址、密钥与模型…" onInput={e=>changeRaw(e.currentTarget.value)}/>
            <button type="button" class="sp-im-btn" style={{alignSelf:'flex-end'}} onClick={parse}>一键识别填入</button>
          </div>
        </details>
      </fieldset>
      {confirmRemoval && <IllustSheetConfirm title="删除 API 配置" message={`从酒馆连接库删除「${initial?.name}」？此操作会影响共用这条连接的其他功能。`}
        onClose={()=>setConfirmRemoval(false)} onConfirm={()=>void remove()}/>}
    </IllustMobileSheet>;
  }
  return (
    <ApiDialog title={`${entry.id ? '编辑' : '新建'}${chat ? ' API 配置' : modeName}`} onClose={onClose} busy={Boolean(busy)}
      footer={<>
        {status && <ActionFeedback {...status} />}
        <button type="button" onClick={onClose} disabled={Boolean(busy)}>取消</button>
        <button data-stn-intent="save" type="button" class="primary" onClick={() => void run('save')} disabled={Boolean(busy)}>{busy === 'save' ? '保存中…' : onStored ? '保存并返回星忆' : onSaved ? '存入酒馆并选用' : chat ? '保存到酒馆' : '保存到 Luker'}</button></>}>
      <fieldset class="stm-api-v5-fields stm-api-v5-editor" disabled={Boolean(busy)}>
        {onSaved && <small>存入酒馆原生连接库，已填密钥会一起保存。所有引用此连接的功能都会跟随修改。</small>}
        <div class="stm-api-v5-smart">
          <div class="stm-api-v5-between"><b>智能识别粘贴</b>
            <button type="button" data-stn-action="tool" class="link" onClick={() => { changeRaw(EXAMPLES[sample]); setSample((sample + 1) % EXAMPLES.length); }}>填入示例</button>
          </div>
          <textarea value={raw} onInput={(event) => changeRaw(event.currentTarget.value)} placeholder="粘贴整段配置文本，自动拆填名称、地址、密钥与模型（不限于 sk- 开头）…" />
          <div data-stn-part="tools" class="stm-api-v5-actions"><button type="button" class="primary" onClick={parse}>一键识别填入</button></div>
        </div>
        <label>{chat ? '连接名称' : '配置名称'}<input value={entry.name} onInput={(event) => patch({ name: event.currentTarget.value })} /></label>
        <div class={chat ? 'stm-api-v5-form-grid' : ''}>
          {searchable ? <div class="stm-api-v5-field">
            <b>{chat ? '聊天补全来源' : '服务来源'}</b>
            <ApiChoiceField title="服务来源" options={sources} value={entry.source} placeholder={def.label} onPick={chooseSource}/>
          </div> : <label>{chat ? '聊天补全来源' : '服务来源'}{sourceSelect}</label>}
          {chat && <label>分组标签<input value={entry.group} placeholder="Claude / Gemini / DeepSeek" onInput={(event) => patch({ group: event.currentTarget.value })} /></label>}
        </div>
        {vertex && <>
          <div class="stm-api-v5-form-grid">
            <label>验证模式<select value={entry.vertexAuth ?? (entry.secretId ? '' : 'express')}
              onChange={e => {
                const auth = e.currentTarget.value === 'full' ? 'full' : 'express';
                setAccountJson(''); setVisible(false);
                patch({ vertexAuth: auth, apiKey: '', secretId: undefined, url: '' });
              }}>
              {!entry.vertexAuth && entry.secretId && <option value="" disabled>原有密钥</option>}
              <option value="express">API Key（Express）</option>
              <option value="full">服务账号 JSON</option>
            </select></label>
            <label>地区<input value={entry.vertexRegion ?? ''} placeholder="沿用酒馆地区" autoCapitalize="off"
              onInput={e => patch({ vertexRegion: e.currentTarget.value })}/></label>
          </div>
          {full && <div class="stm-api-v5-field">
            <label>服务账号 JSON
              <textarea autocomplete="off" spellcheck={false} style={{ WebkitTextSecurity: visible ? 'none' : 'disc' }} value={accountJson}
                placeholder={entry.secretId ? '已关联酒馆密钥，留空保留' : '粘贴完整的服务账号 JSON，或从文件导入'}
                onInput={e => { setAccountJson(e.currentTarget.value); setStatus(null); }}/>
            </label>
            <div data-stn-part="tools" class="stm-api-v5-actions">
              <button type="button" data-stn-action="tool" class="link" onClick={() => setVisible(!visible)}>{visible ? '隐藏' : '显示'}</button>
              <button data-stn-intent="import" type="button" class="link" onClick={() => document.getElementById(fieldId + '-json')?.click()}>导入 JSON 文件</button>
              <input hidden style={{ display: 'none' }} id={fieldId + '-json'} type="file" accept=".json,application/json"
                onChange={async e => {
                  const file = e.currentTarget.files?.[0]; e.currentTarget.value = '';
                  if (!file) return;
                  setBusy('file');
                  try { importAccount(await file.text()); }
                  catch { setStatus({ text: '无法读取 JSON 文件', tone: 'error' }); }
                  finally { setBusy(''); }
                }}/>
              <button type="button" data-stn-action="tool" class="link" onClick={async () => {
                setBusy('account');
                try {
                  const secretId = await activeVertexAccountId();
                  if (!secretId) throw new Error('酒馆未启用服务账号，请导入 JSON');
                  patch({ secretId, apiKey: '', url: '' }); setAccountJson('');
                  setStatus({ text: '已关联酒馆当前启用的服务账号', tone: 'success' });
                } catch (error) { setStatus({ text: (error as Error).message, tone: 'error' }); }
                finally { setBusy(''); }
              }}>使用酒馆已启用的账号</button>
            </div>
            <small>服务账号仅用于官方直连，保存到酒馆密钥库。请勿分享 JSON 或私钥截图。</small>
          </div>}
        </>}
        {!full && def.urlMode !== 'hidden' && <label>{def.urlMode === 'required' ? '接口地址（必填）' : '反代地址（选填，留空直连官方）'}
          <input type="url" value={entry.url} placeholder="https://api.example.com/v1" onInput={(event) => patch({ url: event.currentTarget.value })} />
        </label>}
        {entry.source === 'azure_openai' && <details>
          <summary>Azure 部署设置</summary>
          <div class="stm-api-v5-form-grid">
            <label>部署名称<input value={entry.azureDeployment ?? ''} placeholder="默认使用模型 ID"
              onInput={(event) => patch({ azureDeployment: event.currentTarget.value })} /></label>
            <label>API 版本<input value={entry.azureApiVersion ?? ''} placeholder="2024-02-15-preview"
              onInput={(event) => patch({ azureApiVersion: event.currentTarget.value })} /></label>
          </div>
        </details>}
        {entry.source === 'workers_ai' && <label>Cloudflare 账户 ID
          <input value={entry.workersAccountId ?? ''} onInput={(event) => patch({ workersAccountId: event.currentTarget.value })} />
        </label>}
        {!full && (def.secretKey || def.proxyKey) && <div class="stm-api-v5-field">
          <div class="stm-api-v5-between"><label htmlFor={`${fieldId}-key`}>API Key</label>
            <button type="button" data-stn-action="tool" class="link" onClick={() => setVisible(!visible)}>{visible ? '隐藏' : '显示'}</button>
          </div>
          <input id={`${fieldId}-key`} type={visible ? 'text' : 'password'} autocomplete="off" value={entry.apiKey}
            placeholder={vertex ? '输入 API Key，或粘贴服务账号 JSON 自动切换模式' : keyHint}
            onPaste={event => {
              if (!vertex) return;
              const text = event.clipboardData?.getData('text/plain') ?? '';
              if (!looksLikeServiceAccount(text)) return;
              event.preventDefault();
              importAccount(text);
            }}
            onInput={(event) => patch({ apiKey: event.currentTarget.value })} />
          {def.proxyKey && <small>自定义地址密钥随 Luker 配置保存，此处默认掩码显示</small>}
        </div>}
        <div class="stm-api-v5-field">
          <div class="stm-api-v5-between"><label htmlFor={`${fieldId}-model`}>模型 ID</label>
            {chat && <div data-stn-part="tools" class="stm-api-v5-actions">
              <button type="button" data-stn-action="tool" class="link" onClick={() => void run('models')}>{busy === 'models' ? '拉取中…' : models.length ? '重新拉取' : '拉取模型'}</button>
              <button type="button" data-stn-action="tool" class="link" disabled={!entry.model.trim()} onClick={() => void run('test')}>{busy === 'test' ? '测试中…' : '测试连通'}</button>
            </div>}
          </div>
          <input id={`${fieldId}-model`} autoCapitalize="off" autocorrect="off" spellcheck={false} value={entry.model} placeholder={def.defaultModel ? `默认：${def.defaultModel}` : '可直接手填模型 ID，无需先拉取'}
            onInput={(event) => patch({ model: event.currentTarget.value })} />
        </div>
        {chat && <div class="stm-api-v5-field">
          <div class="stm-api-v5-between">
            <small>手动模型 · 随此连接保存</small>
            <button data-stn-intent="add" type="button" class="link" disabled={!entry.model.trim() || manual.includes(entry.model.trim())}
              onClick={() => patch({ manualModels: [...manual, entry.model.trim()] })}>＋ 添加到列表</button>
          </div>
          {manual.map(id => <div key={id} class="stm-api-v5-between">
            <button type="button" data-stn-action="tool" class="link" style={{overflowWrap:'anywhere', whiteSpace:'normal', minWidth:0}}
              aria-pressed={entry.model.trim() === id} onClick={() => patch({ model: id })}>{id}</button>
            <button data-stn-intent="remove" type="button" class="link" aria-label={'从列表移除 ' + id}
              onClick={() => patch({ manualModels: manual.filter(m => m !== id) })}>移除</button>
          </div>)}
        </div>}
        {chat && <small>只用一个模型时，手填 ID 后直接保存即可。{vertex && '部分酒馆不提供 Vertex 在线模型列表。'}</small>}
        {choices.length > 0 && (searchable
          ? <ApiChoiceField title={listLabel} options={choices.map(value => ({ value, label: value }))}
              value={entry.model} placeholder={listLabel + ' · ' + choices.length} onPick={model => patch({ model })}/>
          : <label>{listLabel}<select value={choices.includes(entry.model) ? entry.model : ''} onChange={event => patch({ model: event.currentTarget.value })}>
          <option value="" disabled>从 {choices.length} 个模型中选择</option>
          {choices.map(model => <option key={model} value={model}>{model}</option>)}
        </select></label>)}
        {chat && !onSaved && !onStored && <div class="stm-api-v5-divider">
          <label class="stm-api-v5-between"><b>{onApplyMvu ? '保存后立即应用到 MVU 副 API' : '保存后立即切换为当前主连接'}</b>
            <input data-stn-part="check" type="checkbox" checked={apply} onChange={(event) => setApply(event.currentTarget.checked)} />
          </label>
          {!onApplyMvu && <small>勾选后会立刻切走当前聊天的接口，正在生成回复时会中断</small>}
        </div>}
      </fieldset>
    </ApiDialog>
  );
}
