import { signal } from '@preact/signals';
import {
  normalizeOpenAiBaseUrl,
  unpackDirectorToolCallArguments,
  type DirectorToolCallConfig,
} from '../../core/illust';
import {
  rewriteToolCallJsonPayload,
  unwrapPresetToolCallResponse,
} from '../../core/presetToolUnwrap';
import { ctx, toast, type Any } from '../../st/st';
import { withoutModelGuard } from '../model';
import { idbGet, idbSet } from './idb';

const VAULT_KEY = 'starmap_api_vault_v1';
const ACTIVE_VAULT_ID_KEY = 'starmap_api_active_id_v1';

function loadSavedActiveVaultId(): string {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return String(window.localStorage.getItem(ACTIVE_VAULT_ID_KEY) || '').trim();
    }
  } catch { /* ignore */ }
  return '';
}

export function setSavedActiveVaultId(id: string): void {
  const clean = String(id || '').trim();
  activeVaultId.value = clean;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (clean) window.localStorage.setItem(ACTIVE_VAULT_ID_KEY, clean);
      else window.localStorage.removeItem(ACTIVE_VAULT_ID_KEY);
    }
  } catch { /* ignore */ }
}

export interface ApiSourceDef {
  value: string;
  label: string;
  short: string;
  secretKey: string;
  keySel: string;
  modelSel: string;
  modelField: string;
}

export const API_SOURCES: ApiSourceDef[] = [
  { value: 'custom', label: '自定义 (OpenAI 兼容反代)', short: '反代', secretKey: 'api_key_custom', keySel: '#api_key_custom', modelSel: '#custom_model_id', modelField: 'custom_model_id' },
  { value: 'makersuite', label: 'Google AI Studio (Gemini)', short: 'Gemini', secretKey: 'api_key_makersuite', keySel: '#api_key_makersuite', modelSel: '#model_google_select', modelField: 'google_model' },
  { value: 'claude', label: 'Claude (Anthropic)', short: 'Claude', secretKey: 'api_key_claude', keySel: '#api_key_claude', modelSel: '#model_claude_select', modelField: 'claude_model' },
  { value: 'openai', label: 'OpenAI 官方', short: 'OpenAI', secretKey: 'api_key_openai', keySel: '#api_key_openai', modelSel: '#model_openai_select', modelField: 'openai_model' },
  { value: 'openrouter', label: 'OpenRouter', short: 'OpenRouter', secretKey: 'api_key_openrouter', keySel: '#api_key_openrouter', modelSel: '#model_openrouter_select', modelField: 'openrouter_model' },
  { value: 'deepseek', label: 'DeepSeek', short: 'DeepSeek', secretKey: 'api_key_deepseek', keySel: '#api_key_deepseek', modelSel: '#model_deepseek_select', modelField: 'deepseek_model' },
  { value: 'xai', label: 'xAI (Grok)', short: 'Grok', secretKey: 'api_key_xai', keySel: '#api_key_xai', modelSel: '#model_xai_select', modelField: 'xai_model' },
  { value: 'vertexai', label: 'Google Vertex AI', short: 'Vertex', secretKey: 'api_key_vertexai', keySel: '#api_key_vertexai', modelSel: '#model_vertexai_select', modelField: 'vertexai_model' },
];

export interface ApiVaultEntry {
  id: string;
  name: string;
  group: string;
  source: string;
  url: string;
  apiKey: string;
  model: string;
  /** 已同步绑定的酒馆原生 `connectionManager` 连接预设 ID */
  nativeProfileId?: string;
  /** 已写入酒馆服务端 `secrets.json` 的密钥 UUID（切换时直接激活避免重复创建） */
  secretId?: string;
  updatedAt: number;
}

export interface NativeConnProfile {
  id: string;
  name: string;
  active: boolean;
}

export const apiVaultEntries = signal<ApiVaultEntry[]>([]);
export const apiVaultLoaded = signal(false);
export const activeVaultId = signal<string>(loadSavedActiveVaultId());
export const apiLiveTick = signal<number>(0);

let liveEventsBound = false;
export function ensureApiLiveEventsBound(): void {
  if (liveEventsBound) return;
  const c = ctx();
  const es = c?.eventSource;
  const et = c?.eventTypes;
  if (!es || !et) return;
  liveEventsBound = true;
  const bump = () => {
    apiLiveTick.value++;
    setTimeout(() => { apiLiveTick.value++; }, 260);
  };
  for (const k of [
    'CONNECTION_PROFILE_LOADED',
    'MAIN_API_CHANGED',
    'CHATCOMPLETION_SOURCE_CHANGED',
    'OAI_PRESET_CHANGED_AFTER',
    'SETTINGS_UPDATED',
    'ONLINE_STATUS_CHANGED',
  ]) {
    if (et[k]) es.on(et[k], bump);
  }
}

