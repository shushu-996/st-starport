import { useState } from 'preact/hooks';
import { toMvuStoredApiUrl } from '../../core/mvu';
import { scanPluginApis } from '../../tools/studio/apiImport';
import { apiVaultEntries, isHttpApiUrl, type ApiVaultEntry } from '../../tools/studio/apiVault';
import { databaseAvailable } from '../../tools/studio/databaseApi';

export function DatabaseNotice() {
  return databaseAvailable() ? <p class="stm-api-v5-note">已检测到龙血玄黄数据库。它只支持代发文本，无法导出密钥或预设。可在星绘导演、段落精修等文本渠道中选用，MVU 需使用独立地址与密钥。</p> : null;
}

// 插件候选仅保留在选择器生命周期内，不自动导入或切换主连接。
export function useStudioConnections() {
  const [scanned, setScanned] = useState(() => scanPluginApis(true));
  const entries: ApiVaultEntry[] = [];
  for (const entry of apiVaultEntries.value) {
    const url = entry.url.trim() || toMvuStoredApiUrl('', entry.source);
    if (isHttpApiUrl(url)) entries.push({ ...entry, url });
  }
  for (const item of scanned) {
    if (entries.some(v => v.url === item.url && v.apiKey === item.apiKey && v.model === item.model)) continue;
    entries.push({ ...item, name: item.plugin + ' · ' + item.name, updatedAt: 0 });
  }
  return { entries, refresh: () => setScanned(scanPluginApis()) };
}
