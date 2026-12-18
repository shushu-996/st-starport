import { sharedUrl } from '../../tools/studio/sharedApi';
import { ApiChoices } from './StudioConnections';
import { useEffect, useState } from 'preact/hooks';
import { applyVaultChannelToMvuSettings, normalizeMvuBaseUrl, toMvuStoredApiUrl } from '../../core/mvu';
import { toast } from '../../st/st';
import { apiVaultEntries, canReadApiKeys, ensureApiVaultLoaded, findApiVaultEntry, readApiEntryKey, type ApiVaultEntry } from '../../tools/studio/apiVault';
import { scanPluginApis, type ScannedApi } from '../../tools/studio/apiImport';
import { readMvuSettings, updateMvuSettings } from '../../tools/vars/mvuControl';
import { ApiV5Editor } from './ApiV5Editor';
import { ApiDialog } from './ApiV5Parts';

export async function useMvuApiEntry(entry: ApiVaultEntry, supplied = ''): Promise<boolean> {
  const url = toMvuStoredApiUrl(entry.url, entry.source);
  if (!url || !sharedUrl(entry,'director')) {
    toast('warning', '此服务没有可用于 MVU 的 OpenAI 兼容地址');
    return false;
  }
  const ex = readMvuSettings().额外模型解析配置;
  const matches = ex.api方案列表.find((scheme) => (scheme.名称 === entry.name || scheme.名称.startsWith(`${entry.name} (`))
    && normalizeMvuBaseUrl(scheme.api地址) === normalizeMvuBaseUrl(url) && scheme.模型名称 === entry.model);
  // 同址同模型也可能属于不同账户，不借用旧方案或当前 MVU 的密钥。
  const key = supplied.trim() || await readApiEntryKey(entry);
  if (entry.nativeProfileId) {
    const current = findApiVaultEntry(entry.nativeProfileId);
    if (!current || current.url !== entry.url || current.source !== entry.source || current.secretId !== entry.secretId ||
        current.model !== entry.model || current.apiKey !== entry.apiKey) {
      throw new Error('连接已变更，请重新选择。');
    }
  }
  if (!key) return false;
  let name = matches?.名称 || entry.name;
  if (supplied.trim() && !matches) {
    let suffix = 2;
    while (ex.api方案列表.some((item) => item.名称 === name)) name = `${entry.name} (${suffix++})`;
  }
  updateMvuSettings((current) => {
    const next = applyVaultChannelToMvuSettings(current, { ...entry, name, url, apiKey: key }, {
      enableExtraMethod: true, saveToProfile: Boolean(supplied.trim()),
    });
    if (!supplied.trim()) next.额外模型解析配置.当前api方案 = matches?.密钥 === key ? matches.名称 : '';
    if (!entry.model.trim()) next.额外模型解析配置.模型名称 = '';
    return next;
  }, { flushImmediate: true });
  toast('success', `已将「${entry.name}」应用到 MVU 副 API`);
  return true;
}

