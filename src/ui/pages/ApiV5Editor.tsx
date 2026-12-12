import { useId, useState } from 'preact/hooks';
import { toast } from '../../st/st';
import { parseApiPaste } from '../../tools/studio/apiImport';
import {
  applyApiVaultEntry, probeChatConfiguration, saveApiVaultEntry,
  type ApiMode, type ApiVaultEntry,
} from '../../tools/studio/apiVault';
import { API_SOURCES, COMMON_API_SOURCE_COUNT, getApiSourceMeta, getAvailableApiSources } from '../../tools/studio/apiSources';
import { ApiDialog } from './ApiV5Parts';

const EXAMPLES = [
  '【薄荷公益站】\n接口地址：https://mint-relay.example.com/v1\nAPI Key：sk-mint-example-not-a-real-key\n推荐模型：claude-sonnet-4-5-20250929',
  '火山方舟\n地址：https://ark.cn-beijing.volces.com/api/v3\n令牌：7f3a9c12-4b8e-4d21-9e0a-123456789abc\n模型：deepseek-r1-250120',
  'https://relay.example.com/v1 a8f9e2c4b6d103948576a1b2c3d4e5f6 gemini-2.5-pro',
];

export function ApiV5Editor({ initial, mode = 'cc', onClose, onApplyMvu, onSaved }: {
  initial?: Partial<ApiVaultEntry>; mode?: ApiMode; onClose: () => void;
  onSaved?: (entry: ApiVaultEntry, key: string) => void | Promise<void>;
  onApplyMvu?: (entry: ApiVaultEntry, key: string) => void;
}) {
  const fieldId = useId();
  const sources = getAvailableApiSources(mode);
  const [entry, setEntry] = useState({
    name: '', group: '', model: '', url: '', apiKey: '',
    source: sources[0]?.value ?? '', ...initial,
  });
  const [apply, setApply] = useState(Boolean(onApplyMvu));
  const [visible, setVisible] = useState(false);
  const [raw, setRaw] = useState('');
  const [sample, setSample] = useState(0);
  const [status, setStatus] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState('');
  const [models, setModels] = useState<string[]>([]);
  const def = getApiSourceMeta(entry.source, mode);
  const chat = mode === 'cc';
  const sourceSupported = sources.some(({ value }) => value === entry.source);
  const patch = (values: Partial<ApiVaultEntry>) => {
    setEntry((old) => ({ ...old, ...values }));
    setStatus(null);
    if (Object.hasOwn(values, 'url') || Object.hasOwn(values, 'source') || Object.hasOwn(values, 'apiKey')) setModels([]);
  };

  const parse = () => {
    const result = parseApiPaste(raw);
    if (!Object.keys(result).length) { setStatus({ text: '未识别到地址、密钥或模型', error: true }); return; }
    if (!chat || !sources.some(({ value }) => value === result.source)) delete result.source;
    patch({
      ...result,
      ...(result.source && result.source !== entry.source ? { secretId: undefined } : {}),
    });
    setStatus({ text: '已填入识别到的字段，请核对后保存' });
  };

  async function run(action: 'models' | 'test' | 'save') {
    if (busy) return;
    setBusy(action);
    setStatus(null);
    try {
      if (action === 'save') {
        if (!sourceSupported) throw new Error('当前酒馆不支持这个服务来源');
        if (!entry.name.trim()) throw new Error('请填写连接名称');
        if (apply && onApplyMvu && !entry.apiKey.trim()) throw new Error('请填写 MVU 副 API 的密钥');
        const saved = await saveApiVaultEntry({ ...entry, mode }, { activate: apply && !onApplyMvu });
        if (apply && onApplyMvu) onApplyMvu(saved, entry.apiKey);
        else if (apply) await applyApiVaultEntry(saved, entry.apiKey);
        await onSaved?.(saved, entry.apiKey);
        toast('success', chat ? '已保存到酒馆' : '已保存到 Luker');
        onClose();
      } else {
        if (action === 'models') setModels([]);
        const found = await probeChatConfiguration(entry, action, {
          useActiveCredentials: Boolean(initial?.nativeProfileId && initial.source === entry.source && initial.url === entry.url),
        });
        if (action === 'models') setModels(found);
        setStatus({ text: action === 'test' ? `连通成功 · ${entry.model}`
          : found.length ? `已拉取 ${found.length} 个模型，可在下方选择` : '接口未返回模型列表，可手动填写模型 ID' });
      }
    } catch (error) {
      const message = (error as Error).message;
      setStatus({ text: entry.apiKey.trim() ? message.replaceAll(entry.apiKey.trim(), '••••') : message, error: true });
    } finally { setBusy(''); }
  }

  const sourceOption = (source: typeof def) => <option key={source.value} value={source.value}>{source.label}</option>;
  const modeName = mode === 'embed' ? '嵌入配置' : '重排序配置';
  return (
    <ApiDialog title={`${entry.id ? '编辑' : '新建'}${chat ? ' API 配置' : modeName}`} onClose={onClose} busy={Boolean(busy)}
      footer={<><button type="button" onClick={onClose} disabled={Boolean(busy)}>取消</button>
        <button type="button" class="primary" onClick={() => void run('save')} disabled={Boolean(busy)}>{busy === 'save' ? '保存中…' : chat ? '保存到酒馆' : '保存到 Luker'}</button></>}>
      <fieldset class="stm-api-v5-fields stm-api-v5-editor" disabled={Boolean(busy)}>
        <div class="stm-api-v5-smart">
          <div class="stm-api-v5-between"><b>智能识别粘贴</b>
            <button type="button" class="link" onClick={() => { setRaw(EXAMPLES[sample]); setSample((sample + 1) % EXAMPLES.length); }}>填入示例</button>
          </div>
          <textarea value={raw} onInput={(event) => setRaw(event.currentTarget.value)} placeholder="粘贴整段配置文本，自动拆填名称、地址、密钥与模型（不限于 sk- 开头）…" />
          <div class="stm-api-v5-actions"><button type="button" class="primary" onClick={parse}>一键识别填入</button></div>
        </div>
        <label>{chat ? '连接名称' : '配置名称'}<input value={entry.name} onInput={(event) => patch({ name: event.currentTarget.value })} /></label>
        <div class={chat ? 'stm-api-v5-form-grid' : ''}>
          <label>{chat ? '聊天补全来源' : '服务来源'}
            <select value={entry.source} onChange={(event) => {
              patch({ source: event.currentTarget.value, apiKey: '', secretId: undefined, url: '', model: '',
                azureDeployment: undefined, azureApiVersion: undefined, workersAccountId: undefined });
              setVisible(false);
            }}>
              {!sourceSupported && <option value={entry.source} disabled>{def.label}</option>}
              {chat ? <>
                <optgroup label="常用来源">{sources.filter((source) => API_SOURCES.indexOf(source) < COMMON_API_SOURCE_COUNT).map(sourceOption)}</optgroup>
                <optgroup label="更多官方来源">{sources.filter((source) => API_SOURCES.indexOf(source) >= COMMON_API_SOURCE_COUNT).map(sourceOption)}</optgroup>
              </> : sources.map(sourceOption)}
            </select>
          </label>
          {chat && <label>分组标签<input value={entry.group} placeholder="Claude / Gemini / DeepSeek" onInput={(event) => patch({ group: event.currentTarget.value })} /></label>}
        </div>
        {def.urlMode !== 'hidden' && <label>{def.urlMode === 'required' ? '接口地址（必填）' : '反代地址（选填，留空直连官方）'}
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
        {(def.secretKey || def.proxyKey) && <div class="stm-api-v5-field">
          <div class="stm-api-v5-between"><label htmlFor={`${fieldId}-key`}>API Key</label>
            <button type="button" class="link" onClick={() => setVisible(!visible)}>{visible ? '隐藏' : '显示'}</button>
          </div>
          <input id={`${fieldId}-key`} type={visible ? 'text' : 'password'} autocomplete="off" value={entry.apiKey}
            placeholder={entry.secretId || entry.id ? '留空保留现有密钥' : '输入密钥'}
            onInput={(event) => patch({ apiKey: event.currentTarget.value })} />
          {def.proxyKey && <small>自定义地址密钥随 Luker 配置保存，此处默认掩码显示</small>}
        </div>}
        <div class="stm-api-v5-field">
          <div class="stm-api-v5-between"><label htmlFor={`${fieldId}-model`}>模型 ID</label>
            {chat && <div class="stm-api-v5-actions">
              <button type="button" class="link" onClick={() => void run('models')}>{busy === 'models' ? '拉取中…' : '拉取模型'}</button>
              <button type="button" class="link" disabled={!entry.model.trim()} onClick={() => void run('test')}>{busy === 'test' ? '测试中…' : '测试连通'}</button>
            </div>}
          </div>
          <input id={`${fieldId}-model`} value={entry.model} placeholder={def.defaultModel ? `默认：${def.defaultModel}` : '输入或点右侧拉取'}
            onInput={(event) => patch({ model: event.currentTarget.value })} />
        </div>
        {models.length > 0 && <select aria-label="已拉取的模型" value={entry.model} onChange={(event) => patch({ model: event.currentTarget.value })}>
          {!models.includes(entry.model) && <option value={entry.model}>从已拉取的模型中选择</option>}
          {models.map((model) => <option key={model} value={model}>{model}</option>)}
        </select>}
        {status && <p class={`stm-api-v5-feedback ${status.error ? 'is-error' : 'is-success'}`}
          role={status.error ? 'alert' : 'status'}>{status.text}</p>}
        {chat && !onSaved && <div class="stm-api-v5-divider">
          <label class="stm-api-v5-between"><b>{onApplyMvu ? '保存后立即应用到 MVU 副 API' : '保存后立即切换为当前主连接'}</b>
            <input type="checkbox" checked={apply} onChange={(event) => setApply(event.currentTarget.checked)} />
          </label>
          {!onApplyMvu && <small>勾选后会立刻切走当前聊天的接口，正在生成回复时会中断</small>}
        </div>}
      </fieldset>
    </ApiDialog>
  );
}
