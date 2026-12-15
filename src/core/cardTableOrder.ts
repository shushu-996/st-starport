/** ST / Luker 的原生导入器会重写 create_date。date_added 可能来自文件 ctime，
 * 不能拿它、上次聊天时间或卡作者的 creation_date 补缺。 */
export function cardAddedAt(card: { create_date?: unknown; date_added?: unknown }): number {
  const raw = card.create_date;
  const value = typeof raw === 'string' ? raw.trim() : raw;
  let time = 0;
  if (typeof value === 'number' || (typeof value === 'string' && /^\d{10,13}$/.test(value))) {
    const n = Number(value);
    time = n < 1e11 ? n * 1000 : n;
  } else if (typeof value === 'string' && /^\d{4}-\d\d-\d\d(?:T| |$)/.test(value)) {
    time = Date.parse(value);
  }
  if (!Number.isFinite(time) || time <= 0 || time > 8.64e15) return 0;
  // ST 读取缺日期的旧卡时会用 Math.round(ctimeMs) 临时生成 ISO 时间。
  if (typeof value === 'string' && time === Math.round(Number(card.date_added))
    && value === new Date(time).toISOString()) return 0;
  return time;
}

export type CardTableSort = 'custom' | 'recent' | 'most' | 'newest' | 'oldest' | 'name';
interface OrderRow {
  name: string;
  isCurrent: boolean;
  has: boolean;
  lastChat: number;
  addedAt: number;
  stats?: { total?: number } | null;
}

/** 消息榜按真实次序显示当前角色。其余排序保留正在聊天的角色置顶。 */
export function orderCardRows<T extends OrderRow>(rows: readonly T[], sort: CardTableSort, compareName: (a: string, b: string) => number): T[] {
  return [...rows].sort((a, b) => {
    if (sort === 'most') {
      return (b.stats?.total ?? -1) - (a.stats?.total ?? -1) || b.lastChat - a.lastChat || compareName(a.name, b.name);
    }
    if (a.isCurrent !== b.isCurrent) return a.isCurrent ? -1 : 1;
    let delta = 0;
    if (sort === 'recent') delta = b.lastChat - a.lastChat;
    if (sort === 'custom') delta = Number(b.has) - Number(a.has);
    if (sort === 'newest' || sort === 'oldest') {
      if (!a.addedAt || !b.addedAt) delta = Number(!!b.addedAt) - Number(!!a.addedAt);
      else delta = sort === 'newest' ? b.addedAt - a.addedAt : a.addedAt - b.addedAt;
    }
    return delta || compareName(a.name, b.name);
  });
}
