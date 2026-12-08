import { describe, expect, it } from 'vitest';
import {
  collectMemoGroups,
  deriveMemoTitle,
  filterMemos,
  filterQuotes,
  parseNotebookBundle,
  serializeNotebookBundle,
  type MemoItem,
  type QuoteMarkItem,
} from './notebook';

describe('notebook core', () => {
  const memos: MemoItem[] = [
    {
      id: 'm1',
      title: '雪夜重逢小剧场',
      content: '请写一段两人在旧火车站重逢的平行番外。',
      group: '小剧场',
      pinned: false,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: 'm2',
      title: '专属状态栏刷新指令',
      content: '[重新输出完整状态栏]',
      group: '常用指令',
      cardAvatar: 'jichuan.png',
      cardName: '霁川',
      pinned: true,
      createdAt: '2026-12-02T10:00:00.000Z',
      updatedAt: '2026-12-02T10:00:00.000Z',
    },
    {
      id: 'm3',
      title: '另一张卡的专属设定',
      content: '仅对宿敌卡生效',
      group: '剧情灵感',
      cardAvatar: 'other.png',
      cardName: '陆沉',
      createdAt: '2026-12-03T10:00:00.000Z',
      updatedAt: '2026-12-03T10:00:00.000Z',
    },
  ];

  const quotes: QuoteMarkItem[] = [
    {
      id: 'q1',
      text: '风雪停在站台尽头，他把围巾往你颈间又拢了半寸。',
      note: '这一段太会写了',
      charName: '霁川',
      charAvatar: 'jichuan.png',
      chatId: 'save-1',
      floor: 11,
      createdAt: '2026-12-05T12:00:00.000Z',
      updatedAt: '2026-12-05T12:00:00.000Z',
    },
    {
      id: 'q2',
      text: '棋局未终，谁也不许离席。',
      charName: '陆沉',
      floor: 4,
      pinned: true,
      createdAt: '2026-12-04T12:00:00.000Z',
      updatedAt: '2026-12-04T12:00:00.000Z',
    },
  ];

  it('derives fallback titles and collects default + custom groups', () => {
    expect(deriveMemoTitle('', '\n  第一行自动变标题\n第二行')).toBe('第一行自动变标题');
    const groups = collectMemoGroups(memos, ['AU平行世界']);
    expect(groups).toContain('小剧场');
    expect(groups).toContain('AU平行世界');
  });

  it('filters memos by card availability, group, search query, and sorts pinned first', () => {
    const avail = filterMemos(memos, { scope: 'available', currentAvatar: 'jichuan.png' });
    expect(avail.map((m) => m.id)).toEqual(['m2', 'm1']);

    const cardOnly = filterMemos(memos, { scope: 'card-only', currentAvatar: 'jichuan.png' });
    expect(cardOnly.map((m) => m.id)).toEqual(['m2']);

    const searched = filterMemos(memos, { query: '火车站' });
    expect(searched.map((m) => m.id)).toEqual(['m1']);
  });

  it('filters quotes and round-trips JSON export/import cleanly', () => {
    const sorted = filterQuotes(quotes, {});
    expect(sorted.map((q) => q.id)).toEqual(['q2', 'q1']);
    expect(filterQuotes(quotes, { charName: '霁川' }).map((q) => q.id)).toEqual(['q1']);
    expect(filterQuotes(quotes, { query: '太会写了' }).map((q) => q.id)).toEqual(['q1']);

    const json = serializeNotebookBundle(memos, quotes);
    const parsed = parseNotebookBundle(json);
    expect(parsed.memos).toHaveLength(3);
    expect(parsed.quotes).toHaveLength(2);
    expect(parsed.quotes.find((q) => q.id === 'q1')?.note).toBe('这一段太会写了');
  });
});
