import { expect, it } from 'vitest';
import { countChatLines, companionDays, readChatFloors } from './cardChatStats';

const card = { name: '同名', avatar: '角色1.png', lastChat: 9000, chatSize: 65536 };

it('按本地自然日计算陪伴天数，跨年过零点即进入第二天', () => {
  const start = new Date(2025, 11, 31, 23, 59).getTime();
  for (const invalid of [0, NaN, start + 1]) expect(companionDays(invalid, start)).toBeNull();
  expect(companionDays(start, start)).toBe(1);
  expect(companionDays(start, new Date(2026, 0, 1).getTime())).toBe(2);
});

it('保留每个存档的楼数和日期，不保留正文，不把未知楼数当作零', () => {
  expect(readChatFloors([
    { file_name: '主线.jsonl', chat_items: 159, last_mes: '2026-12-15', mes: '正文' },
    { file_name: '分支.jsonl', chat_items: 0 }, { file_id: '旧存档' },
  ], card)).toEqual([
    { id: '主线', floors: 159, last: '2026-12-15' },
    { id: '分支', floors: 0, last: undefined },
    { id: '旧存档', floors: null, last: undefined },
  ]);
  expect(readChatFloors({ a: { file_name: 'a.jsonl', chat_items: '7' } }, card)[0].floors).toBe(7);
  expect(() => readChatFloors({ error: true }, card)).toThrow();
  expect(readChatFloors({ error: true }, { ...card, lastChat: 0, chatSize: 0 })).toEqual([]);
  expect(() => readChatFloors([{}, { file_name: 'a' }], card)).toThrow();
});

it('补算楼数时忽略重抽与文件头，保留系统消息', () => {
  const chat = [{ user_name: 'A' }, { mes: '开场', is_user: false, swipes: ['开场', '候选'] },
    { mes: '嗯', is_user: true, send_date: 200 }, { mes: '嗯', is_user: true, send_date: 150 },
    { mes: '系统', is_system: true }];
  for (const raw of [chat, { chat }, { messages: chat.slice(1) }]) {
    expect(countChatLines(raw)).toBe(4);
  }
  expect(() => countChatLines({})).toThrow();
});
