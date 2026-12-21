import { SheetDock } from '../SheetDock';
import { useCardLocal } from './CardLocalNav';
import { useEffect, useRef, useState } from 'preact/hooks';
import { ctx, settings, toast, type Any } from '../../st/st';
import { archiveVersion, presetNames, thumbnailUrl } from '../../tools/cards/cards';
import { globalValue, heldByCard, presetModel, setCardItem, setGlobalModel, setPresetModel } from '../../tools/env/setup';
import { stModelList, currentModel, modelsApply, presetBindsConnection, sameModel, withoutModelGuard, type ModelChoice } from '../../tools/model';
import { apiLiveTick, apiModelHistory, ensureApiVaultLoaded, getActiveApiEntry, getLiveApiState, matchesLiveConnection, saveConnectionModel, probeChatConfiguration, type ApiVaultEntry } from '../../tools/studio/apiVault';
import { getApiSourceMeta, getAvailableApiSources } from '../../tools/studio/apiSources';
import { MvuApiConfigCard } from '../MvuApiConfigCard';
import { openNativeDrawerFromSheet } from '../../shell/drawers';
import { requestedModelsTab } from '../views';
import { ApiVaultSection } from './ApiVaultSection';
import { ApiDialog, ApiSearch } from './ApiV5Parts';
import { RspChevron } from './rspShared';

type ModelTarget =
  | { kind: 'global'; name: string; model: ModelChoice | null }
  | { kind: 'card'; avatar: string; name: string; model: ModelChoice | null }
  | { kind: 'preset'; name: string; model: ModelChoice | null };
type ModelsTab = 'connections' | 'bindings' | 'mvu';

const TABS: { key: ModelsTab; label: string }[] = [
  { key: 'connections', label: 'API 连接' },
  { key: 'bindings', label: '模型绑定' },
  { key: 'mvu', label: 'MVU 副 API' },
];

