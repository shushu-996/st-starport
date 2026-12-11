/**
 * 星航台顶栏「超级全局快搜」纯检索引擎（纯内存、零 IO、毫秒级响应）：
 * 一次输入同时命中：
 * - 功能模块（15 个星航台标签 + 中英文功能别名）
 * - 角色卡（点即打开角色档案）
 * - 预设（点即直达预设管理页并选中）
 * - 世界书（点即直达世界书管理页并选中）
 * - User 人设（点即直达人设衣柜并定位）
 * - 全局正则（点即直达正则页并弹出编辑）
 * - 已安装扩展（点即直达扩展页）
 * - 主题美化（点即打开主题详情）
 */
import type { GlobalTab } from '../ui/views';
import { filterModulesByQuery, type ModuleSearchEntry } from './recentModules';

export type GlobalSearchKind =
  | 'module'
  | 'card'
  | 'preset'
  | 'world'
  | 'persona'
  | 'regex'
  | 'plugin'
  | 'theme';

export interface GlobalSearchResult {
  kind: GlobalSearchKind;
  key: string;
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: string;
  thumb?: string;
  /** 用于跳转的业务载荷 */
  tab?: GlobalTab;
  targetId?: string;
}

export interface GlobalSearchGroup {
  kind: GlobalSearchKind;
  label: string;
  items: GlobalSearchResult[];
}

export interface GlobalSearchSources {
  modules: readonly ModuleSearchEntry[];
  cards: readonly { avatar: string; name: string; thumb?: string }[];
  presets: readonly string[];
  worlds: readonly string[];
  personas: readonly { id: string; name: string; title?: string; thumb?: string }[];
  regexes: readonly { id: string; name: string; enabled: boolean }[];
  plugins: readonly { id: string; name: string; enabled: boolean }[];
  themes: readonly { name: string }[];
}

const CAPS: Record<GlobalSearchKind, number> = {
  module: 6,
  card: 5,
  preset: 5,
  world: 5,
  persona: 4,
  regex: 4,
  plugin: 4,
  theme: 4,
};

function rankMatch(text: string, tokens: string[]): number {
  const lower = text.toLowerCase();
  if (!tokens.every((t) => lower.includes(t))) return -1;
  const first = tokens[0] ?? '';
  if (lower === first) return 3;
  if (lower.startsWith(first)) return 2;
  return 1;
}

function pickTop<T>(
  list: readonly T[],
  textOf: (item: T) => string,
  tokens: string[],
  cap: number,
): T[] {
  const scored: { item: T; score: number }[] = [];
  for (const item of list) {
    const score = rankMatch(textOf(item), tokens);
    if (score > 0) scored.push({ item, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, cap).map((x) => x.item);
}

export function searchGlobalResources(
  rawQuery: string,
  sources: GlobalSearchSources,
): GlobalSearchGroup[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];

  const groups: GlobalSearchGroup[] = [];

  const modHits = filterModulesByQuery(sources.modules, q).slice(0, CAPS.module);
  if (modHits.length) {
    groups.push({
      kind: 'module',
      label: '功能模块',
      items: modHits.map((m) => ({
        kind: 'module',
        key: `module:${m.id}`,
        title: m.label,
        subtitle: m.desc,
        badge: m.group,
        tab: m.id,
      })),
    });
  }

  const cardHits = pickTop(sources.cards, (c) => `${c.name} ${c.avatar}`, tokens, CAPS.card);
  if (cardHits.length) {
    groups.push({
      kind: 'card',
      label: '角色卡',
      items: cardHits.map((c) => ({
        kind: 'card',
        key: `card:${c.avatar}`,
        title: c.name,
        subtitle: '打开角色档案与配套',
        badge: '角色卡',
        thumb: c.thumb,
        targetId: c.avatar,
      })),
    });
  }

  const presetHits = pickTop(sources.presets, (p) => p, tokens, CAPS.preset);
  if (presetHits.length) {
    groups.push({
      kind: 'preset',
      label: '预设',
      items: presetHits.map((name) => ({
        kind: 'preset',
        key: `preset:${name}`,
        title: name,
        subtitle: '直达预设排序管理',
        badge: '预设',
        icon: 'fa-sliders',
        targetId: name,
      })),
    });
  }

  const worldHits = pickTop(sources.worlds, (w) => w, tokens, CAPS.world);
  if (worldHits.length) {
    groups.push({
      kind: 'world',
      label: '世界书',
      items: worldHits.map((name) => ({
        kind: 'world',
        key: `world:${name}`,
        title: name,
        subtitle: '直达世界书管理',
        badge: '世界书',
        icon: 'fa-book-atlas',
        targetId: name,
      })),
    });
  }

  const personaHits = pickTop(
    sources.personas,
    (p) => `${p.name} ${p.title ?? ''}`,
    tokens,
    CAPS.persona,
  );
  if (personaHits.length) {
    groups.push({
      kind: 'persona',
      label: '人设衣柜',
      items: personaHits.map((p) => ({
        kind: 'persona',
        key: `persona:${p.id}`,
        title: p.title ? `${p.name} · ${p.title}` : p.name,
        subtitle: '打开人设衣柜定位',
        badge: '人设',
        thumb: p.thumb,
        targetId: p.id,
      })),
    });
  }

  const regexHits = pickTop(sources.regexes, (r) => r.name, tokens, CAPS.regex);
  if (regexHits.length) {
    groups.push({
      kind: 'regex',
      label: '全局正则',
      items: regexHits.map((r) => ({
        kind: 'regex',
        key: `regex:${r.id}`,
        title: r.name,
        subtitle: r.enabled ? '运行中 · 点击编辑' : '已关闭 · 点击编辑',
        badge: '正则',
        icon: 'fa-code',
        targetId: r.id,
      })),
    });
  }

  const pluginHits = pickTop(sources.plugins, (p) => `${p.name} ${p.id}`, tokens, CAPS.plugin);
  if (pluginHits.length) {
    groups.push({
      kind: 'plugin',
      label: '已装扩展',
      items: pluginHits.map((p) => ({
        kind: 'plugin',
        key: `plugin:${p.id}`,
        title: p.name,
        subtitle: p.enabled ? '已启用 · 跳转扩展页' : '已停用 · 跳转扩展页',
        badge: '扩展',
        icon: 'fa-puzzle-piece',
        targetId: p.id,
      })),
    });
  }

  const themeHits = pickTop(sources.themes, (t) => t.name, tokens, CAPS.theme);
  if (themeHits.length) {
    groups.push({
      kind: 'theme',
      label: '主题美化',
      items: themeHits.map((t) => ({
        kind: 'theme',
        key: `theme:${t.name}`,
        title: t.name,
        subtitle: '打开主题详情',
        badge: '美化',
        icon: 'fa-palette',
        targetId: t.name,
      })),
    });
  }

  return groups;
}
