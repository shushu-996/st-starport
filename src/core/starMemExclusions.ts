/** 星忆自身的排除标记。普通隐藏和其他插件的忽略设置由各自的入口管理。 */
export const STN_MEM_OMIT_KEY = 'stn_mem_omit';
const META = 'stn_mem_omit_meta';
export const exclusionSources = {
  archive: '档案管理',
  notice: '当前存档提醒',
  dock: '聊天侧栏',
  menu: '消息菜单',
  toolbar: '楼层按钮',
} as const;
export type ExclusionSource = keyof typeof exclusionSources;
type Message = { [STN_MEM_OMIT_KEY]?: boolean; [META]?: { source: ExclusionSource; at: string };
  extra?: { [STN_MEM_OMIT_KEY]?: boolean } };

export function isStarMemExcluded(m?: Message) {
  return m?.[STN_MEM_OMIT_KEY] === true || m?.extra?.[STN_MEM_OMIT_KEY] === true;
}

export function markStarMemExclusion(m: Message, excluded: boolean, source: ExclusionSource, at: string) {
  if (isStarMemExcluded(m) === excluded) return false;
  if (excluded) {
    m[STN_MEM_OMIT_KEY] = true;
    m[META] = { source, at };
  } else {
    delete m[STN_MEM_OMIT_KEY];
    delete m[META];
    if (m.extra && typeof m.extra === 'object') delete m.extra[STN_MEM_OMIT_KEY];
  }
  return true;
}

export function describeExclusions(chat: readonly Message[]) {
  const floors: number[] = [];
  const groups = new Map<string, { source: string; at: string; floors: number[] }>();
  chat.forEach((m, i) => {
    if (!isStarMemExcluded(m)) return;
    floors.push(i);
    const meta = m[META];
    const known = meta && Object.hasOwn(exclusionSources, meta.source) &&
      typeof meta.at === 'string' && Number.isFinite(Date.parse(meta.at));
    const source = known ? exclusionSources[meta.source] : '历史标记';
    const at = known ? meta.at : '';
    const key = source + at;
    const group = groups.get(key) ?? { source, at, floors: [] };
    group.floors.push(i);
    groups.set(key, group);
  });
  return { floors, groups: [...groups.values()].sort((a,b) => b.at.localeCompare(a.at)) };
}

/** 仅用于来源列表展示。编辑框保留可直接修改并回读的楼号。 */
export function describeExcludedRange(floors: readonly number[]) {
  if (floors.length >= 3 && floors.every((n,i) => n === floors[0]! + i * 2)) {
    return '#' + floors[0] + ' 至 #' + floors.at(-1) + (floors[0]! % 2 ? '（奇数楼）' : '（偶数楼）');
  }
  return formatExcludedFloors(floors);
}

export function formatExcludedFloors(floors: readonly number[]) {
  const parts: string[] = [];
  for (let i = 0; i < floors.length; i++) {
    const start = floors[i]!;
    while (floors[i + 1] === floors[i]! + 1) i++;
    parts.push(floors[i] === start ? String(start) : start + '-' + floors[i]);
  }
  return parts.join(', ');
}

/** 校验整份草稿再应用，避免截断范围或将错误输入当作清空操作。 */
export function parseExcludedFloors(raw: string, maxFloor: number) {
  if (!raw.trim()) return [];
  const parts = raw.trim().replace(/\s*[-–—~～至到]\s*/g, '-').split(/[,，、\s]+/).filter(Boolean);
  if (!parts.length) return null;
  const floors = new Set<number>();
  for (const part of parts) {
    const match = /^#?(\d+)(?:-#?(\d+))?$/.exec(part);
    if (!match) return null;
    const a = Number(match[1]), b = Number(match[2] ?? match[1]);
    if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b) || Math.max(a,b) > maxFloor) return null;
    for (let n = Math.min(a,b); n <= Math.max(a,b); n++) floors.add(n);
  }
  return [...floors].sort((a,b) => a-b);
}
