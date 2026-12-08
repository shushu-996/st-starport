/**
 * 聊天存档中文备注别名与分支置顶纯逻辑：
 * - 不修改酒馆底层 `.jsonl` 存档文件名，100% 零坏档风险；
 * - 支持按「角色卡或群聊 + 存档 ID」记录中文备注别名与分支置顶状态；
 * - 支持酒馆重命名角色卡或重命名底层存档文件时平滑迁移键值。
 */

export interface ChatSaveTarget {
  avatar?: string;
  group?: string;
  chatId: string;
}

export interface ChatSaveNote {
  alias?: string;
  pinned?: boolean;
  updatedAt: string;
}

export function normalizeChatId(raw: string): string {
  return String(raw ?? '')
    .trim()
    .replace(/\.jsonl$/i, '')
    .trim();
}

export function sanitizeChatAlias(raw: string): string {
  return String(raw ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 48);
}

export function makeChatNoteKey(target: ChatSaveTarget): string {
  const cid = normalizeChatId(target.chatId);
  if (!cid) return '';
  const grp = String(target.group ?? '').trim();
  if (grp) return `group:${grp}::${cid}`;
  const av = String(target.avatar ?? '').trim();
  if (!av) return '';
  return `char:${av}::${cid}`;
}

export function isChatNoteEmpty(note?: Partial<ChatSaveNote> | null): boolean {
  if (!note) return true;
  return !sanitizeChatAlias(note.alias ?? '') && !note.pinned;
}

export function relinkCharacterChatNotes(
  notes: Record<string, ChatSaveNote>,
  oldAvatar: string,
  newAvatar: string,
): { next: Record<string, ChatSaveNote>; movedKeys: string[]; removedKeys: string[] } {
  const oldPrefix = `char:${String(oldAvatar ?? '').trim()}::`;
  const newPrefix = `char:${String(newAvatar ?? '').trim()}::`;
  if (!oldAvatar.trim() || !newAvatar.trim() || oldPrefix === newPrefix) {
    return { next: notes, movedKeys: [], removedKeys: [] };
  }
  const next: Record<string, ChatSaveNote> = {};
  const movedKeys: string[] = [];
  const removedKeys: string[] = [];
  for (const [k, v] of Object.entries(notes)) {
    if (k.startsWith(oldPrefix)) {
      const nk = newPrefix + k.slice(oldPrefix.length);
      next[nk] = { ...v, updatedAt: new Date().toISOString() };
      movedKeys.push(nk);
      removedKeys.push(k);
    } else {
      next[k] = v;
    }
  }
  return { next, movedKeys, removedKeys };
}

export function relinkRenamedChatNote(
  notes: Record<string, ChatSaveNote>,
  owner: { avatar?: string; group?: string },
  oldChatId: string,
  newChatId: string,
): { next: Record<string, ChatSaveNote>; oldKey: string; newKey: string; moved: boolean } {
  const oldKey = makeChatNoteKey({ ...owner, chatId: oldChatId });
  const newKey = makeChatNoteKey({ ...owner, chatId: newChatId });
  if (!oldKey || !newKey || oldKey === newKey || !notes[oldKey]) {
    return { next: notes, oldKey, newKey, moved: false };
  }
  const next = { ...notes };
  next[newKey] = { ...next[oldKey], updatedAt: new Date().toISOString() };
  delete next[oldKey];
  return { next, oldKey, newKey, moved: true };
}
