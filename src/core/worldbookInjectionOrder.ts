type Entry = { position: number; depth: number; role: number; order: number; outletName?: string };
type Slot = { identifier: string; enabled?: boolean };
type Note = { position?: number; depth?: number; role?: number };

const positions = ['worldInfoBefore', 'worldInfoAfter', 'main', 'main', 'chatHistory', 'dialogueExamples', 'dialogueExamples'];

// 预览所有条目假设触发时的位置，不运行宏、不计算触发或预算，也不重写 displayIndex。
export function previewWorldbookOrder<T extends Entry>(items: T[], slots: Slot[], note: Note = {}) {
  const active = new Map(slots.flatMap((s, i) => s.enabled === false ? [] : [[s.identifier, i] as const]));
  const ranked = items.map(item => {
    const pos = item.position;
    const isNote = pos === 2 || pos === 3;
    const inChat = pos === 4 || (isNote && note.position === 1);
    const slot = active.get(inChat ? 'chatHistory' : positions[pos]);
    const hint = pos === 7 ? '随宏插入'
      : isNote && ![0, 1, 2].includes(note.position ?? -1) ? '位置待定'
      : slot === undefined ? '位置未启用' : '';
    const depth = inChat ? (isNote ? note.depth ?? 4 : item.depth) : 0;
    const role = inChat ? (isNote ? note.role ?? 0 : item.role) : 0;
    // 酒馆把同深度消息按 system、user、assistant 插入倒序聊天，最后整体反转。
    // 示例前再次从头插入，锚点按 Order 降序拼接。其余同组按升序。
    return {
      item, hint, slot: hint ? slots.length + pos : slot!, depth, role,
      group: pos === 7 ? item.outletName ?? '' : '',
      order: pos === 5 || pos === 7 ? -item.order : item.order,
    };
  });
  return ranked.sort((a, b) => a.slot - b.slot || b.depth - a.depth || b.role - a.role
    || a.item.position - b.item.position || a.group.localeCompare(b.group) || a.order - b.order)
    .map(({ item, hint }) => ({ ...item, placementHint: hint }));
}