export function getApiSourceMeta(src: string): ApiSourceDef {
  return API_SOURCES.find((s) => s.value === src) ?? API_SOURCES[0];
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

let initialSyncTriggered = false;

export async function ensureApiVaultLoaded(): Promise<void> {
  if (apiVaultLoaded.value) return;
  const raw = await idbGet<ApiVaultEntry[]>(VAULT_KEY);
  if (Array.isArray(raw)) {
    apiVaultEntries.value = raw.filter((x) => x && typeof x.id === 'string');
  }
  apiVaultLoaded.value = true;

  // 若当前酒馆处于「未选用连接预设」状态，但实时生效接口恰好与保险箱内某条记录完全一致（如刚用旧版切过保险箱），自动将其补同步进酒馆连接预设并高亮选中
  if (!initialSyncTriggered && apiVaultEntries.value.length > 0) {
    initialSyncTriggered = true;
    try {
      const c = ctx();
      const cm: Any = c?.extensionSettings?.connectionManager;
      if (cm && Array.isArray(cm.profiles) && !cm.selectedProfile) {
        const live = getLiveApiState();
        const hit = apiVaultEntries.value.find((rec) => {
          if (!rec.url && !rec.model) return false;
          if (rec.source !== live.source) return false;
          if (rec.model && rec.model !== live.model) return false;
          const sameUrl = rec.url
            ? normalizeOpenAiBaseUrl(rec.url) === normalizeOpenAiBaseUrl(live.url)
            : !live.url;
          return sameUrl;
        });
        if (hit) {
          setSavedActiveVaultId(hit.id);
          void syncVaultEntryToNativeProfile(hit);
        }
      }
    } catch { /* ignore */ }
  }
}

export async function saveApiVaultEntry(entry: Omit<ApiVaultEntry, 'id' | 'updatedAt'> & { id?: string }): Promise<ApiVaultEntry> {
  await ensureApiVaultLoaded();
  const prev = apiVaultEntries.value;
  const targetId = entry.id || `api_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const existing = prev.find((x) => x.id === targetId);
  const cleanKey = entry.apiKey.trim();
  const keyUnchanged = Boolean(existing && existing.apiKey === cleanKey);
  const clean: ApiVaultEntry = {
    id: targetId,
    name: entry.name.trim() || '未命名接口',
    group: entry.group.trim() || inferApiGroup(entry.source, entry.model, entry.name),
    source: entry.source || 'custom',
    url: entry.url.trim(),
    apiKey: cleanKey,
    model: entry.model.trim(),
    ...(entry.nativeProfileId || existing?.nativeProfileId
      ? { nativeProfileId: entry.nativeProfileId || existing?.nativeProfileId }
      : {}),
    ...(cleanKey && (entry.secretId || (keyUnchanged ? existing?.secretId : undefined))
      ? { secretId: entry.secretId || existing?.secretId }
      : {}),
    updatedAt: Date.now(),
  };
  const next = existing ? prev.map((x) => (x.id === clean.id ? clean : x)) : [clean, ...prev];
  apiVaultEntries.value = next;
  await idbSet(VAULT_KEY, next);

  // 若该记录已绑定酒馆连接预设且用户仅改了显示名称，顺带同步预设名（不改动其他重名预设）
  if (clean.nativeProfileId && existing && existing.name !== clean.name) {
    try {
      const c = ctx();
      const cm: Any = c?.extensionSettings?.connectionManager;
      if (Array.isArray(cm?.profiles)) {
        const linked = cm.profiles.find((p: Any) => String(p?.id) === clean.nativeProfileId);
        const conflict = cm.profiles.some((p: Any) => String(p?.id) !== clean.nativeProfileId && String(p?.name) === clean.name);
        if (linked && !conflict) {
          linked.name = clean.name;
          const opt = document.querySelector<HTMLOptionElement>(`#connection_profiles option[value="${CSS.escape(clean.nativeProfileId)}"]`);
          if (opt) opt.textContent = clean.name;
          c.saveSettingsDebounced?.();
          apiLiveTick.value++;
        }
      }
    } catch { /* ignore */ }
  }

  return clean;
}

export async function deleteApiVaultEntry(id: string): Promise<void> {
  await ensureApiVaultLoaded();
  const next = apiVaultEntries.value.filter((x) => x.id !== id);
  apiVaultEntries.value = next;
  if (activeVaultId.value === id) setSavedActiveVaultId('');
  await idbSet(VAULT_KEY, next);
}

export function getLiveApiState(): {
  source: string;
  meta: ApiSourceDef;
  url: string;
  model: string;
  apiKey: string;
} {
  const c = ctx();
  const oai: Any = c.chatCompletionSettings ?? {};
  const srcEl = document.querySelector<HTMLSelectElement>('#chat_completion_source');
  const source = srcEl?.value || String(oai.chat_completion_source || 'custom');
  const meta = getApiSourceMeta(source);

  const url = source === 'custom'
    ? String(document.querySelector<HTMLInputElement>('#custom_api_url_text')?.value || oai.custom_url || '').trim()
    : String(document.querySelector<HTMLInputElement>('#openai_reverse_proxy')?.value || oai.reverse_proxy || '').trim();

  let model = String(document.querySelector<HTMLInputElement | HTMLSelectElement>(meta.modelSel)?.value || '').trim();
  if (!model && oai[meta.modelField]) model = String(oai[meta.modelField]).trim();
  if (!model && source === 'custom') {
    model = String(document.querySelector<HTMLSelectElement>('#model_custom_select')?.value || '').trim();
  }

  let apiKey = '';
  try {
    if (meta.keySel) {
      apiKey = String(document.querySelector<HTMLInputElement>(meta.keySel)?.value || '').trim();
    }
  } catch { /* ignore */ }

  return { source, meta, url, model, apiKey };
}

