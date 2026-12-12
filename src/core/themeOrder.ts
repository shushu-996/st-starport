/** View-only order. No inferred timestamps: group edits and host file times aren't imports. */
export const THEME_ORDERS = [
  ['custom', '默认', '默认 / 手动顺序'],
  ['oldest', '最早优先', '最早导入优先'],
  ['newest', '最新优先', '最近导入优先'],
  ['name', '按名称', '按名称排序'],
] as const;
export type ThemeOrder = typeof THEME_ORDERS[number][0];
export const THEME_ORDER_KEY = 'st_starport_theme_order_v1';

export function readThemeOrder(): ThemeOrder {
  try {
    const raw = localStorage.getItem(THEME_ORDER_KEY);
    return THEME_ORDERS.find(([id]) => id === raw)?.[0] ?? 'custom';
  } catch { return 'custom'; }
}

export function themeImportTime(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : undefined;
}

/** Sort only an individual group. Unknown/tied dates retain the incoming manual order. */
export function sortThemeGroup(
  list: string[], order: ThemeOrder, byName: (a: string, b: string) => number,
  imported: (name: string) => number | undefined,
): string[] {
  if (order === 'custom' || list.length < 2) return list;
  if (order === 'name') return [...list].sort(byName);
  const times = new Map(list.map((n) => [n, themeImportTime(imported(n))]));
  return [...list].sort((a, b) => {
    const x = times.get(a), y = times.get(b);
    if (x === undefined || y === undefined) return Number(x === undefined) - Number(y === undefined);
    return order === 'oldest' ? x - y : y - x;
  });
}
