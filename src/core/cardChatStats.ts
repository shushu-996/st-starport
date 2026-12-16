export interface ScanCard {
  avatar: string;
  name: string;
  lastChat: number;
  chatSize?: number;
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

/** 按本地自然日计日，添加当天算第 1 天。 */
export function companionDays(addedAt: number, now = Date.now()): number | null {
  if (!Number.isFinite(addedAt) || addedAt <= 0 || addedAt > now) return null;
  const day = (t: number) => {
    const d = new Date(t);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  };
  return (day(now) - day(addedAt)) / 86400000 + 1;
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

/** 旧版宿主缺少楼数时只计楼层，跳过存档头。 */
export function countChatLines(raw: unknown): number {
  const lines = Array.isArray(raw) ? raw : raw && typeof raw === 'object'
    ? ('messages' in raw ? raw.messages : 'chat' in raw ? raw.chat : null) : null;
  if (!Array.isArray(lines) || !lines.length) throw Error('无法读取存档');
  let total = 0;
  for (const [i, line] of lines.entries()) {
    if (!line || typeof line !== 'object') throw Error('存档格式未知');
    if (i === 0 && !('mes' in line) && ('chat_metadata' in line || 'user_name' in line || 'character_name' in line)) continue;
    if (!('mes' in line)) throw Error('缺少消息');
    total++;
  }
  return total;
}