/**
 * 精准匹配当前生效的 API 保险箱条目（对齐 SidebarStudio v1.1 多密钥防全亮修复）：
 * 1. 若当前选中了酒馆原生连接预设，优先精确命中绑定了该 `nativeProfileId` 的唯一卡片；
 * 2. 多条卡片共享同渠道 + 同反代地址 + 同模型名但填写了不同 API Key 时：
 *    优先按当前实时可见密钥或上次持久化切换的 `activeId` 唯一命中；若均无法区分不同密钥，绝不把多张不同密钥卡片全部误标为「当前」。
 */
export function findMatchedActiveVaultEntry(
  vault: readonly ApiVaultEntry[],
  live: { source: string; url: string; model: string; apiKey?: string },
  activeId: string,
  activeNative?: NativeConnProfile | null,
): ApiVaultEntry | null {
  if (!Array.isArray(vault) || vault.length === 0) return null;

  if (activeNative?.id) {
    const nativeHit = vault.find((r) => r.nativeProfileId === activeNative.id);
    if (nativeHit) return nativeHit;
  }

  const basicMatches = vault.filter((rec) => {
    if (activeNative?.id && rec.nativeProfileId && rec.nativeProfileId !== activeNative.id) return false;
    if (!rec.model && !rec.url) return false;
    if (live.source !== rec.source) return false;
    if (rec.model && live.model !== rec.model) return false;
    const sameUrl = rec.url
      ? normalizeOpenAiBaseUrl(live.url) === normalizeOpenAiBaseUrl(rec.url)
      : !live.url;
    return sameUrl;
  });

  if (basicMatches.length === 0) {
    return !activeNative && activeId ? (vault.find((r) => r.id === activeId) ?? null) : null;
  }

  let candidates = basicMatches;
  const liveKey = String(live.apiKey || '').trim();
  if (liveKey) {
    const exactKeyHits = basicMatches.filter((r) => r.apiKey.trim() === liveKey);
    if (exactKeyHits.length > 0) {
      candidates = exactKeyHits;
    } else {
      const keylessHits = basicMatches.filter((r) => !r.apiKey.trim());
      if (keylessHits.length > 0) candidates = keylessHits;
      else return null;
    }
  }

  if (activeId) {
    const hitActive = candidates.find((r) => r.id === activeId);
    if (hitActive) return hitActive;
  }

  if (candidates.length === 1) return candidates[0];

  const distinctKeys = new Set(candidates.map((r) => r.apiKey.trim()));
  if (distinctKeys.size > 1) return null;

  return candidates[0];
}

export function getNativeConnectionProfiles(): NativeConnProfile[] {
  const out: NativeConnProfile[] = [];
  try {
    const c = ctx();
    const cm: Any = c.extensionSettings?.connectionManager;
    const selectedId = String(cm?.selectedProfile ?? '');
    if (Array.isArray(cm?.profiles)) {
      for (const p of cm.profiles) {
        if (!p?.id) continue;
        // 过滤向量嵌入 / 重排专用 profile，与酒馆原生连接预设下拉框保持完全一致
        if (p.mode === 'embed' || p.mode === 'rerank') continue;
        out.push({
          id: String(p.id),
          name: String(p.name || p.id),
          active: String(p.id) === selectedId,
        });
      }
    }
  } catch { /* ignore */ }
  return out;
}

