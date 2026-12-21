export const pocketMarker = 'xz_pocket_v1';
export const pocketApps = ['私信', '论坛', '背包', '商店', '任务', '地图'] as const;
export type PocketApp = typeof pocketApps[number];
export interface PocketConfig {
  enabled: boolean;
  title: string;
  layout: 'phone' | 'panel';
  apps: PocketApp[];
  initial: Partial<Record<PocketApp, string>>;
}

// 从外部角色卡只读取支持的展示配置，不把卡内脚本送进预览。
export function readPocket(raw: unknown): PocketConfig | undefined {
  const value = raw as Partial<PocketConfig> | undefined;
  if (!value || !Array.isArray(value.apps)) return;
  const apps = pocketApps.filter(app => value.apps!.includes(app));
  const initial: PocketConfig['initial'] = {};
  for (const app of apps) {
    const text = value.initial?.[app];
    if (typeof text === 'string') initial[app] = text;
  }
  return { enabled: value.enabled === true && apps.length > 0, apps, initial,
    layout: value.layout === 'panel' ? 'panel' : 'phone',
    title: typeof value.title === 'string' ? value.title : '' };
}

export function pocketProtocol(config: PocketConfig): string {
  const seed = config.apps.map(app => config.initial[app]?.trim()
    ? app + '：' + config.initial[app]!.trim() : '').filter(Boolean);
  return [
    '仅当剧情发生相关变化时，在正文后、变量更新块前另起一行写「[应用名] 名称｜内容」。每行一项，只使用以下应用：' + config.apps.join('、') + '。',
    '私信和论坛按时间追加，其余应用同名项目覆盖，移除时内容写「删除」。只呈现玩家可知的事实，不替玩家操作。',
    '示例：[' + config.apps[0] + '] 名称｜当前内容（不要照抄示例）',
    ...seed,
  ].join('\n');
}
