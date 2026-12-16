import { buildNaiEndpointUrl, buildNaiRootUrl } from '../../core/illust';
import { ctx, type IllustConfig } from '../../st/st';
import { matchesActiveNaiSecret, NAI_OFFICIAL_URL, isLukerApiHost, verifyApiSecretBinding, type ApiVaultEntry } from './apiVault';
import { naiCredentialVersion, resolveSharedApi, sharedEntry, sharedUrl, vaultRef, missingShared } from './sharedApi';

type NaiConfig = Pick<IllustConfig, 'naiApiRef' | 'naiApiUrl' | 'naiApiKey' | 'naiTransport'>;
export const naiKeyHint = '请在「星绘 › 生图接口」补填 NovelAI 密钥。V5、精准参考、Vibe 编码和浏览器直连都需要这一步。';

export function naiBinding(entry: ApiVaultEntry): Partial<IllustConfig> {
  const url = sharedUrl(entry, 'nai');
  if (!url) throw new Error(missingShared);
  return { naiApiRef:vaultRef(entry), naiApiUrl:url, naiApiKey:'', naiMode:'st-proxy' };
}

/** Read-only projection for all consumers. Secret material stays out of saved settings. */
export function projectNaiConnection<T extends NaiConfig>(cfg: T): T {
  if (!cfg.naiApiRef) return cfg;
  const entry = sharedEntry(cfg.naiApiRef, 'nai');
  return { ...cfg, naiApiUrl:entry ? sharedUrl(entry, 'nai') : '', naiApiKey:'' };
}

export function supportsNaiSecretId(): boolean {
  return isLukerApiHost() || Boolean(globalThis.document?.getElementById?.('luker_update_controls')
    || globalThis.document?.querySelector?.('script[src*="luker-toast"],link[href*="luker-"]'));
}

// /status only knows the active NovelAI account. Never use it with a relay
// or an unrelated key, even if an independent connection has the same URL.
export async function resolveNaiQuotaAccess<T extends NaiConfig>(cfg:T, signal:AbortSignal) {
  if (cfg.naiTransport === 'direct' || buildNaiRootUrl(cfg.naiApiUrl) !== NAI_OFFICIAL_URL
      || (!cfg.naiApiRef && !cfg.naiApiKey.trim())) {
    return resolveNaiAccess(cfg, false, signal);
  }
  const owner = ctx().extensionSettings;
  const version = naiCredentialVersion(cfg.naiApiRef);
  const selected = cfg.naiApiRef ? await resolveSharedApi(cfg.naiApiRef, 'nai', true, signal) : null;
  if (selected && selected.url !== cfg.naiApiUrl) throw new Error('NAI 连接地址已变化，请重新选择后再试。');
  const id = selected?.entry.source === 'novelai' && (!selected.temporary || selected.stored)
    ? selected.entry.secretId || '' : '';
  const token = (selected?.apiKey ?? cfg.naiApiKey).trim();
  const native = await matchesActiveNaiSecret(id, token, signal).catch(() => false);
  const assertCurrent = () => {
    signal.throwIfAborted();
    if (owner !== ctx().extensionSettings || naiCredentialVersion(cfg.naiApiRef) !== version)
      throw new Error('NAI 连接已更换，请重新查询。');
  };
  assertCurrent();
  if (!native && !token) throw new Error(naiKeyHint);
  return { cfg:{...cfg, naiApiKey:native ? '' : token}, assertCurrent };
}

/** Resolve just before use. Only Luker's standard generation endpoint honors a specific secret_id.
 * Non-native quota, Vibe, V5, references and direct requests always require this connection's own token.
 */
export async function resolveNaiAccess<T extends NaiConfig>(cfg: T, standardImage = false, signal?: AbortSignal) {
  if (!cfg.naiApiRef) return { cfg, secretId:'', assertCurrent:()=>signal?.throwIfAborted() };
  const owner = ctx().extensionSettings;
  const revision = naiCredentialVersion(cfg.naiApiRef);
  const allowId = standardImage && cfg.naiTransport !== 'direct' && supportsNaiSecretId()
    && buildNaiEndpointUrl(cfg.naiApiUrl) === buildNaiRootUrl(cfg.naiApiUrl) + '/ai/generate-image';
  const { entry, url, apiKey, temporary, stored } = await resolveSharedApi(cfg.naiApiRef, 'nai', allowId, signal);
  if (url !== cfg.naiApiUrl) throw new Error('NAI 连接地址已变化，请重新选择后再试。');
  const secretId = allowId && (!temporary || stored) ? entry.secretId || '' : '';
  if (secretId) await verifyApiSecretBinding(entry.source, secretId, signal);
  if (!secretId && !apiKey) throw new Error(naiKeyHint);
  function assertCurrent() {
    signal?.throwIfAborted();
    const latest = sharedEntry(cfg.naiApiRef, 'nai');
    if (ctx().extensionSettings !== owner || !latest || latest.url !== entry.url || latest.source !== entry.source
        || latest.secretId !== entry.secretId || latest.apiKey !== entry.apiKey || naiCredentialVersion(cfg.naiApiRef) !== revision) {
      throw new Error('NAI 连接或密钥已变更，请重新选择后再试。');
    }
  }
  assertCurrent();
  return { cfg:{ ...cfg, naiApiUrl:url, naiApiKey:apiKey }, secretId, assertCurrent };
}
