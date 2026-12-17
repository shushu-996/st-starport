import { ctx, loaded } from './st';

export interface ExtInfo { id: string; name: string; enabled: boolean; version?: string }

// 角色列表里每张卡都要问一遍「装了哪些插件」，结果只在启用 / 停用插件后才变，记下来复用
let extCache: { key: string; list: ExtInfo[] } | null = null;

export function installedExtensions(): ExtInfo[] {
  const names: string[] = loaded.extensions?.extensionNames ?? [];
  const disabled: string[] = ctx().extensionSettings?.disabledExtensions ?? [];
  const key = `${names.length}|${disabled.join(',')}`;
  if (extCache?.key === key) return extCache.list;
  const list = names.filter((n) => n.startsWith('third-party/')).map((n) => {
    const id = n.replace('third-party/', '');
    let name = id;
    let version = '';
    try {
      const m = loaded.extensions?.getExtensionManifest?.(n);
      name = m?.display_name || id;
      version = String(m?.version ?? '').trim();
    } catch { /* ignore */ }
    return { id, name, enabled: !disabled.includes(n), version };
  });
  extCache = { key, list };
  return list;
}
