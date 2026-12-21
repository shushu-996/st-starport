import { MoreMenu, type MoreItem } from '../Menu';
import { NaiConnectionLibrary } from './NaiConnections';
import { ActionFeedback, type ActionResult } from '../common';
import { useEffect, useState } from 'preact/hooks';
import { sharedUrl } from '../../tools/studio/sharedApi';
import { currentCharacter, toast } from '../../st/st';
import { thinkingModes } from '../../core/geminiThinking';
import { currentThinking, GeminiThinkingFields } from './GeminiThinkingFields';
import { heldByCard, modelHolder } from '../../tools/env/setup';
import { activeConnection, modelsApply, type ModelChoice } from '../../tools/model';
import { apiAddressLabel, scanPluginApis, type ScannedApi } from '../../tools/studio/apiImport';
import {
  apiLiveTick, apiVaultEntries, applyApiVaultEntry, auxiliaryApiEntries, deleteApiVaultEntries, listNaiConnections,
  canApplyApiEntryWithoutKey, ensureApiVaultLoaded, getActiveApiEntry, getApiDeletionBlocks, getApiDeletionSnapshotWarnings, getApiLibrarySort, getApiSourceMeta, getLiveApiSecretId, getLiveApiState, readApiEntryKey,
  connectionModel, connectionModelToSave, matchesLiveConnection, saveConnectionModel, inferApiGroup, isLukerApiHost, legacyApiEntries, migrateLegacyApiEntries, reconnectLiveApi, saveApiVaultEntry, setApiLibrarySort,
  type ApiLibrarySort, type ApiMode, type ApiVaultEntry,
} from '../../tools/studio/apiVault';
import { openNativeDrawerFromSheet } from '../../shell/drawers';
import { useCardLocal } from './CardLocalNav';
import { ApiMvuPicker, useMvuApiEntry } from './ApiMvuPicker';
import { ApiV5Editor } from './ApiV5Editor';
import { ApiChoiceField, ApiDialog, ApiSearch } from './ApiV5Parts';
import { RspChevron } from './rspShared';

const MODE_NAMES = { cc: '对话', embed: '嵌入', rerank: '重排序' } as const;
const PAGE_SIZE = 12;

type Dialog =
  | { type: 'edit'; entry?: Partial<ApiVaultEntry> }
  | { type: 'more' | 'mvu' | 'key'; entry: ApiVaultEntry }
  | { type: 'delete'; ids: string[] }
  | { type: 'scan'; items: ScannedApi[] }
  | { type: 'legacy' | 'thinking' };

function Plug({ active = false }: { active?: boolean }) {
  return <span class={`stm-api-v5-plug ${active ? 'active' : ''}`}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M8 3v5m8-5v5M6 8h12v2a6 6 0 0 1-12 0V8Zm6 8v4m-2 0h4" />
    </svg>
  </span>;
}

type VaultProps = {
  libraryOnly?: undefined;
  globalModel: ModelChoice | null;
  onModelPick: () => void;
  onCardBinding: (avatar: string) => void;
  onMvuApplied: () => void;
} | {
  libraryOnly: ApiMode;
  onStored: (entry: ApiVaultEntry) => void;
};

