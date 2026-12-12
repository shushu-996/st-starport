import { isStoryChatMessage, summarizeFloorPreviewText } from '../../core/illust';

type Message = { mes?: string; is_user?: boolean; name?: string } | null | undefined;
export type DrawFloor = { id: number; name: string; isUser: boolean; text: string };

/** 保留真实消息下标，包括玩家与 /hide 隐藏的剧情；过滤与搜索都不重新编号。 */
export function latestDrawFloor(chat: Message[]) {
  let fallback = -1;
  for (let i = chat.length - 1; i >= 0; i--) {
    if (!isStoryChatMessage(chat[i])) continue;
    if (!chat[i]?.is_user) return i;
    if (fallback < 0) fallback = i;
  }
  return fallback;
}

export function drawFloors(chat: Message[], extraTags?: string[]): DrawFloor[] {
  const floors: DrawFloor[] = [];
  for (let i = chat.length - 1; i >= 0; i--) {
    const message = chat[i];
    if (!message || !isStoryChatMessage(message)) continue;
    floors.push({
      id: i,
      name: String(message.name ?? ''),
      isUser: !!message.is_user,
      text: summarizeFloorPreviewText(String(message.mes), extraTags, Number.MAX_SAFE_INTEGER),
    });
  }
  return floors;
}

export function searchDrawFloors(floors: DrawFloor[], query: string): DrawFloor[] {
  const term = query.normalize('NFKC').trim().toLowerCase();
  if (!term) return floors;
  const num = term.match(/^(?:第\s*)?#?\s*(\d+)\s*楼?$/);
  if (num) return floors.filter(floor => floor.id === Number(num[1]));
  return floors.filter(floor =>
    (floor.isUser ? '玩家' : '角色').includes(term) ||
    floor.name.toLowerCase().includes(term) || floor.text.toLowerCase().includes(term));
}

/** 长楼层仅渲染命中附近的一小段，避免把成篇正文塞进每个可聚焦按钮。 */
export function drawFloorExcerpt(text: string, query: string): string {
  const needle = query.trim().toLowerCase();
  const match = needle ? text.toLowerCase().indexOf(needle) : 0;
  const from = Math.max(0, match - 6);
  return (from ? '…' : '') + text.slice(from, from + 90) + (text.length > from + 90 ? '…' : '');
}
