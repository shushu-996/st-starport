/**
 * 左栏快捷总控、左下角更多与聊天顶栏状态条的统一路由映射纯逻辑：
 * - 当 useNativeStDrawers 为 false（默认）时，将酒馆原有的顶栏抽屉入口精准映射到星航台对应分区及子视图；
 * - 当 useNativeStDrawers 为 true 时，回退使用酒馆原版抽屉。
 */
import type { GlobalTab, LooksSubMode } from '../ui/views';

export type RoutableDrawerKey =
  | 'preset'
  | 'extensions'
  | 'api'
  | 'persona'
  | 'worldinfo'
  | 'settings'
  | 'backgrounds'
  | 'formatting';

export interface StarPortHubRoute {
  tab: GlobalTab;
  looksSubMode?: LooksSubMode;
  settingsFocus?: 'formatting';
}

export function resolveStarPortRouteForDrawer(key: RoutableDrawerKey): StarPortHubRoute {
  switch (key) {
    case 'preset':
      return { tab: 'presets' };
    case 'extensions':
      return { tab: 'plugins' };
    case 'api':
      return { tab: 'models' };
    case 'persona':
      return { tab: 'personas' };
    case 'worldinfo':
      return { tab: 'worlds' };
    case 'settings':
      return { tab: 'settings' };
    case 'backgrounds':
      return { tab: 'looks', looksSubMode: 'backgrounds' };
    case 'formatting':
      return { tab: 'settings', settingsFocus: 'formatting' };
  }
}

export function isStarPortTileActive(
  key: RoutableDrawerKey,
  state: {
    hubOpen: boolean;
    globalTab: GlobalTab;
    looksSubMode: LooksSubMode;
  },
): boolean {
  if (!state.hubOpen) return false;
  const route = resolveStarPortRouteForDrawer(key);
  if (state.globalTab !== route.tab) return false;
  if (route.looksSubMode) {
    return state.looksSubMode === route.looksSubMode;
  }
  return true;
}