function ModelPicker({ target, onClose, onUse, saving }: {
  target: ModelTarget; onClose: () => void; onUse: (model: ModelChoice | null, connection?: ApiVaultEntry) => void; saving: boolean;
}) {
  const current = getLiveApiState();
  const active = getActiveApiEntry();
  const sources = getAvailableApiSources('cc');
  const [source, setSource] = useState(target.kind === 'global' ? current.source : target.model?.source || current.source);
  const [selected, setSelected] = useState(target.model?.source === source ? target.model.model : target.kind === 'global' && heldByCard('model') === null ? current.model : '');
  const [query, setQuery] = useState('');
  const live = source === current.source ? current : getLiveApiState(source);
  const [models, setModels] = useState(() => apiModelHistory(live, true).ids);
  const [checked, setChecked] = useState(models.length > 0);
  const [status, setStatus] = useState<{ text: string; error: boolean } | null>(null);
  const [busy, setBusy] = useState<'models' | 'test' | null>(null);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  const model = query.trim() || selected;
  const q = query.trim().toLocaleLowerCase();
  const local = !models.length && source !== 'custom' ? stModelList(source).map(o => o.id) : [];
  const manual = active?.source === source && active.url === live.url ? active.manualModels ?? [] : [];
  const options = [...new Set([...manual, ...(models.length ? models : local)])].filter((id) => id.toLocaleLowerCase().includes(q));

  const selectModel = (id: string) => {
    setSelected(id);
    setQuery('');
    setStatus(null);
  };

  async function probe(action: 'models' | 'test') {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(action);
    setStatus(null);
    const history = apiModelHistory(live, true);
    try {
      const result = await probeChatConfiguration({ ...live, model }, action, {
        useActiveCredentials: true, signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      if (action === 'models') {
        if (result.length) {
          history.remember(result);
          setModels(result);
        } else if (models.length) {
          setStatus({ text: '站点未返回模型，已保留上次列表。', error: false });
        }
        setChecked(true);
      } else {
        setStatus({ text: `连通成功 · ${model}`, error: false });
      }
    } catch (error) {
      if (!controller.signal.aborted) setStatus({ text: (error as Error).message, error: true });
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setBusy(null);
    }
  }

  const connection = target.kind === 'global' && active && matchesLiveConnection(active, current) ? active : undefined;
  function useModel() {
    if (!model || !source) return;
    onUse({ source, model });
  }

  return <ApiDialog title={`选择模型 · ${target.kind === 'global' ? active?.name || live.meta.label : target.name}`} onClose={onClose} busy={saving}
    footer={<>
      <button type="button" disabled={Boolean(busy) || saving} onClick={() => void probe('models')}>
        {busy === 'models' ? '拉取中…' : checked ? '重新拉取模型' : '拉取模型'}
      </button>
      <button type="button" disabled={!model || Boolean(busy) || saving} onClick={() => void probe('test')}>
        {busy === 'test' ? '测试中…' : '测试连通'}
      </button>
      <button type="button" class={connection ? '' : 'primary'} disabled={!model || Boolean(busy) || saving} onClick={useModel}>
        {connection ? '仅使用' : '使用模型'}
      </button>
      {connection && <button type="button" data-stn-intent="save" class="primary" disabled={!model || Boolean(busy) || saving}
        onClick={() => onUse({ source, model }, connection)}>使用并保存</button>}
    </>}>
    <div class="stm-api-v5-model-picker">
      <p class="stm-api-v5-muted">{[live.meta.label, live.url.replace(/^https?:\/\//, '')].filter(Boolean).join(' · ')}</p>
      {connection && <small>「使用并保存」会更新「{connection.name}」的模型，下次切回时生效。仅使用不会改动连接库。</small>}
      {target.kind !== 'global' && <label class="stm-api-v5-field">服务来源
        <select value={source} disabled={Boolean(busy) || saving} onChange={(event) => {
          const next = event.currentTarget.value;
          setSource(next);
          selectModel(target.model?.source === next ? target.model.model : '');
          const cached = apiModelHistory(getLiveApiState(next), true).ids;
          setModels(cached);
          setChecked(cached.length > 0);
        }}>
          {!sources.some((item) => item.value === source) && <option value={source}>{live.meta.label}</option>}
          {sources.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </label>}
      <ApiSearch value={query} disabled={Boolean(busy) || saving} onChange={(value) => { setQuery(value); setStatus(null); }} placeholder="搜索模型 ID，或直接输入模型…" />
      {model && <div data-stn-part="subsection" class="stm-api-v5-model-candidate"><small>待使用模型</small> <b>{model}</b></div>}
      {!!manual.length && <small>当前连接的手动模型排在前面。</small>}
      {!!local.length && <small>酒馆内置模型，实际可用性以测试为准。也可直接手填 ID。</small>}
      {options.length > 0 && <div class="stm-api-v5-picker-list stm-api-v5-site-models" aria-label={local.length ? '酒馆模型' : '站点返回的模型'}>
        {options.map((id) => <button type="button" class="stm-api-v5-row stm-api-v5-picker-option" key={id}
          aria-pressed={id === selected && !query} disabled={Boolean(busy) || saving}
          onClick={() => selectModel(id)}>{id}</button>)}
      </div>}
      {busy === 'models' && <p class="stm-api-v5-empty" role="status">正在拉取站点模型…</p>}
      {!busy && !options.length && !status && <p class="stm-api-v5-empty">
        {models.length ? '没有匹配的站点模型，可使用输入的 ID。' : checked ? '站点未返回模型列表，可手动输入 ID。' : '点「拉取模型」查看当前站点提供的模型。'}
      </p>}
      {status && <p class={`stm-api-v5-feedback ${status.error ? 'is-error' : 'is-success'}`}
        role={status.error ? 'alert' : 'status'}>{status.text}</p>}
      {target.kind !== 'global' && target.model && <button type="button" class="link stm-api-v5-clear-binding"
        disabled={Boolean(busy) || saving} onClick={() => onUse(null)}>取消专用模型</button>}
    </div>
  </ApiDialog>;
}

export function ApiModelsPage() {
  void archiveVersion.value;
  void apiLiveTick.value;
  const local = useCardLocal();
  const reqTab = local ? null : requestedModelsTab.value;
  const [tab, setTab] = useState<ModelsTab>(() => reqTab ?? 'connections');
  useEffect(() => {
    if (!reqTab) return;
    setTab(reqTab);
    requestedModelsTab.value = null;
  }, [reqTab]);
  const [scope, setScope] = useState<'card' | 'preset'>('card');
  const [target, setTarget] = useState<ModelTarget | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { void ensureApiVaultLoaded(); }, []);
  const enabled = modelsApply();
  const globalModel = enabled ? (globalValue('model') as ModelChoice | null)
    ?? (heldByCard('model') === null ? currentModel() : null) : null;
  const cards: Extract<ModelTarget, { kind: 'card' }>[] = (ctx().characters ?? []).flatMap((character: Any) => {
    const model = settings().profiles[character.avatar]?.model;
    return model ? [{ kind: 'card', name: String(character.name), avatar: String(character.avatar), model }] : [];
  });
  const presets: Extract<ModelTarget, { kind: 'preset' }>[] = presetNames().flatMap((name) => {
    const model = presetModel(name);
    return model ? [{ kind: 'preset', name, model }] : [];
  });
  const live = getLiveApiState();
  const active = getActiveApiEntry();
  const globalTarget = () => setTarget({ kind: 'global', model: globalModel, name: '全局模型' });

  async function assign(next: ModelTarget, model: ModelChoice | null, connection?: ApiVaultEntry) {
    if (saving) return;
    setSaving(true);
    try {
      const applied = await withoutModelGuard(async () => {
        if (next.kind === 'preset') return setPresetModel(next.name, model);
        if (next.kind === 'card') await setCardItem(next.avatar, next.name, 'model', model);
        if (next.kind === 'global' && model) {
          await setGlobalModel(model);
          if (!sameModel(globalValue('model') as ModelChoice | null, model)) return false;
          if (connection) {
            try { await saveConnectionModel(connection, model.model); }
            catch (error) { throw new Error('已使用模型，但未能更新连接。' + (error as Error).message); }
            toast('success', `已更新「${connection.name}」的模型`);
          }
          return true;
        }
        return true;
      });
      if (applied) setTarget(null);
    } catch (error) { toast('warning', (error as Error).message); }
    finally { setSaving(false); }
  }

  return <div class="stn-page stm-api-v5-page">
    <SheetDock class="stm-resource-tabs" role="tablist" aria-label="模型与 API">
      {TABS.map(({ key, label }) => <button type="button" role="tab" key={key}
        aria-selected={tab === key} onClick={() => setTab(key)}>{label}</button>)}
    </SheetDock>
    {tab === 'connections' && <ApiVaultSection globalModel={globalModel} onModelPick={globalTarget} onMvuApplied={() => setTab('mvu')} onCardBinding={(avatar) => {
      const card = cards.find((item) => item.avatar === avatar);
      if (card) { setTab('bindings'); setScope('card'); setTarget(card); }
    }} />}
    {tab === 'bindings' && <section class="stm-api-v5">
      {enabled ? <>
        <div data-stn-frame="card" class="stm-api-v5-card">
          <div class="stm-api-v5-between">
            <div class="stm-api-v5-info">
              <small>全局兜底模型（与「API 连接」同步）</small>
              <b>{globalModel?.model || '未指定模型'}</b>
              {globalModel && <small>{getApiSourceMeta(globalModel.source).label}</small>}
            </div>
            <button type="button" data-stn-action="tool" class="stm-inline-chev-btn" onClick={globalTarget}>
              <span>更改</span>
              <RspChevron size={12} />
            </button>
          </div>
          {heldByCard('model') !== null && <p class="stm-api-v5-binding-note">当前角色正在使用专用模型，换别的角色后应用这里的修改。</p>}
        </div>
        <div data-stn-part="segments" class="stm-sub-pills stm-sub-tabs stm-api-subtabs-row" role="tablist" aria-label="模型绑定范围">
          <button type="button" class="stm-chip-btn" role="tab" aria-selected={scope === 'card'} onClick={() => setScope('card')}>角色卡专用 {cards.length}</button>
          <button type="button" class="stm-chip-btn" role="tab" aria-selected={scope === 'preset'} onClick={() => setScope('preset')}>预设专用 {presets.length}</button>
          {!local && <button type="button" class="stm-rsp-link-btn stm-subtabs-native-btn" onClick={() => openNativeDrawerFromSheet('api')}>
            原生面板 ↗
          </button>}
        </div>
        <div data-stn-frame="card" class="stm-api-v5-card">
          <header class="stm-api-v5-between"><strong>{scope === 'card' ? '角色卡专用模型' : '预设专用模型'}</strong>
            <small>{scope === 'card' ? '进卡自动切换' : '换预设自动切换'}</small></header>
          {(scope === 'card' ? cards : presets).map((row) => <div class="stm-api-v5-row" key={row.kind === 'card' ? row.avatar : row.name}>
            {row.kind === 'card' && <img class="stm-api-v5-avatar" src={thumbnailUrl(row.avatar)} alt="" />}
            <span class="stm-api-v5-info"><b>{row.name}</b><small>{row.model && `${row.model.model} · ${getApiSourceMeta(row.model.source).label}`}</small></span>
            <div data-stn-part="tools" class="stm-api-v5-actions">
              <button type="button" disabled={saving} onClick={() => setTarget(row)}>更换</button>
              <button type="button" class="danger stm-api-v5-outline" disabled={saving} onClick={() => void assign(row, null)}>取消</button>
            </div>
          </div>)}
          {!(scope === 'card' ? cards : presets).length && <p class="stm-api-v5-empty">还没有专用模型</p>}
          {scope === 'preset' && !presetBindsConnection() && <p class="stm-api-v5-caption">酒馆关着「将预设与 API 配置绑定」，换预设时暂不切换模型。</p>}
        </div>
        <p class="stm-api-v5-caption">生效顺序：角色卡专用 › 预设专用 › 全局模型</p>
      </> : <p class="stm-api-v5-caption">切回聊天补全后可修改模型绑定。</p>}
    </section>}
    {tab === 'mvu' && <MvuApiConfigCard />}
    {target && <ModelPicker key={JSON.stringify([target.kind, target.name, active?.id, active?.secretId, live.source, live.url,
      live.vertexAuth, live.vertexRegion, live.azureDeployment, live.azureApiVersion, live.workersAccountId])} target={target} saving={saving} onClose={() => setTarget(null)}
      onUse={(model, connection) => void assign(target, model, connection)} />}
  </div>;
}