export function ApiMvuPicker({ onClose, initial, onApplied }: { onClose: () => void; initial?: ApiVaultEntry; onApplied?: () => void }) {
  const [exposure, setExposure] = useState<boolean | null>(null);
  const [dialog, setDialog] = useState<'list' | 'help' | 'new' | 'key'>(initial ? 'key' : 'list');
  const [target, setTarget] = useState(initial);
  const [key, setKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [busy, setBusy] = useState(false);
  const [scanned] = useState(() => scanPluginApis().filter(e => sharedUrl({...e,updatedAt:0},'director')));
  const [problem, setProblem] = useState('');
  const finish = () => { onClose(); onApplied?.(); };
  const native = apiVaultEntries.value.filter(item => sharedUrl(item,'director'));
  useEffect(() => { void ensureApiVaultLoaded(); void canReadApiKeys().then(setExposure); }, []);

  const back = () => {
    if (initial) onClose();
    else { setDialog('list'); setKey(''); setShowKey(false); setProblem(''); }
  };

  async function select(entry: ApiVaultEntry, supplied = '') {
    if (busy) return;
    setBusy(true);
    setProblem('');
    try {
      if (await useMvuApiEntry(entry, supplied)) { finish(); return; }
      if (!sharedUrl(entry,'director')) return;
      setTarget(entry);
      setDialog('key');
    } catch (error) {
      setProblem((error as Error).message);
    } finally { setBusy(false); }
  }

  const chooseScanned = (item: ScannedApi) => {
    updateMvuSettings((current) => ({
      ...current,
      更新方式: '额外模型解析',
      额外模型解析配置: {
        ...current.额外模型解析配置, 模型来源: '自定义', 当前api方案: '',
        api地址: toMvuStoredApiUrl(item.url, item.source), 模型名称: item.model, 密钥: item.apiKey, customApiKey: item.apiKey,
      },
    }), { flushImmediate: true });
    toast('success', `已将「${item.name}」应用到 MVU 副 API`);
    finish();
  };

  if (dialog === 'new') return <ApiV5Editor onClose={back} onApplyMvu={async (entry, raw) => {
    if (!await useMvuApiEntry(entry, raw)) throw new Error('已存入酒馆，但未能应用到 MVU。');
    finish();
  }} />;
  if (dialog === 'help') return <ApiDialog title="如何免填 API Key" onClose={back}>
    <p>打开酒馆目录下的 <code>config.yaml</code>，将以下设置改为 <code>true</code>，然后重启酒馆。</p>
    <pre class="stm-api-v5-note">{'allowKeysExposure: true'}</pre>
    <p>开启后，能访问酒馆的页面和插件可能读取保存的密钥。多人共用或对外开放的酒馆建议保持关闭，逐条补填即可。</p>
  </ApiDialog>;
  if (dialog === 'key' && target) return (
    <ApiDialog title="补填一次密钥" onClose={back} busy={busy}
      footer={<>
        <button type="button" disabled={busy} onClick={() => {
          updateMvuSettings((current) => ({
            ...current,
            额外模型解析配置: {
              ...current.额外模型解析配置, 模型来源: '自定义', 当前api方案: '',
              api地址: toMvuStoredApiUrl(target.url, target.source), 模型名称: target.model, 密钥: '', customApiKey: '',
            },
          }), { flushImmediate: true });
          finish();
        }}>仅带入 URL 与模型</button>
        <button data-stn-intent="save" type="button" class="primary" disabled={!key.trim() || busy}
          onClick={() => void select(target, key)}>保存并应用到 MVU</button>
      </>}>
      <div class="stm-api-v5-note">{target.name}<br />{target.model} · {target.url || toMvuStoredApiUrl('', target.source)}</div>
      <label class="stm-api-v5-field"><span class="stm-api-v5-between">API Key
        <button type="button" class="link" onClick={() => setShowKey(!showKey)}>{showKey ? '隐藏' : '显示'}</button>
      </span><input type={showKey ? 'text' : 'password'} autocomplete="off" value={key}
        onInput={(event) => setKey(event.currentTarget.value)} /></label>
      {problem && <p role="alert" class="stm-api-v5-note">{problem}</p>}
    </ApiDialog>
  );

  return <ApiChoices title="同步给外部插件 · MVU" onClose={onClose} busy={busy} problem={problem}
    groups={[
      {label:'其他插件已填',hint:'直接可用',items:scanned.map(item=>({
        name:item.name,detail:item.plugin+' · '+(item.model || item.url),select:()=>chooseScanned(item),
      }))},
      {label:'酒馆 API 配置',hint:exposure ? '直接可用' : exposure === false ? '首次需填 Key' : '',items:native.map(item=>({
        name:item.name,detail:item.model || item.group,select:()=>select(item),
      }))},
    ]}
    footer={<button data-stn-intent="create" type="button" class="primary" onClick={() => setDialog('new')} disabled={busy}>＋ 新建连接</button>}>
    <p class="stm-api-v5-note">选用会把地址、密钥和模型一次性复制给 MVU。以后修改副 API，请在这里重新同步。</p>
    {exposure === false && <div class="stm-api-v5-between stm-api-v5-note">
      <span>选酒馆原有的 API 配置需补填一次 Key</span>
      <button type="button" class="link" onClick={() => setDialog('help')}>如何免填 ›</button>
    </div>}
  </ApiChoices>;
}
