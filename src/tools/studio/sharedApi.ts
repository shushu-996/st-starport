import { normalizeOpenAiBaseUrl } from '../../core/illust';
import { toMvuStoredApiUrl } from '../../core/mvu';
import { ctx } from '../../st/st';
import {
  ensureApiVaultLoaded, findApiVaultEntry, isHttpApiUrl, readApiEntryKey, type ApiVaultEntry,
} from './apiVault';

export type SharedUse = 'director' | 'image' | 'voice';
export const vaultRef = (e: ApiVaultEntry) => 'vault:' + (e.nativeProfileId || e.id);

/** 只允许能按此功能的协议发送的连接。自定义反代支持哪些模型仍由服务商决定。 */
export function sharedUrl(e: ApiVaultEntry, use: SharedUse): string {
  if (e.mode && e.mode !== 'cc') return '';
  const source = e.source;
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
  const e = findApiVaultEntry(ref.slice(6));
  return e && sharedUrl(e, use) ? e : undefined;
}

export const missingShared = '原副 API 已删除、暂不可用或协议不匹配，请重新选择连接。';

// 酒馆禁止取回密钥时允许主动补填；只在本页、同一账户、同一接口和密钥 ID 下使用。
// 不覆盖主连接的密钥，不写进卡片、功能设置、备份或浏览器存储。
const temporaryKeys = new WeakMap<object, Map<string, { url: string; source: string; secretId?: string; key: string }>>();
export function rememberSharedKey(e: ApiVaultEntry, key: string): void {
  if (!key.trim() || !e.nativeProfileId || e.apiKey) return;
  const owner = ctx().extensionSettings;
  const memo = temporaryKeys.get(owner) ?? new Map();
  memo.set(vaultRef(e), { url:e.url, source:e.source, secretId:e.secretId, key:key.trim() });
  temporaryKeys.set(owner, memo);
}

/** 在请求发出前解析真实来源。切勿在找不到连接时换用其它账户或主聊天。 */
export async function resolveSharedApi(ref: string, use: SharedUse, allowCustomSecretId = false, signal?: AbortSignal) {
  await ensureApiVaultLoaded();
  const e = sharedEntry(ref, use);
  if (!e) throw new Error(missingShared);
  const owner = ctx().extensionSettings;
  const memo = temporaryKeys.get(owner)?.get(vaultRef(e));
  const temporary = memo && memo.url === e.url && memo.source === e.source && memo.secretId === e.secretId ? memo.key : '';
  const apiKey = e.apiKey || temporary || await readApiEntryKey(e, signal);
  const latest = sharedEntry(ref, use);
  if (owner !== ctx().extensionSettings || !latest || latest.source !== e.source || latest.url !== e.url ||
      latest.nativeProfileId !== e.nativeProfileId || latest.secretId !== e.secretId || latest.apiKey !== e.apiKey) {
    throw new Error('副 API 在读取期间已变更，请重试。');
  }
  const useSecretId = allowCustomSecretId && e.source === 'custom' && e.secretId;
  if (!apiKey && !useSecretId && (e.secretId || e.source !== 'custom')) {
    throw new Error('此副 API 的密钥不可读取，请重新选择并补填密钥或更换连接。');
  }
  return { entry: latest, url: sharedUrl(latest, use), apiKey, temporary: Boolean(temporary && !e.apiKey) };
}
