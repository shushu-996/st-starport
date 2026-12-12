/**
 * 存档中文备注别名与分支置顶状态读写层：
 * - 自动同步到 `extensionSettings.starmap_tools.chatNotes` 与 `/user/files/starmap-tools.json`；
 * - 顶栏存档胶囊、左栏最近对话与酒馆存档列表 (`#select_chat_div`) 共用同一份信号联动刷新。
 */
import { signal } from '@preact/signals';
import {
  isChatNoteEmpty,
  makeChatNoteKey,
  relinkCharacterChatNotes,
  relinkRenamedChatNote,
  sanitizeChatAlias,
  type ChatSaveNote,
  type ChatSaveTarget,
} from '../core/chatNotes';
import { askText, ctx, currentCharacter, saveSettings, settings, toast } from '../st/st';
import { markDeleted } from '../st/store';

export const chatNotesTick = signal(0);

function notesMap(): Record<string, ChatSaveNote> {
  const s = settings();
  s.chatNotes ??= {};
  return s.chatNotes;
}

export function currentChatOwnerTarget(chatId?: string): ChatSaveTarget {
  const c = ctx();
  const group = String(c.groupId ?? '');
  const avatar = group ? '' : String(currentCharacter()?.avatar ?? '');
  return {
    avatar,
    group,
    chatId: chatId ?? String(c.getCurrentChatId?.() ?? ''),
  };
}

export function getChatSaveNote(target: ChatSaveTarget, notes?: Record<string, ChatSaveNote>): ChatSaveNote | undefined {
  void chatNotesTick.value;
  const key = makeChatNoteKey(target);
  if (!key) return undefined;
  return (notes ?? notesMap())[key];
}

export function getChatAlias(target: ChatSaveTarget, notes?: Record<string, ChatSaveNote>): string {
  const note = getChatSaveNote(target, notes);
  return sanitizeChatAlias(note?.alias ?? '');
}

export function isChatBranchPinned(target: ChatSaveTarget): boolean {
  return Boolean(getChatSaveNote(target)?.pinned);
}

export function setChatAlias(target: ChatSaveTarget, rawAlias: string): string {
  const key = makeChatNoteKey(target);
  if (!key) return '';
  const map = notesMap();
  const alias = sanitizeChatAlias(rawAlias);
  const prev = map[key];
  const next: ChatSaveNote = {
    ...(prev ?? {}),
    ...(alias ? { alias } : {}),
    updatedAt: new Date().toISOString(),
  };
  if (!alias) delete next.alias;

  if (isChatNoteEmpty(next)) {
    if (key in map) {
      delete map[key];
      markDeleted('chatNotes', key);
    }
  } else {
    map[key] = next;
  }
  saveSettings();
  chatNotesTick.value++;
  return alias;
}

export function toggleChatBranchPinned(target: ChatSaveTarget, force?: boolean): boolean {
  const key = makeChatNoteKey(target);
  if (!key) return false;
  const map = notesMap();
  const prev = map[key];
  const pinned = force ?? !prev?.pinned;
  const next: ChatSaveNote = {
    ...(prev ?? {}),
    ...(pinned ? { pinned: true } : {}),
    updatedAt: new Date().toISOString(),
  };
  if (!pinned) delete next.pinned;

  if (isChatNoteEmpty(next)) {
    if (key in map) {
      delete map[key];
      markDeleted('chatNotes', key);
    }
  } else {
    map[key] = next;
  }
  saveSettings();
  chatNotesTick.value++;
  return pinned;
}

export async function promptEditChatAlias(
  target: ChatSaveTarget,
  fallbackDisplay?: string,
): Promise<string | null> {
  const cur = getChatAlias(target);
  const hintName = fallbackDisplay ? `（${fallbackDisplay}）` : '';
  const input = await askText(
    `设置存档中文备注名${hintName} — 留空可清除，不改底层文件名`,
    cur,
    '保存备注',
  );
  if (input === null) return null;
  const saved = setChatAlias(target, input);
  if (saved) {
    toast('success', `已将存档备注为「${saved}」`);
  } else if (cur) {
    toast('info', '已清除存档备注名，恢复原名显示');
  }
  return saved;
}

let watchInstalled = false;

export function installChatNotesWatch(): void {
  if (watchInstalled) return;
  const c = ctx();
  if (!c?.eventSource || !c?.eventTypes) return;
  watchInstalled = true;

  if (c.eventTypes.CHARACTER_RENAMED) {
    c.eventSource.on(c.eventTypes.CHARACTER_RENAMED, (oldAvatar: unknown, newAvatar: unknown) => {
      if (typeof oldAvatar !== 'string' || typeof newAvatar !== 'string' || !oldAvatar || oldAvatar === newAvatar) return;
      const map = notesMap();
      const res = relinkCharacterChatNotes(map, oldAvatar, newAvatar);
      if (!res.removedKeys.length) return;
      settings().chatNotes = res.next;
      for (const rk of res.removedKeys) markDeleted('chatNotes', rk);
      saveSettings();
      chatNotesTick.value++;
    });
  }

  if (c.eventTypes.CHAT_RENAMED) {
    c.eventSource.on(c.eventTypes.CHAT_RENAMED, (newNameOrPayload: unknown, maybeNewName?: unknown) => {
      // SillyTavern 部分版本只传新档名，部分传 (oldName, newName)
      if (typeof newNameOrPayload === 'string' && typeof maybeNewName === 'string') {
        const owner = currentChatOwnerTarget();
        const res = relinkRenamedChatNote(notesMap(), owner, newNameOrPayload, maybeNewName);
        if (res.moved) {
          settings().chatNotes = res.next;
          markDeleted('chatNotes', res.oldKey);
          saveSettings();
          chatNotesTick.value++;
        }
      }
    });
  }
}
