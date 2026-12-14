import type { Any } from './st';

/** Luker 用数组 getter 同步请求每个未加载的预设。列表只看已经在内存里的数据。 */
export function cachedPreset(presets: Any[], index: number): Any | null {
  const body = Object.getOwnPropertyDescriptor(presets, index)?.value;
  return body && !body._summary ? body : null;
}

/** 仅在玩家打开指定预设时异步读取。读取失败不能按空列表保存。 */
export async function ensurePresetReady(pm: Any, name: string): Promise<void> {
  if (!pm || !name) throw new Error('找不到预设');
  if (name === pm.getSelectedPresetName?.() || !pm.ensurePresetHydrated) return;
  if (!await pm.ensurePresetHydrated(name)) throw new Error('无法加载预设');
}
