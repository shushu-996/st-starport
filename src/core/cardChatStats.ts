export interface CardChatStats {
  sent: number;
  replies: number;
  total: number;
  first: number | null;
}

function count(value: unknown): number | null {
  if (typeof value !== 'number' && !(typeof value === 'string' && /^\d+$/.test(value))) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 0 ? n : null;
}

/** 与酒馆角色统计一致，扣掉左右滑出的候选回复。缺失统计与已知的零条分开。 */
export function readCardStats(raw: unknown, now = Date.now()): Map<string, CardChatStats> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || 'error' in raw) throw Error('无法读取角色统计');
  const result = new Map<string, CardChatStats>();
  for (const [avatar, item] of Object.entries(raw)) {
    if (!item || typeof item !== 'object') continue;
    const sent = count(item.user_msg_count);
    const other = count(item.non_user_msg_count);
    const swipes = count(item.total_swipe_count ?? 0);
    if (sent === null || other === null || swipes === null) continue;
    const replies = Math.max(0, other - swipes);
    const time = count(item.date_first_chat);
    const first = time && time <= now ? time : null;
    result.set(avatar, { sent, replies, total: sent + replies, first });
  }
  return result;
}

/** 按本地日历计日，首次聊天当天算第 1 天，不受夏令时和聊天时刻影响。 */
export function daysSinceFirstChat(first: number, now = Date.now()): number {
  const day = (t: number) => {
    const d = new Date(t);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  };
  return (day(now) - day(first)) / 86400000 + 1;
}

export function readChatFloors(raw: unknown) {
  if (!Array.isArray(raw)) throw Error('无法读取对话列表');
  return raw.flatMap(item => {
    if (typeof item?.file_name !== 'string' || !item.file_name) return [];
    return [{
      id: item.file_name.replace(/\.jsonl$/i, '') as string,
      floors: count(item.chat_items),
      last: item.last_mes as unknown,
    }];
  });
}
