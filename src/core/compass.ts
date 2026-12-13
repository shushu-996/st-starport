export const compassItems = {
  card: '本卡', paint: '星绘', gallery: '画廊', bonus: '番外', voice: '朗读', memory: '星忆', catalog: '目录', notebook: '手账', hub: '星航台',
  search: '搜索', shelf: '角色书架', worlds: '世界书', presets: '预设', scripts: '脚本', regex: '正则',
  plugins: '扩展', looks: '美化', personas: '人设', models: 'API', vars: '变量', flow: '用量明细',
} as const;
export type CompassKey = keyof typeof compassItems;
export interface CompassPrefs { enabled: boolean; left: boolean; x?: number; y: number; items: CompassKey[] }
export const defaultItems: readonly CompassKey[] = ['card', 'paint', 'bonus', 'voice', 'catalog', 'notebook', 'hub'];
export const allItems = Object.keys(compassItems) as CompassKey[];

export function compassPrefs(value?: Partial<CompassPrefs> | null): CompassPrefs {
  const items = Array.isArray(value?.items) ? [...new Set(value.items.filter(k => allItems.includes(k)))] : [...defaultItems];
  return {
    enabled: value?.enabled === true, left: value?.left === true,
    // Before free positioning, only "left" and "y" were saved. No x means docked.
    ...(typeof value?.x === 'number' && value.x > 0 && value.x < 1 ? { x: value.x } : {}),
    y: typeof value?.y === 'number' && Number.isFinite(value.y) ? Math.min(1, Math.max(0, value.y)) : 0.7,
    items,
  };
}

/** Distances refer to the hit box, not the finger: grabbing its inner rim must work too. */
export function compassDrop(x: number, y: number, travelX: number, travelY: number): Pick<CompassPrefs, 'left' | 'x' | 'y'> {
  const left = x < travelX / 2;
  const snap = Math.min(16, travelX / 4);
  return {
    left,
    x: x <= snap || x >= travelX - snap ? undefined : x / travelX,
    y: Math.min(1, Math.max(0, y / Math.max(1, travelY))),
  };
}

export function moveItem(items: CompassKey[], from: number, to: number): CompassKey[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return items;
  const next = items.slice();
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