function dispatchValue(el: HTMLElement | null, val: string): void {
  if (!el) return;
  if (el.tagName === 'SELECT') {
    const sel = el as HTMLSelectElement;
    let opt = Array.from(sel.options).find((o) => o.value === val);
    if (!opt && val) {
      opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val;
      sel.append(opt);
    }
    if (opt) {
      sel.value = opt.value;
      opt.selected = true;
    }
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  } else {
    const inp = el as HTMLInputElement;
    inp.value = val;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

function detachNativeConnectionProfile(): void {
  try {
    const c = ctx();
    const cm: Any = c.extensionSettings?.connectionManager;
    const sel = document.querySelector<HTMLSelectElement>('#connection_profiles');
    if (sel && sel.value) {
      sel.value = '';
      if (sel.options.length > 0) sel.selectedIndex = 0;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (cm && cm.selectedProfile) {
      cm.selectedProfile = '';
    }
  } catch { /* ignore */ }
}

export async function switchNativeProfile(profileId: string): Promise<boolean> {
  ensureApiLiveEventsBound();
  return withoutModelGuard(async () => {
    try {
      const c = ctx();
      const cm: Any = c.extensionSettings?.connectionManager;
      const profile = Array.isArray(cm?.profiles)
        ? cm.profiles.find((p: Any) => String(p?.id) === String(profileId))
        : null;
      const profileName = String(profile?.name || profileId);

      const linkedVault = apiVaultEntries.value.find((e) => e.nativeProfileId === String(profileId));
      setSavedActiveVaultId(linkedVault?.id ?? '');
      apiLiveTick.value++;

      const waitLoaded = () => new Promise<void>((resolve) => {
        const evt = c.eventTypes?.CONNECTION_PROFILE_LOADED;
        if (!evt || !c.eventSource?.once) {
          setTimeout(resolve, 450);
          return;
        }
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        const timer = setTimeout(done, 4000);
        c.eventSource.once(evt, () => {
          clearTimeout(timer);
          done();
        });
      });

      const sel = document.querySelector<HTMLSelectElement>('#connection_profiles');
      if (sel) {
        const loadedPromise = waitLoaded();
        const reloadBtn = document.getElementById('reload_connection_profile');
        if (sel.value === profileId && reloadBtn) {
          reloadBtn.click();
        } else {
          dispatchValue(sel, profileId);
        }
        await loadedPromise;
        apiLiveTick.value++;
        toast('success', `已切换酒馆连接预设「${profileName}」`);
        return true;
      }

      const cmd = c.SlashCommandParser?.commands?.['profile'];
      if (typeof cmd?.callback === 'function' && profile?.name) {
        await cmd.callback({ await: 'true', timeout: '3000' }, String(profile.name));
        apiLiveTick.value++;
        toast('success', `已切换酒馆连接预设「${profileName}」`);
        return true;
      }
    } catch { /* ignore */ }
    toast('warning', '未找到酒馆连接预设选择器');
    return false;
  });
}

async function writeSecretKey(
  secretKey: string,
  keySel: string,
  rawKey: string,
  opts?: { label?: string; existingSecretId?: string },
): Promise<string> {
  const clean = rawKey.trim();
  if (!clean) return '';
  let resolvedSecretId = '';
  const c = ctx();

  // 1) 若已有绑定的 secretId，优先静默旋转激活，避免每次重连在酒馆密钥库里堆出重复条目
  if (opts?.existingSecretId) {
    try {
      const rotateCmd = c.SlashCommandParser?.commands?.['secret-id'];
      if (typeof rotateCmd?.callback === 'function') {
        const rotated = await rotateCmd.callback({ quiet: 'true', key: secretKey }, opts.existingSecretId);
        if (typeof rotated === 'string' && rotated.trim()) {
          resolvedSecretId = rotated.trim();
        }
      }
    } catch { /* secret may have been deleted manually; fall through to secret-write */ }
  }

  // 2) 未命中现存 secretId 时，静默写入新密钥并记录返回的 UUID
  let wrote = Boolean(resolvedSecretId);
  if (!wrote) {
    try {
      const cmd = c.SlashCommandParser?.commands?.['secret-write'];
      if (typeof cmd?.callback === 'function') {
        const res = await cmd.callback(
          {
            quiet: 'true',
            key: secretKey,
            ...(opts?.label ? { label: opts.label } : {}),
          },
          clean,
        );
        wrote = true;
        if (typeof res === 'string' && res.trim()) {
          resolvedSecretId = res.trim();
        }
      }
    } catch { /* fallback below */ }
  }

  dispatchValue(document.querySelector<HTMLElement>(keySel), clean);

  if (!wrote) {
    try {
      const headers = typeof c.getRequestHeaders === 'function'
        ? c.getRequestHeaders()
        : { 'Content-Type': 'application/json' };
      const resp = await fetch('/api/secrets/write', {
        method: 'POST',
        headers,
        body: JSON.stringify({ key: secretKey, value: clean, ...(opts?.label ? { label: opts.label } : {}) }),
      });
      if (resp.ok) {
        const json: Any = await resp.json().catch(() => null);
        if (typeof json?.id === 'string') resolvedSecretId = json.id;
      }
    } catch { /* ignore */ }
  }

  return resolvedSecretId;
}

function pickUniqueNativeProfileName(baseName: string, profiles: Any[]): string {
  const cleanBase = baseName.trim() || '星港连接';
  const taken = new Set(profiles.map((p) => String(p?.name ?? '').trim()).filter(Boolean));
  if (!taken.has(cleanBase)) return cleanBase;
  const starCandidate = `${cleanBase} (星港)`;
  if (!taken.has(starCandidate)) return starCandidate;
  let seq = 2;
  while (taken.has(`${cleanBase} (星港 ${seq})`)) seq++;
  return `${cleanBase} (星港 ${seq})`;
}

/**
 * 将保险箱连接记录同步并选中为酒馆原生 `connectionManager` 连接预设：
 * - 若已记录 `nativeProfileId` 且仍存在，或存在同名且同 URL 的连接预设，直接选中并调用 `profile-update` 原地更新；
 * - 若存在同名但不同 URL 的旧预设（如用户在酒馆原有一条同名不同站点的预设），绝不覆盖旧预设，自动以 `名称 (星港)` 新建；
 * - 同步后顶部「酒馆连接预设」下拉框、酒馆顶栏与星绘「副 API 复用酒馆连接预设」全部实时对齐同一连接！
 */
export async function syncVaultEntryToNativeProfile(rec: ApiVaultEntry, newSecretId?: string): Promise<string> {
  try {
    const c = ctx();
    const cm: Any = c?.extensionSettings?.connectionManager;
    if (!cm || !Array.isArray(cm.profiles)) return '';

    const recUrlNorm = normalizeOpenAiBaseUrl(rec.url);
    let matched: Any = rec.nativeProfileId
      ? cm.profiles.find((p: Any) => String(p?.id) === rec.nativeProfileId)
      : null;

    if (!matched) {
      matched = cm.profiles.find((p: Any) => {
        if (!p?.id || p.mode === 'embed' || p.mode === 'rerank') return false;
        if (String(p.name ?? '').trim() !== rec.name.trim()) return false;
        const pUrlNorm = normalizeOpenAiBaseUrl(String(p['api-url'] ?? ''));
        return pUrlNorm === recUrlNorm;
      });
    }

    let resolvedProfileId = '';
    const updateCmd = c.SlashCommandParser?.commands?.['profile-update'];
    const createCmd = c.SlashCommandParser?.commands?.['profile-create'];

    if (matched?.id) {
      resolvedProfileId = String(matched.id);
      cm.selectedProfile = resolvedProfileId;
      if (typeof updateCmd?.callback === 'function') {
        await updateCmd.callback({}, '');
      } else {
        if (rec.model) matched.model = rec.model;
        if (rec.url) matched['api-url'] = rec.url;
        if (newSecretId || rec.secretId) matched['secret-id'] = newSecretId || rec.secretId;
        c.saveSettingsDebounced?.();
      }
      const sel = document.querySelector<HTMLSelectElement>('#connection_profiles');
      if (sel && sel.value !== resolvedProfileId) {
        let opt = Array.from(sel.options).find((o) => o.value === resolvedProfileId);
        if (!opt) {
          opt = document.createElement('option');
          opt.value = resolvedProfileId;
          opt.textContent = String(matched.name || rec.name);
          sel.append(opt);
        }
        sel.value = resolvedProfileId;
      }
    } else if (typeof createCmd?.callback === 'function') {
      const targetName = pickUniqueNativeProfileName(rec.name, cm.profiles);
      await createCmd.callback({}, targetName);
      const created = cm.profiles.find(
        (p: Any) => String(p?.id) === String(cm.selectedProfile) || String(p?.name) === targetName,
      );
      if (created?.id) {
        resolvedProfileId = String(created.id);
      }
    }

    const effectiveSecretId = newSecretId || rec.secretId;
    if (
      (resolvedProfileId && resolvedProfileId !== rec.nativeProfileId) ||
      (effectiveSecretId && effectiveSecretId !== rec.secretId)
    ) {
      const nextList = apiVaultEntries.value.map((item) =>
        item.id === rec.id
          ? {
              ...item,
              ...(resolvedProfileId ? { nativeProfileId: resolvedProfileId } : {}),
              ...(effectiveSecretId ? { secretId: effectiveSecretId } : {}),
            }
          : item,
      );
      apiVaultEntries.value = nextList;
      await idbSet(VAULT_KEY, nextList);
    }
    apiLiveTick.value++;
    return resolvedProfileId;
  } catch {
    return '';
  }
}

export async function applyApiVaultEntry(rec: ApiVaultEntry): Promise<boolean> {
  ensureApiLiveEventsBound();
  return withoutModelGuard(async () => {
    const c = ctx();
    const oai: Any = c.chatCompletionSettings ?? null;
    const meta = getApiSourceMeta(rec.source);
    try {
      // 先临时解除旧连接预设选中态，避免下面写入新 URL/模型时误触发事件把旧预设覆盖掉
      detachNativeConnectionProfile();

      const mainApiEl = document.querySelector<HTMLSelectElement>('#main_api');
      if (mainApiEl && mainApiEl.value !== 'openai') dispatchValue(mainApiEl, 'openai');

      const srcEl = document.querySelector<HTMLSelectElement>('#chat_completion_source');
      if (srcEl && srcEl.value !== meta.value) dispatchValue(srcEl, meta.value);
      if (oai) oai.chat_completion_source = meta.value;

      await new Promise((r) => setTimeout(r, 80));

      if (rec.url) {
        if (meta.value === 'custom') {
          dispatchValue(document.querySelector<HTMLElement>('#custom_api_url_text'), rec.url);
          if (oai) oai.custom_url = rec.url;
        } else {
          dispatchValue(document.querySelector<HTMLElement>('#openai_reverse_proxy'), rec.url);
          if (oai) oai.reverse_proxy = rec.url;
        }
      }

      let writtenSecretId = rec.secretId;
      if (rec.apiKey) {
        const sid = await writeSecretKey(meta.secretKey, meta.keySel, rec.apiKey, {
          label: rec.name,
          existingSecretId: rec.secretId,
        });
        if (sid) writtenSecretId = sid;
      }

      if (rec.model) {
        dispatchValue(document.querySelector<HTMLElement>(meta.modelSel), rec.model);
        if (meta.value === 'custom') {
          dispatchValue(document.querySelector<HTMLElement>('#model_custom_select'), rec.model);
        }
        if (oai && meta.modelField) oai[meta.modelField] = rec.model;
      }

      // 将当前保险箱连接同步并选中为酒馆原生连接预设，彻底消除「未选用连接预设」割裂态
      await syncVaultEntryToNativeProfile(rec, writtenSecretId);

      c.saveSettingsDebounced?.();
      const connBtn = document.querySelector<HTMLElement>('#api_button_openai');
      if (connBtn) setTimeout(() => { try { connBtn.click(); } catch { /* ignore */ } }, 100);

      setSavedActiveVaultId(rec.id);
      apiLiveTick.value++;
      toast('success', `已切换至 API「${rec.name}」并同步酒馆连接预设`);
      return true;
    } catch (err) {
      toast('warning', `切换 API 失败：${(err as Error)?.message ?? '未知错误'}`);
      return false;
    }
  });
}

function extractModelIds(payload: Any): string[] {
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
    const id = String(typeof item === 'string' ? item : item?.id ?? item?.name ?? '').trim();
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
export async function fetchModelsFromEndpoint(rawUrl: string, apiKey: string, source = 'openai'): Promise<string[]> {
  const base = normalizeOpenAiBaseUrl(rawUrl);
  if (!base) throw new Error('请先填写接口地址（如 https://.../v1）');
  const cleanKey = apiKey.trim();
  const c = ctx();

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
            }
          : {
              chat_completion_source: source || 'openai',
              reverse_proxy: base,
            };

      const resp = await fetch('/api/backends/chat-completions/status', {
        method: 'POST',
        headers: c.getRequestHeaders(),
        body: JSON.stringify(proxyBody),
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

  const endpoint = /\/models$/i.test(base) ? base : `${base}/models`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (cleanKey) headers.Authorization = `Bearer ${cleanKey}`;
  try {
    const res = await fetch(endpoint, { method: 'GET', headers });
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

function extractChatPayloadText(data: Any, toolCallConfig?: DirectorToolCallConfig): string {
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
  return reasoning;
}

async function readChatSseResponse(resp: Response, toolCallConfig?: DirectorToolCallConfig): Promise<string> {
  const reader = resp.body?.getReader();
  if (!reader) {
    const data: Any = await resp.json().catch(() => null);
    if (data?.error) throw new Error(typeof data.error === 'string' ? data.error : data.error?.message || '流式请求返回错误');
    return data ? extractChatPayloadText(data, toolCallConfig) : '';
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
    if (payload === '[DONE]') return;
    try {
      const json: Any = JSON.parse(payload);
      if (json?.error) {
        throw new Error(typeof json.error === 'string' ? json.error : json.error?.message || '流式接口返回错误');
      }
      const choice = json?.choices?.[0];
      const src = choice?.delta ?? choice?.message;
      const piece = textOfChoiceField(src?.content) || textOfChoiceField(choice?.text);
      if (piece) contentOut += piece;
      const rPiece = textOfChoiceField(src?.reasoning_content) || textOfChoiceField(src?.reasoning) || textOfChoiceField(src?.thinking);
      if (rPiece) reasoningOut += rPiece;
      if (Array.isArray(src?.tool_calls)) {
        for (let i = 0; i < src.tool_calls.length; i++) {
          const tc = src.tool_calls[i];
          const idx = typeof tc?.index === 'number' ? tc.index : i;
          const argChunk = tc?.function?.arguments ?? tc?.arguments;
          if (typeof argChunk === 'string' && argChunk) {
            toolArgsByIndex.set(idx, (toolArgsByIndex.get(idx) ?? '') + argChunk);
          } else if (argChunk && typeof argChunk === 'object') {
            toolArgsByIndex.set(idx, JSON.stringify(argChunk));
          }
        }
      } else if (typeof src?.function_call?.arguments === 'string' && src.function_call.arguments) {
        toolArgsByIndex.set(0, (toolArgsByIndex.get(0) ?? '') + src.function_call.arguments);
      }
    } catch (e) {
      if (e instanceof Error && !/JSON/.test(e.message)) throw e;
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
    try {
      const fallbackJson: Any = JSON.parse(rawAll);
      if (fallbackJson?.error) {
        throw new Error(typeof fallbackJson.error === 'string' ? fallbackJson.error : fallbackJson.error?.message || '接口返回错误');
      }
      return extractChatPayloadText(fallbackJson, toolCallConfig);
    } catch (e) {
      if (e instanceof Error && !/JSON/.test(e.message)) throw e;
    }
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
  return contentOut.trim() ? contentOut : reasoningOut;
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
}): Promise<string> {
  const base = normalizeOpenAiBaseUrl(opts.rawUrl);
  if (!base) throw new Error('尚未填写 API 地址');
  const cleanKey = opts.apiKey.trim();
  const model = opts.model.trim() || 'gpt-4o-mini';
  const effort = String(opts.reasoningEffort ?? '').trim();
  const useStream = Boolean(opts.stream);
  const temp = opts.temperature ?? 1.0;
  const maxTokens = opts.maxTokens ?? 16384;
  const hasTools = Array.isArray(opts.tools) && opts.tools.length > 0;
  const extraHeaders = opts.customHeaders && Object.keys(opts.customHeaders).length > 0 ? opts.customHeaders : null;
  const extraBody = opts.customBody && Object.keys(opts.customBody).length > 0 ? opts.customBody : null;
  const useCustomSource = Boolean(effort || hasTools || extraHeaders || extraBody);
  const c = ctx();

  if (typeof c?.getRequestHeaders === 'function') {
    const commonBody: Record<string, unknown> = {
      model,
      messages: opts.messages,
      temperature: temp,
      max_tokens: maxTokens,
      stream: useStream,
      ...(hasTools
        ? {
            tools: opts.tools,
            tool_choice: opts.toolChoice ?? 'required',
          }
        : {
            tool_choice: 'none',
          }),
      presence_penalty: 0,
      frequency_penalty: 0,
    };
    const mergedIncludeHeaders: Record<string, string> = {
      ...(cleanKey ? { Authorization: `Bearer ${cleanKey}` } : {}),
      ...(extraHeaders ?? {}),
    };
    const mergedIncludeBody: Record<string, unknown> = {
      ...(effort ? { reasoning_effort: effort } : {}),
      ...(extraBody ?? {}),
    };
    const proxyPayload = useCustomSource
      ? {
          chat_completion_source: 'custom',
          custom_url: base,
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

    const resp = await fetch('/api/backends/chat-completions/generate', {
      method: 'POST',
      headers: c.getRequestHeaders(),
      body: JSON.stringify(proxyPayload),
      signal: opts.signal,
    });
    if (resp.status !== 404) {
      if (!resp.ok) {
        const detail = (await resp.text().catch(() => '')).slice(0, 180);
        throw new Error(`HTTP ${resp.status}${detail ? `：${detail}` : ''}`);
      }
      if (useStream) {
        const streamed = await readChatSseResponse(resp, opts.toolCallConfig);
        if (!streamed.trim()) throw new Error('流式返回内容为空（可能被上游内容安全截断）');
        return streamed;
      }
      const data: Any = await resp.json();
      if (data?.error) {
        const errMsg = typeof data.error === 'string' ? data.error : data.error?.message || JSON.stringify(data.error).slice(0, 160);
        throw new Error(errMsg);
      }
      const finishReason = data?.choices?.[0]?.finish_reason;
      const content = extractChatPayloadText(data, opts.toolCallConfig);
      if (!content) {
        if (finishReason === 'content_filter') throw new Error('触发上游接口内容安全拦截 (content_filter)');
        throw new Error('返回内容为空');
      }
      return content;
    }
  }

  const endpoint = `${base}/chat/completions`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(extraHeaders ?? {}),
  };
  if (cleanKey && !('Authorization' in headers) && !('authorization' in headers)) {
    headers.Authorization = `Bearer ${cleanKey}`;
  }
  const res = await fetch(endpoint, {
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
            tool_choice: opts.toolChoice ?? 'required',
          }
        : {}),
      ...(extraBody ?? {}),
      messages: opts.messages,
    }),
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 180);
    throw new Error(`HTTP ${res.status}${detail ? `：${detail}` : ''}`);
  }
  if (useStream) {
    const streamed = await readChatSseResponse(res, opts.toolCallConfig);
    if (!streamed.trim()) throw new Error('流式返回内容为空');
    return streamed;
  }
  const data: Any = await res.json();
  const content = extractChatPayloadText(data, opts.toolCallConfig);
  if (!content) throw new Error('返回内容为空');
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

function readPresetEffortFallback(th: TavernHelperPresetBridge, presetName: string, c: Any): string {
  let raw = '';
  try {
    const pe = th.getPreset?.(presetName)?.settings?.reasoning_effort;
    if (typeof pe === 'string') raw = pe.trim();
  } catch { /* ignore */ }
  if (!raw && presetName === 'in_use') {
    const cur = c?.chatCompletionSettings?.reasoning_effort;
    if (typeof cur === 'string') raw = cur.trim();
  }
  if (!raw || raw.toLowerCase() === 'auto') return '';
  if (raw.toLowerCase() === 'min') return 'minimal';
  return raw;
}

const PRESET_DIRECTOR_REMINDER =
  '[Format Reminder] Follow the illustration director protocol placed in the chatHistory slot above: do NOT continue novel prose or output status bars; output `<thinking>...</thinking>` immediately followed by the single valid JSON object (no markdown fences).';

// 仅在星绘发起「酒馆预设模式」后台导演请求的活跃生命周期内启用响应解包；
// 平时计数为 0 直接原样透传，主聊天与其他扩展 100% 零干扰。
const activePresetDirectorFingerprints = new Set<string[]>();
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
    if (activePresetDirectorFingerprints.size === 0) {
      return baseFetch.call(globalThis, input, init);
    }
    const url = extractFetchUrlString(input);
    const body = typeof init?.body === 'string' ? init.body : '';
    let matchedOwnDirectorRequest = false;
    if (url.includes('/api/backends/chat-completions/generate') && body) {
      if (body.includes('Follow the illustration director protocol')) {
        matchedOwnDirectorRequest = true;
      } else {
        for (const probes of activePresetDirectorFingerprints) {
          if (probes.length > 0 && probes.every((p) => body.includes(p))) {
            matchedOwnDirectorRequest = true;
            break;
          }
        }
      }
    }
    const resp = await baseFetch.call(globalThis, input, init);
    if (!matchedOwnDirectorRequest) return resp;
    return unwrapPresetToolCallResponse(resp);
  };
  globalThis.fetch = wrappedFetch;
}

function acquireScopedPresetDirectorUnwrap(
  messages: Array<{ role: string; content: string }>,
): () => void {
  ensureScopedPresetFetchUnwrapperInstalled();
  const probes = messages
    .map((m) => JSON.stringify(m.content.trim().slice(0, 48)).slice(1, -1))
    .filter((s) => s.length >= 10)
    .slice(0, 2);
  activePresetDirectorFingerprints.add(probes);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    activePresetDirectorFingerprints.delete(probes);
  };
}

function spliceDirectorIntoPresetChat(
  eventData: unknown,
  reqMarker: string,
  wiMarker: string,
  wiEndMarker: string,
  tailMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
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
      { role: remRole, content: PRESET_DIRECTOR_REMINDER },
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
    ...(after.length ? [{ role: 'user' as const, content: PRESET_DIRECTOR_REMINDER }] : []),
  ];
}

/**
 * 使用酒馆当前或指定的对话补全预设（OpenAI Preset）包裹星绘导演任务并发起生成：
 * - 优先通过酒馆助手 `TavernHelper.generate` 原生挂载预设完整前后置破限、思维链与世界书槽位；
 * - 未安装酒馆助手时，当前预设模式自动回退读取 `chatCompletionSettings.prompts` 原生词条顺序组装；
 * - 同时支持「跟随酒馆主 API」与「指定独立导演副 API 渠道」。
 */
export async function requestChatViaStPreset(opts: {
  presetMode: 'current-preset' | 'named-preset';
  presetName?: string;
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  worldInfoScanText?: string;
  customChannel?: {
    rawUrl: string;
    apiKey: string;
    model: string;
    temperature?: number;
    maxTokens?: number;
    reasoningEffort?: string;
    stream?: boolean;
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

  if (typeof th?.generate === 'function') {
    const genId = `stm-dir-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const reqMarker = `[STM_DIR_REQ:${genId}]`;
    const wiMarker = `[STM_DIR_WI:${genId}]`;
    const wiEndMarker = `[STM_DIR_WI_END:${genId}]`;

    const customApi: Record<string, unknown> = {
      max_tokens: opts.customChannel?.maxTokens ?? 32768,
    };
    if (opts.customChannel) {
      const base = normalizeOpenAiBaseUrl(opts.customChannel.rawUrl);
      if (!base) throw new Error('尚未填写独立导演 API 地址');
      const effectiveEffort =
        String(opts.customChannel.reasoningEffort ?? '').trim() ||
        readPresetEffortFallback(th, selectedPreset, c);
      customApi.apiurl = base;
      customApi.key = opts.customChannel.apiKey.trim();
      customApi.model = opts.customChannel.model.trim() || 'gpt-4o-mini';
      customApi.temperature = opts.customChannel.temperature ?? 1.0;
      customApi.source = effectiveEffort ? 'custom' : 'openai';
      if (customApi.source === 'custom' && effectiveEffort) {
        customApi.custom_include_body = { reasoning_effort: effectiveEffort };
      }
    }

    const shouldStream = opts.customChannel
      ? Boolean(opts.customChannel.stream)
      : Boolean(c?.chatCompletionSettings?.stream_openai);

    const scanText = String(opts.worldInfoScanText ?? '').trim();
    const scanPrompts = scanText
      ? [{ role: 'assistant', content: `${wiMarker}\n${scanText}\n${wiEndMarker}` }]
      : [{ role: 'assistant', content: `${wiMarker}${wiEndMarker}` }];

    let releaseExtShield: (() => void) | null = maskExtPromptsForPresetCall(c?.extensionPrompts);
    let releaseMacroGuard: (() => void) | null = maskLastUserMessageMacro(
      c,
      '为上方已完结的剧情正文提取插画分镜并输出 <thinking>...</thinking> 与唯一合法 JSON 对象（不要续写小说正文）。',
    );
    const releaseToolUnwrap = acquireScopedPresetDirectorUnwrap(tailMessages);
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
      if (spliceDirectorIntoPresetChat(ev, reqMarker, wiMarker, wiEndMarker, tailMessages)) {
        spliced = true;
        restoreGuards();
      }
    };
    const onAfterData = (ev: Any) => {
      if (!spliced && Array.isArray(ev?.prompt)) {
        spliced = spliceDirectorIntoPresetChat({ chat: ev.prompt, dryRun: false }, reqMarker, wiMarker, wiEndMarker, tailMessages);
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
      const hasTools = Array.isArray(payload.tools) && payload.tools.length > 0;
      if (!hasTools && payload.tool_choice === undefined) {
        payload.tool_choice = 'none';
      }
    };

    try {
      es?.on?.(promptReadyEvt, onPromptReady);
      es?.on?.(afterDataEvt, onAfterData);
      es?.on?.(settingsReadyEvt, onSettingsReady);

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

      const out = typeof rawRes === 'string'
        ? rawRes.trim()
        : (
            textOfChoiceField(rawRes?.content).trim() ||
            textOfChoiceField(rawRes?.reasoning).trim() ||
            extractChatPayloadText(rawRes)
          );
      if (!out) throw new Error('酒馆预设模式下导演模型返回内容为空');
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

  // 无酒馆助手时的原生当前预设兜底：读取 chatCompletionSettings.prompts 前后置词条包裹发送
  const wrapped = buildNativeActivePresetMessagesFallback(c, tailMessages);
  if (opts.customChannel) {
    return requestChatViaStProxy({
      rawUrl: opts.customChannel.rawUrl,
      apiKey: opts.customChannel.apiKey,
      model: opts.customChannel.model,
      temperature: opts.customChannel.temperature,
      maxTokens: opts.customChannel.maxTokens,
      reasoningEffort: opts.customChannel.reasoningEffort,
      stream: opts.customChannel.stream,
      messages: wrapped,
    });
  }
  if (typeof c?.generateRaw === 'function') {
    const out = await c.generateRaw({ prompt: wrapped });
    if (typeof out === 'string' && out.trim()) return out.trim();
  }
  throw new Error('当前酒馆环境无法执行预设导演请求，请切换为独立组装模式或配置独立导演 API');
}
