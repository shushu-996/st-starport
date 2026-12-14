export type TimelineJumpMode = 'date' | 'chapter' | 'floor';
export interface TimelineJump {
  trunkId: string;
  targetId: string;
  eventId?: string;
  mode: TimelineJumpMode;
  title: string;
  detail: string;
  clock?: string;
  search: string;
  floor: number;
  end: number;
}

export function normalizeTimelineJump(text: string): string {
  return text.normalize('NFKC').toLocaleLowerCase()
    .replace(/(\d{4})[年/.\-](\d+)[月/.\-](\d+)日?/g, (_, y, m, d) => `${y}年${Number(m)}月${Number(d)}日`)
    .replace(/(\d+)[月/.\-](\d+)日?/g, (_, m, d) => `${Number(m)}月${Number(d)}日`)
    .replace(/\s+/g, '');
}

export function findTimelineJumps(entries: readonly TimelineJump[], mode: TimelineJumpMode, query: string) {
  const q = normalizeTimelineJump(query);
  const floorMatch = /^(?:第|#)?(\d+)(?:楼|层)?$/.exec(q);
  if (floorMatch && (mode === 'floor' || /[#第楼层]/.test(q))) {
    const floor = Number(floorMatch[1]);
    const exact = entries.filter(e => e.mode === 'floor' && e.floor === floor);
    const chapters = entries.filter(e => e.mode === 'chapter' && e.floor <= floor && floor <= e.end);
    if (mode === 'chapter' && chapters.length) return { results: chapters, nearest: false };
    if (exact.length) return { results: exact, nearest: false };
    if (chapters.length) return { results: chapters, nearest: false };
    const near = entries.reduce<TimelineJump | undefined>((best, e) =>
      e.mode === 'floor' && (!best || Math.abs(e.floor - floor) < Math.abs(best.floor - floor)) ? e : best, undefined);
    return { results: near ? [near] : [], nearest: !!near };
  }
  return { results: entries.filter(e => e.mode === mode && (!q || e.search.includes(q))), nearest: false };
}

export const TIMELINE_JUMP_PAGE_SIZE = 5;
export function timelineJumpPage<T>(results: readonly T[], requested: number) {
  const total = Math.max(1, Math.ceil(results.length / TIMELINE_JUMP_PAGE_SIZE));
  const page = Math.min(total, Math.max(1, requested));
  const start = (page - 1) * TIMELINE_JUMP_PAGE_SIZE;
  return { page, total, rows: results.slice(start, start + TIMELINE_JUMP_PAGE_SIZE) };
}

/** Ignore vertical scroll, minor finger drift and diagonal gestures. */
export function timelineJumpSwipe(dx: number, dy: number): -1 | 0 | 1 {
  return Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.35 ? (dx < 0 ? 1 : -1) : 0;
}
