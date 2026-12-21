import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import { looksLikeServiceAccount, validateVertexAccount, vertexAccountKey } from './vertex';
import { fetchDirectApi } from '../../core/tavernProxyAuth';
import { signal } from '@preact/signals';
import { astraRelay, hasAstraRelay } from './astraRelay';
import {
  buildDirectorTransportRequest,
  createDefaultDirectorTransport,
  ensureAssistantReasoningContentForWire,
  extractStreamingToolCallPreview,
  normalizeOpenAiBaseUrl,
  resolveCompatibleDirectorToolChoice,
  resolveSafeDirectorMaxTokens,
  isDirectorContextLimit,
  shouldOmitToolChoiceField,
  unpackDirectorToolCallArguments,
  type DirectorToolCallConfig,
  type DirectorTransportConfig,
} from '../../core/illust';
import {
  rewriteToolCallJsonPayload,
  unwrapPresetToolCallResponse,
} from '../../core/presetToolUnwrap';
import { chatBusy, ctx, loaded, stModule, toast, type Any } from '../../st/st';
import { withoutModelGuard } from '../model';
import { ensureModelOption, API_SOURCES, getApiSourceMeta, isRegisteredApiSource, type ApiMode } from './apiSources';
import { idbDel, idbGet } from './idb';
import { type RequestAuditSession } from '../../core/requestAudit';

export { API_SOURCES, getApiSourceMeta } from './apiSources';
export type { ApiMode, ApiSourceDef } from './apiSources';

const LEGACY_VAULT_KEY = 'starmap_api_vault_v1';
const META_KEY = 'starmap_api_connections_v5';

interface VertexSettings {
  vertexAuth?: 'express' | 'full';
  vertexRegion?: string;
}

export interface ApiVaultEntry extends VertexSettings {
  manualModels?: string[];
  id: string;
  name: string;
  group: string;
  source: string;
  url: string;
  apiKey: string;
  model: string;
  nativeProfileId?: string;
  secretId?: string;
  mode?: ApiMode;
  notes?: string;
  tags?: string[];
  azureDeployment?: string;
  azureApiVersion?: string;
  workersAccountId?: string;
  updatedAt: number;
  lastUsedAt?: number;
}

interface ConnectionMeta extends VertexSettings {
  lastChoice?: { model: string; saved: string; binding: string };
  manualModels?: string[];
  group?: string;
  notes?: string;
  tags?: string[];
  updatedAt?: number;
  lastUsedAt?: number;
  managed?: boolean;
}

export type ApiLibrarySort = 'default' | 'name' | 'recent';

type ModelListTarget = Pick<ApiVaultEntry, 'source' | 'url' | 'apiKey' | 'mode' | 'nativeProfileId'
  | 'secretId' | 'azureDeployment' | 'azureApiVersion' | 'workersAccountId' | 'vertexAuth' | 'vertexRegion'>;
interface ModelListSnapshot {
  profileId?: string;
  binding: string;
  ids: string[];
}

export type NaiVaultProfile = Pick<ApiVaultEntry, 'id' | 'name' | 'url' | 'updatedAt' | 'secretId'>;

interface VaultMetadata {
  // Luker doesn't have a native NAI image profile mode. Keep these out of chat selectors.
  naiProfiles?: NaiVaultProfile[];
  naiImageSlots?: Record<string,string>;
  modelLists?: ModelListSnapshot[];
  detachedLiveList?: ModelListSnapshot;
  profiles: Record<string, ConnectionMeta>;
  legacyIds: Record<string, string>;
  sorts?: Partial<Record<ApiMode, ApiLibrarySort>>;
}

export interface NativeConnProfile {
  id: string;
  name: string;
  active: boolean;
}

interface NativeProfile extends Record<string, unknown> {
  id: string;
  name: string;
  mode?: string;
}

export const apiVaultEntries = signal<ApiVaultEntry[]>([]);
export const auxiliaryApiEntries = signal<ApiVaultEntry[]>([]);
export const legacyApiEntries = signal<ApiVaultEntry[]>([]);
export const apiVaultLoaded = signal(false);
export const apiLiveTick = signal(0);
const sessionKeys = new Map<string, string>();

function manager(): { profiles: NativeProfile[]; selectedProfile?: string } | undefined {
  const extensions = ctx().extensionSettings;
  const cm = extensions?.connectionManager;
  return Array.isArray(cm?.profiles) ? cm : undefined;
}

function metadata(create = false): VaultMetadata | undefined {
  const extensions = ctx().extensionSettings;
  if (create) return (extensions[META_KEY] ??= { profiles: {}, legacyIds: {} });
  return extensions?.[META_KEY];
}

export function getApiLibrarySort(mode: ApiMode): ApiLibrarySort {
  return metadata()?.sorts?.[mode] ?? 'default';
}

export function setApiLibrarySort(mode: ApiMode, sort: ApiLibrarySort): void {
  const state = metadata(true)!;
  (state.sorts ??= {})[mode] = sort;
  ctx().saveSettingsDebounced();
}

export function isLukerApiHost(): boolean {
  return Boolean((globalThis as Any).Luker) || Boolean(manager()?.profiles.some(
    (profile) => profile?.mode === 'embed' || profile?.mode === 'rerank',
  ));
}

function resolveMode(profile: NativeProfile): ApiMode | null {
  if (profile.mode === 'embed' || profile.mode === 'rerank' || profile.mode === 'cc') return profile.mode;
  if (profile.mode) return null;
  return API_SOURCES.some(({ value }) => value === String(profile.api)) || ['oai', 'google'].includes(String(profile.api))
    ? 'cc' : null;
}

function resolveSource(profile: NativeProfile, mode: ApiMode): string {
  if (mode !== 'cc') return String(profile.source ?? '');
  const api = String(profile.api ?? profile.source ?? '');
  return api === 'google' ? 'makersuite' : api === 'oai' ? 'openai' : api;
}

function profileUrl(profile: NativeProfile, source: string, mode: ApiMode): string {
  if (mode !== 'cc') return String(profile['api-url'] ?? '');
  const def = getApiSourceMeta(source);
  if (def.urlMode === 'required') return String(profile['api-url'] ?? profile['base-url'] ?? '');
  if (def.urlMode === 'hidden') return '';
  const explicit = profile['proxy-url'] ?? profile['api-url'] ?? profile['base-url'];
  if (explicit !== undefined) return String(explicit);
  const proxies = loaded.openai?.proxies ?? ctx().chatCompletionSettings?.proxies;
  const proxy = Array.isArray(proxies) ? proxies.find((item: Any) => item.name === profile.proxy) : undefined;
  return String(proxy?.url ?? '');
}

let pendingSettingsRefresh: ReturnType<typeof setTimeout> | undefined;
function syncEntries(): void {
  clearTimeout(pendingSettingsRefresh);
  pendingSettingsRefresh = undefined;
  const meta = metadata();
  const legacyByProfile = new Map(Object.entries(meta?.legacyIds ?? {}).map(([id, profile]) => [profile, id]));
  const chat: ApiVaultEntry[] = [];
  const aux: ApiVaultEntry[] = [];
  for (const profile of manager()?.profiles ?? []) {
    if (!profile?.id) continue;
    const mode = resolveMode(profile);
    if (!mode) continue;
    const source = resolveSource(profile, mode);
    const model = String(profile.model ?? '');
    const extra = meta?.profiles?.[profile.id];
    const secretId = String(profile['secret-id'] ?? '');
    const def = getApiSourceMeta(source, mode);
    const proxyPresets = loaded.openai?.proxies;
    const proxy = profile.proxy && Array.isArray(proxyPresets)
      ? proxyPresets.find((item: Any) => item.name === profile.proxy)
      : undefined;
    const legacyId = legacyByProfile.get(profile.id);
    const entry: ApiVaultEntry = {
      id: legacyId || profile.id, nativeProfileId: profile.id,
      name: profile.name, source, mode, model, secretId,
      url: profileUrl(profile, source, mode),
      apiKey: (mode !== 'cc' && def.proxyKey) || (mode === 'cc' && def.urlMode === 'proxy')
        ? String(profile['proxy-password'] ?? proxy?.password ?? '').trim() : '',
      manualModels: extra?.manualModels,
      group: extra?.group || inferApiGroup(source, model, profile.name),
      ...(source === 'vertexai' && mode === 'cc' ? {
        vertexAuth: extra?.vertexAuth, vertexRegion: extra?.vertexRegion,
      } : {}),
      ...(source === 'azure_openai' ? {
        azureDeployment: String(profile['azure-deployment-name'] ?? ''),
        azureApiVersion: String(profile['azure-api-version'] ?? ''),
      } : {}),
      ...(source === 'workers_ai' ? { workersAccountId: String(profile[mode === 'cc' ? 'workers_ai_account_id' : 'workers-ai-account-id'] ?? '') } : {}),
      notes: extra?.notes, tags: extra?.tags, updatedAt: extra?.updatedAt ?? 0, lastUsedAt: extra?.lastUsedAt,
    };
    if (extra?.lastChoice && (extra.lastChoice.saved !== model || extra.lastChoice.binding !== modelBinding(entry))) {
      delete extra.lastChoice;
    }
    (mode === 'cc' ? chat : aux).push(entry);
  }
  // A profile can also be changed or deleted in the host's native connection manager.
  if (meta?.detachedLiveList && meta.detachedLiveList.profileId !== manager()?.selectedProfile) {
    delete meta.detachedLiveList;
  }
  if (meta?.modelLists?.length) {
    const byId = new Map(chat.map((entry) => [entry.nativeProfileId, entry]));
    meta.modelLists = meta.modelLists.filter(({ profileId, binding }) => {
      if (!profileId) return true;
      const entry = byId.get(profileId);
      return entry && modelBinding(entry) === binding;
    });
  }
  apiVaultEntries.value = chat;
  auxiliaryApiEntries.value = aux;
  apiLiveTick.value++;
}

let liveEventsBound = false;
export function ensureApiLiveEventsBound(): void {
  if (liveEventsBound) return;
  const c = ctx();
  if (!c.eventSource || !c.eventTypes) return;
  liveEventsBound = true;
  const refresh = () => syncEntries();
  for (const name of [
    'CONNECTION_PROFILE_CREATED', 'CONNECTION_PROFILE_UPDATED', 'CONNECTION_PROFILE_DELETED',
    'MAIN_API_CHANGED', 'CHATCOMPLETION_SOURCE_CHANGED',
    'OAI_PRESET_CHANGED_AFTER', 'ONLINE_STATUS_CHANGED',
  ]) {
    if (c.eventTypes[name]) c.eventSource.on(c.eventTypes[name], refresh);
  }
  // 酒馆保存连接时会先发 SETTINGS_UPDATED，提交方随后主动刷新，避免重复重建整个列表。
  if (c.eventTypes.SETTINGS_UPDATED) c.eventSource.on(c.eventTypes.SETTINGS_UPDATED, () => {
    pendingSettingsRefresh ??= setTimeout(refresh, 0);
  });
  if (c.eventTypes.CONNECTION_PROFILE_LOADED) c.eventSource.on(c.eventTypes.CONNECTION_PROFILE_LOADED, () => {
    const state = metadata();
    if (state?.detachedLiveList) {
      delete state.detachedLiveList;
      ctx().saveSettingsDebounced();
    }
    refresh();
  });
}

export function inferApiGroup(source: string, model: string, name: string): string {
  const s = `${source} ${model} ${name}`.toLowerCase();
  if (/gemini|makersuite|vertex/.test(s)) return 'Gemini';
  if (/claude|anthropic|sonnet|opus|haiku/.test(s)) return 'Claude';
  if (/deepseek/.test(s)) return 'DeepSeek';
  if (/openrouter/.test(s)) return 'OpenRouter';
  if (/gpt|openai|o1-|o3-|o4-/.test(s)) return 'OpenAI';
  return '通用反代';
}

let loading: Promise<void> | undefined;
export function ensureApiVaultLoaded(): Promise<void> {
  ensureApiLiveEventsBound();
  if (!loading) {
    syncEntries();
    apiVaultLoaded.value = true;
    const migratedBeforeStartup = new Set(Object.keys(metadata()?.legacyIds ?? {}));
    loading = idbGet<ApiVaultEntry[]>(LEGACY_VAULT_KEY).then(async (raw) => {
      if (!Array.isArray(raw)) return;
      const valid = raw.filter((item) => item?.id);
      legacyApiEntries.value = valid.filter((item) => !migratedBeforeStartup.has(item.id));
      // Keep the old copy until the next load confirms that every mapping was saved by the host.
      if (valid.length && !legacyApiEntries.value.length) await idbDel(LEGACY_VAULT_KEY);
    });
  }
  return loading;
}

