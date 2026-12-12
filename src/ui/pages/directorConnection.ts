import { toMvuStoredApiUrl } from '../../core/mvu';
import type { ApiVaultEntry } from '../../tools/studio/apiVault';
import type { DirectorChannel } from '../../tools/illust/engine';

export function directorEntryUrl(entry: Pick<ApiVaultEntry,'url'|'source'>): string {
  return entry.url.trim() || toMvuStoredApiUrl('',entry.source);
}

/**
 * dch_* 是星绘本地副本的 ID，并不是酒馆连接 ID。不同连接可共用 URL 和模型；
 * 不读取保险箱密钥来猜归属。没有唯一匹配时只编辑本地副本。
 */
export function matchDirectorEntry(draft:Pick<DirectorChannel,'name'|'url'|'model'|'key'|'vaultEntryId'|'vaultRef'>,entries:ApiVaultEntry[]) {
  if (draft.vaultRef) return entries.find(e=>draft.vaultRef==='vault:' + (e.nativeProfileId || e.id) || draft.vaultRef==='vault:' + e.id);
  if (!draft.name.trim() || !draft.url.trim()) return undefined;
  const candidates = entries.filter(entry=>(draft.vaultEntryId
      ? (entry.nativeProfileId||entry.id)===draft.vaultEntryId
      : entry.name.trim()===draft.name.trim())
    && entry.model.trim()===draft.model.trim() && directorEntryUrl(entry)===draft.url.trim()
    && (!entry.apiKey || entry.apiKey.trim()===draft.key.trim()));
  return candidates.length===1 ? candidates[0] : undefined;
}
