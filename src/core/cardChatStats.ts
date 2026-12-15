export interface ScanCard {
  avatar: string;
  name: string;
  lastChat: number;
  chatSize?: number;
}

export interface ChatCounts {
  sent: number;
  replies: number;
  first: number | null;
  total: number;
}

export interface ChatFloors {
  id: string;
  floors: number | null;
  last: unknown;
}

function count(value: unknown): number | null {
  if (typeof value !== 'number' && !(typeof value === 'string' && /^\d+$/.test(value))) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 0 ? n : null;
}

/** 按本地自然日计日，首次聊天当天算第 1 天。 */
export function daysSinceFirstChat(first: number, now = Date.now()): number {
  const day = (t: number) => {
    const d = new Date(t);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  };
  return (day(now) - day(first)) / 86400000 + 1;
}

/** 兼容按文件名索引的旧版响应。不可辨认的存档不静默丢弃，避免部分楼数进入榜单。 */
export function readChatFloors(raw: unknown, card: ScanCard): ChatFloors[] {
  if (!raw || typeof raw !== 'object') throw Error('无法读取对话列表');
  if ('error' in raw) {
    // ST 对从未创建聊天目录的卡返回 {error:true}，只有角色表也明确为空才视作零。
    if (raw.error === true && Object.keys(raw).length === 1 && card.chatSize === 0 && !card.lastChat) return [];
    throw Error('无法读取对话列表');
  }
  const list = Array.isArray(raw) ? raw : Object.values(raw);
  if (!Array.isArray(raw) && !list.length) throw Error('对话列表格式未知');
  return list.map(item => {
    const file = item?.file_name || item?.file_id;
    if (typeof file !== 'string' || !file) throw Error('缺少存档名');
    return { id: file.replace(/\.jsonl$/i, ''), floors: count(item.chat_items), last: item.last_mes };
  });
}

/** 只计当前楼，重抽候选不另计。系统楼保留在楼数里，不计入任一方发言。 */
export function countChatLines(raw: unknown, parseTime: (v: unknown) => number, now = Date.now()): ChatCounts {
  const lines = Array.isArray(raw) ? raw : raw && typeof raw === 'object'
    ? ('messages' in raw ? raw.messages : 'chat' in raw ? raw.chat : null) : null;
  if (!Array.isArray(lines) || !lines.length) throw Error('无法读取存档');
  let sent = 0, replies = 0, total = 0, first: number | null = null;
  for (const [i, line] of lines.entries()) {
    if (!line || typeof line !== 'object') throw Error('存档格式未知');
    if (i === 0 && !('mes' in line) && ('chat_metadata' in line || 'user_name' in line || 'character_name' in line)) continue;
    if (!('mes' in line)) throw Error('缺少消息');
    total++;
    if (line.is_system) continue;
    if (!line.is_user) { replies++; continue; }
    sent++;
    const time = parseTime(line.send_date);
    if (time > 0 && time <= now && (first === null || time < first)) first = time;
  }
  return { sent, replies, total, first };
}