async function secretRequest(path: string, body: Record<string, unknown> = {}, signal = AbortSignal.timeout(10000)): Promise<Response> {
  const c = ctx();
  return fetch(`/api/secrets/${path}`, {
    method: 'POST',
    headers: c.getRequestHeaders?.() ?? { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
}

export async function canReadApiKeys(signal?: AbortSignal): Promise<boolean> {
  try {
    const response = await secretRequest('settings', {}, signal);
    return response.ok && (await response.json()).allowKeysExposure === true;
  } catch { return false; }
}

export async function readApiEntryKey(entry: Pick<ApiVaultEntry, 'apiKey' | 'secretId' | 'source' | 'mode'>, signal?: AbortSignal): Promise<string> {
  if (entry.apiKey) return entry.apiKey;
  if (!entry.secretId) return '';
  const key = entry.source === 'novelai' ? 'api_key_novel' : getApiSourceMeta(entry.source, entry.mode).secretKey;
  if (!key || !await canReadApiKeys(signal)) return '';
  try {
    const response = await secretRequest('find', { key, id: entry.secretId }, signal);
    if (!response.ok) return '';
    return String((await response.json()).value ?? '');
  } catch { return ''; }
}

export async function subApiAuth(endpoint: { apiKey: string; vaultEntry?: ApiVaultEntry }, signal?: AbortSignal) {
  const { vaultEntry: entry } = endpoint;
  const provider = entry?.source ?? 'custom';
  const relay = hasAstraRelay('chat', provider);
  const apiKey = endpoint.apiKey || (!relay && entry ? await readApiEntryKey(entry, signal) : '');
  const customSecretId = !apiKey && (relay || provider === 'custom') ? entry?.secretId : undefined;
  if (customSecretId && !relay) await verifyApiSecretBinding(provider, customSecretId, signal);
  if (!apiKey && !customSecretId && entry?.secretId) throw new Error('此副 API 的密钥不可读取，请检查已选连接。');
  return { apiKey, customSecretId, provider };
}

type SecretState = Record<string, Array<{ id: string; active: boolean; value?: string }> | null>;
export async function activeVertexAccountId() {
  return (await getSecretState())[vertexAccountKey]?.find(item => item.active)?.id;
}

async function getSecretState(signal?: AbortSignal): Promise<SecretState> {
  const response = await secretRequest('read', {}, signal);
  if (!response.ok) throw new Error('读取酒馆密钥状态失败');
  return response.json();
}

export async function verifyApiSecretBinding(source: string, id: string, signal?: AbortSignal): Promise<string> {
  return boundSecretKey(source, id, await getSecretState(signal));
}

function boundSecretKey(source: string, id: string, state: SecretState): string {
  const key = source === 'novelai' ? 'api_key_novel' : getApiSourceMeta(source).secretKey;
  if (key && state[key]?.some((item) => item.id === id)) return key;
  if (source === 'vertexai' && state.vertexai_service_account_json?.some((item) => item.id === id)) {
    return 'vertexai_service_account_json';
  }
  throw new Error('酒馆密钥已失效，请编辑连接并重新填写 API Key');
}

let mutationQueue: Promise<unknown> = Promise.resolve();
function serializeMutation<T>(action: () => Promise<T>): Promise<T> {
  const next = mutationQueue.then(async () => navigator.locks
    ? await navigator.locks.request('starport-api-connections', action)
    : await action());
  mutationQueue = next.catch(() => undefined);
  return next;
}

async function writeSecretKey(key: string, value: string, label: string, activate: boolean): Promise<string> {
  const live = getLiveApiState();
  const settings = ctx();
  const sameSource = settings.mainApi === 'openai' && (live.meta.secretKey === key ||
    (live.source === 'vertexai' && key === vertexAccountKey && live.vertexAuth === 'full'));
  const previous = (await getSecretState())[key]?.find((item) => item.active)?.id;
  if (sameSource && (chatBusy() || (!activate && !previous && settings.onlineStatus && settings.onlineStatus !== 'no_connection'))) {
    throw new Error(chatBusy() ? '当前接口正在使用密钥，请等回复完成后再保存' : '当前接口未绑定密钥。请切换到其他服务来源，再保存此密钥');
  }
  const response = await secretRequest('write', { key, value, label });
  if (!response.ok) throw new Error('酒馆未能保存密钥');
  const id = String((await response.json()).id ?? '');
  if (!id) throw new Error('酒馆未返回密钥编号');
  // Applying a profile happens after its settings are durable, never during key creation.
  if (previous) {
    let restored = false;
    for (let attempt = 0; attempt < 2 && !restored; attempt++) {
      restored = await secretRequest('rotate', { key, id: previous }).then((res) => res.ok, () => false);
    }
    if (!restored) {
      await secretRequest('delete', { key, id }).catch(() => undefined);
      throw new Error('酒馆未能恢复原密钥，连接配置未保存');
    }
  }
  if (key !== vertexAccountKey) sessionKeys.set(id, value);
  return id;
}

export const NAI_OFFICIAL_URL = 'https://image.novelai.net';
const NATIVE_NAI = 'nai:host:';

export function naiConnectionUrl(value: string): string {
  const url = value.trim().replace(/\/+$/, '');
  if (!isHttpApiUrl(url)) return '';
  const address = new URL(url);
  if (address.search || address.hash || /[?#\\\s]/.test(url) || !/^https?:\/\//i.test(url)) return '';
  if (/\/(?:chat\/completions|completions|messages|responses|models|embeddings|rerank|generateContent|images\/(?:edits|generations)|audio\/speech|user\/subscription|encode-vibe)$/i.test(address.pathname)) return '';
  return url;
}

function naiEntry({ id, name, url, secretId, updatedAt }: NaiVaultProfile): ApiVaultEntry {
  return { id, name, url, secretId, updatedAt, source:'novelai', apiKey:'', group:'NAI 生图', model:'' };
}

export function listNaiConnections(): ApiVaultEntry[] {
  void apiLiveTick.value;
  return (metadata()?.naiProfiles ?? []).map(naiEntry);
}

export function findNaiConnection(id: string): ApiVaultEntry | undefined {
  if (id.startsWith(NATIVE_NAI)) {
    const secretId = id.slice(NATIVE_NAI.length);
    if (!/^[\w-]+$/.test(secretId)) return;
    return naiEntry({ id, name:'酒馆原生 · NovelAI 官方', url:NAI_OFFICIAL_URL, secretId, updatedAt:0 });
  }
  return listNaiConnections().find(item => item.id === id);
}

// Luker returns the full value only when permitted. Never match masked suffixes.
export async function matchesActiveNaiSecret(id: string, token: string, signal: AbortSignal): Promise<boolean> {
  const active = (await getSecretState(signal)).api_key_novel?.find(item => item.active);
  if (!active) return false;
  if (id && id === active.id) return true;
  const value = active.value?.trim();
  return !!value && !value.includes('*') && value === token.trim();
}

/** Pin the current ID on explicit selection. Later rotations must not switch accounts silently. */
export async function currentNativeNaiConnection(signal?:AbortSignal): Promise<ApiVaultEntry> {
  const owner = ctx().extensionSettings;
  const active = (await getSecretState(signal)).api_key_novel?.find(item => item.active);
  if (owner !== ctx().extensionSettings) throw new Error('酒馆账号已切换，请重新选择。');
  const entry = active?.id && findNaiConnection(NATIVE_NAI + active.id);
  if (!entry) throw new Error('酒馆没有正在使用的 NovelAI 密钥。请新建 NAI 连接，或在星绘独立填写。');
  return entry;
}

async function writeNaiSecret(value: string, label: string, check?:()=>void, knownKeys?: SecretState[string]): Promise<string> {
  const key = 'api_key_novel';
  const previous = (knownKeys ?? (await getSecretState())[key])?.find(item => item.active)?.id;
  check?.();
  const result = await secretRequest('write', { key, value, label, activate:false });
  if (!result.ok) throw new Error('酒馆未保存 NAI 密钥，请检查酒馆连接。');
  const id = String((await result.json()).id ?? '');
  if (!id) throw new Error('酒馆没有返回 NAI 密钥编号。');
  // Older hosts may ignore activate:false. Never leave the relay key active for native use.
  const current = (await getSecretState())[key] ?? [];
  if (!current.some(item => item.id === id)) throw new Error('酒馆未确认新密钥，请重新检查密钥库。');
  if (current.some(item => item.id === id && item.active)) {
    if (!previous || !await secretRequest('rotate', { key, id:previous }).then(r => r.ok, () => false)) {
      await secretRequest('delete', { key, id }).catch(() => undefined);
      throw new Error('此酒馆无法单独保存非当前密钥。请先在酒馆配置原生密钥，或使用星绘独立填写。');
    }
  }
  return id;
}

// An independent image key stays independent of the host's active account.
// Bind only at generation time. The same URL and key share a slot across
// simultaneous requests, even when the server returns masked values.
export function bindIndependentNaiKey(url:string, value:string, assertCurrent:()=>void, signal?:AbortSignal) {
  const owner = ctx().extensionSettings;
  const token = value.trim();
  const check = () => {
    signal?.throwIfAborted();
    if (owner !== ctx().extensionSettings) throw Error('酒馆账号已切换，请重新选择。');
    assertCurrent();
  };
  return serializeMutation(async()=>{
    check();
    if (!token || !naiConnectionUrl(url)) throw Error('请检查 NAI 地址和密钥。');
    // Use the same digest in HTTP WebViews without SubtleCrypto.
    const hash = bytesToHex(sha256(new TextEncoder().encode(JSON.stringify([url,token]))));
    const keys = (await getSecretState(signal)).api_key_novel ?? [];
    check();
    const known = metadata()?.naiImageSlots?.[hash];
    if (known && keys.some(k=>k.id===known)) return known;
    const id = await writeNaiSecret(token,'星港 NAI',check,keys);
    if (owner===ctx().extensionSettings) {
      const state = metadata(true)!;
      (state.naiImageSlots ??= {})[hash]=id;
      ctx().saveSettingsDebounced?.();
    }
    check();
    return id;
  });
}

async function persistNaiProfiles(owner: Any, state: VaultMetadata, next: NaiVaultProfile[]) {
  const host = typeof ctx().saveSettings === 'function' ? ctx() : await stModule('/script.js');
  if (!host?.saveSettings || ctx().extensionSettings !== owner || state !== metadata()) {
    throw new Error('酒馆连接库未就绪或账号已切换，请重新打开。');
  }
  const previous = state.naiProfiles;
  state.naiProfiles = next;
  let acknowledged = false;
  try {
    const result = await host.saveSettings(0, { onSaved: () => { acknowledged = true; } });
    const snapshot = result?.payload?.extension_settings;
    if (result === false || result?.ok === false || ((globalThis as Any).Luker && !acknowledged && result?.ok !== true)
      || (snapshot && JSON.stringify(snapshot[META_KEY]?.naiProfiles) !== JSON.stringify(next))) {
      acknowledged = false;
      throw new Error();
    }
  } catch {
    if (!acknowledged) {
      if (state.naiProfiles === next) state.naiProfiles = previous;
      throw new Error('酒馆未确认保存，NAI 连接未更新。若已填写密钥，请检查酒馆密钥库。');
    }
  } finally {
    apiLiveTick.value++;
  }
  if (ctx().extensionSettings !== owner) throw new Error('酒馆账号已切换，请重新打开连接库。');
}

export async function saveNaiConnection(input: { id?: string; name: string; url: string; apiKey: string; updatedAt?: number }) {
  const owner = ctx().extensionSettings;
  return serializeMutation(async () => {
    if (owner !== ctx().extensionSettings) throw new Error('酒馆账号已切换，请重新操作。');
    const state = metadata(true)!;
    const profiles = state.naiProfiles ?? [];
    const old = profiles.find(item => item.id === input.id);
    const url = naiConnectionUrl(input.url);
    const name = input.name.trim();
    const token = input.apiKey.trim();
    if (!name) throw new Error('请填写连接名称。');
    if (!url) throw new Error('请填写 NAI 的 HTTP(S) 接口地址，不能包含账号、密钥参数或聊天接口路径。');
    if (input.id && (!old || (input.updatedAt !== undefined && old.updatedAt !== input.updatedAt))) {
      throw new Error('这条 NAI 连接已变更或删除，请重新打开。');
    }
    if (profiles.some(item => item.id !== old?.id && item.name === name)) throw new Error('已有同名 NAI 连接，请换个名称。');
    if (!token && (!old?.secretId || old.url !== url)) throw new Error('请为当前地址填写 NAI 密钥，不能沿用其他站点的密钥。');
    if (token && (name.includes(token) || url.includes(token))) throw new Error('请勿把密钥填在连接名称或地址中。');
    const id = old?.id ?? 'nai:' + (crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-'));
    const secretId = token ? await writeNaiSecret(token, '星港 NAI · ' + name) : old!.secretId;
    const profile = { id, name, url, secretId, updatedAt:Math.max(Date.now(), (old?.updatedAt ?? 0) + 1) };
    const next = old ? profiles.map(item => item === old ? profile : item) : [...profiles, profile];
    await persistNaiProfiles(owner, state, next);
    return naiEntry(profile);
  });
}

export async function deleteNaiConnection(id: string): Promise<void> {
  const owner = ctx().extensionSettings;
  return serializeMutation(async () => {
    if (owner !== ctx().extensionSettings) throw new Error('酒馆账号已切换，请重新操作。');
    const state = metadata();
    if (!state?.naiProfiles?.some(entry => entry.id === id)) throw new Error('找不到这条 NAI 连接。');
    if (getApiDeletionBlocks([id]).length) throw new Error('星绘或已保存的生图方案仍在使用这条连接，请先解除绑定。');
    await persistNaiProfiles(owner, state, state.naiProfiles.filter(entry => entry.id !== id));
  });
}

function nativeOption(id: string): HTMLOptionElement | undefined {
  return Array.from(document.querySelector<HTMLSelectElement>('#connection_profiles')?.options ?? [])
    .find((option) => option.value === id);
}

function syncNativeOption(profile: NativeProfile): void {
  if (resolveMode(profile) !== 'cc') return;
  const select = document.querySelector<HTMLSelectElement>('#connection_profiles');
  if (!select) return;
  const selected = select.value;
  // Select2 caches the old label on the option, so a rename must replace the node.
  const previous = nativeOption(profile.id);
  const option = document.createElement('option');
  option.value = profile.id;
  option.textContent = profile.name;
  if (previous) previous.replaceWith(option);
  else select.append(option);
  select.value = selected;
  // Refresh Select2's rendered label, without firing the host's ordinary change handler (switch profile).
  const widget = (globalThis as Any).jQuery?.(select);
  if (widget?.data?.('select2')) widget.trigger('change.select2');
}

// 已确认写入的通知按顺序派发，第三方监听器不占用连接库写锁。
let profileNotifications = Promise.resolve();
function queueProfileEvent(name: string, ...args: NativeProfile[]) {
  const c = ctx();
  const event = c.eventTypes?.[name];
  if (!event) return;
  const snapshots = args.map(profile => ({ ...profile }));
  profileNotifications = profileNotifications.then(async () => {
    if (ctx().extensionSettings === c.extensionSettings) await c.eventSource?.emit?.(event, ...snapshots);
  }).catch(() => undefined);
}

function uniqueName(name: string, profiles: NativeProfile[], id: string): string {
  const taken = new Set(profiles.filter((profile) => profile.id !== id).map((profile) => String(profile.name || '').trim()));
  if (!taken.has(name)) return name;
  let suffix = 2;
  while (taken.has(`${name} (${suffix})`)) suffix++;
  return `${name} (${suffix})`;
}

// Luker's workbench reads connectionProfiles.list(), not our signals or the native
// select. It invalidates its cache on SETTINGS_UPDATED, emitted by a successful
// *host* save, not CONNECTION_PROFILE_CREATED. Never fabricate either a manager
// or a settings notification when the host isn't actually ready.
async function nativeWriteTarget(mode: ApiMode, source: string) {
  const cm = manager();
  const c = ctx();
  const luker = (globalThis as Any).Luker;
  const native = luker?.getContext?.() ?? c;
  const registry = mode === 'cc' ? native.connectionProfiles : native.connectionProfiles?.[mode === 'embed' ? 'embedding' : 'rerank'];
  const nativeSelect = document.querySelector<HTMLSelectElement>('#connection_profiles');
  const needsList = mode !== 'cc' || luker || !nativeSelect;
  if (!cm || native.extensionSettings?.connectionManager !== cm || (needsList && typeof registry?.list !== 'function')) {
    throw new Error('酒馆原生连接库未就绪或不支持该类型，请检查连接管理器后重试。');
  }
  if (mode === 'cc') {
    const sources = document.querySelector<HTMLSelectElement>('#chat_completion_source');
    if (sources && !Array.from(sources.options).some(option => option.value === source)) {
      throw new Error('当前酒馆不支持这个服务来源');
    }
  }
  const host = typeof native.saveSettings === 'function' ? native : await stModule('/script.js');
  if (typeof host?.saveSettings !== 'function') throw new Error('酒馆暂时无法保存连接，请稍后重试。');
  const list = (): NativeProfile[] => {
    if (manager() !== cm) throw new Error('酒馆连接库已更换，请重新打开编辑器。');
    if (typeof registry?.list !== 'function') return cm.profiles; // SillyTavern without Luker's API.
    try {
      const records = registry.list();
      if (Array.isArray(records)) return records;
    } catch { /* Do not forward host errors or credentials. */ }
    throw new Error('无法读取酒馆原生连接库，请稍后重试。');
  };
  list(); // Check before sending an explicitly supplied key to the host.
  function verify(entry: NativeProfile, profiles = list()) {
    const item = profiles.find(p => p.id === entry.id);
    if (!item || item.name !== entry.name || resolveMode(item) !== mode || item.model !== entry.model ||
        resolveSource(item, mode) !== source || profileUrl(item, source, mode) !== profileUrl(entry, source, mode) ||
        item['secret-id'] !== entry['secret-id']) {
      throw new Error('酒馆原生连接库未读到这条配置，请检查连接管理器。');
    }
  }
  async function persist(entry: NativeProfile) {
    let acknowledged = false;
    let outcome;
    const failed = '酒馆未确认保存，连接配置未更新。请检查网络和酒馆保存状态。';
    try {
      outcome = await host!.saveSettings(0, { onSaved: () => { acknowledged = true; } });
    } catch {
      // Luker runs onSaved before listeners. A faulty listener cannot undo a committed save.
      if (!acknowledged) throw new Error(failed);
      return;
    }
    if (outcome === false || outcome?.ok === false || (luker && !acknowledged && outcome?.ok !== true)) {
      throw new Error(failed);
    }
    // The checked Luker API exposes the exact snapshot acknowledged by the server.
    if (outcome?.payload?.extension_settings) {
      const saved = outcome.payload.extension_settings.connectionManager?.profiles;
      if (!Array.isArray(saved)) throw new Error(failed);
      verify(entry, saved);
    }
  }
  return { cm, verify, persist };
}

// A profile may still be selected after the host changed endpoint or credentials.
export function matchesLiveConnection(entry: ApiVaultEntry, live = getLiveApiState()): boolean {
  return Boolean(entry.nativeProfileId && entry.nativeProfileId === manager()?.selectedProfile
    && entry.source === live.source && modelEndpoint(entry.url) === modelEndpoint(live.url)
    && metadata()?.detachedLiveList?.profileId !== entry.nativeProfileId);
}

export function connectionForModelPick(source: string): ApiVaultEntry | null {
  // Quick switches can be used before the API library has ever been opened.
  if (!manager()?.selectedProfile) return null;
  if (!apiVaultLoaded.peek()) void ensureApiVaultLoaded().catch(() => {});
  const entry = getActiveApiEntry();
  return entry && entry.source === source && matchesLiveConnection(entry) ? entry : null;
}

/** StarPort remembers explicit global choices separately from the host profile used by other tools. */
export function connectionModel(entry: ApiVaultEntry): string {
  const choice = entry.nativeProfileId && metadata()?.profiles?.[entry.nativeProfileId]?.lastChoice;
  return choice && choice.saved === entry.model && choice.binding === modelBinding(entry) ? choice.model : entry.model;
}

export function rememberConnectionModel(entry: ApiVaultEntry, model: string): void {
  const active = getActiveApiEntry();
  if (!entry.nativeProfileId || !active || active.nativeProfileId !== entry.nativeProfileId ||
    active.model !== entry.model || modelBinding(active) !== modelBinding(entry) || !matchesLiveConnection(entry)) return;
  const key = entry.apiKey || (entry.secretId && sessionKeys.get(entry.secretId));
  if (!model || model.length > 512 || looksLikeServiceAccount(model) || model === entry.secretId ||
    (key && model.includes(key)) || /(?:https?:\/\/|bearer\s|sk-[a-zA-Z0-9_-]{12,}|[\r\n])/i.test(model)) return;
  const info = metadata(true)!.profiles[entry.nativeProfileId] ??= {};
  if (model === entry.model) delete info.lastChoice;
  else info.lastChoice = { model, saved: entry.model, binding: modelBinding(entry) };
  ctx().saveSettingsDebounced();
  apiLiveTick.value++;
}

/** A card override is temporary. Only the underlying global model belongs to the connection. */
export function connectionModelToSave(live: { source: string; model: string }, held: boolean,
  globalModel: { source: string; model: string } | null): string {
  if (!held) return live.model;
  return globalModel?.source === live.source ? globalModel.model : '';
}

export function saveConnectionModel(entry: ApiVaultEntry, value: string): Promise<void> {
  return serializeMutation(async () => {
    const model = value.trim();
    if (!model || model.length > 512 || /[\r\n]/.test(model) || looksLikeServiceAccount(model) || model === entry.apiKey) {
      throw new Error('请检查模型 ID，勿填入密钥或配置内容');
    }
    const { cm, verify, persist } = await nativeWriteTarget('cc', entry.source);
    const profile = cm.profiles.find(p => p.id === entry.nativeProfileId);
    if (!profile || manager() !== cm || ctx().mainApi !== 'openai' || !matchesLiveConnection(entry)
      || resolveMode(profile) !== 'cc' || resolveSource(profile, 'cc') !== entry.source
      || profileUrl(profile, entry.source, 'cc') !== entry.url || String(profile['secret-id'] ?? '') !== entry.secretId
      || String(profile.model ?? '') !== entry.model) {
      throw new Error('连接已变化，请重新选择连接后再保存模型。');
    }
    const previous = { ...profile };
    const next: NativeProfile = { ...profile, model };
    if (Array.isArray(profile.exclude) && profile.exclude.includes('model')) {
      next.exclude = profile.exclude.filter(field => field !== 'model');
    }
    const info = metadata()?.profiles?.[profile.id];
    const choice = info?.lastChoice;
    if (info) delete info.lastChoice;
    Object.assign(profile, next);
    try {
      verify(next);
      await persist(next);
    } catch (error) {
      if (choice && info && !info.lastChoice) info.lastChoice = choice;
      if (profile.model === model) {
        if (Object.hasOwn(previous, 'model')) profile.model = previous.model;
        else delete profile.model;
      }
      if (profile.exclude === next.exclude && next.exclude !== previous.exclude) profile.exclude = previous.exclude;
      syncEntries();
      throw error;
    }
    syncEntries();
    verify(next);
    queueProfileEvent('CONNECTION_PROFILE_UPDATED', previous, profile);
  });
}

type SaveEntry = Omit<ApiVaultEntry, 'id' | 'updatedAt'> & { id?: string };
interface SaveOptions { serviceAccountJson?: string; activate?: boolean; legacyId?: string; }

export async function saveApiVaultEntry(input: SaveEntry, options: SaveOptions = {}): Promise<ApiVaultEntry> {
  await ensureApiVaultLoaded();
  return serializeMutation(async () => {
    const existing = [...apiVaultEntries.value, ...auxiliaryApiEntries.value].find((item) => item.id === input.id);
    if (input.id && !existing && !options.legacyId) throw new Error('这条连接配置已被移除');
    const mode = input.mode ?? existing?.mode ?? 'cc';
    const { cm, verify, persist } = await nativeWriteTarget(mode, input.source);
    const def = getApiSourceMeta(input.source, mode);
    const link = Object.hasOwn(input, 'nativeProfileId') ? input.nativeProfileId : existing?.nativeProfileId;
    const old = cm.profiles.find((profile) => profile.id === link && resolveMode(profile) === mode);
    if ((link && !old) || (existing && link !== existing.nativeProfileId)
      || (options.legacyId && !old && cm.profiles.some(p => p.id === options.legacyId))) {
      throw new Error('原生连接已移除或编号冲突，请重新打开编辑器。');
    }
    const url = def.urlMode === 'hidden' ? '' : input.url.trim();
    if (!isRegisteredApiSource(input.source, mode)) throw new Error('当前酒馆不支持这个服务来源');
    if (def.urlMode === 'required' && !url) throw new Error('请填写接口地址');
    if (url && !isHttpApiUrl(url)) throw new Error('请填写有效的 HTTP 或 HTTPS 接口地址');
    const id = old?.id ?? options.legacyId ?? crypto.randomUUID();
    const name = uniqueName(input.name.trim() || '未命名接口', cm.profiles, id);
    const previous = old ? { ...old } : undefined;
    const model = input.model.trim() || (mode === 'cc' ? '' : def.defaultModel ?? '');
    const manualModels = [...new Set((input.manualModels ?? []).map(id => id.trim()).filter(Boolean))];
    for (const id of [model, ...manualModels]) {
      if (looksLikeServiceAccount(id) || /[\r\n]/.test(id) || id.length > 512 || (id && id === input.apiKey.trim())) {
        throw new Error('请检查模型 ID，勿填入密钥或配置内容');
      }
    }
    const patch: NativeProfile = { ...old, id, mode, name, model };
    const sameSource = old ? resolveSource(old, mode) === input.source : true;
    const vertex = mode === 'cc' && input.source === 'vertexai';
    const account = vertex && input.vertexAuth === 'full';
    if (looksLikeServiceAccount(input.apiKey)) throw new Error('请使用 Vertex AI 的服务账号 JSON 输入框');
    if (vertex && existing?.vertexAuth === 'full' && input.vertexAuth === 'express' && !input.apiKey.trim() && !input.secretId) {
      throw new Error('切换到 Express 模式时请填写 API Key');
    }
    if (account && (url || input.apiKey.trim())) throw new Error('服务账号请使用官方直连，勿混用反代或 API Key');
    const rawKey = account && options.serviceAccountJson?.trim()
      ? validateVertexAccount(options.serviceAccountJson) : input.apiKey.trim();
    const credential = account ? vertexAccountKey : def.secretKey;
    if (vertex && !rawKey && input.secretId) {
      const actual = await verifyApiSecretBinding(input.source, input.secretId);
      if (input.vertexAuth && actual !== credential) throw new Error('验证模式与已存密钥不匹配，请重新选择密钥');
    }
    if (account && !rawKey && !input.secretId) throw new Error('请导入服务账号 JSON 或使用酒馆已启用的服务账号');
    if (vertex && input.vertexRegion && !/^[a-z0-9-]+$/.test(input.vertexRegion.trim())) throw new Error('请填写有效的 Vertex 地区');
    const sameAddress = sameSource && (!old || url === profileUrl(old, input.source, mode));

    if (mode === 'cc') {
      patch.api = input.source;
      if (def.urlMode === 'required' || input.source === 'openai_responses') patch['api-url'] = url;
      else delete patch['api-url'];
      if (def.urlMode === 'proxy') patch['proxy-url'] = url;
      else delete patch['proxy-url'];
      if (input.source === 'azure_openai') {
        patch['azure-deployment-name'] = input.azureDeployment?.trim() || old?.['azure-deployment-name'] || model;
        patch['azure-api-version'] = input.azureApiVersion?.trim() || old?.['azure-api-version'] || '2024-02-15-preview';
      }
      if (old && (!sameSource || (def.urlMode === 'proxy' && (url !== profileUrl(old, input.source, mode) || rawKey)))) {
        delete patch.proxy;
        delete patch['proxy-password'];
        delete patch['base-url'];
      }
    } else {
      patch.source = input.source;
      if (url) patch['api-url'] = url;
      else delete patch['api-url'];
      if (def.proxyKey && rawKey) patch['proxy-password'] = rawKey;
      else if (!sameAddress) delete patch['proxy-password'];
    }

    if (input.source === 'workers_ai') {
      const field = mode === 'cc' ? 'workers_ai_account_id' : 'workers-ai-account-id';
      const account = input.workersAccountId?.trim() || String(old?.[field] ?? '');
      if (!account) throw new Error('请填写 Cloudflare 账户 ID');
      patch[field] = account;
    }
    if (!sameAddress || (vertex && input.vertexAuth && !input.secretId)) delete patch['secret-id'];
    if (def.secretKey && rawKey) {
      const knownId = sameAddress && input.secretId && sessionKeys.get(input.secretId) === rawKey ? input.secretId : '';
      patch['secret-id'] = knownId || await writeSecretKey(credential, rawKey, name, Boolean(options.activate && mode === 'cc'));
    } else if (def.secretKey && (sameAddress || account) && input.secretId) {
      patch['secret-id'] = input.secretId;
    }
    if (manager() !== cm || (old && (!cm.profiles.includes(old) || Object.keys({...old, ...previous}).some(k=>old[k] !== previous![k])))) {
      throw new Error('原生连接已变更，请重新打开编辑器。');
    }
    const state = metadata(true)!;
    const previousMeta = state.profiles[id];
    const previousLive = state.detachedLiveList;
    // Saving over the selected profile does not apply it. The host keeps its old
    // active key even though selectedProfile now points to the NEW credential.
    if (old && mode === 'cc' && !options.activate && cm.selectedProfile === id
      && (old['secret-id'] !== patch['secret-id'] || !sameSource || url !== profileUrl(old, input.source, mode))) {
      const live = getLiveApiState();
      state.detachedLiveList = { profileId: id, binding: modelBinding(live), ids: apiModelHistory(live, true).ids };
    }
    state.profiles[id] = {
      group: input.group.trim() || inferApiGroup(input.source, input.model, name),
      notes: input.notes?.trim(),
      tags: input.tags?.filter(Boolean),
      updatedAt: Date.now(),
      lastUsedAt: state.profiles[id]?.lastUsedAt,
      // syncEntries discards this if the binding or saved model changed.
      lastChoice: previousMeta?.lastChoice,
      manualModels: manualModels.length ? manualModels : undefined,
      ...(vertex ? { vertexAuth: input.vertexAuth, vertexRegion: input.vertexRegion?.trim() } : {}),
      managed: true,
    };
    if (options.legacyId) state.legacyIds[options.legacyId] = id;
    if (old) Object.assign(old, patch);
    else cm.profiles.push(patch);
    if (old) {
      for (const key of Object.keys(previous!)) {
        if (!Object.hasOwn(patch, key)) delete old[key];
      }
    }
    try {
      verify(patch);
      await persist(patch);
    } catch (error) {
      // Restore only the pending edit; keep the object identity used by the host and all other profiles.
      if (old) {
        for (const key of Object.keys(old)) if (!Object.hasOwn(previous!, key)) delete old[key];
        Object.assign(old, previous);
      } else {
        const index = cm.profiles.indexOf(patch);
        if (index !== -1) cm.profiles.splice(index, 1);
      }
      if (previousMeta) state.profiles[id] = previousMeta;
      else delete state.profiles[id];
      if (options.legacyId) delete state.legacyIds[options.legacyId];
      state.detachedLiveList = previousLive;
      syncEntries();
      if (rawKey && def.secretKey) throw new Error((error as Error).message + ' 已填密钥可能已存入酒馆密钥库。');
      throw error;
    }
    syncEntries();
    verify(patch);
    syncNativeOption(patch);
    if (previous) queueProfileEvent('CONNECTION_PROFILE_UPDATED', previous, old!);
    else queueProfileEvent('CONNECTION_PROFILE_CREATED', patch);
    return [...apiVaultEntries.value, ...auxiliaryApiEntries.value].find((item) => item.nativeProfileId === id)!;
  });
}

export function isHttpApiUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
  } catch { return false; }
}

export async function migrateLegacyApiEntries(): Promise<{ imported: number; failed: string[] }> {
  await ensureApiVaultLoaded();
  let imported = 0;
  const failed: string[] = [];
  for (const item of legacyApiEntries.value) {
    if (metadata()?.legacyIds?.[item.id]) continue;
    try {
      // A linked native configuration already contains the canonical endpoint and secret.
      const linked = apiVaultEntries.value.find((entry) => entry.nativeProfileId === item.nativeProfileId);
      if (linked) {
        const state = metadata(true)!;
        state.legacyIds[item.id] = linked.nativeProfileId!;
        state.profiles[linked.nativeProfileId!] ??= { group: item.group, updatedAt: item.updatedAt };
        ctx().saveSettingsDebounced();
        syncEntries();
      } else {
        await saveApiVaultEntry({ ...item, nativeProfileId: undefined }, { legacyId: item.id });
      }
      imported++;
    } catch { failed.push(item.name); }
  }
  legacyApiEntries.value = legacyApiEntries.value.filter((entry) => !metadata()?.legacyIds?.[entry.id]);
  return { imported, failed };
}

export function getNativeConnectionProfiles(): NativeConnProfile[] {
  const cm = manager();
  return (cm?.profiles ?? []).filter((p) => !!p?.id && resolveMode(p) === 'cc')
    .map((p) => ({ id: p.id, name: p.name, active: cm?.selectedProfile === p.id }));
}

export function getLiveApiState(provider?: string) {
  const c = ctx();
  const oai = c.chatCompletionSettings ?? {};
  const currentSource = document.querySelector<HTMLSelectElement>('#chat_completion_source')?.value
    || String(oai.chat_completion_source ?? 'custom');
  const source = provider || currentSource;
  const meta = getApiSourceMeta(source);
  const urlField = source === 'openai_responses' && oai.responses_url ? 'responses_url' : meta.urlField;
  const url = urlField && (urlField !== 'reverse_proxy' || source === currentSource)
    ? String(oai[urlField] || (source === currentSource && source === 'openai' ? oai.base_url : '') || (meta.urlSel && document.querySelector<HTMLInputElement>(meta.urlSel)?.value) || '').trim()
    : '';
  const model = String(oai[meta.modelField] || loadedModel(source, meta.modelSel) || '').trim();
  const apiKey = url && meta.urlMode === 'proxy' && source === currentSource ? String(oai.proxy_password ?? '').trim() : '';
  return {
    source, meta, url, model, apiKey,
    ...(source === 'vertexai' ? {
      vertexAuth: oai.vertexai_auth_mode === 'full' ? 'full' as const : 'express' as const,
      vertexRegion: String(oai.vertexai_region || 'us-central1'),
    } : {}),
    azureDeployment: source === 'azure_openai' ? String(oai.azure_deployment_name ?? '') : undefined,
    azureApiVersion: source === 'azure_openai' ? String(oai.azure_api_version ?? '') : undefined,
    workersAccountId: source === 'workers_ai' ? String(oai.workers_ai_account_id ?? '') : undefined,
  };
}

function loadedModel(source: string, selector: string): string {
  if (!selector) return '';
  const field = document.querySelector<HTMLInputElement | HTMLSelectElement>(selector);
  return field?.value || (source === 'custom' ? document.querySelector<HTMLInputElement>('#custom_model_id')?.value ?? '' : '');
}

export async function getLiveApiSecretId(source: string): Promise<string> {
  const key = getApiSourceMeta(source).secretKey;
  if (!key) return '';
  const secretKey = source === 'vertexai' && ctx().chatCompletionSettings?.vertexai_auth_mode === 'full'
    ? 'vertexai_service_account_json' : key;
  return (await getSecretState())[secretKey]?.find((candidate) => candidate.active)?.id ?? '';
}

export function findApiVaultEntry(id: string): ApiVaultEntry | undefined {
  const nativeId = metadata()?.legacyIds?.[id] ?? id;
  return apiVaultEntries.value.find((entry) => entry.id === id || entry.nativeProfileId === nativeId);
}

export function getActiveApiEntry(): ApiVaultEntry | null {
  const selected = String(manager()?.selectedProfile ?? '');
  if (selected) return apiVaultEntries.value.find((item) => item.nativeProfileId === selected) ?? null;
  return null;
}

function modelEndpoint(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

// A non-secret change detector, not an authorization token. Never copy URLs (which
// can contain credentials), headers, key values or whole API entries into history.
function modelBinding(entry: ModelListTarget): string {
  const identity = JSON.stringify([entry.mode ?? 'cc', entry.source, modelEndpoint(entry.url),
    entry.secretId || '', entry.azureDeployment || '', entry.azureApiVersion || '', entry.workersAccountId || '', ...(entry.source === 'vertexai' ? [entry.vertexAuth, entry.vertexRegion] : [])]);
  let hash = 0xcbf29ce484222325n;
  for (let i = 0; i < identity.length; i++) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(identity.charCodeAt(i))) * 0x100000001b3n);
  }
  return hash.toString(36);
}

/** One last good result per saved chat connection, in the current account's plugin settings.
 * Unsaved editor drafts stay local until saved. A live site without a matching profile
 * has its own history and must never overwrite a saved connection on the same host. */
export function apiModelHistory(entry: ModelListTarget, live = false) {
  const owner = ctx().extensionSettings;
  const active = live ? getActiveApiEntry() : null;
  const prior = active && metadata()?.detachedLiveList;
  const detached = prior && prior.profileId === active.nativeProfileId && prior.binding === modelBinding(entry)
    ? prior : undefined;
  const profile = !detached && active && active.source === entry.source && modelEndpoint(active.url) === modelEndpoint(entry.url)
    ? active : entry;
  const profileId = profile.nativeProfileId;
  const binding = modelBinding({ ...entry, secretId: profile.secretId });
  const matches = () => {
    if (!owner || owner !== ctx().extensionSettings) return false;
    if (detached) return metadata()?.detachedLiveList === detached
      && manager()?.selectedProfile === detached.profileId;
    if (!profileId) return live;
    const saved = apiVaultEntries.value.find((item) => item.nativeProfileId === profileId);
    return saved && modelBinding(saved) === binding && (live || saved.apiKey === entry.apiKey);
  };
  const stored = matches() && (detached ?? metadata()?.modelLists?.find((item) =>
    item.profileId === profileId && item.binding === binding));
  return {
    ids: stored && Array.isArray(stored.ids) ? stored.ids : [],
    remember(ids: string[], suppliedKey = entry.apiKey): boolean {
      // Recheck after the request: a profile may have been changed or removed.
      if (!matches() || !ids.length) return false;
      // Persist just model IDs, even if a malformed server response echoes sensitive fields.
      const key = suppliedKey.trim() || (profile.secretId && sessionKeys.get(profile.secretId));
      const clean = ids.filter((id) => typeof id === 'string' && id.length && id.length <= 512
        && !(key && id.includes(key)) && id !== profile.secretId
        && !/(?:https?:\/\/|bearer\s|sk-[a-zA-Z0-9_-]{12,}|[\r\n])/i.test(id));
      if (!clean.length) return false;
      const state = metadata(true)!;
      // Bound settings payloads even when a site returns a very large catalogue.
      if (detached) {
        detached.ids = clean.slice(0, 4096);
      } else {
        const rest = (state.modelLists ?? []).filter((item) => profileId
          ? item.profileId !== profileId : Boolean(item.profileId) || item.binding !== binding);
        state.modelLists = [{ profileId, binding, ids: clean.slice(0, 4096) }, ...rest].slice(0, 32);
      }
      ctx().saveSettingsDebounced();
      return true;
    },
  };
}

function scanReference(value: unknown, references: Set<string>, seen: WeakSet<object>): void {
  if (typeof value === 'string') {
    if (value.startsWith('vault:')) references.add(value.slice('vault:'.length));
    return;
  }
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  for (const child of Object.values(value)) scanReference(child, references, seen);
}

function equivalentEndpoint(a: string, b: string): boolean {
  if (!a || !b) return false;
  return normalizeOpenAiBaseUrl(a).replace(/\/+$/, '') === normalizeOpenAiBaseUrl(b).replace(/\/+$/, '');
}

function referencesInSnapshots(entry: ApiVaultEntry, extensions: Any): string[] {
  const url = entry.url;
  if (!url) return [];
  const matches = (value: unknown, model?: unknown) => typeof value === 'string'
    && equivalentEndpoint(url, value) && (!entry.model || !model || model === entry.model);
  const mvu = extensions?.mvu_settings?.额外模型解析配置;
  const tools = extensions?.starmap_tools;
  const illust = tools?.illust;
  const hits: string[] = [];
  if ((mvu?.模型来源 === '自定义' && matches(mvu.api地址, mvu.模型名称))
    || (Array.isArray(mvu?.api方案列表) && mvu.api方案列表.some((item: Any) => matches(item.api地址, item.模型名称)))) hits.push('MVU');
  if ((illust?.directorSource === 'custom' && matches(illust.directorApiUrl, illust.directorModel))
    || (illust?.backend === 'openai' && matches(illust.oaiApiUrl))
    || (Array.isArray(illust?.directorChannels) && illust.directorChannels.some((item: Any) => matches(item.url, item.model)))) hits.push('星绘');
  if (tools?.tts?.provider === 'openai' && matches(tools.tts.apiUrl)) hits.push('星声');
  return hits;
}

export function getApiDeletionBlocks(ids: string[]): string[] {
  const selected = getActiveApiEntry()?.id;
  const extensions = ctx().extensionSettings;
  const references = new Set<string>();
  const seen = new WeakSet<object>();
  for (const [key, value] of Object.entries(extensions)) {
    if (key !== META_KEY && key !== 'connectionManager') scanReference(value, references, seen);
  }
  const entries = [...apiVaultEntries.value, ...auxiliaryApiEntries.value, ...listNaiConnections()];
  return ids.flatMap((id) => {
    const entry = entries.find((item) => item.id === id);
    if (!entry) return [];
    if (id === selected) return [`「${entry.name}」是正在使用的主连接，请先切换接口`];
    const legacyIds = Object.entries(metadata()?.legacyIds ?? {}).filter(([, profileId]) => profileId === entry.nativeProfileId);
    if (references.has(id) || references.has(entry.nativeProfileId!) || legacyIds.some(([legacyId]) => references.has(legacyId))) {
      return [`「${entry.name}」仍被 MVU、星绘、星声或其他插件引用，请先解除引用`];
    }
    return [];
  });
}

export function getApiDeletionSnapshotWarnings(ids: string[]): string[] {
  const extensions = ctx().extensionSettings;
  return apiVaultEntries.value.filter((entry) => ids.includes(entry.id)).flatMap((entry) => {
    const consumers = referencesInSnapshots(entry, extensions);
    return consumers.length ? [`「${entry.name}」的接口已复制到 ${consumers.join('、')}，这些配置会继续使用已保存的副本`] : [];
  });
}

export async function deleteApiVaultEntries(ids: string[]): Promise<void> {
  await ensureApiVaultLoaded();
  return serializeMutation(async () => {
    const reasons = getApiDeletionBlocks(ids);
    if (reasons.length) throw new Error(reasons.join('；'));
    const cm = manager();
    if (!cm) return;
    const meta = metadata();
    const nativeIds = new Set([...apiVaultEntries.value, ...auxiliaryApiEntries.value]
      .filter((entry) => ids.includes(entry.id)).map((entry) => entry.nativeProfileId));
    const removed = cm.profiles.filter((profile) => nativeIds.has(profile.id) && profile.id !== cm.selectedProfile);
    if (!removed.length) return;
    cm.profiles.splice(0, cm.profiles.length, ...cm.profiles.filter((profile) => !removed.includes(profile)));
    for (const profile of removed) {
      nativeOption(profile.id)?.remove();
      if (meta) delete meta.profiles[profile.id];
    }
    ctx().saveSettingsDebounced();
    syncEntries();
    for (const profile of removed) queueProfileEvent('CONNECTION_PROFILE_DELETED', profile);
  });
}

export async function deleteApiVaultEntry(id: string): Promise<void> {
  return deleteApiVaultEntries([id]);
}

function dispatchValue(selector: string, value: string): void {
  const control = document.querySelector<HTMLInputElement | HTMLSelectElement>(selector);
  if (!control) return;
  if (control instanceof HTMLSelectElement && value && !Array.from(control.options).some((option) => option.value === value)) {
    control.add(new Option(value, value));
  }
  control.value = value;
  control.dispatchEvent(new Event('input', { bubbles: true }));
  control.dispatchEvent(new Event('change', { bubbles: true }));
}

async function selectNativeProfile(profile: NativeProfile, waitForConnection: boolean): Promise<void> {
  const c = ctx();
  const duplicates = manager()?.profiles.filter((item) => item.name === profile.name).length ?? 0;
  const select = document.querySelector<HTMLSelectElement>('#connection_profiles');
  if (select && !nativeOption(profile.id)) syncNativeOption(profile);
  if (duplicates <= 1) {
    const command = c.SlashCommandParser?.commands?.profile;
    if (typeof command?.callback !== 'function') throw new Error('未找到酒馆的连接切换功能');
    const result = await command.callback({ await: 'true', timeout: waitForConnection ? '4000' : '0' }, profile.name);
    if (!result) throw new Error('酒馆未能应用所选连接');
    return;
  }

  // The host's slash command resolves by name. Select the actual ID when older profiles share a name.
  const loadedEvent = c.eventTypes?.CONNECTION_PROFILE_LOADED;
  if (!nativeOption(profile.id) || !select || !loadedEvent || !c.eventSource?.removeListener) {
    throw new Error('存在同名 API 配置，请先为这条配置改名');
  }
  await new Promise<void>((resolve, reject) => {
    const onLoaded = (name: string) => {
      if (name !== profile.name || manager()?.selectedProfile !== profile.id) return;
      clearTimeout(timer);
      c.eventSource.removeListener(loadedEvent, onLoaded);
      resolve();
    };
    const timer = setTimeout(() => {
      c.eventSource.removeListener(loadedEvent, onLoaded);
      reject(new Error('等待酒馆切换连接超时'));
    }, 8000);
    c.eventSource.on(loadedEvent, onLoaded);
    select.value = profile.id;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

type ManagedApiField = [name: string, value: string, selector: string];

function managedApiFields(entry: ApiVaultEntry, proxyKey: string, secretKey: string): ManagedApiField[] {
  const def = getApiSourceMeta(entry.source);
  const responses = entry.source === 'openai_responses';
  const fields: ManagedApiField[] = [
    ['reverse_proxy', def.urlMode === 'proxy' && !responses ? entry.url : '', '#openai_reverse_proxy'],
    ['proxy_password', proxyKey, '#openai_proxy_access_key'],
  ];
  if (responses) fields.push(['responses_url', entry.url, '#responses_url_text']);
  else if (def.urlField && def.urlSel && def.urlField !== 'reverse_proxy') {
    fields.push([def.urlField, entry.url, def.urlSel]);
  }
  if (entry.source === 'vertexai' && (secretKey || entry.vertexAuth)) {
    if (entry.vertexRegion) fields.push(['vertexai_region', entry.vertexRegion, '#vertexai_region']);
    fields.push(['vertexai_auth_mode', secretKey === 'vertexai_service_account_json' ? 'full' : 'express', '#vertexai_auth_mode']);
  }
  if (entry.source === 'azure_openai') {
    fields.push(
      ['azure_deployment_name', entry.azureDeployment || entry.model, '#azure_deployment_name'],
      ['azure_api_version', entry.azureApiVersion || '2024-02-15-preview', '#azure_api_version'],
    );
  }
  if (entry.source === 'workers_ai' && entry.workersAccountId) {
    fields.push(['workers_ai_account_id', entry.workersAccountId, '#workers_ai_account_id']);
  }
  return fields;
}

function stageManagedApiFields(settings: Any, fields: ManagedApiField[], keySelector: string): () => void {
  const restore: Array<() => void> = [];
  for (const [name, value, selector] of fields) {
    const previous = settings[name];
    const input = document.querySelector<HTMLInputElement>(selector);
    const previousInput = input?.value;
    restore.push(() => {
      settings[name] = previous;
      if (input && previousInput !== undefined) input.value = previousInput;
    });
    settings[name] = value;
    if (input) input.value = value;
  }
  const keyInput = keySelector ? document.querySelector<HTMLInputElement>(keySelector) : null;
  if (keyInput) {
    const previousKey = keyInput.value;
    restore.push(() => { keyInput.value = previousKey; });
    keyInput.value = '';
  }
  return () => { for (const undo of restore.reverse()) undo(); };
}

export async function switchNativeProfile(profileId: string, suppliedKey = '', expected?: ApiVaultEntry): Promise<boolean> {
  return serializeMutation(() => withoutModelGuard(async () => {
    const profile = manager()?.profiles.find((item) => item.id === profileId);
    const c = ctx();
    if (!profile || resolveMode(profile) !== 'cc' || c.mainApi !== 'openai') return false;
    const entry = apiVaultEntries.value.find((item) => item.nativeProfileId === profileId);
    const savedModel = String(profile.model ?? '').trim();
    const model = entry && entry.model === savedModel ? connectionModel(entry) : savedModel;
    const managed = metadata()?.profiles?.[profileId]?.managed;
    const oai = c.chatCompletionSettings;
    let undoFields: (() => void) | undefined;
    let previousKeyId = '';
    let switchedKey = '';
    let refreshKeys: (() => Promise<void>) | undefined;
    let selected = false;
    try {
      const def = getApiSourceMeta(entry?.source ?? '');
      if (looksLikeServiceAccount(suppliedKey)) throw new Error('请在编辑连接时导入服务账号 JSON');
      if (suppliedKey && expected && (!entry || entry.source !== expected.source ||
        entry.secretId !== expected.secretId || entry.url !== expected.url)) {
        throw new Error('连接已更改，请重新选择。');
      }
      if (entry && managed && oai) {
        const proxyKey = entry.url && def.urlMode === 'proxy'
          ? suppliedKey || (entry.secretId && sessionKeys.get(entry.secretId)) || await readApiEntryKey(entry)
          : '';
        if (entry.secretId && entry.url && def.urlMode === 'proxy' && !proxyKey) {
          throw new Error('此反代首次使用需填 API Key');
        }
        const state: SecretState = entry.secretId ? await getSecretState() : {};
        const key = entry.secretId ? boundSecretKey(entry.source, entry.secretId, state) : '';
        if (key === vertexAccountKey && entry.url) throw new Error('服务账号请使用官方直连');
        const fields = managedApiFields(entry, proxyKey, key);
        if (key && entry.secretId) {
          const activeId = state[key]?.find((item) => item.active)?.id ?? '';
          const secrets = await stModule('/scripts/secrets.js');
          refreshKeys = secrets?.readSecretState;
          if (activeId !== entry.secretId) {
            const rotated = await secretRequest('rotate', { key, id: entry.secretId });
            if (!rotated.ok) throw new Error('酒馆未能启用这条配置的密钥');
            previousKeyId = activeId;
            switchedKey = key;
          }
          await refreshKeys?.();
        }

        // Native profile commands can start model discovery before they reach their secret-id step.
        // Stage the target URL and credential together before allowing the host to connect.
        undoFields = stageManagedApiFields(oai, fields, def.keySel);
        ensureModelOption(entry.source, model);
        await selectNativeProfile(profile, false);
        selected = String(manager()?.selectedProfile ?? '') === profileId;
        if (!selected) throw new Error('酒馆未切换到所选连接');
        stageManagedApiFields(oai, fields, def.keySel);
        for (const [field, value, selector] of fields) {
          if (field === 'proxy_password' || field === 'reverse_proxy') continue;
          dispatchValue(selector, value);
          oai[field] = value;
        }
        if (model) {
          if (entry.source === 'custom') dispatchValue('#custom_model_id', model);
          dispatchValue(def.modelSel, model);
          oai[def.modelField] = model;
        }
        document.querySelector<HTMLElement>('#api_button_openai')?.click();
      } else {
        await selectNativeProfile(profile, true);
        selected = String(manager()?.selectedProfile ?? '') === profileId;
        if (!selected) throw new Error('酒馆未切换到所选连接');
        // Native /model can keep the previous site's ID when discovery hasn't finished.
        const source = resolveSource(profile, 'cc');
        if (model && entry?.source === source && oai?.chat_completion_source === source && isRegisteredApiSource(source, 'cc')
          && (model !== savedModel || !(Array.isArray(profile.exclude) && profile.exclude.includes('model')))
          && oai[def.modelField] !== model) {
          if (source === 'custom') dispatchValue('#custom_model_id', model);
          dispatchValue(def.modelSel, model);
          oai[def.modelField] = model;
        }
      }
      if (entry?.secretId && suppliedKey.trim() && !looksLikeServiceAccount(suppliedKey)) sessionKeys.set(entry.secretId, suppliedKey.trim());
      const state = metadata(true)!;
      delete state.detachedLiveList;
      (state.profiles[profileId] ??= {}).lastUsedAt = Date.now();
      c.saveSettingsDebounced();
      syncEntries();
      toast('success', `已切换到「${profile.name}」`);
      return true;
    } catch (error) {
      if (!selected) {
        undoFields?.();
        if (switchedKey && previousKeyId) {
          await secretRequest('rotate', { key: switchedKey, id: previousKeyId }).catch(() => undefined);
          await refreshKeys?.().catch(() => undefined);
        }
      }
      toast('warning', (error as Error).message);
      return false;
    }
  }));
}

export function canApplyApiEntryWithoutKey(entry: ApiVaultEntry): boolean {
  return !entry.nativeProfileId || !metadata()?.profiles?.[entry.nativeProfileId]?.managed
    || Boolean(entry.apiKey || (entry.secretId && sessionKeys.has(entry.secretId)));
}

export async function applyApiVaultEntry(entry: ApiVaultEntry, suppliedKey = ''): Promise<boolean> {
  if (entry.mode && entry.mode !== 'cc') return false;
  return entry.nativeProfileId ? switchNativeProfile(entry.nativeProfileId, suppliedKey, entry) : false;
}

const OFFICIAL_TEST_URLS: Record<string, string> = {
  openai: 'https://api.openai.com/v1', openai_responses: 'https://api.openai.com/v1',
  claude: 'https://api.anthropic.com/v1', makersuite: 'https://generativelanguage.googleapis.com/v1beta',
  deepseek: 'https://api.deepseek.com/v1', mistralai: 'https://api.mistral.ai/v1',
  xai: 'https://api.x.ai/v1', moonshot: 'https://api.moonshot.ai/v1', zai: 'https://api.z.ai/api/paas/v4',
};
const COMPATIBLE_TEST_URLS: Record<string, string> = {
  openrouter: 'https://openrouter.ai/api/v1', siliconflow: 'https://api.siliconflow.cn/v1',
  groq: 'https://api.groq.com/openai/v1', cohere: 'https://api.cohere.ai/compatibility/v1',
  chutes: 'https://llm.chutes.ai/v1', nanogpt: 'https://nano-gpt.com/api/v1',
  perplexity: 'https://api.perplexity.ai', fireworks: 'https://api.fireworks.ai/inference/v1',
  electronhub: 'https://api.electronhub.ai/v1', cometapi: 'https://api.cometapi.com/v1',
  pollinations: 'https://gen.pollinations.ai/v1', minimax: 'https://api.minimax.io/v1',
  aimlapi: 'https://api.aimlapi.com/v1', ai21: 'https://api.ai21.com/studio/v1',
};

type ChatProbeConfig = Pick<ApiVaultEntry, 'source' | 'url' | 'apiKey' | 'model' | 'secretId' | 'nativeProfileId' | 'azureDeployment' | 'azureApiVersion' | 'workersAccountId' | 'vertexAuth' | 'vertexRegion'>;
type ChatProbeAction = 'models' | 'test';

function getChatProbe(entry: ChatProbeConfig, key: string, useActiveCredentials: boolean): Record<string, unknown> | undefined {
  const def = getApiSourceMeta(entry.source);
  const oai = ctx().chatCompletionSettings ?? {};
  if (entry.source === 'custom') {
    return {
      chat_completion_source: 'custom', custom_url: entry.url,
      ...(key ? { custom_include_headers: JSON.stringify({ Authorization: `Bearer ${key}` }) }
        : entry.secretId ? { secret_id: entry.secretId } : {}),
    };
  }
  const native: Record<string, unknown> = { chat_completion_source: entry.source };
  if (entry.secretId && !key) native.secret_id = entry.secretId;
  if (entry.source === 'workers_ai') {
    if (!entry.secretId && !useActiveCredentials) throw new Error('请先保存 Cloudflare 密钥，再测试此配置');
    return { ...native, secret_id: entry.secretId, workers_ai_account_id: entry.workersAccountId || oai.workers_ai_account_id };
  }
  if (entry.source === 'azure_openai') {
    if (key && !entry.secretId) throw new Error('请先保存 Azure 密钥，再测试此配置');
    return {
      ...native, secret_id: entry.secretId, azure_base_url: entry.url,
      azure_deployment_name: entry.azureDeployment || entry.model || oai.azure_deployment_name,
      azure_api_version: entry.azureApiVersion || oai.azure_api_version || '2024-02-15-preview',
    };
  }
  if (entry.url && def.urlMode === 'proxy' && !key && !useActiveCredentials) throw new Error('请填写反代 API Key 后再测试此配置');
  if (entry.source === 'openai_responses') {
    return { ...native, responses_url: entry.url || OFFICIAL_TEST_URLS.openai_responses, proxy_password: key };
  }
  if (def.urlMode === 'proxy' && (entry.url || (key && OFFICIAL_TEST_URLS[entry.source]))) {
    return { ...native, reverse_proxy: entry.url || (entry.source === 'makersuite' ? 'https://generativelanguage.googleapis.com' : OFFICIAL_TEST_URLS[entry.source]), proxy_password: key };
  }
  if (key && COMPATIBLE_TEST_URLS[entry.source]) return undefined;
  if (key) throw new Error('请先保存密钥，再测试此配置');
  if (!entry.secretId && !useActiveCredentials && entry.source !== 'pollinations') throw new Error('请填写或保存 API Key');
  return native;
}

export async function probeChatConfiguration(entry: ChatProbeConfig, action: ChatProbeAction, {
  useActiveCredentials = false,
  timeoutMs = action === 'models' ? 12000 : 18000,
  signal: cancelSignal,
}: { useActiveCredentials?: boolean; timeoutMs?: number; signal?: AbortSignal } = {}): Promise<string[]> {
  const def = getApiSourceMeta(entry.source);
  if (def.urlMode === 'required' && !entry.url.trim()) throw new Error('请填写接口地址');
  if (entry.url && !isHttpApiUrl(entry.url)) throw new Error('请填写有效的 HTTP 或 HTTPS 接口地址');
  if (action === 'test' && !entry.model.trim()) throw new Error('请填写模型 ID');
  const deadline = AbortSignal.timeout(timeoutMs);
  const signal = cancelSignal ? AbortSignal.any([deadline, cancelSignal]) : deadline;
  let key = entry.apiKey.trim();
  if (looksLikeServiceAccount(key)) throw new Error('服务账号 JSON 请通过 Vertex AI 验证模式保存');
  if (entry.source === 'vertexai' && key && !entry.url) throw new Error('请先保存 Vertex 密钥，再拉取或测试。可直接手填模型 ID');
  try {
    const proxy = manager()?.profiles.find(p => p.id === entry.nativeProfileId)?.['network-proxy'];
    const kind = action === 'models' ? 'models' : 'chat';
    if (!useActiveCredentials && !proxy && hasAstraRelay(kind, entry.source) &&
        !(entry.source === 'makersuite' && entry.url)) {
      const url = entry.url || (entry.source === 'makersuite'
        ? OFFICIAL_TEST_URLS.makersuite + '/openai' : OFFICIAL_TEST_URLS[entry.source] || COMPATIBLE_TEST_URLS[entry.source]);
      const secretId = key ? undefined : entry.secretId;
      if (action === 'models') return await fetchModelsFromEndpoint(url, key, entry.source, signal, secretId);
      await requestChatViaStProxy({
        rawUrl: url, apiKey: key, provider: entry.source, customSecretId: secretId, model: entry.model,
        messages: [{ role: 'user', content: 'Reply with OK.' }], maxTokens: 24, signal,
      });
      return [];
    }
    const storedSecretKey = (!key && entry.secretId) ? await verifyApiSecretBinding(entry.source, entry.secretId, signal) : '';
    // Some hosts authenticate with the active Vertex secret even when secret_id is supplied.
    if (entry.source === 'vertexai' && storedSecretKey && !entry.url &&
        !(await getSecretState(signal))[storedSecretKey]?.some(item => item.active && item.id === entry.secretId)) {
      throw new Error('请先切换到此 Vertex 连接，避免使用其他账号测试');
    }
    if (storedSecretKey === vertexAccountKey && entry.url) throw new Error('服务账号请使用官方直连');
    if (!key && entry.secretId && entry.url && def.urlMode === 'proxy') key = await readApiEntryKey(entry, signal);
    signal.throwIfAborted();
    const nativePayload = getChatProbe(entry, key, useActiveCredentials);
    const c = ctx();
    const oai = c.chatCompletionSettings ?? {};
    const current = getLiveApiState();
    const live = useActiveCredentials && current.source === entry.source && current.url === entry.url;
    const cm = manager();
    const profileId = live ? cm?.selectedProfile : entry.nativeProfileId;
    const networkProxy = cm?.profiles.find((profile) => profile.id === profileId)?.['network-proxy'];
    if (nativePayload) {
      if (networkProxy) nativePayload.network_proxy = networkProxy;
      if (entry.source === 'vertexai') {
        nativePayload.vertexai_auth_mode = storedSecretKey === 'vertexai_service_account_json' || (!storedSecretKey && !key && (entry.vertexAuth === 'full' || (live && oai.vertexai_auth_mode === 'full'))) ? 'full' : 'express';
        nativePayload.vertexai_region = entry.vertexRegion || oai.vertexai_region;
        nativePayload.vertexai_express_project_id = oai.vertexai_express_project_id;
      }
      if (live) {
        if (!key && ['custom', 'claude', 'deepseek', 'openai_responses'].includes(entry.source) && oai.custom_include_headers) {
          nativePayload.custom_include_headers = c.substituteParams?.(oai.custom_include_headers) ?? oai.custom_include_headers;
        }
        if (entry.source === 'custom' && action === 'test') {
          nativePayload.custom_include_body = c.substituteParams?.(oai.custom_include_body ?? '') ?? oai.custom_include_body;
          nativePayload.custom_exclude_body = oai.custom_exclude_body;
        }
        if (entry.source === 'pollinations') nativePayload.pollinations_endpoint = oai.pollinations_endpoint;
        if (entry.source === 'siliconflow') nativePayload.siliconflow_endpoint = oai.siliconflow_endpoint;
        if (entry.source === 'minimax') nativePayload.minimax_endpoint = oai.minimax_endpoint;
      }
    }
    const rawUrl = entry.url || COMPATIBLE_TEST_URLS[entry.source] || '';
    if (action === 'models') {
      if (!nativePayload) return await fetchModelsFromEndpoint(rawUrl, key, 'custom', signal);
      const response = await fetch('/api/backends/chat-completions/status', {
        method: 'POST', headers: c.getRequestHeaders(), body: JSON.stringify(nativePayload), signal,
      });
      if (!response.ok && entry.source === 'vertexai') throw new Error(`酒馆未能提供 Vertex 模型列表（HTTP ${response.status}），可选酒馆模型或手填 ID`);
      if (!response.ok) throw new Error(`拉取模型失败（HTTP ${response.status}）`);
      const payload = await response.json();
      if (payload?.error && entry.source === 'vertexai') throw new Error('酒馆未提供 Vertex 在线列表，可选酒馆模型或手填 ID');
      if (payload?.error) throw new Error('接口拒绝拉取模型，请检查地址与 API Key');
      return extractModelIds(payload, entry.source);
    }
    await requestChatViaStProxy({
      rawUrl, apiKey: key, model: entry.model,
      nativePayload: nativePayload && { ...nativePayload, tool_choice: undefined },
      messages: [{ role: 'user', content: 'Reply with OK.' }],
      maxTokens: 24, signal,
    });
    return [];
  } catch (error) {
    cancelSignal?.throwIfAborted();
    if (deadline.aborted) throw new Error(`连接超时，站点在 ${timeoutMs / 1000} 秒内未响应`);
    const message = (error as Error).message || '连接失败，请检查接口配置';
    throw new Error(key ? message.replaceAll(key, '••••') : message);
  }
}

export async function reconnectLiveApi(): Promise<string> {
  const live = getLiveApiState();
  const active = getActiveApiEntry()?.id;
  const history = apiModelHistory(live, true);
  const models = await probeChatConfiguration(live, 'models', { useActiveCredentials: true, timeoutMs: 10000 });
  const stillCurrent = () => {
    const current = getLiveApiState();
    return ctx().mainApi === 'openai' && current.source === live.source && current.url === live.url
      && current.model === live.model && getActiveApiEntry()?.id === active;
  };
  if (!stillCurrent()) {
    throw new Error('检测期间已更换连接，请对当前接口重试');
  }
  if (!models.length) return '接口已响应，未返回模型列表';
  history.remember(models);
  void stModule('/script.js').then((host) => {
    if (stillCurrent()) host?.setOnlineStatus?.('已连接');
  }).catch(() => undefined);
  return `连接成功 · 站点返回 ${models.length} 个模型`;
}

function extractModelIds(payload: Any, source = ''): string[] {
  if (source === 'vertexai' && Array.isArray(payload?.publisherModels)) payload = payload.publisherModels;
  const list = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.models)
      ? payload.models
      : Array.isArray(payload)
        ? payload
        : [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    let id = String(typeof item === 'string' ? item : item?.id ?? item?.name ?? '').trim();
    if (source === 'vertexai' || source === 'makersuite') {
      if (Array.isArray(item?.supportedGenerationMethods) && !item.supportedGenerationMethods.includes('generateContent')) continue;
      id = id.replace(/^(?:.*?publishers\/google\/)?models\//, '');
    }
    if (id && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out.sort((a, b) => a.localeCompare(b));
}

/**
 * 拉取任意 OpenAI 兼容端点的模型列表：
 * - 优先走酒馆服务端 `/api/backends/chat-completions/status` 代转发，彻底绕开火山方舟、天翼云等国内云厂商浏览器的 CORS 预检 404 与 `Access-Control-Allow-Origin: *,*` 拦截，且不会改写酒馆当前聊天配置或全局密钥；
 * - 若处于无酒馆后端的离线预览环境，再回退浏览器直连 `GET <base>/models`。
 */
export async function fetchModelsFromEndpoint(
  rawUrl: string,
  apiKey: string,
  source = 'openai',
  signal = AbortSignal.timeout(12000),
  customSecretId?: string,
): Promise<string[]> {
  const base = normalizeOpenAiBaseUrl(rawUrl);
  if (!base) throw new Error('请先填写接口地址（如 https://.../v1）');
  const cleanKey = apiKey.trim();
  const c = ctx();

  if (hasAstraRelay('models', source)) {
    const response = await astraRelay('models', {
      apiUrl: base, provider: source, apiKey: cleanKey || undefined, secretId: cleanKey ? undefined : customSecretId,
    }, signal);
    const data = await response.json();
    if (!response.ok || data?.error) {
      throw new Error(data?.error?.message || data?.message || '拉取模型失败 HTTP ' + response.status);
    }
    return extractModelIds(data);
  }

  let proxyErrMsg = '';
  if (typeof c?.getRequestHeaders === 'function') {
    try {
      const proxyBody: Record<string, unknown> = cleanKey
        ? {
            chat_completion_source: 'openai',
            reverse_proxy: base,
            proxy_password: cleanKey,
          }
        : source === 'custom'
          ? {
              chat_completion_source: 'custom',
              custom_url: base,
              ...(customSecretId ? { secret_id: customSecretId } : {}),
            }
          : {
              chat_completion_source: source || 'openai',
              reverse_proxy: base,
            };

      const resp = await fetch('/api/backends/chat-completions/status', {
        method: 'POST',
        headers: c.getRequestHeaders(),
        body: JSON.stringify(proxyBody),
        signal,
      });
      if (resp.ok) {
        const data: Any = await resp.json();
        const parsed = extractModelIds(data);
        if (!data?.error && parsed.length > 0) return parsed;
        if (!data?.error && (Array.isArray(data?.data) || Array.isArray(data?.models))) return parsed;
        if (data?.error) {
          proxyErrMsg = String(
            data?.message ||
              '接口拒绝了拉取请求（最常见是 API Key 填错/已失效返回 401，或 Base URL 路径不对返回 404；可点 Key 右侧「显示」核对密钥，或点「测试连接」查看上游详细报错）',
          );
        }
      } else if (resp.status !== 404) {
        const detail = (await resp.text().catch(() => '')).slice(0, 140);
        proxyErrMsg = `HTTP ${resp.status}${detail ? `：${detail}` : ''}`;
      }
    } catch {
      // 回退浏览器直连尝试
    }
  }

  signal.throwIfAborted();
  const endpoint = /\/models$/i.test(base) ? base : `${base}/models`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (cleanKey) headers.Authorization = `Bearer ${cleanKey}`;
  try {
    const res = await fetchDirectApi(endpoint, { method: 'GET', headers, signal });
    if (!res.ok) {
      const detail = (await res.text().catch(() => '')).slice(0, 140);
      throw new Error(`HTTP ${res.status}${detail ? `：${detail}` : ''}`);
    }
    const json: Any = await res.json();
    return extractModelIds(json);
  } catch (err) {
    if (proxyErrMsg) throw new Error(proxyErrMsg);
    const msg = (err as Error)?.message || '';
    if (/failed to fetch|networkerror|load failed/i.test(msg)) {
      throw new Error('接口拒绝浏览器跨域直连，且服务端代转发未成功（请核对接口地址与 API Key）');
    }
    throw err;
  }
}

function textOfChoiceField(v: unknown): string {
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) {
    return v
      .map((item) => (typeof item === 'string' ? item : typeof (item as Any)?.text === 'string' ? (item as Any).text : ''))
      .join('');
  }
  return '';
}

function extractToolCallsPayload(msg: Any, toolCallConfig?: DirectorToolCallConfig): string {
  if (!msg || typeof msg !== 'object') return '';
  if (Array.isArray(msg.tool_calls) && msg.tool_calls.length > 0) {
    const unpackedList: string[] = [];
    for (const tc of msg.tool_calls) {
      const rawArgs = tc?.function?.arguments ?? tc?.arguments;
      const unpacked = unpackDirectorToolCallArguments(rawArgs, toolCallConfig);
      if (unpacked.trim()) unpackedList.push(unpacked.trim());
    }
    if (unpackedList.length > 0) return unpackedList.join('\n');
  }
  if (msg.function_call && msg.function_call.arguments !== undefined) {
    const unpacked = unpackDirectorToolCallArguments(msg.function_call.arguments, toolCallConfig);
    if (unpacked.trim()) return unpacked.trim();
  }
  return '';
}

function checkChatFinish(data: Any, requireCompletePlan: boolean): void {
  if (data?.error) throw new Error(typeof data.error === 'string' ? data.error : data.error.message || '接口返回错误');
  const reason = data?.choices?.[0]?.finish_reason ?? data?.finish_reason ?? data?.candidates?.[0]?.finishReason;
  if (reason === 'content_filter' || reason === 'SAFETY') throw new Error('上游接口内容安全拦截 (' + reason + ')');
  if (requireCompletePlan && (reason === 'length' || reason === 'MAX_TOKENS')) throw new Error('模型已达到本次输出上限，请调高最大回复长度或减少分镜数量。');
}

function extractChatPayloadText(data: Any, toolCallConfig?: DirectorToolCallConfig, requireCompletePlan = false): string {
  checkChatFinish(data, requireCompletePlan);
  const unwrapped = !toolCallConfig ? rewriteToolCallJsonPayload(data) : null;
  const effective: Any = unwrapped ?? data;
  const choice = effective?.choices?.[0];
  const msg = choice?.message ?? choice?.delta ?? effective;
  const fromTool = extractToolCallsPayload(msg, toolCallConfig);
  const reasoning = textOfChoiceField(msg?.reasoning_content) || textOfChoiceField(msg?.reasoning) || textOfChoiceField(msg?.thinking);
  if (fromTool) {
    if (reasoning.trim() && !/<(?:think|thinking|thought|reasoning)\b/i.test(fromTool)) {
      return `<thinking>\n${reasoning.trim()}\n</thinking>\n${fromTool}`;
    }
    return fromTool;
  }
  const geminiParts = Array.isArray(effective?.candidates?.[0]?.content?.parts)
    ? (effective.candidates[0].content.parts as Any[])
        .filter((p) => !p?.thought && typeof p?.text === 'string')
        .map((p) => String(p.text))
        .join('')
    : '';
  const content =
    textOfChoiceField(msg?.content) ||
    textOfChoiceField(choice?.text) ||
    textOfChoiceField(effective?.content) ||
    geminiParts;
  if (content.trim()) return content;
  if (requireCompletePlan && reasoning.trim()) throw new Error('模型只返回了推理内容，没有返回正文。');
  return reasoning.trim() ? `<thinking>\n${reasoning.trim()}\n</thinking>` : '';
}

async function readChatSseResponse(
  resp: Response,
  requireCompletePlan = false,
  toolCallConfig?: DirectorToolCallConfig,
  onStreamText?: (partialContent: string) => void,
): Promise<string> {
  const reader = resp.body?.getReader();
  if (!reader) {
    const data: Any = await resp.json().catch(() => null);
    if (data?.error) throw new Error(typeof data.error === 'string' ? data.error : data.error?.message || '流式请求返回错误');
    return data ? extractChatPayloadText(data, toolCallConfig, requireCompletePlan) : '';
  }
  const decoder = new TextDecoder();
  let buf = '';
  let rawAll = '';
  let seenDataLine = false;
  let contentOut = '';
  let reasoningOut = '';
  const toolArgsByIndex = new Map<number, string>();

  const consumeLine = (line: string) => {
    const t = line.trim();
    if (!t || !t.startsWith('data:')) return;
    seenDataLine = true;
    const payload = t.slice(5).trim();
    if (!payload || payload === '[DONE]') return;
    const json: Any = JSON.parse(payload);
    checkChatFinish(json, requireCompletePlan);
    const choice = json?.choices?.[0];
    const src = choice?.delta ?? choice?.message;
    const piece = textOfChoiceField(src?.content) || textOfChoiceField(choice?.text);
    if (piece) {
      contentOut += piece;
      onStreamText?.(contentOut);
    }
    const rPiece = textOfChoiceField(src?.reasoning_content) || textOfChoiceField(src?.reasoning) || textOfChoiceField(src?.thinking);
    if (rPiece) reasoningOut += rPiece;
    if (Array.isArray(src?.tool_calls)) {
      let updatedPrimary = false;
      for (let i = 0; i < src.tool_calls.length; i++) {
        const tc = src.tool_calls[i];
        const idx = typeof tc?.index === 'number' ? tc.index : i;
        const argChunk = tc?.function?.arguments ?? tc?.arguments;
        if (typeof argChunk === 'string' && argChunk) {
          toolArgsByIndex.set(idx, (toolArgsByIndex.get(idx) ?? '') + argChunk);
          if (idx === 0) updatedPrimary = true;
        } else if (argChunk && typeof argChunk === 'object') {
          toolArgsByIndex.set(idx, JSON.stringify(argChunk));
          if (idx === 0) updatedPrimary = true;
        }
      }
      if (updatedPrimary && onStreamText && !contentOut) {
        const preview = extractStreamingToolCallPreview(toolArgsByIndex.get(0) ?? '', toolCallConfig);
        if (preview) onStreamText(preview);
      }
    } else if (typeof src?.function_call?.arguments === 'string' && src.function_call.arguments) {
      toolArgsByIndex.set(0, (toolArgsByIndex.get(0) ?? '') + src.function_call.arguments);
      if (onStreamText && !contentOut) {
        const preview = extractStreamingToolCallPreview(toolArgsByIndex.get(0) ?? '', toolCallConfig);
        if (preview) onStreamText(preview);
      }
    }
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    if (!seenDataLine) rawAll += chunk;
    buf += chunk;
    const lines = buf.split('\n');
    buf = lines.pop() ?? '';
    for (const line of lines) consumeLine(line);
  }
  const tail = (buf + decoder.decode()).trim();
  if (tail) consumeLine(tail);

  // 兼容忽略 stream:true 直接返回整段 JSON 的反代端点
  if (!seenDataLine && rawAll.trim().startsWith('{')) {
    return extractChatPayloadText(JSON.parse(rawAll), toolCallConfig, requireCompletePlan);
  }

  if (toolArgsByIndex.size > 0) {
    const sortedIndices = Array.from(toolArgsByIndex.keys()).sort((a, b) => a - b);
    const unpackedParts = sortedIndices
      .map((idx) => unpackDirectorToolCallArguments(toolArgsByIndex.get(idx) ?? '', toolCallConfig).trim())
      .filter(Boolean);
    if (unpackedParts.length > 0) {
      const joined = unpackedParts.join('\n');
      if (reasoningOut.trim() && !/<(?:think|thinking|thought|reasoning)\b/i.test(joined)) {
        return `<thinking>\n${reasoningOut.trim()}\n</thinking>\n${joined}`;
      }
      return joined;
    }
  }
  if (contentOut.trim()) return contentOut;
  if (requireCompletePlan && reasoningOut.trim()) throw new Error('模型只返回了推理内容，没有返回正文。');
  return reasoningOut.trim() ? `<thinking>\n${reasoningOut.trim()}\n</thinking>` : '';
}

/**
 * 通过酒馆服务端 `/api/backends/chat-completions/generate` 代转发调用独立 OpenAI 兼容对话渠道（无酒馆后端时自动回退浏览器直连）：
 * - 规避火山方舟、天翼云等云厂商无浏览器 CORS 导致的 `Failed to fetch`；
 * - 当配置了 `reasoningEffort`、`tools`（ToolCall 函数包裹破限）、`customHeaders` 或 `customBody` 时，自动走 `custom` 源 + `custom_include_headers` / `custom_include_body` 原样透传；
 * - 支持 `stream` SSE 流式接收并同时兼容 `tool_calls` 参数流拼装与 `reasoning_content` 提取；
 * - 未开启 ToolCall 时固定携带 `tool_choice: 'none'`，避免第三方前端拦截脚本将严格协议请求改写成工具调用；
 * - 不写入酒馆 secrets，也不污染主界面当前聊天模型。
 */
export async function requestChatViaStProxy(opts: {
  /** 非流式多工具请求需要完整的调用编号和参数，不能按导演格式展开。 */
  rawToolCalls?:boolean;
  requireCompletePlan?: boolean;
  rawUrl: string;
  apiKey: string;
  model: string;
  messages: Array<{ role: string; content: unknown }>;
  temperature?: number;
  maxTokens?: number;
  reasoningEffort?: string;
  stream?: boolean;
  tools?: unknown[];
  toolChoice?: unknown;
  toolCallConfig?: DirectorToolCallConfig;
  customHeaders?: Record<string, string>;
  customBody?: Record<string, unknown>;
  signal?: AbortSignal;
  nativePayload?: Record<string, unknown>;
  provider?: string;
  customSecretId?: string;
  onStreamText?: (partialContent: string) => void;
  /** 调用方统一管理重试上限时，参数降级也计入其额度。 */
  allowParamRetry?: boolean;
  /** 星港内部请求审计，会记录阶段和 HTTP 状态，不记录请求/回复正文。 */
  auditSession?: RequestAuditSession;
}): Promise<string> {
  const base = normalizeOpenAiBaseUrl(opts.rawUrl);
  if (!base && !opts.nativePayload) throw new Error('尚未填写 API 地址');
  const cleanKey = opts.apiKey.trim();
  const model = opts.model.trim() || 'gpt-4o-mini';
  const effort = String(opts.reasoningEffort ?? '').trim();
  const useStream = Boolean(opts.stream);
  const temp = opts.temperature ?? 1.0;
  const maxTokens = resolveSafeDirectorMaxTokens({
    model,
    rawUrl: base,
    requested: opts.maxTokens,
  });
  const hasTools = Array.isArray(opts.tools) && opts.tools.length > 0;
  const omitToolChoice =
    hasTools && shouldOmitToolChoiceField({ model, rawUrl: base, reasoningEffort: effort });
  const compatibleToolChoice = hasTools
    ? resolveCompatibleDirectorToolChoice(opts.toolChoice ?? 'auto', { model, reasoningEffort: effort })
    : undefined;
  const wireMessages = ensureAssistantReasoningContentForWire(opts.messages, {
    model,
    rawUrl: base,
  });
  const extraHeaders = opts.customHeaders && Object.keys(opts.customHeaders).length > 0 ? opts.customHeaders : null;
  const extraBody = opts.customBody && Object.keys(opts.customBody).length > 0 ? opts.customBody : null;
  const isNonOfficialOpenAiBase = Boolean(base && !/^https:\/\/api\.openai\.com(?:\/|$)/i.test(base));
  const useCustomSource =
    !cleanKey || Boolean(effort || hasTools || extraHeaders || extraBody || opts.customSecretId || isNonOfficialOpenAiBase);
  const c = ctx();
  const audit = opts.auditSession;

  const shouldRetryParamRange = (errMsg: string) =>
    !isDirectorContextLimit(errMsg) && opts.allowParamRetry !== false && (maxTokens > 4096 || Boolean(effort)) &&
    /HTTP (?:400|422)\b[\s\S]*(?:max_tokens|max_completion_tokens|reasoning_effort|thinking|range|invalid_request|InvalidParameter)/i.test(
      errMsg,
    );

  if (typeof c?.getRequestHeaders === 'function') {
    const commonBody: Record<string, unknown> = {
      model,
      messages: wireMessages,
      temperature: temp,
      max_tokens: maxTokens,
      stream: useStream,
      ...(hasTools
        ? {
            tools: opts.tools,
            ...(omitToolChoice ? {} : { tool_choice: compatibleToolChoice }),
          }
        : {}),
      presence_penalty: 0,
      frequency_penalty: 0,
    };
    const mergedIncludeHeaders: Record<string, string> = {
      ...(opts.customSecretId ? {} : { Authorization: cleanKey ? `Bearer ${cleanKey}` : '' }),
      ...(extraHeaders ?? {}),
    };
    const mergedIncludeBody: Record<string, unknown> = {
      ...(effort ? { reasoning_effort: effort } : {}),
      ...(extraBody ?? {}),
    };
    const proxyPayload = opts.nativePayload
      ? { ...commonBody, ...opts.nativePayload }
      : useCustomSource
      ? {
          chat_completion_source: 'custom',
          custom_url: base,
          ...(opts.customSecretId ? { secret_id: opts.customSecretId } : {}),
          custom_include_headers: JSON.stringify(mergedIncludeHeaders),
          ...(Object.keys(mergedIncludeBody).length > 0
            ? { custom_include_body: JSON.stringify(mergedIncludeBody) }
            : {}),
          ...commonBody,
        }
      : {
          chat_completion_source: 'openai',
          reverse_proxy: base,
          proxy_password: cleanKey,
          ...commonBody,
        };

    const relay = !opts.nativePayload && hasAstraRelay('chat', opts.provider);
    audit?.beginAttempt({ route: relay ? 'astra-relay' : 'st-proxy', model, stream: useStream });
    const resp = relay
      ? await astraRelay('chat', {
          apiUrl: base, provider: opts.provider ?? 'custom', apiKey: cleanKey || undefined,
          secretId: cleanKey ? undefined : opts.customSecretId, headers: opts.customHeaders,
          payload: { ...commonBody, ...mergedIncludeBody, messages: wireMessages, stream: useStream },
        }, opts.signal)
      : await fetch('/api/backends/chat-completions/generate', {
          method: 'POST',
          headers: c.getRequestHeaders(),
          body: JSON.stringify(proxyPayload),
          signal: opts.signal,
        });
    if (relay || resp.status !== 404 || opts.nativePayload) {
      audit?.markResponse(resp.status);
      if (!resp.ok) {
        const detail = (await resp.text().catch(() => '')).slice(0, 180);
        const httpErr = `HTTP ${resp.status}${detail ? `：${detail}` : ''}`;
        if (shouldRetryParamRange(httpErr)) {
          return requestChatViaStProxy({
            ...opts,
            maxTokens: Math.min(maxTokens, 4096),
            reasoningEffort: '',
          });
        }
        throw new Error(httpErr);
      }
      if (useStream) {
        const streamed = await readChatSseResponse(resp, opts.requireCompletePlan, opts.toolCallConfig, opts.onStreamText);
        if (!streamed.trim()) throw new Error('模型没有返回正文（流式）');
        audit?.markParsed(streamed.length);
        return streamed;
      }
      const data: Any = await resp.json();
      if(opts.rawToolCalls && data?.choices?.[0]?.message?.tool_calls?.length) {
        checkChatFinish(data,true);
        const content = JSON.stringify(data.choices[0].message);
        audit?.markParsed(content.length);
        return content;
      }
      const content = extractChatPayloadText(data, opts.toolCallConfig, opts.requireCompletePlan);
      if (!content) throw new Error('模型没有返回正文');
      audit?.markParsed(content.length);
      return content;
    }
  }

  if (opts.nativePayload || opts.customSecretId) throw new Error('酒馆未提供此服务的代理接口');
  const endpoint = `${base}/chat/completions`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(extraHeaders ?? {}),
  };
  if (cleanKey && !('Authorization' in headers) && !('authorization' in headers)) {
    headers.Authorization = `Bearer ${cleanKey}`;
  }
  audit?.beginAttempt({ route: 'browser-direct', model, stream: useStream });
  const res = await fetchDirectApi(endpoint, {
    method: 'POST',
    headers,
    signal: opts.signal,
    body: JSON.stringify({
      model,
      temperature: temp,
      max_tokens: maxTokens,
      stream: useStream,
      ...(effort ? { reasoning_effort: effort } : {}),
      ...(hasTools
        ? {
            tools: opts.tools,
            ...(omitToolChoice ? {} : { tool_choice: compatibleToolChoice }),
          }
        : {}),
      ...(extraBody ?? {}),
      messages: wireMessages,
    }),
  });
  audit?.markResponse(res.status);
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 180);
    const httpErr = `HTTP ${res.status}${detail ? `：${detail}` : ''}`;
    if (shouldRetryParamRange(httpErr)) {
      return requestChatViaStProxy({
        ...opts,
        maxTokens: Math.min(maxTokens, 4096),
        reasoningEffort: '',
      });
    }
    throw new Error(httpErr);
  }
  if (useStream) {
    const streamed = await readChatSseResponse(res, opts.requireCompletePlan, opts.toolCallConfig, opts.onStreamText);
    if (!streamed.trim()) throw new Error('流式返回内容为空');
    audit?.markParsed(streamed.length);
    return streamed;
  }
  const data: Any = await res.json();
  if(opts.rawToolCalls && data?.choices?.[0]?.message?.tool_calls?.length) {
    checkChatFinish(data,true);
    const content = JSON.stringify(data.choices[0].message);
    audit?.markParsed(content.length);
    return content;
  }
  const content = extractChatPayloadText(data, opts.toolCallConfig, opts.requireCompletePlan);
  if (!content) throw new Error('返回内容为空');
  audit?.markParsed(content.length);
  return content;
}

// ------------------------------------------------ 酒馆对话预设（OpenAI Preset）读取与借壳执行 ---

interface TavernHelperPresetBridge {
  getLoadedPresetName?: () => string;
  getPresetNames?: () => string[];
  getPreset?: (name: string) => { settings?: { reasoning_effort?: string } };
  generate?: (config: Record<string, unknown>) => Promise<unknown>;
}

function getTavernHelperBridge(): TavernHelperPresetBridge | null {
  const th = (globalThis as { TavernHelper?: TavernHelperPresetBridge }).TavernHelper;
  return th && typeof th === 'object' ? th : null;
}

/** 获取当前酒馆正在使用的对话补全预设名称 */
export function getLoadedStChatPresetName(): string {
  const th = getTavernHelperBridge();
  try {
    const loaded = th?.getLoadedPresetName?.()?.trim();
    if (loaded && loaded !== 'in_use') return loaded;
  } catch { /* ignore */ }
  const sel = document.querySelector<HTMLSelectElement>('#settings_preset_openai');
  const opt = sel?.selectedOptions?.[0];
  return String(opt?.textContent || sel?.value || '').trim();
}

/** 列出酒馆已保存的全部对话补全预设名称（优先走酒馆助手 API，回退读取原生下拉框） */
export function listStChatPresetNames(): string[] {
  const th = getTavernHelperBridge();
  try {
    const names = th?.getPresetNames?.();
    if (Array.isArray(names) && names.length > 0) {
      return names
        .map((n) => String(n ?? '').trim())
        .filter((n) => Boolean(n) && n !== 'in_use');
    }
  } catch { /* fallback to DOM */ }
  const sel = document.querySelector<HTMLSelectElement>('#settings_preset_openai');
  if (!sel) return [];
  const out: string[] = [];
  for (const opt of Array.from(sel.options)) {
    const label = String(opt.textContent || opt.value || '').trim();
    if (label && label !== 'in_use' && !out.includes(label)) out.push(label);
  }
  return out;
}

function isAllowedPresetExtPromptKey(key: string): boolean {
  return (
    key === 'DEPTH_PROMPT' ||
    key === 'PERSONA_DESCRIPTION' ||
    key === 'TEMP_USER_MESSAGE' ||
    key.startsWith('customDepthWI-') ||
    key.startsWith('TH-CustomInjects-')
  );
}

function maskExtPromptsForPresetCall(extPrompts: Record<string, Record<string, unknown>> | undefined): () => void {
  if (!extPrompts || typeof extPrompts !== 'object') return () => undefined;
  const saved = new Map<string, { existed: boolean; orig?: Record<string, unknown>; masked: Record<string, unknown> }>();
  for (const key of Object.keys(extPrompts)) {
    if (isAllowedPresetExtPromptKey(key)) continue;
    const cur = extPrompts[key];
    if (!cur || typeof cur !== 'object') continue;
    const masked = { ...cur, value: '', scan: false };
    saved.set(key, { existed: true, orig: cur, masked });
    extPrompts[key] = masked;
  }
  if (!('2_floating_prompt' in extPrompts)) {
    const placeholder = { value: '', position: 1, depth: 4, scan: false, role: 0 };
    saved.set('2_floating_prompt', { existed: false, masked: placeholder });
    extPrompts['2_floating_prompt'] = placeholder;
  }
  let restored = false;
  return () => {
    if (restored) return;
    restored = true;
    for (const [key, rec] of saved) {
      const cur = extPrompts[key];
      if (cur !== rec.masked && cur !== undefined && key !== '2_floating_prompt') continue;
      if (rec.existed && rec.orig) extPrompts[key] = rec.orig;
      else delete extPrompts[key];
    }
  };
}

function maskLastUserMessageMacro(c: Any, overrideText: string): () => void {
  const entry = c?.macros?.registry?.getMacro?.('lastUserMessage');
  if (!entry || typeof entry.handler !== 'function') return () => undefined;
  const orig = entry.handler;
  const wrapped = () => overrideText;
  entry.handler = wrapped;
  let restored = false;
  return () => {
    if (restored) return;
    restored = true;
    if (entry.handler === wrapped) entry.handler = orig;
  };
}

const PRESET_DIRECTOR_REMINDER =
  '[Format Reminder] Follow the illustration director protocol placed in the chatHistory slot above: do NOT continue novel prose or output status bars; output `<thinking>...</thinking>` immediately followed by the single valid JSON object (no markdown fences).';

// 仅在星绘发起「酒馆预设模式」后台导演请求的活跃生命周期内启用响应解包；
// 平时计数为 0 直接原样透传，主聊天与其他扩展 100% 零干扰。
interface ActivePresetUnwrapScope {
  astra?: { id: string; send: (payload: Any, signal?: AbortSignal) => Promise<Response> };
  probes: string[];
  toolName: string;
  toolCfg?: DirectorToolCallConfig;
}

const activePresetDirectorScopes = new Set<ActivePresetUnwrapScope>();
let presetUnwrapShimInstalled = false;

function extractFetchUrlString(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (typeof URL !== 'undefined' && input instanceof URL) return input.href;
  if (input && typeof input === 'object' && 'url' in input && typeof input.url === 'string') {
    return input.url;
  }
  return '';
}

function ensureScopedPresetFetchUnwrapperInstalled(): void {
  if (presetUnwrapShimInstalled || typeof globalThis.fetch !== 'function') return;
  presetUnwrapShimInstalled = true;
  const baseFetch = globalThis.fetch;
  const wrappedFetch: typeof fetch = async function (input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    if (activePresetDirectorScopes.size === 0) {
      return baseFetch.call(globalThis, input, init);
    }
    const url = extractFetchUrlString(input);
    const body = typeof init?.body === 'string' ? init.body : '';
    let matchedScope: ActivePresetUnwrapScope | null = null;
    if (url.includes('/api/backends/chat-completions/generate') && body) {
      // Only the marked request may use this channel. Tool names and prose never select credentials.
      if (body.includes('"astraDirectorId"')) {
        const payload = JSON.parse(body);
        const owner = [...activePresetDirectorScopes].find(s => s.astra && s.astra.id === payload.astraDirectorId);
        if (owner?.astra) {
          const routed = await owner.astra.send(payload, init?.signal ?? undefined);
          return unwrapPresetToolCallResponse(routed, undefined, owner.toolCfg);
        }
      }
      for (const scope of activePresetDirectorScopes) {
        if (scope.toolName && body.includes(scope.toolName)) {
          matchedScope = scope;
          break;
        }
        if (scope.probes.length > 0 && scope.probes.every((p) => body.includes(p))) {
          matchedScope = scope;
          break;
        }
      }
      if (!matchedScope && body.includes('Follow the illustration director protocol')) {
        matchedScope = [...activePresetDirectorScopes][0] ?? null;
      }
    }
    const resp = await baseFetch.call(globalThis, input, init);
    if (!matchedScope) return resp;
    return unwrapPresetToolCallResponse(resp, undefined, matchedScope.toolCfg);
  };
  globalThis.fetch = wrappedFetch;
}

function buildMessageProbes(messages: Array<{ role: string; content: string }>): string[] {
  return messages
    .map((m) => JSON.stringify(String(m.content ?? '').trim().slice(0, 48)).slice(1, -1))
    .filter((s) => s.length >= 10)
    .slice(0, 2);
}

function acquireScopedPresetDirectorUnwrap(
  messages: Array<{ role: string; content: string }>,
  initialToolCfg?: DirectorToolCallConfig,
): { scope: ActivePresetUnwrapScope; release: () => void } {
  ensureScopedPresetFetchUnwrapperInstalled();
  const scope: ActivePresetUnwrapScope = {
    probes: buildMessageProbes(messages),
    toolName: '',
    toolCfg: initialToolCfg,
  };
  activePresetDirectorScopes.add(scope);
  let released = false;
  return {
    scope,
    release: () => {
      if (released) return;
      released = true;
      activePresetDirectorScopes.delete(scope);
    },
  };
}

function spliceDirectorIntoPresetChat(
  eventData: unknown,
  reqMarker: string,
  wiMarker: string,
  wiEndMarker: string,
  tailMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  taskReminder = PRESET_DIRECTOR_REMINDER,
): boolean {
  if (!eventData || typeof eventData !== 'object') return false;
  const rec = eventData as { chat?: unknown; dryRun?: unknown };
  if (rec.dryRun === true || !Array.isArray(rec.chat)) return false;
  const chat = rec.chat as Array<Record<string, unknown>>;
  const hasReq = chat.some((m) => textOfChoiceField(m?.content).includes(reqMarker));
  const lastWi = chat.reduce((acc, m, idx) => (textOfChoiceField(m?.content).includes(wiMarker) ? idx : acc), -1);
  if (!hasReq && lastWi === -1) return false;

  let replacedUserIdx = -1;
  if (!hasReq && lastWi !== -1) {
    for (let i = lastWi + 1; i < chat.length; i++) {
      const cand = chat[i];
      if (!cand || typeof cand !== 'object') continue;
      if (cand.role === 'user') {
        replacedUserIdx = i;
        break;
      }
      if (cand.role !== 'system') break;
    }
  }

  const beforeSlot: Array<Record<string, unknown>> = [];
  const afterSlot: Array<Record<string, unknown>> = [];
  let reached = false;
  for (let i = 0; i < chat.length; i++) {
    const item = chat[i];
    if (!item || typeof item !== 'object') continue;
    const raw = textOfChoiceField(item.content);
    const hitReq = raw.includes(reqMarker);
    const hitWi = raw.includes(wiMarker);
    if (hitReq || hitWi || i === replacedUserIdx) {
      reached = true;
      if (item.role === 'system' && hitWi) {
        const sIdx = raw.indexOf(wiMarker);
        const eIdx = raw.lastIndexOf(wiEndMarker);
        const bPart = raw.slice(0, sIdx).replaceAll(reqMarker, '').trim();
        const aPart = (eIdx !== -1 ? raw.slice(eIdx + wiEndMarker.length) : '').replaceAll(reqMarker, '').trim();
        if (bPart) beforeSlot.push({ ...item, content: bPart });
        if (aPart) afterSlot.push({ ...item, content: aPart });
      }
      continue;
    }
    if (reached) afterSlot.push(item);
    else beforeSlot.push(item);
  }

  let finalAfter = afterSlot;
  if (afterSlot.length > 0) {
    let lockStart = afterSlot.length;
    while (lockStart > 0) {
      const cand = afterSlot[lockStart - 1];
      const role = cand?.role;
      const len = textOfChoiceField(cand?.content).trim().length;
      if ((role === 'user' || role === 'assistant') && len > 0 && len <= 600) lockStart -= 1;
      else break;
    }
    const remRole = lockStart < afterSlot.length ? 'system' : 'user';
    finalAfter = [
      ...afterSlot.slice(0, lockStart),
      { role: remRole, content: taskReminder },
      ...afterSlot.slice(lockStart),
    ];
  }

  const nextChat: Array<Record<string, unknown>> = [
    ...beforeSlot,
    ...tailMessages.map((m) => ({ role: m.role, content: m.content })),
    ...finalAfter,
  ];
  if (nextChat.length > 0) {
    const last = nextChat[nextChat.length - 1];
    nextChat[nextChat.length - 1] = {
      ...last,
      content: `${reqMarker}\n${textOfChoiceField(last.content)}`,
    };
  }
  chat.splice(0, chat.length, ...nextChat);
  return true;
}

function buildNativeActivePresetMessagesFallback(
  c: Any,
  tailMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  taskReminder = PRESET_DIRECTOR_REMINDER,
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  const oai = c?.chatCompletionSettings;
  const prompts: Any[] = Array.isArray(oai?.prompts) ? oai.prompts : [];
  if (!prompts.length) return tailMessages;
  const byId = new Map<string, Any>();
  for (const p of prompts) {
    if (p?.identifier) byId.set(String(p.identifier), p);
  }
  const orderGroup = Array.isArray(oai?.prompt_order)
    ? (oai.prompt_order.find((g: Any) => Number(g?.character_id) === 100001) ?? oai.prompt_order[0])
    : null;
  const orderList: Any[] = Array.isArray(orderGroup?.order) ? orderGroup.order : [];
  const skipMarkers = new Set([
    'worldInfoBefore', 'worldInfoAfter', 'charDescription', 'charPersonality',
    'scenario', 'personaDescription', 'dialogueExamples', 'enhanceDefinitions',
  ]);
  const before: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];
  const after: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];
  let hitHistory = false;
  const sub = typeof c?.substituteParams === 'function' ? (s: string) => String(c.substituteParams(s) ?? s) : (s: string) => s;

  for (const item of orderList) {
    if (!item || item.enabled === false) continue;
    const id = String(item.identifier || '');
    if (id === 'chatHistory') {
      hitHistory = true;
      continue;
    }
    if (skipMarkers.has(id)) continue;
    const def = byId.get(id);
    if (!def || def.marker === true || typeof def.content !== 'string' || !def.content.trim()) continue;
    const role: 'system' | 'user' | 'assistant' =
      def.role === 'user' || def.role === 'assistant' ? def.role : 'system';
    const text = sub(def.content).trim();
    if (!text) continue;
    if (hitHistory) after.push({ role, content: text });
    else before.push({ role, content: text });
  }
  if (!before.length && !after.length) return tailMessages;
  return [
    ...before,
    ...tailMessages,
    ...after,
    ...(after.length ? [{ role: 'user' as const, content: taskReminder }] : []),
  ];
}

/**
 * 使用酒馆当前或指定的对话补全预设（OpenAI Preset）包裹星绘导演任务并发起生成：
 * - 优先通过酒馆助手 `TavernHelper.generate` 原生挂载预设完整前后置破限、思维链与世界书槽位；
 * - 未安装酒馆助手时，当前预设模式自动回退读取 `chatCompletionSettings.prompts` 原生词条顺序组装；
 * - 同时支持「跟随酒馆主 API」与「指定独立导演副 API 渠道」。
 */
export async function requestChatViaStPreset(opts: {
  requireCompletePlan?: boolean;
  presetMode: 'current-preset' | 'named-preset';
  signal?: AbortSignal;
  presetName?: string;
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  worldInfoScanText?: string;
  directorTransport?: DirectorTransportConfig;
  presetTaskReminder?: string;
  lastUserMacroOverride?: string;
  transportBridgeNote?: string;
  onStreamText?: (partialContent: string) => void;
  /** 星港内部请求审计，会记录阶段和路由摘要，不记录请求/回复正文。 */
  auditSession?: RequestAuditSession;
  customChannel?: {
    rawUrl: string;
    apiKey: string;
    customSecretId?: string;
    provider?: string;
    model: string;
    temperature?: number;
    maxTokens?: number;
    reasoningEffort?: string;
    stream?: boolean;
    customHeaders?: Record<string, string>;
    customBody?: Record<string, unknown>;
    mergeSystemUser?: boolean;
  };
}): Promise<string> {
  const c = ctx();
  const th = getTavernHelperBridge();
  const tailMessages = opts.messages.filter((m) => m.content.trim().length > 0);
  const selectedPreset = opts.presetMode === 'named-preset'
    ? String(opts.presetName ?? '').trim()
    : 'in_use';

  if (opts.presetMode === 'named-preset' && !selectedPreset) {
    throw new Error('已选「使用指定酒馆预设」，请先在下拉框中选择一个具体的酒馆对话预设');
  }

  const mergeSU = Boolean(opts.customChannel?.mergeSystemUser ?? opts.directorTransport?.mergeSystemUser);
  const isToolGuide = (m: Any) => textOfChoiceField(m?.content).trim().startsWith('【ToolCall引导】');

  if (typeof th?.generate === 'function') {
    const genId = `stm-dir-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const reqMarker = `[STM_DIR_REQ:${genId}]`;
    const wiMarker = `[STM_DIR_WI:${genId}]`;
    const wiEndMarker = `[STM_DIR_WI_END:${genId}]`;

    const initialSafeMaxTokens = resolveSafeDirectorMaxTokens({
      model: opts.customChannel?.model ?? String(c?.chatCompletionSettings?.openai_model ?? ''),
      rawUrl:
        opts.customChannel?.rawUrl ??
        String(c?.chatCompletionSettings?.reverse_proxy || c?.chatCompletionSettings?.custom_url || ''),
      requested: opts.customChannel?.maxTokens,
    });
    const customApi: Record<string, unknown> = {
      max_tokens: initialSafeMaxTokens,
    };
    if (opts.customChannel) {
      const base = normalizeOpenAiBaseUrl(opts.customChannel.rawUrl);
      if (!base) throw new Error('尚未填写独立导演 API 地址');
      const explicitEffort = String(opts.customChannel.reasoningEffort ?? '').trim();
      // 独立导演副 API 渠道只透传该渠道自身显式设置的思考强度，绝不误把主聊天预设（如 Claude/Gemini 的 max/high）塞给 DeepSeek/豆包副 API
      const effectiveEffort = explicitEffort;
      customApi.apiurl = base;
      customApi.key = opts.customChannel.apiKey.trim();
      if (opts.customChannel.customSecretId) {
        customApi.secret_id = opts.customChannel.customSecretId;
      }
      customApi.model = opts.customChannel.model.trim() || 'gpt-4o-mini';
      customApi.temperature = opts.customChannel.temperature ?? 1.0;
      // 统一走 custom 源透传，避免 Luker 对非官方 OpenAI 模型（如 gemini / claude 反代）+ tools 触发白名单拦截
      customApi.source = 'custom';
      const mergedBody: Record<string, unknown> = {
        ...(effectiveEffort ? { reasoning_effort: effectiveEffort } : {}),
        ...(opts.customChannel.customBody ?? {}),
      };
      if (Object.keys(mergedBody).length > 0) {
        customApi.custom_include_body = mergedBody;
      }
      if (opts.customChannel.customHeaders && Object.keys(opts.customChannel.customHeaders).length > 0) {
        customApi.custom_include_headers = opts.customChannel.customHeaders;
      }
    }

    const shouldStream = opts.customChannel
      ? Boolean(opts.customChannel.stream)
      : Boolean(c?.chatCompletionSettings?.stream_openai);

    const scanText = String(opts.worldInfoScanText ?? '').trim();
    const scanPrompts = scanText
      ? [{ role: 'assistant', content: `${wiMarker}\n${scanText}\n${wiEndMarker}` }]
      : [{ role: 'assistant', content: `${wiMarker}${wiEndMarker}` }];

    const activeTaskReminder = opts.presetTaskReminder ?? PRESET_DIRECTOR_REMINDER;
    const activeMacroOverride =
      opts.lastUserMacroOverride ??
      '为上方已完结的剧情正文提取插画分镜并输出 <thinking>...</thinking> 与唯一合法 JSON 对象（不要续写小说正文）。';

    let releaseExtShield: (() => void) | null = maskExtPromptsForPresetCall(c?.extensionPrompts);
    let releaseMacroGuard: (() => void) | null = maskLastUserMessageMacro(
      c,
      activeMacroOverride,
    );
    const { scope: unwrapScope, release: releaseToolUnwrap } = acquireScopedPresetDirectorUnwrap(
      tailMessages,
      opts.directorTransport?.toolCall.enabled ? opts.directorTransport.toolCall : undefined,
    );
    const restoreGuards = () => {
      releaseExtShield?.();
      releaseExtShield = null;
      releaseMacroGuard?.();
      releaseMacroGuard = null;
    };

    const es: Any = c?.eventSource;
    const promptReadyEvt = c?.eventTypes?.CHAT_COMPLETION_PROMPT_READY ?? 'chat_completion_prompt_ready';
    const afterDataEvt = c?.eventTypes?.GENERATE_AFTER_DATA ?? 'generate_after_data';
    const settingsReadyEvt = c?.eventTypes?.CHAT_COMPLETION_SETTINGS_READY ?? 'chat_completion_settings_ready';
    let spliced = false;

    const onPromptReady = (ev: unknown) => {
      if (spliceDirectorIntoPresetChat(ev, reqMarker, wiMarker, wiEndMarker, tailMessages, activeTaskReminder)) {
        spliced = true;
        restoreGuards();
      }
    };
    const onAfterData = (ev: Any) => {
      if (!spliced && Array.isArray(ev?.prompt)) {
        spliced = spliceDirectorIntoPresetChat({ chat: ev.prompt, dryRun: false }, reqMarker, wiMarker, wiEndMarker, tailMessages, activeTaskReminder);
      }
      if (spliced) restoreGuards();
    };
    const onSettingsReady = (payload: Any) => {
      if (!payload || typeof payload !== 'object' || !Array.isArray(payload.messages)) return;
      const hit = payload.messages.some((m: Any) => textOfChoiceField(m?.content).includes(reqMarker));
      if (!hit) return;
      restoreGuards();
      for (const m of payload.messages) {
        if (m && typeof m.content === 'string' && m.content.includes(reqMarker)) {
          m.content = m.content.replaceAll(`${reqMarker}\n`, '').replaceAll(reqMarker, '');
        }
      }
      if (typeof payload.assistant_prefill === 'string' && payload.assistant_prefill.length > 0) {
        payload.assistant_prefill = '';
      }

      // TavernHelper.generate 的 custom_api 不会转发 secret_id，且无明文 key 时会残留主聊天的 custom_include_headers；
      // 在发往酒馆服务端前显式补齐副连接自身的 secret_id 并隔离请求头，避免退回主聊天密钥或串头。
      if (opts.customChannel && hasAstraRelay('chat', opts.customChannel.provider)) {
        const ch = opts.customChannel;
        payload.astraDirectorId = genId;
        unwrapScope.astra = {
          id: genId,
          send: (p, signal) => astraRelay('chat', {
            apiUrl: normalizeOpenAiBaseUrl(ch.rawUrl), provider: ch.provider ?? 'custom',
            apiKey: ch.apiKey.trim() || undefined, secretId: ch.apiKey.trim() ? undefined : ch.customSecretId,
            headers: ch.customHeaders,
            payload: {
              model: customApi.model, temperature: customApi.temperature, max_tokens: p.max_tokens,
              top_p: p.top_p, frequency_penalty: p.frequency_penalty, presence_penalty: p.presence_penalty,
              stop: p.stop, seed: p.seed, tools: p.tools, tool_choice: p.tool_choice, response_format: p.response_format,
              reasoning_effort: ch.reasoningEffort || undefined, ...ch.customBody, messages: p.messages, stream: shouldStream,
            },
          }, opts.signal && signal ? AbortSignal.any([opts.signal, signal]) : opts.signal ?? signal),
        };
      } else if (opts.customChannel) {
        const chBase = normalizeOpenAiBaseUrl(opts.customChannel.rawUrl);
        if (chBase) {
          payload.chat_completion_source = 'custom';
          payload.custom_url = chBase;
        }
        const chKey = opts.customChannel.apiKey.trim();
        if (opts.customChannel.customSecretId && !chKey) {
          payload.secret_id = opts.customChannel.customSecretId;
          const extraHdrs = opts.customChannel.customHeaders ?? {};
          payload.custom_include_headers = Object.keys(extraHdrs).length > 0 ? JSON.stringify(extraHdrs) : '';
        }
      }

      const activeModelForCap = String(payload.model ?? opts.customChannel?.model ?? '');
      const activeUrlForCap = String(
        opts.customChannel?.rawUrl ?? payload.custom_url ?? payload.reverse_proxy ?? '',
      );
      const safeCap = resolveSafeDirectorMaxTokens({
        model: activeModelForCap,
        rawUrl: activeUrlForCap,
        requested: opts.customChannel?.maxTokens,
      });
      const curPayloadMax = Number(payload.max_tokens);
      if (!Number.isFinite(curPayloadMax) || curPayloadMax < Math.min(4096, safeCap) || curPayloadMax > safeCap) {
        payload.max_tokens = safeCap;
      }

      const presetAlreadyHasTools = Array.isArray(payload.tools) && payload.tools.length > 0;
      const hasEmbeddedGuide = payload.messages.some(isToolGuide);
      // A preset's own tools take precedence. Never move the task into a
      // director tool we can't attach, or flatten the preset's tool history.
      if (presetAlreadyHasTools && (hasEmbeddedGuide || opts.directorTransport?.toolCall.enabled)) {
        if (hasEmbeddedGuide) payload.messages = payload.messages.filter((m: Any) => !isToolGuide(m));
        return;
      }
      if (hasEmbeddedGuide || opts.directorTransport) {
        const plainMsgs = (payload.messages as Any[]).map((m) => ({
          role: m?.role === 'system' || m?.role === 'assistant' ? m.role : 'user',
          content: textOfChoiceField(m?.content),
        }));
        const activeModel = activeModelForCap;
        const activeEffort = String(payload.reasoning_effort ?? opts.customChannel?.reasoningEffort ?? '');
        const built = buildDirectorTransportRequest(
          plainMsgs,
          opts.directorTransport ?? createDefaultDirectorTransport(),
          {
            mergeSystemUser: mergeSU,
            model: activeModel,
            reasoningEffort: activeEffort,
            ...(opts.transportBridgeNote !== undefined ? { bridgeNote: opts.transportBridgeNote } : {}),
          },
        );
        payload.messages = ensureAssistantReasoningContentForWire(built.messages, {
          model: activeModel,
          rawUrl: activeUrlForCap,
        });
        const nextProbes = buildMessageProbes(built.messages);
        if (nextProbes.length > 0) unwrapScope.probes = nextProbes;
        if (built.tools && built.tools.length > 0 && !presetAlreadyHasTools) {
          payload.tools = built.tools;
          if (shouldOmitToolChoiceField({ model: activeModel, rawUrl: activeUrlForCap, reasoningEffort: activeEffort })) {
            delete payload.tool_choice;
          } else {
            payload.tool_choice = resolveCompatibleDirectorToolChoice(built.toolChoice ?? 'auto', {
              model: activeModel,
              reasoningEffort: activeEffort,
            });
          }
          unwrapScope.toolName = built.resolvedToolName;
          unwrapScope.toolCfg = built.toolCallConfig;
        }
      }
    };

    try {
      es?.on?.(promptReadyEvt, onPromptReady);
      es?.on?.(afterDataEvt, onAfterData);
      es?.on?.(settingsReadyEvt, onSettingsReady);

      opts.auditSession?.beginAttempt({ route: 'tavern-helper', model: String(customApi.model ?? c?.chatCompletionSettings?.openai_model ?? ''), stream: shouldStream });
      const rawRes: Any = await th.generate({
        generation_id: genId,
        preset_name: selectedPreset,
        user_input: reqMarker,
        should_stream: shouldStream,
        should_silence: true,
        should_return_reasoning: true,
        overrides: {
          chat_history: { prompts: scanPrompts, author_note: '' },
        },
        ...(opts.customChannel ? { custom_api: customApi } : {}),
      });

      const out = typeof rawRes === 'string' ? rawRes.trim() : extractChatPayloadText(rawRes, unwrapScope.toolCfg, opts.requireCompletePlan).trim();
      if (!out) throw new Error('酒馆预设模式下导演模型返回内容为空');
      opts.auditSession?.markParsed(out.length);
      return out;
    } finally {
      releaseToolUnwrap();
      restoreGuards();
      const unbind = es?.off ? es.off.bind(es) : es?.removeListener?.bind(es);
      unbind?.(promptReadyEvt, onPromptReady);
      unbind?.(afterDataEvt, onAfterData);
      unbind?.(settingsReadyEvt, onSettingsReady);
    }
  }

  if (opts.presetMode === 'named-preset') {
    throw new Error('「使用指定酒馆预设」需安装并启用「酒馆助手 (Tavern Helper)」，或请改选「使用酒馆当前预设 / 独立组装」');
  }

  const activeTaskReminder = opts.presetTaskReminder ?? PRESET_DIRECTOR_REMINDER;
  // 无酒馆助手时的原生当前预设兜底：读取 chatCompletionSettings.prompts 前后置词条包裹发送，并同步叠加 ToolCall / Tail
  const wrapped = buildNativeActivePresetMessagesFallback(c, tailMessages, activeTaskReminder);
  // generateRaw accepts messages only. Keep the task in those messages,
  // not in a discarded tool description. Standalone tails still work.
  const hasGuide = wrapped.some(isToolGuide);
  const plain = !opts.customChannel && (hasGuide || opts.directorTransport?.toolCall.enabled);
  const builtFallback = buildDirectorTransportRequest(
    plain && hasGuide ? wrapped.filter(m => !isToolGuide(m)) : wrapped,
    opts.directorTransport ?? createDefaultDirectorTransport(),
    {
      disableToolTransport: plain || (!opts.directorTransport && !hasGuide),
      mergeSystemUser: mergeSU,
      model: opts.customChannel?.model ?? String(c?.chatCompletionSettings?.openai_model ?? ''),
      reasoningEffort: opts.customChannel?.reasoningEffort,
      ...(opts.transportBridgeNote !== undefined ? { bridgeNote: opts.transportBridgeNote } : {}),
    },
  );
  if (opts.customChannel) {
    return requestChatViaStProxy({
      rawUrl: opts.customChannel.rawUrl,
      requireCompletePlan: opts.requireCompletePlan,
      apiKey: opts.customChannel.apiKey,
      customSecretId: opts.customChannel.customSecretId,
      provider: opts.customChannel.provider,
      signal: opts.signal,
      model: opts.customChannel.model,
      temperature: opts.customChannel.temperature,
      maxTokens: opts.customChannel.maxTokens,
      reasoningEffort: opts.customChannel.reasoningEffort,
      stream: opts.customChannel.stream,
      onStreamText: opts.onStreamText,
      messages: builtFallback.messages,
      ...(builtFallback.tools
        ? {
            tools: builtFallback.tools,
            toolChoice: builtFallback.toolChoice,
            toolCallConfig: builtFallback.toolCallConfig,
          }
        : {}),
      customHeaders: opts.customChannel.customHeaders,
      customBody: opts.customChannel.customBody,
      auditSession: opts.auditSession,
    });
  }
  if (typeof c?.generateRaw === 'function') {
    opts.auditSession?.beginAttempt({ route: 'tavern-generate-raw', model: String(c?.chatCompletionSettings?.openai_model ?? ''), stream: false });
    const out = await c.generateRaw({ prompt: builtFallback.messages });
    if (typeof out === 'string' && out.trim()) {
      opts.auditSession?.markParsed(out.trim().length);
      return out.trim();
    }
    throw new Error('酒馆预设模式下模型没有返回正文');
  }
  throw new Error('当前酒馆环境无法执行预设导演请求，请切换为独立组装模式或配置独立导演 API');
}
