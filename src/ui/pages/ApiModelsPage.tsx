import { useEffect, useState } from 'preact/hooks';
import { ctx, settings, toast, type Any } from '../../st/st';
import { archiveVersion, presetNames, thumbnailUrl } from '../../tools/cards/cards';
import { globalValue, heldByCard, presetModel, setCardItem, setGlobalModel, setPresetModel } from '../../tools/env/setup';
import { currentModel, modelLabel, modelsApply, presetBindsConnection, sameModel, stModelList, withoutModelGuard, type ModelChoice } from '../../tools/model';
import { apiVaultEntries, apiLiveTick, ensureApiVaultLoaded } from '../../tools/studio/apiVault';
import { getAvailableApiSources } from '../../tools/studio/apiSources';
import { MvuApiConfigCard } from '../MvuApiConfigCard';
import { ApiVaultSection } from './ApiVaultSection';
import { ApiDialog, ApiSearch } from './ApiV5Parts';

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
  target: ModelTarget; onClose: () => void; onUse: (model: ModelChoice | null) => void; saving: boolean;
}) {
  const [query, setQuery] = useState('');
  const [input, setInput] = useState('');
  const sources = getAvailableApiSources('cc');
  const [source, setSource] = useState(target.model?.source || currentModel()?.source || sources[0]?.value || '');
  const byModel = new Map(stModelList(source).map((item) => [item.id, item.label]));
  for (const entry of apiVaultEntries.value) {
    if (entry.source === source && entry.model && !byModel.has(entry.model)) byModel.set(entry.model, entry.model);
  }
  if (target.model?.source === source && !byModel.has(target.model.model)) byModel.set(target.model.model, target.model.model);
  const q = query.trim().toLocaleLowerCase();
  const options = [...byModel].filter(([id, label]) => `${id} ${label}`.toLocaleLowerCase().includes(q));
  return <ApiDialog title={`选择模型 · ${target.name}`} onClose={onClose} busy={saving}>
    {target.kind !== 'global' && <button type="button" class="stm-api-v5-clear-model" disabled={saving} onClick={() => onUse(null)}>
      不指定（取消专用，跟随全局模型）
    </button>}
    <ApiSearch value={query} onChange={setQuery} placeholder="搜索模型…" />
    <label class="stm-api-v5-field">服务来源
      <select value={source} onChange={(event) => { setSource(event.currentTarget.value); setInput(''); }} disabled={saving}>
        {!sources.some((item) => item.value === source) && <option value={source} disabled>{source || '当前无可用来源'}</option>}
        {sources.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
    </label>
    <div class="stm-api-v5-picker-list">
      {options.map(([model, label]) => <button type="button" class="stm-api-v5-row stm-api-v5-picker-option" key={model}
        aria-pressed={sameModel(target.model, { source, model })} disabled={saving}
        onClick={() => onUse({ source, model })}>{label}</button>)}
      {!options.length && <p class="stm-api-v5-empty">没有匹配的模型</p>}
    </div>
    <label class="stm-api-v5-field">手动填写模型 ID
      <span class="stm-api-v5-inline">
        <input value={input} onInput={(event) => setInput(event.currentTarget.value)} disabled={saving} />
        <button type="button" class="primary" disabled={!input.trim() || !source || saving}
          onClick={() => onUse({ source, model: input.trim() })}>使用</button>
      </span>
    </label>
  </ApiDialog>;
}

export function ApiModelsPage() {
  void archiveVersion.value;
  void apiLiveTick.value;
  const [tab, setTab] = useState<ModelsTab>('connections');
  const [scope, setScope] = useState<'card' | 'preset'>('card');
  const [target, setTarget] = useState<ModelTarget | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { void ensureApiVaultLoaded(); }, []);
  const enabled = modelsApply();
  const globalModel = enabled ? (globalValue('model') as ModelChoice | null) ?? currentModel() : null;
  const cards: Extract<ModelTarget, { kind: 'card' }>[] = (ctx().characters ?? []).flatMap((character: Any) => {
    const model = settings().profiles[character.avatar]?.model;
    return model ? [{ kind: 'card', name: String(character.name), avatar: String(character.avatar), model }] : [];
  });
  const presets: Extract<ModelTarget, { kind: 'preset' }>[] = presetNames().flatMap((name) => {
    const model = presetModel(name);
    return model ? [{ kind: 'preset', name, model }] : [];
  });
  const globalTarget = () => setTarget({ kind: 'global', model: globalModel, name: '全局模型' });

  async function assign(next: ModelTarget, model: ModelChoice | null) {
    if (saving) return;
    setSaving(true);
    try {
      const applied = await withoutModelGuard(async () => {
        if (next.kind === 'preset') return setPresetModel(next.name, model);
        if (next.kind === 'card') await setCardItem(next.avatar, next.name, 'model', model);
        if (next.kind === 'global' && model) await setGlobalModel(model);
        return true;
      });
      if (applied) setTarget(null);
    } catch (error) { toast('warning', (error as Error).message); }
    finally { setSaving(false); }
  }

  return <div class="stn-page stm-api-v5-page">
    <div class="stm-api-v5-l2" role="tablist" aria-label="模型与 API">
      {TABS.map(({ key, label }) => <button type="button" role="tab" key={key}
        aria-selected={tab === key} onClick={() => setTab(key)}>{label}</button>)}
    </div>
    {tab === 'connections' && <ApiVaultSection globalModel={globalModel} onModelPick={globalTarget} onMvuApplied={() => setTab('mvu')} onCardBinding={(avatar) => {
      const card = cards.find((item) => item.avatar === avatar);
      if (card) { setTab('bindings'); setScope('card'); setTarget(card); }
    }} />}
    {tab === 'bindings' && <section class="stm-api-v5">
      {enabled ? <>
        <div class="stm-api-v5-card stm-api-v5-between">
          <div class="stm-api-v5-info"><small>全局兜底模型（与「API 连接」同步）</small>
            <b>{globalModel ? modelLabel(globalModel) : '未指定模型'}</b>
            {heldByCard('model') !== null && <small>当前角色正在使用专用模型，换别的角色后应用这里的修改。</small>}
          </div>
          <button type="button" onClick={globalTarget}>更改 ⌄</button>
        </div>
        <div class="stm-api-v5-l3" role="tablist" aria-label="模型绑定范围">
          <button type="button" role="tab" aria-selected={scope === 'card'} onClick={() => setScope('card')}>角色卡专用 {cards.length}</button>
          <button type="button" role="tab" aria-selected={scope === 'preset'} onClick={() => setScope('preset')}>预设专用 {presets.length}</button>
        </div>
        <div class="stm-api-v5-card">
          <header class="stm-api-v5-between"><strong>{scope === 'card' ? '角色卡专用模型' : '预设专用模型'}</strong>
            <small>{scope === 'card' ? '进卡自动切换' : '换预设自动切换'}</small></header>
          {(scope === 'card' ? cards : presets).map((row) => <div class="stm-api-v5-row" key={row.kind === 'card' ? row.avatar : row.name}>
            {row.kind === 'card' && <img class="stm-api-v5-avatar" src={thumbnailUrl(row.avatar)} alt="" />}
            <span class="stm-api-v5-info"><b>{row.name}</b><small>{row.model && modelLabel(row.model)}</small></span>
            <div class="stm-api-v5-actions">
              <button type="button" disabled={saving} onClick={() => setTarget(row)}>更换</button>
              <button type="button" disabled={saving} onClick={() => void assign(row, null)}>取消</button>
            </div>
          </div>)}
          {!(scope === 'card' ? cards : presets).length && <p class="stm-api-v5-empty">还没有专用模型</p>}
          {scope === 'preset' && !presetBindsConnection() && <p class="stm-api-v5-caption">酒馆关着「将预设与 API 配置绑定」，换预设时暂不切换模型。</p>}
        </div>
        <p class="stm-api-v5-caption">生效顺序：角色卡专用 › 预设专用 › 全局模型</p>
      </> : <p class="stm-api-v5-caption">切回聊天补全后可修改模型绑定。</p>}
    </section>}
    {tab === 'mvu' && <MvuApiConfigCard />}
    {target && <ModelPicker key={`${target.kind}:${target.name}`} target={target} saving={saving} onClose={() => setTarget(null)}
      onUse={(model) => void assign(target, model)} />}
  </div>;
}
