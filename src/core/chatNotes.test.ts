import { describe, expect, it } from 'vitest';
import {
  isChatNoteEmpty,
  makeChatNoteKey,
  normalizeChatId,
  relinkCharacterChatNotes,
  relinkRenamedChatNote,
  sanitizeChatAlias,
} from './chatNotes';

describe('chatNotes', () => {
  it('normalizes .jsonl suffix and builds character/group save keys', () => {
    expect(normalizeChatId('霁川 - 2026-12-07@20h00m.jsonl')).toBe('霁川 - 2026-12-07@20h00m');
    expect(makeChatNoteKey({ avatar: 'jichuan.png', chatId: 'save-1.jsonl' })).toBe('char:jichuan.png::save-1');
    expect(makeChatNoteKey({ group: 'g123', avatar: 'ignored.png', chatId: 'save-2' })).toBe('group:g123::save-2');
    expect(makeChatNoteKey({ avatar: '', chatId: 'save-3' })).toBe('');
  });

  it('sanitizes aliases and detects empty notes', () => {
    expect(sanitizeChatAlias('  婚后线\n· 第一章  ')).toBe('婚后线 · 第一章');
    expect(isChatNoteEmpty({ alias: '   ', pinned: false })).toBe(true);
    expect(isChatNoteEmpty({ alias: '主线', pinned: false })).toBe(false);
    expect(isChatNoteEmpty({ alias: '', pinned: true })).toBe(false);
  });

  it('relinks notes when character avatar or chat filename is renamed', () => {
    const initial = {
      'char:old.png::chatA': { alias: '主线A', pinned: true, updatedAt: '2026-12-01T00:00:00.000Z' },
      'char:other.png::chatB': { alias: '支线B', updatedAt: '2026-12-01T00:00:00.000Z' },
    };
    const rChar = relinkCharacterChatNotes(initial, 'old.png', 'new.png');
    expect(rChar.next['char:new.png::chatA']?.alias).toBe('主线A');
    expect(rChar.next['char:old.png::chatA']).toBeUndefined();
    expect(rChar.next['char:other.png::chatB']?.alias).toBe('支线B');

    const rChat = relinkRenamedChatNote(rChar.next, { avatar: 'new.png' }, 'chatA.jsonl', 'chatA_renamed');
    expect(rChat.moved).toBe(true);
    expect(rChat.next['char:new.png::chatA_renamed']?.pinned).toBe(true);
    expect(rChat.next['char:new.png::chatA']).toBeUndefined();
  });
});
