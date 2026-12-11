/**
 * 星航台模块快搜与最近访问（MRU）记录：
 * - 存储键：`st_starport_recent_modules_v1`
 * - 仅用于搜索栏空态的「最近使用」快捷推荐，绝不自动改写顶栏 L1 固定顺序。
 */
import type { GlobalTab } from '../ui/views';

export const RECENT_MODULES_STORAGE_KEY = 'st_starport_recent_modules_v1';

export const DEFAULT_RECENT_MODULES: readonly GlobalTab[] = [
  'models',
  'presets',
  'worlds',
  'regex',
  'personas',
  'illust',
];

export interface RecentModuleEntry {
  id: GlobalTab;
  lastUsedAt: number;
  recentCount: number;
}

export interface ModuleSearchEntry {
  id: GlobalTab;
  label: string;
  group: string;
  desc: string;
  aliases: string;
}

function readStoredEntries(storage?: Pick<Storage, 'getItem'> | null): RecentModuleEntry[] {
  try {
    const raw = storage?.getItem(RECENT_MODULES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is RecentModuleEntry =>
          Boolean(x) &&
          typeof x === 'object' &&
          typeof (x as RecentModuleEntry).id === 'string' &&
          typeof (x as RecentModuleEntry).lastUsedAt === 'number',
      )
      .map((x) => ({
        id: x.id,
        lastUsedAt: x.lastUsedAt,
        recentCount: Number.isFinite(x.recentCount) && x.recentCount > 0 ? x.recentCount : 1,
      }));
  } catch {
    return [];
  }
}

export function recordRecentModule(
  id: GlobalTab,
  now = Date.now(),
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null,
): RecentModuleEntry[] {
  const prev = readStoredEntries(storage);
  const existing = prev.find((x) => x.id === id);
  const updated: RecentModuleEntry = {
    id,
    lastUsedAt: now,
    recentCount: (existing?.recentCount ?? 0) + 1,
  };
  const next = [updated, ...prev.filter((x) => x.id !== id)].slice(0, 20);
  try {
    storage?.setItem(RECENT_MODULES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore storage errors */
  }
  return next;
}

export function getRecentModules(
  allowed: readonly GlobalTab[],
  max = 6,
  storage: Pick<Storage, 'getItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null,
): GlobalTab[] {
  const valid = new Set(allowed);
  const stored = readStoredEntries(storage)
    .sort((a, b) => b.lastUsedAt - a.lastUsedAt)
    .map((x) => x.id)
    .filter((id) => valid.has(id));

  const out: GlobalTab[] = [];
  for (const id of [...stored, ...DEFAULT_RECENT_MODULES, ...allowed]) {
    if (!valid.has(id) || out.includes(id)) continue;
    out.push(id);
    if (out.length >= max) break;
  }
  return out;
}

export function filterModulesByQuery(
  entries: readonly ModuleSearchEntry[],
  rawQuery: string,
): ModuleSearchEntry[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [...entries];
  const tokens = q.split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    const hay = `${entry.label} ${entry.group} ${entry.desc} ${entry.aliases}`.toLowerCase();
    return tokens.every((tok) => hay.includes(tok));
  });
}