export function ApiVaultSection(props: VaultProps) {
  const { libraryOnly } = props;
  const local = useCardLocal();
  void apiLiveTick.value;
  const [nai, setNai] = useState(false);
  const [mode, setMode] = useState<ApiMode>(libraryOnly ?? 'cc');
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [sort, setSort] = useState(() => getApiLibrarySort(libraryOnly ?? 'cc'));
  const [page, setPage] = useState(1);
  const [editingList, setEditingList] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [busy, setBusy] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [connectionResult, setConnectionResult] = useState<ActionResult | null>(null);
  const [problem, setProblem] = useState('');
  const [proxyKey, setProxyKey] = useState('');
  const [revealKey, setRevealKey] = useState(false);
  const chat = mode === 'cc';
  const chatEnabled = modelsApply();
  const writable = !chat || chatEnabled;
  const active = getActiveApiEntry();
  const live = getLiveApiState();
  const readOnlyLive = chatEnabled ? null : activeConnection();
  const hold = chatEnabled ? heldByCard('model') : null;
  const card = currentCharacter();
  const aux = auxiliaryApiEntries.value;
  const entries = chat ? apiVaultEntries.value : aux.filter((entry) => entry.mode === mode);
  const groupNames = [...new Set(entries.map((entry) => entry.group).filter(Boolean))];
  const q = query.trim().toLocaleLowerCase();
  const filtered = entries.filter((entry) => (!group || entry.group === group)
    && [entry.name, entry.model, chat && !libraryOnly ? connectionModel(entry) : null, entry.url, entry.group, ...(entry.tags ?? [])].join(' ').toLocaleLowerCase().includes(q));
  if (sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
  if (sort === 'recent') filtered.sort((a, b) => (b.lastUsedAt ?? b.updatedAt) - (a.lastUsedAt ?? a.updatedAt));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);
  const legacy = legacyApiEntries.value;
  useEffect(() => { setConnectionResult(null); }, [active?.id, live.source, live.url, live.model]);

  useEffect(() => { void ensureApiVaultLoaded(); }, []);
  useEffect(() => { setPage(1); }, [query, group, sort, mode]);

  function changeSort(choice: ApiLibrarySort) {
    setSort(choice);
    setApiLibrarySort(mode, choice);
  }
  function selectMode(next: ApiMode) {
    setNai(false); setMode(next); setQuery(''); setGroup(''); setSort(getApiLibrarySort(next)); setSelected([]); setEditingList(false);
  }
  const toggle = (id: string) => setSelected((old) => old.includes(id) ? old.filter((value) => value !== id) : [...old, id]);
  const close = () => { setDialog(null); setProblem(''); setProxyKey(''); setRevealKey(false); };

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setProblem('');
    try { await action(); }
    catch (error) {
      const text = (error as Error).message;
      if (dialog) setProblem(text);
      else toast('warning', text);
    } finally { setBusy(false); }
  }

  async function selectConnection(entry: ApiVaultEntry, key = '') {
    if (entry.url && entry.secretId && !entry.apiKey && !key) {
      const def = getApiSourceMeta(entry.source);
      if (def.urlMode === 'proxy' && !canApplyApiEntryWithoutKey(entry)) {
        key = await readApiEntryKey(entry);
        if (!key) {
          setDialog({ type: 'key', entry });
          return;
        }
      }
    }
    if (await applyApiVaultEntry(entry, key)) close();
  }

  async function reconnect() {
    if (reconnecting) return;
    setReconnecting(true);
    setConnectionResult(null);
    try {
      const text = await reconnectLiveApi();
      setConnectionResult({ text, tone: 'success' });
    } catch (error) {
      setConnectionResult({ text: `重连失败 · ${(error as Error).message}`, tone: 'error' });
    } finally {
      setReconnecting(false);
    }
  }

  const currentModel = connectionModelToSave(live, hold !== null, libraryOnly ? null : props.globalModel);

  const actions: MoreItem[] = [];
  if (active) {
    if (currentModel && currentModel !== active.model && matchesLiveConnection(active, live)) {
      actions.push({ icon: 'fa-floppy-disk', intent: 'save', text: '保存为默认模型', onClick: () => void run(async () => {
        await saveConnectionModel(active, currentModel);
        toast('success', `已更新「${active.name}」的默认模型`);
      }) });
    }
    actions.push(
      { icon: 'fa-pen', text: '编辑连接', onClick: () => setDialog({ type: 'edit', entry: active }) },
      { icon: 'fa-copy', intent: 'save', text: '另存副本', onClick: saveCopy },
    );
  }

  function saveCopy() {
    void run(async () => {
      const secretId = await getLiveApiSecretId(live.source);
      const now = getLiveApiState();
      if (now.source !== live.source || now.url !== live.url || active?.id !== getActiveApiEntry()?.id) {
        throw new Error('当前连接已变化，请重新保存。');
      }
      setDialog({ type: 'edit', entry: {
        name: active ? `${active.name} (副本)` : `${live.meta.short} · ${live.model || '当前接口'}`,
        source: live.source, model: currentModel, url: live.url,
        group: active?.group || inferApiGroup(live.source, live.model, ''),
        secretId, vertexAuth: live.vertexAuth, vertexRegion: live.vertexRegion,
        apiKey: live.apiKey, azureDeployment: live.azureDeployment, azureApiVersion: live.azureApiVersion, workersAccountId: live.workersAccountId,
      } });
    });
  }

  function scan() {
    const items = scanPluginApis().filter((candidate) => !apiVaultEntries.value.some((entry) =>
      entry.name === candidate.name && entry.url.replace(/\/+$/, '') === candidate.url.replace(/\/+$/, '') && entry.model === candidate.model));
    setSelected(items.map((entry) => entry.id));
    setDialog({ type: 'scan', items });
  }

  return <section class="stm-api-v5">
    {!libraryOnly && <div data-stn-part="segments" class="stm-sub-pills stm-sub-tabs stm-api-subtabs-row stm-connection-modes" role="tablist" aria-label="连接类型">
      {(isLukerApiHost() ? ['cc', 'embed', 'rerank'] as const : ['cc'] as const).map((value) => <button key={value} type="button" class="stm-chip-btn" role="tab"
        aria-selected={!nai && mode === value} onClick={() => selectMode(value)}>
        {MODE_NAMES[value]} {value === 'cc' ? apiVaultEntries.value.length : aux.filter((entry) => entry.mode === value).length}
      </button>)}
      <button type="button" class="stm-chip-btn" role="tab" aria-selected={nai}
        onClick={()=>{close();setNai(true);}}>NAI 生图 {listNaiConnections().length}</button>
      {!local && <button type="button" class="stm-rsp-link-btn stm-subtabs-native-btn" onClick={() => openNativeDrawerFromSheet('api')}>
        原生面板 ↗
      </button>}
    </div>}
    {nai ? <NaiConnectionLibrary /> : <>
    {!libraryOnly && (chat ? <div data-stn-frame="none" class="stm-api-v5-card">
      <div data-stn-frame="focus" class="stm-api-v5-live" data-stn-bookmark="current">
        <Plug active />
        <div class="stm-api-v5-info">
          <b>{readOnlyLive?.api || active?.name || live.meta.label}</b>
          <small>{readOnlyLive?.model || apiAddressLabel(live)}</small>
        </div>
        <div data-stn-part="tools" class="stm-api-v5-actions">
          <button data-stn-intent="connect" type="button" disabled={!chatEnabled || busy || reconnecting} onClick={() => void reconnect()}>
            {reconnecting ? '连接中…' : '↻ 重连'}
          </button>
          {active && chatEnabled
            ? <MoreMenu anchored title={active.name} items={actions} disabled={busy} />
            : <button data-stn-intent="save" type="button" disabled={!chatEnabled || busy} onClick={saveCopy}>存当前</button>}
        </div>
      </div>
      {connectionResult && <ActionFeedback {...connectionResult} />}
      {chatEnabled ? <>
        <button type="button" data-stn-part="field" class="stm-api-v5-model-line" onClick={props.onModelPick}>
          <span>全局模型</span><b>{props.globalModel?.model || '未指定模型'}</b><small class="stm-inline-chev-text">换模型<RspChevron size={12} /></small>
        </button>
        {hold !== null && modelHolder() === 'card' && card?.avatar && <div class="stm-api-v5-lock stm-api-v5-between">
          <small>「{hold}」用专属模型，换别的角色才生效</small>
          <button type="button" class="link" onClick={() => props.onCardBinding(String(card.avatar))}>去改本卡 ›</button>
        </div>}
      </> : <small class="stm-api-v5-caption">切回聊天补全后可修改 API 配置。</small>}
      <button type="button" data-stn-part="field" class="stm-api-v5-model-line"
        aria-haspopup="dialog" onClick={() => setDialog({ type: 'thinking' })}>
        <span>Gemini 思考调节</span><b>{thinkingModes[currentThinking().mode]}</b>
        <small class="stm-inline-chev-text">设置与教程<RspChevron size={12} /></small>
      </button>
    </div> : <p class="stm-api-v5-caption">{mode === 'embed'
      ? '供向量存储、记忆图等插件选用，不影响当前聊天连接'
      : '供向量检索、记忆重排等插件选用，不影响当前聊天连接'}</p>)}

    {chat && chatEnabled && legacy.length > 0 && <div class="stm-api-v5-note stm-api-v5-between">
      <span>发现 {legacy.length} 条旧版 API 配置</span><button data-stn-intent="import" type="button" class="link" onClick={() => setDialog({ type: 'legacy' })}>导入 ›</button>
    </div>}

    <div data-stn-frame="card" class="stm-api-v5-card">
      <header class="stm-api-v5-between stm-api-v5-library-head">
        <span><strong>{chat ? '酒馆连接库' : `Luker ${MODE_NAMES[mode]}配置`}</strong> <small>{entries.length} 条</small></span>
        <div data-stn-part="tools" class="stm-api-v5-actions">
          {chat && <button data-stn-intent="import" type="button" onClick={scan} disabled={!writable || busy}><span class="stm-api-scan-mark" aria-hidden="true">⚡ </span>扫描导入</button>}
          <button data-stn-intent="organize" type="button" aria-pressed={editingList} disabled={!writable || busy} onClick={() => {
            setEditingList(!editingList); setSelected([]);
          }}>{editingList ? '完成' : '整理'}</button>
          <button data-stn-intent="create" type="button" class="primary" onClick={() => setDialog({ type: 'edit' })} disabled={!writable || busy}>＋ 新建</button>
        </div>
      </header>
      <ApiSearch value={query} onChange={setQuery} placeholder="搜索连接名称、模型或地址…" />
      <div class="stm-api-v5-between stm-api-v5-filters">
        {libraryOnly ? <>
          <ApiChoiceField filter title="分组" value={group} onPick={setGroup}
            options={[{ value: '', label: '全部分组' }, ...groupNames.map(value => ({ value, label: value }))]}/>
          <ApiChoiceField filter title="排序" value={sort} options={[
            { value: 'default', label: '默认排序' }, { value: 'name', label: '按名称' }, { value: 'recent', label: '最近使用' },
          ]} onPick={choice => changeSort(choice as ApiLibrarySort)}/>
        </> : <>
        <select data-stn-part="filter" value={group} aria-label="分组" onChange={(event) => setGroup(event.currentTarget.value)}>
          <option value="">全部分组</option>{groupNames.map((name) => <option key={name}>{name}</option>)}
        </select>
        <select data-stn-part="filter" value={sort} aria-label="排序" onChange={event => changeSort(event.currentTarget.value as ApiLibrarySort)}>
          <option value="default">默认排序</option><option value="name">按名称</option><option value="recent">最近使用</option>
        </select>
        </>}
      </div>
      {editingList && <div class="stm-api-v5-between stm-api-v5-note">
        <small>选择要删除的 API 配置</small>
        <div data-stn-part="tools" class="stm-api-v5-actions"><button type="button" class="link" onClick={() => {
          const selectable = filtered.filter((entry) => entry.id !== active?.id).map((entry) => entry.id);
          setSelected(selectable.every((id) => selected.includes(id)) ? [] : selectable);
        }}>全选当前结果</button></div>
      </div>}
      {!visible.length && <p class="stm-api-v5-empty">{entries.length ? '没有匹配的连接' : '还没有连接配置'}</p>}
      {visible.map((entry) => {
        const current = chat && active?.id === entry.id;
        const model = chat && !libraryOnly ? connectionModel(entry) : entry.model;
        return <div key={entry.id} data-stn-frame={current ? 'focus' : undefined} class={`stm-api-v5-row ${current ? 'is-current' : ''}`}>
          <Plug active={current} />
          <button type="button" class="stm-api-v5-info stm-api-v5-row-button" disabled={!writable || busy}
            onClick={() => editingList ? !current && toggle(entry.id)
              : chat && !libraryOnly ? void run(() => selectConnection(entry)) : setDialog({ type: 'edit', entry })}>
            <b>{entry.name}</b><small>{[model, entry.group].filter(Boolean).join(' · ')}</small>
          </button>
          {current && <span class="stm-api-v5-active">使用中</span>}
          {editingList
            ? <input data-stn-part="check" type="checkbox" aria-label={`选择 ${entry.name}`} checked={selected.includes(entry.id)} disabled={current} onChange={() => toggle(entry.id)} />
            : <button data-stn-part="icon" type="button" class="stm-api-v5-icon-button" aria-label={`${entry.name} 的更多操作`} disabled={!writable || busy}
              onClick={() => setDialog({ type: 'more', entry })}>···</button>}
        </div>;
      })}
      {pages > 1 && <nav class="stm-api-v5-between stm-api-v5-pager" aria-label="连接列表分页">
        <small>{start + 1}–{start + visible.length} / {filtered.length}</small>
        <div data-stn-part="tools" class="stm-api-v5-actions">
          <button type="button" aria-label="上一页" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>‹</button>
          <small aria-live="polite">{currentPage} / {pages}</small>
          <button type="button" aria-label="下一页" disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>›</button>
        </div>
      </nav>}
    </div>

    {editingList && selected.length > 0 && <div data-stn-part="action-dock" data-stn-frame="card" class="stm-api-v5-between stm-api-v5-selection">
      <b>已选 {selected.length} 项</b>
      <div data-stn-part="tools" class="stm-api-v5-actions">
        <button type="button" class="link" onClick={() => setSelected([])}>取消全选</button>
        <button data-stn-intent="delete" type="button" class="danger" onClick={() => setDialog({ type: 'delete', ids: selected })}>删除</button>
      </div>
    </div>}
    {dialog?.type === 'thinking' && <ApiDialog title="Gemini 思考调节" onClose={close}>
      <div class="stn-page-group">
        <p class="stn-sec-note">只影响匹配模型的主聊天。修改自动保存，与常规设置同步。</p>
        <GeminiThinkingFields />
      </div>
    </ApiDialog>}
    {dialog?.type === 'edit' && <ApiV5Editor initial={dialog.entry} mode={mode} onClose={close}
      purpose={libraryOnly === 'cc' ? 'director' : undefined}
      onStored={libraryOnly ? props.onStored : undefined} />}
    {!libraryOnly && dialog?.type === 'mvu' && <ApiMvuPicker initial={dialog.entry} onClose={close} onApplied={props.onMvuApplied} />}
    {dialog?.type === 'more' && <ApiDialog title={dialog.entry.name} onClose={close} busy={busy} problem={problem}>
      <div data-stn-part="options" class="stm-api-v5-menu">
        <button type="button" data-stn-part="menu-item" onClick={() => setDialog({ type: 'edit', entry: dialog.entry })}>{chat ? '编辑 API 配置' : '编辑配置'}</button>
        {!libraryOnly && chat && sharedUrl(dialog.entry,'director') && <button type="button" data-stn-part="menu-item" disabled={busy} onClick={() => void run(async () => {
          if (await useMvuApiEntry(dialog.entry)) { close(); props.onMvuApplied(); }
          else if (sharedUrl(dialog.entry,'director')) {
            setDialog({ type: 'mvu', entry: dialog.entry });
          }
        })}>同步给 MVU（含密钥，仅本次）</button>}
        <button data-stn-intent="delete" type="button" data-stn-action="danger" class="danger" disabled={active?.id === dialog.entry.id}
          onClick={() => setDialog({ type: 'delete', ids: [dialog.entry.id] })}>{chat ? '删除 API 配置' : '删除配置'}</button>
      </div>
    </ApiDialog>}
    {dialog?.type === 'key' && <ApiDialog title="填写反代 API Key" onClose={close} busy={busy} problem={problem}
      footer={<button type="button" class="primary" disabled={busy || !proxyKey.trim()}
        onClick={() => void run(() => selectConnection(dialog.entry, proxyKey.trim()))}>切换连接</button>}>
      <label class="stm-api-v5-field"><span class="stm-api-v5-between">API Key
        <button type="button" class="link" onClick={() => setRevealKey(!revealKey)}>{revealKey ? '隐藏' : '显示'}</button>
      </span><input type={revealKey ? 'text' : 'password'} autocomplete="off" value={proxyKey} onInput={(event) => { setProxyKey(event.currentTarget.value); setProblem(''); }} /></label>
    </ApiDialog>}
    {dialog?.type === 'delete' && (() => {
      const blocks = getApiDeletionBlocks(dialog.ids);
      return <ApiDialog title={`删除 ${dialog.ids.length} 个 API 配置？`} onClose={close} busy={busy} problem={problem}
        footer={<><button type="button" onClick={close} disabled={busy}>取消</button>
          <button data-stn-intent="delete" type="button" class="danger" disabled={busy || Boolean(blocks.length)} onClick={() => void run(async () => {
            await deleteApiVaultEntries(dialog.ids); setSelected([]); close();
          })}>确认删除 {dialog.ids.length} 项</button></>}>
        <ul>{entries.filter((entry) => dialog.ids.includes(entry.id)).map((entry) => <li key={entry.id}>{entry.name}</li>)}</ul>
        <p>将从酒馆连接库中移除，不自动删除密钥库条目。</p>
        {[...blocks, ...getApiDeletionSnapshotWarnings(dialog.ids)].filter(Boolean).map((block) => <p key={block} class="stm-api-v5-note" role="alert">{block}</p>)}
      </ApiDialog>;
    })()}
    {dialog?.type === 'legacy' && <ApiDialog title="导入旧版 API 配置" onClose={close} busy={busy} problem={problem}
      footer={<button data-stn-intent="import" type="button" class="primary" disabled={busy} onClick={() => void run(async () => {
        const result = await migrateLegacyApiEntries();
        if (result.imported) toast('success', `已导入 ${result.imported} 条 API 配置`);
        if (result.failed.length) setProblem(`暂未导入：${result.failed.join('、')}。切换服务来源或等当前回复完成后可重试。`);
        else close();
      })}>导入配置</button>}>
      <p>将 {legacy.length} 条旧版配置导入酒馆原生连接库，已填密钥会一起保存到酒馆。未确认不会导入。</p>
    </ApiDialog>}
    {dialog?.type === 'scan' && <ApiDialog title="⚡ 扫描导入已有副 API" onClose={close} busy={busy}
      problem={problem} footer={<><button type="button" onClick={close} disabled={busy}>取消</button>
        {dialog.items.length > 0 && <button data-stn-intent="import" type="button" class="primary" disabled={!selected.length || busy}
          onClick={() => void run(async () => {
            const failures: string[] = [];
            const imported: string[] = [];
            for (const item of dialog.items.filter((candidate) => selected.includes(candidate.id))) {
              const { id, ...record } = item;
              try { await saveApiVaultEntry(record); imported.push(id); }
              catch { failures.push(item.name); }
            }
            if (failures.length) {
              setDialog({ type: 'scan', items: dialog.items.filter((item) => !imported.includes(item.id)) });
              setSelected(selected.filter((id) => !imported.includes(id)));
              setProblem(`暂未导入：${failures.join('、')}`);
            } else { close(); setSelected([]); }
            if (imported.length) toast('success', `已导入 ${imported.length} 条 API 配置`);
          })}>导入所选 ({selected.length})</button>}</>}>
      {dialog.items.length ? <>
        <p class="stm-api-v5-note">已从 MVU、星绘、反代配置及其他插件中整理出以下已填接口，仅勾选需要的配置，导入时也会把已填密钥保存到酒馆。</p>
        {dialog.items.map((item) => <label key={item.id} class="stm-api-v5-row">
          <span class="stm-api-v5-info"><b>{item.name}</b><small>{item.plugin} · {item.model || item.url}</small></span>
          <input data-stn-part="check" type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} disabled={busy} />
        </label>)}
      </> : <p class="stm-api-v5-empty">没有新的副 API 可导入。</p>}
    </ApiDialog>}
    </>}
  </section>;
}
