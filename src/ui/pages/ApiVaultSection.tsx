import { useEffect, useState } from 'preact/hooks';
import { normalizeOpenAiBaseUrl } from '../../core/illust';
import { confirmText, toast } from '../../st/st';
import {
  API_SOURCES,
  activeVaultId,
  apiLiveTick,
  apiVaultEntries,
  applyApiVaultEntry,
  deleteApiVaultEntry,
  ensureApiLiveEventsBound,
  ensureApiVaultLoaded,
  fetchModelsFromEndpoint,
  findMatchedActiveVaultEntry,
  getApiSourceMeta,
  getLiveApiState,
  getNativeConnectionProfiles,
  inferApiGroup,
  saveApiVaultEntry,
  switchNativeProfile,
  type ApiVaultEntry,
} from '../../tools/studio/apiVault';
import { Section } from './parts';

export function ApiVaultSection() {
  void apiLiveTick.value;
  const [editing, setEditing] = useState<Partial<ApiVaultEntry> | null>(null);
  const [fetching, setFetching] = useState(false);
  const [applying, setApplying] = useState<string | null>(null);
  const [switchingNative, setSwitchingNative] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [nativeQuery, setNativeQuery] = useState('');
  const [vaultQuery, setVaultQuery] = useState('');
  const [showAllVault, setShowAllVault] = useState(false);

  useEffect(() => {
    ensureApiLiveEventsBound();
    void ensureApiVaultLoaded();
  }, []);

  const entries = apiVaultEntries.value;
  const live = getLiveApiState();
  const nativeProfiles = getNativeConnectionProfiles();
  const curId = activeVaultId.value;

  const groups = [...new Set(entries.map((e) => e.group).filter(Boolean))];
  const vq = vaultQuery.trim().toLowerCase();
  const shown = entries.filter((e) => {
    if (groupFilter !== 'ALL' && e.group !== groupFilter) return false;
    if (vq && !`${e.name} ${e.group} ${e.model} ${e.url}`.toLowerCase().includes(vq)) return false;
    return true;
  });
  const VAULT_CAP = 6;
  const capVault = !vq && groupFilter === 'ALL' && !showAllVault && shown.length > VAULT_CAP;
  const visibleVault = capVault ? shown.slice(0, VAULT_CAP) : shown;

  const activeNative = nativeProfiles.find((p) => p.active);
  const nq = nativeQuery.trim().toLowerCase();
  const filteredNative = nq ? nativeProfiles.filter((p) => p.name.toLowerCase().includes(nq)) : nativeProfiles;

  const openFromCurrent = () => {
    const cur = getLiveApiState();
    setModels([]);
    setEditing({
      name: `${cur.meta.short} · ${cur.model || '当前接口'}`,
      group: inferApiGroup(cur.source, cur.model, ''),
      source: cur.source,
      url: cur.url,
      apiKey: cur.apiKey || '',
      model: cur.model,
    });
  };

  const openBlank = () => {
    setModels([]);
    setEditing({
      name: '',
      group: '通用反代',
      source: 'custom',
      url: '',
      apiKey: '',
      model: '',
    });
  };

  const pullModels = async () => {
    if (!editing) return;
    setFetching(true);
    try {
      const list = await fetchModelsFromEndpoint(editing.url || '', editing.apiKey || '', editing.source || 'custom');
      setModels(list);
      if (list.length && !editing.model) {
        setEditing({ ...editing, model: list[0] });
      }
      toast(list.length ? 'success' : 'info', list.length ? `成功拉取 ${list.length} 个模型` : '接口未返回模型列表');
    } catch (err) {
      toast('warning', `拉取模型失败：${(err as Error)?.message ?? '请检查地址与密钥'}`);
    } finally {
      setFetching(false);
    }
  };

  const submitEdit = async () => {
    if (!editing) return;
    if (!editing.name?.trim()) {
      toast('warning', '请填写一个好记的连接名称');
      return;
    }
    await saveApiVaultEntry({
      id: editing.id,
      name: editing.name,
      group: editing.group || '',
      source: editing.source || 'custom',
      url: editing.url || '',
      apiKey: editing.apiKey || '',
      model: editing.model || '',
    });
    setEditing(null);
    toast('success', '已存入本地 API 连接库');
  };

  const activeVaultEntry = findMatchedActiveVaultEntry(entries, live, curId, activeNative);
  const isEntryActive = (rec: ApiVaultEntry): boolean => Boolean(activeVaultEntry && activeVaultEntry.id === rec.id);
  const activeBannerLabel = activeNative?.name || activeVaultEntry?.name || '';

  return (
    <Section
      title="API 连接保险箱"
      hint="点击即可整套切换渠道、地址、Key 与模型，并自动同步至「酒馆连接预设」（密钥存入酒馆加密库，跨页与星绘副 API 均可直接复用）。"
      actions={
        <>
          <button type="button" class="stm-ghost-pill" onClick={openFromCurrent}>
            <i class="fa-solid fa-camera" aria-hidden="true" /> 存当前
          </button>
          <button type="button" class="stm-ghost-pill primary" onClick={openBlank}>
            <i class="fa-solid fa-plus" aria-hidden="true" /> 新建
          </button>
        </>
      }
    >
      <div class="stm-api-live-banner">
        <span>
          <i class="fa-solid fa-bolt" aria-hidden="true" /> 当前生效：
          {activeBannerLabel ? <><b>{activeBannerLabel}</b> · <span>{live.meta.short}</span></> : <b>{live.meta.short}</b>}
          {live.model && <> · <code>{live.model}</code></>}
          {live.url && <small class="stn-muted"> ({live.url.replace(/^https?:\/\//, '').slice(0, 36)})</small>}
        </span>
      </div>

      {nativeProfiles.length > 0 && (
        <div class="stm-api-native-strip">
          <div class="stn-field">
            <span class="stn-field-head">
              <span class="stn-field-label">
                <i class="fa-solid fa-plug" aria-hidden="true" /> 酒馆连接预设 ({nativeProfiles.length})
              </span>
              {activeNative && (
                <button
                  type="button"
                  class="stm-ghost-pill"
                  disabled={switchingNative}
                  title={`重新应用连接预设「${activeNative.name}」的接口地址与模型`}
                  onClick={() => {
                    setSwitchingNative(true);
                    void switchNativeProfile(activeNative.id).finally(() => setSwitchingNative(false));
                  }}
                >
                  <i class={`fa-solid ${switchingNative ? 'fa-spinner fa-spin' : 'fa-rotate-right'}`} aria-hidden="true" />
                  {switchingNative ? '切换中' : '重连'}
                </button>
              )}
            </span>
            <select
              class="text_pole stn-select stm-api-native-select"
              disabled={switchingNative}
              value={activeNative?.id ?? ''}
              onChange={(e) => {
                const v = (e.currentTarget as HTMLSelectElement).value;
                if (!v) return;
                setSwitchingNative(true);
                void switchNativeProfile(v).finally(() => setSwitchingNative(false));
              }}
            >
              {!activeNative && <option value="">— 未选用连接预设（点此切换） —</option>}
              {nativeProfiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.active ? `✓ ${p.name}（当前）` : p.name}
                </option>
              ))}
            </select>
          </div>
          {nativeProfiles.length <= 5 ? (
            <div class="stm-folder-pills" style={{ marginTop: '6px' }}>
              {nativeProfiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={switchingNative}
                  class={`stm-pill ${p.active ? 'active' : ''}`}
                  onClick={() => {
                    setSwitchingNative(true);
                    void switchNativeProfile(p.id).finally(() => setSwitchingNative(false));
                  }}
                >
                  <i class="fa-solid fa-plug" aria-hidden="true" /> {p.name}
                </button>
              ))}
            </div>
          ) : (
            <details class="stm-fold" style={{ marginTop: '6px' }}>
              <summary>
                <span class="stm-fold-lead">
                  <i class="fa-solid fa-chevron-right stm-fold-chev" /> 展开全部 {nativeProfiles.length} 个连接插头标签
                </span>
                <span class="stm-fold-meta">{switchingNative ? '正在切换…' : activeNative ? `当前：${activeNative.name}` : '未选用连接预设'}</span>
              </summary>
              <div class="stm-fold-body">
                {nativeProfiles.length > 8 && (
                  <input
                    type="search"
                    class="text_pole stn-input"
                    placeholder={`搜索 ${nativeProfiles.length} 个连接预设名称…`}
                    value={nativeQuery}
                    onInput={(e) => setNativeQuery((e.currentTarget as HTMLInputElement).value)}
                  />
                )}
                <div class="stm-folder-pills">
                  {filteredNative.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      disabled={switchingNative}
                      class={`stm-pill ${p.active ? 'active' : ''}`}
                      onClick={() => {
                        setSwitchingNative(true);
                        void switchNativeProfile(p.id).finally(() => setSwitchingNative(false));
                      }}
                    >
                      <i class="fa-solid fa-plug" aria-hidden="true" /> {p.name}
                    </button>
                  ))}
                  {!filteredNative.length && <small class="stn-muted">没有匹配的连接预设。</small>}
                </div>
              </div>
            </details>
          )}
        </div>
      )}

      {editing && (
        <div class="stm-studio-editor-box">
          <div class="stm-greet-meta-grid">
            <label class="stn-field">
              <span class="stn-field-label">预设名称</span>
              <input
                class="text_pole"
                type="text"
                placeholder="如：主力克劳德反代 / 公益 Gemini"
                value={editing.name || ''}
                onInput={(e) => setEditing({ ...editing, name: (e.currentTarget as HTMLInputElement).value })}
              />
            </label>
            <label class="stn-field">
              <span class="stn-field-label">接口类型</span>
              <select
                class="text_pole"
                value={editing.source || 'custom'}
                onChange={(e) => setEditing({ ...editing, source: (e.currentTarget as HTMLSelectElement).value })}
              >
                {API_SOURCES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>

          <div class="stm-greet-meta-grid">
            <label class="stn-field">
              <span class="stn-field-label">接口地址 / 反代 URL</span>
              <input
                class="text_pole"
                type="url"
                placeholder="https://api.example.com/v1"
                value={editing.url || ''}
                onInput={(e) => setEditing({ ...editing, url: (e.currentTarget as HTMLInputElement).value })}
              />
            </label>
            <label class="stn-field">
              <span class="stn-field-label">分组标签</span>
              <input
                class="text_pole"
                type="text"
                placeholder="Claude / Gemini / 通用反代"
                value={editing.group || ''}
                onInput={(e) => setEditing({ ...editing, group: (e.currentTarget as HTMLInputElement).value })}
              />
            </label>
          </div>

          <label class="stn-field">
            <span class="stn-field-head">
              <span class="stn-field-label">API 密钥 (Key，选填；留空则保持酒馆现存密钥)</span>
              <small class="stn-field-hint">仅存本地浏览器</small>
            </span>
            <input
              class="text_pole"
              type="password"
              autocomplete="off"
              placeholder="sk-..."
              value={editing.apiKey || ''}
              onInput={(e) => setEditing({ ...editing, apiKey: (e.currentTarget as HTMLInputElement).value })}
            />
          </label>

          <div class="stn-field">
            <span class="stn-field-head">
              <span class="stn-field-label">模型 ID</span>
              <button type="button" class="stm-ghost-pill" disabled={fetching || !editing.url?.trim()} onClick={() => void pullModels()}>
                <i class={`fa-solid fa-cloud-arrow-down ${fetching ? 'fa-fade' : ''}`} aria-hidden="true" />
                {fetching ? '拉取中…' : '从接口拉取模型'}
              </button>
            </span>
            <input
              class="text_pole"
              type="text"
              placeholder="如 claude-sonnet-4-20250514 / gemini-2.5-pro"
              value={editing.model || ''}
              onInput={(e) => setEditing({ ...editing, model: (e.currentTarget as HTMLInputElement).value })}
            />
            {models.length > 0 && (
              <select
                class="text_pole"
                style={{ marginTop: '6px' }}
                value={editing.model || ''}
                onChange={(e) => setEditing({ ...editing, model: (e.currentTarget as HTMLSelectElement).value })}
              >
                <option value="">— 从已拉取的 {models.length} 个模型中选择 —</option>
                {models.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            )}
          </div>

          <div class="stm-greet-foot">
            <button type="button" class="stm-ghost-pill" onClick={() => setEditing(null)}>取消</button>
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => void submitEdit()}>
              保存连接预设
            </button>
          </div>
        </div>
      )}

      {entries.length > 4 && (
        <input
          type="search"
          class="text_pole stn-input"
          placeholder={`搜索 ${entries.length} 条已存 API 连接（名称 / 分组 / 模型 / 地址）…`}
          value={vaultQuery}
          onInput={(e) => setVaultQuery((e.currentTarget as HTMLInputElement).value)}
        />
      )}

      {groups.length > 1 && (
        <div class="stm-folder-pills">
          <button type="button" class={`stm-pill ${groupFilter === 'ALL' ? 'active' : ''}`} onClick={() => { setGroupFilter('ALL'); setShowAllVault(false); }}>
            全部 ({entries.length})
          </button>
          {groups.map((g) => (
            <button key={g} type="button" class={`stm-pill ${groupFilter === g ? 'active' : ''}`} onClick={() => { setGroupFilter(g); setShowAllVault(false); }}>
              {g}
            </button>
          ))}
        </div>
      )}

      {!shown.length ? (
        <small class="stn-muted">{entries.length ? '没有匹配筛选条件的 API 连接。' : '尚未保存常用 API 连接。点右上角「存当前连接」即可一键备份当前接口与模型。'}</small>
      ) : (
        <div class="stm-api-vault-grid">
          {visibleVault.map((rec) => {
            const meta = getApiSourceMeta(rec.source);
            const isAct = isEntryActive(rec);
            return (
              <div key={rec.id} class={`stm-api-card ${isAct ? 'is-active' : ''}`}>
                <div class="stm-api-card-top">
                  <div class="stm-greet-title-row">
                    <b class="stm-greet-title">{rec.name}</b>
                    <span class="stm-greet-grp">{rec.group || meta.short}</span>
                    {isAct && <span class="stm-greet-now">当前使用</span>}
                    {rec.nativeProfileId && (
                      <span class="stm-greet-idx" title="已同步绑定酒馆连接预设">
                        <i class="fa-solid fa-plug" />
                      </span>
                    )}
                    {rec.apiKey && (
                      <span class="stm-greet-idx" title="已保存密钥">
                        <i class="fa-solid fa-key" />
                      </span>
                    )}
                  </div>
                  <div class="stm-greet-acts">
                    <button
                      type="button"
                      class={`stm-ghost-pill ${isAct ? '' : 'primary'}`}
                      disabled={applying !== null}
                      onClick={async () => {
                        setApplying(rec.id);
                        try { await applyApiVaultEntry(rec); } finally { setApplying(null); }
                      }}
                    >
                      {applying === rec.id ? '切换中…' : isAct ? '重连' : '切换'}
                    </button>
                    <button type="button" class="stm-ghost-pill" title="编辑" onClick={() => { setModels([]); setEditing(rec); }}>
                      <i class="fa-solid fa-pen" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      class="stm-ghost-pill danger"
                      title="删除"
                      onClick={async () => {
                        if (await confirmText(`删除连接「${rec.name}」？`, '仅删除星港本地记录，不影响酒馆当前已填配置。', '删除')) {
                          await deleteApiVaultEntry(rec.id);
                        }
                      }}
                    >
                      <i class="fa-solid fa-trash-can" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div class="stm-api-card-sub">
                  {rec.model ? <code>{rec.model}</code> : <span>未指定模型</span>}
                  {rec.url && <span> · {rec.url.replace(/^https?:\/\//, '')}</span>}
                </div>
              </div>
            );
          })}
          {capVault && (
            <button type="button" class="stn-btn stn-btn-small" style={{ justifySelf: 'center', marginTop: '4px' }} onClick={() => setShowAllVault(true)}>
              展开其余 {shown.length - VAULT_CAP} 条已存连接
            </button>
          )}
        </div>
      )}
    </Section>
  );
}
