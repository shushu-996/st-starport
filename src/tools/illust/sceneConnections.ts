import { ctx } from '../../st/st';
import { NAI_MODELS } from '../../core/illust';
import { fingerprintApiKey } from '../../core/oaiImageProxy';
import { buildNaiRootUrl } from '../../core/naiQuota';
import type { LineProfile, SceneLineGroup } from '../../core/sceneLines';
import { apiModelHistory, apiVaultEntries, listNaiConnections, NAI_OFFICIAL_URL } from '../studio/apiVault';
import { sharedEntry, sharedUrl, vaultRef } from '../studio/sharedApi';

export function sceneConnection(ref:string, backend:SceneLineGroup['backend']):LineProfile|undefined {
  const use=backend==='novelai'?'nai':'image';
  const e=sharedEntry(ref,use);
  if(!e)return;
  const url=sharedUrl(e,use);
  const nativeNai=backend==='novelai' && buildNaiRootUrl(url)===NAI_OFFICIAL_URL;
  // One inspected/declarative capability list, never a probe, never the active chat model.
  const models=[...new Set([e.model,...(e.manualModels||[]),...apiModelHistory(e).ids,
    ...(nativeNai?NAI_MODELS.map(m=>m.id):[])].filter((m):m is string=>typeof m==='string' && !!m))];
  const owner=ctx().extensionSettings,original={source:e.source,url,secret:e.secretId,key:e.apiKey};
  const check=()=>{
    const now=sharedEntry(ref,use);
    if(ctx().extensionSettings!==owner || !now || now.source!==original.source || sharedUrl(now,use)!==original.url ||
        now.secretId!==original.secret || now.apiKey!==original.key) throw Error('线路或所属账号已变更，未提交到变更后的连接。');
  };
  return {ref,check,name:e.name || '已保存连接',url,models,nativeNai,
    binding:fingerprintApiKey(JSON.stringify([e.source,e.nativeProfileId||e.id,url,e.secretId||'']))};
}
export function lineOptions(backend:SceneLineGroup['backend']) {
  const entries=backend==='novelai'?[...listNaiConnections(),...apiVaultEntries.value]:apiVaultEntries.value;
  return entries.filter(e=>!!sharedUrl(e,backend==='novelai'?'nai':'image')).map(e=>({ref:vaultRef(e),name:e.name}));
}
