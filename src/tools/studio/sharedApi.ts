import { signal } from '@preact/signals';
import { normalizeOpenAiBaseUrl } from '../../core/illust';
import { toMvuStoredApiUrl } from '../../core/mvu';
import { ctx } from '../../st/st';
import { hasAstraRelay } from './astraRelay';
import {
  ensureApiVaultLoaded, findApiVaultEntry, findNaiConnection, isHttpApiUrl, naiConnectionUrl, readApiEntryKey, type ApiVaultEntry,
} from './apiVault';

export type SharedUse = 'director' | 'image' | 'voice' | 'nai';
export const vaultRef = (e: ApiVaultEntry) => 'vault:' + (e.nativeProfileId || e.id);

/** 只允许能按此功能的协议发送的连接。自定义反代支持哪些模型仍由服务商决定。 */
export function sharedUrl(e: ApiVaultEntry, use: SharedUse): string {
  if (e.mode && e.mode !== 'cc') return '';
  const source = e.source;
  if (use === 'nai') return source === 'novelai' || source === 'custom' ? naiConnectionUrl(e.url) : '';
  if (source === 'novelai' || /\/ai\/(?:generate-image|encode-vibe)\/?$/i.test(e.url)) return '';
  if (use !== 'director' && !['custom','openai','siliconflow'].includes(source)) return '';
  // 原生 Gemini 直连有官方兼容路径；任意 Gemini/Claude 反代则不能这样推断。
  if (source !== 'custom' && (!toMvuStoredApiUrl('', source) || (source === 'makersuite' && e.url))) return '';
  const url = e.url.trim() || toMvuStoredApiUrl('', source);
  if (!isHttpApiUrl(url)) return '';
  const address = new URL(url);
  // 不把 URL 中的凭据、请求参数或锚点带到另一个功能 / 拼接后的路径。
  if (address.username || address.password || address.search || address.hash) return '';
  const path = address.pathname.replace(/\/+$/, '');
  if (/\/(?:embeddings|rerank|messages|responses|generateContent)$/i.test(path)) return '';
  if (use !== 'voice' && /\/audio\/speech$/i.test(path)) return '';
  if (use !== 'image' && /\/images\/(?:generations|edits)$/i.test(path)) return '';
  return url;
}

/** 附加请求头或请求体可能含单站凭证，切到另一地址时不沿用。 */
export function directorAddressChanged(previous: string, next: string): boolean {
  return normalizeOpenAiBaseUrl(previous) !== normalizeOpenAiBaseUrl(next);
}

export function sharedEntry(ref: string | undefined, use: SharedUse): ApiVaultEntry | undefined {
  if (!ref?.startsWith('vault:')) return;
  const id = ref.slice(6);
  const e = use === 'nai' && id.startsWith('nai:') ? findNaiConnection(id) : findApiVaultEntry(id);
  return e && sharedUrl(e, use) ? e : undefined;
}

export const missingShared = '原副 API 已删除、暂不可用或协议不匹配，请重新选择连接。';

// 酒馆禁止取回密钥时允许主动补填；只在本页、同一账户、同一接口和密钥 ID 下使用。
// 不覆盖主连接的密钥，不写进卡片、功能设置、备份或浏览器存储。
type SharedKey = { url:string; source:string; secretId?:string; key:string; stored:boolean; revision:number };
const temporaryKeys = new WeakMap<object, Map<string, SharedKey>>();
const naiKeyRevision = signal(0);

/** Explicit NAI overrides never replace the director/voice credentials of a dual-protocol connection. */
export function rememberSharedKey(e: ApiVaultEntry, key: string, scope: 'shared' | 'nai' | 'stored' = 'shared'): void {
  if (!key.trim() || (!e.nativeProfileId && e.source !== 'novelai') || e.apiKey) return;
  const owner = ctx().extensionSettings;
  const memo = temporaryKeys.get(owner) ?? new Map<string, SharedKey>();
  const ref = vaultRef(e);
  memo.set(scope === 'shared' ? ref : 'nai:' + ref, {
    url:e.url, source:e.source, secretId:e.secretId, key:key.trim(), stored:scope === 'stored', revision:naiKeyRevision.peek() + 1,
  });
  temporaryKeys.set(owner, memo);
  if (e.source === 'novelai' || e.source === 'custom') naiKeyRevision.value = naiKeyRevision.peek() + 1;
}

function matchingKey(owner:object, e:ApiVaultEntry, use:SharedUse) {
  const keys = temporaryKeys.get(owner);
  const ref = vaultRef(e);
  const valid = (memo?:SharedKey) => memo && memo.url === e.url && memo.source === e.source && memo.secretId === e.secretId ? memo : undefined;
  return (use === 'nai' ? valid(keys?.get('nai:' + ref)) : undefined) ?? valid(keys?.get(ref));
}

// Invalidate only the affected account's quota and in-flight work, never expose its key.
export function naiCredentialVersion(ref?: string): string {
  if (!ref) return '';
  void naiKeyRevision.value;
  const entry = sharedEntry(ref, 'nai');
  if (!entry) return 'missing';
  const revision = matchingKey(ctx().extensionSettings,entry,'nai')?.revision ?? 0;
  return JSON.stringify([ref,entry.url,entry.secretId,revision]);
}

/** 在请求发出前解析真实来源。切勿在找不到连接时换用其它账户或主聊天。 */
export async function resolveSharedApi(ref: string, use: SharedUse, allowCustomSecretId = false, signal?: AbortSignal) {
  const owner = ctx().extensionSettings;
  await ensureApiVaultLoaded();
  if (owner !== ctx().extensionSettings) throw new Error('酒馆账号已切换，请重新选择连接。');
  signal?.throwIfAborted();
  const e = sharedEntry(ref, use);
  if (!e) throw new Error(missingShared);
  const memo = matchingKey(owner, e, use);
  const relay = use === 'nai' ? allowCustomSecretId && hasAstraRelay('novelai')
    : use !== 'voice' && hasAstraRelay(use === 'director' ? 'chat' : 'image', e.source);
  const apiKey = e.apiKey || (memo?.stored && relay && e.secretId ? '' : memo?.key)
    || (relay ? '' : await readApiEntryKey(e, signal));
  signal?.throwIfAborted();
  const latest = sharedEntry(ref, use);
  if (owner !== ctx().extensionSettings || !latest || latest.source !== e.source || latest.url !== e.url ||
      latest.nativeProfileId !== e.nativeProfileId || latest.secretId !== e.secretId || latest.apiKey !== e.apiKey || matchingKey(owner, latest, use) !== memo) {
    throw new Error('副 API 在读取期间已变更，请重试。');
  }
  const useSecretId = e.secretId && (relay || (allowCustomSecretId && (e.source === 'custom' || (use === 'nai' && e.source === 'novelai'))));
  if (use === 'nai' && !apiKey && !allowCustomSecretId) {
    throw new Error('酒馆未提供这条 NAI 连接的密钥，请到「星绘 › 生图接口」点「补填密钥」，仅本页使用。');
  }
  if (!apiKey && !useSecretId && (e.secretId || e.source !== 'custom')) {
    throw new Error('此副 API 的密钥不可读取，请重新选择并补填密钥或更换连接。');
  }
  return { entry: latest, url: sharedUrl(latest, use), apiKey, temporary: Boolean(memo && !e.apiKey), stored: Boolean(memo?.stored) };
}
