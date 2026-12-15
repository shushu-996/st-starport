import { expect, it } from 'vitest';
import { daysSinceFirstChat, readCardStats, readChatFloors } from './cardChatStats';

it('合并双方消息，扣除重抽，跳过元数据、缺少计数和非法计数', () => {
  const stats = readCardStats({
    timestamp: 1700000000000,
    'a.png': { user_msg_count: 7, non_user_msg_count: 11, total_swipe_count: 3, date_first_chat: 1700000000000 },
    'b.png': { user_msg_count: '0', non_user_msg_count: 0, date_first_chat: Date.UTC(9999, 11, 31) },
    'c.png': { user_msg_count: -1, non_user_msg_count: 2 },
    'd.png': { chat_size: 20000000 },
    'e.png': { user_msg_count: 3, non_user_msg_count: 1, total_swipe_count: 8, date_first_chat: 0 },
  }, 1750000000000);
  expect([...stats.entries()]).toEqual([
    ['a.png', { sent: 7, replies: 8, total: 15, first: 1700000000000 }],
    ['b.png', { sent: 0, replies: 0, total: 0, first: null }],
    ['e.png', { sent: 3, replies: 0, total: 3, first: null }],
  ]);
  expect(() => readCardStats({ error: true })).toThrow();
  expect(() => readCardStats([])).toThrow();
});

it('按本地自然日计算相识天数，跨年过零点即进入第二天', () => {
  const start = new Date(2025, 11, 31, 23, 59).getTime();
  expect(daysSinceFirstChat(start, start)).toBe(1);
  expect(daysSinceFirstChat(start, new Date(2026, 0, 1).getTime())).toBe(2);
});

it('保留每个存档的楼数和日期，不保留正文，不把未知楼数当作零', () => {
  expect(readChatFloors([
    { file_name: '主线.jsonl', chat_items: 42, last_mes: '2026-12-15', mes: '正文' },
    { file_name: '分支.jsonl', chat_items: 0 }, { file_name: '旧存档' }, null, {},
  ])).toEqual([
    { id: '主线', floors: 42, last: '2026-12-15' },
    { id: '分支', floors: 0, last: undefined },
    { id: '旧存档', floors: null, last: undefined },
  ]);
  expect(() => readChatFloors({ error: true })).toThrow();
});
