import { expect, it } from 'vitest';
import { cardAddedAt, orderCardRows, type CardTableSort } from './cardTableOrder';

it('uses the native import/create timestamp (ISO, seconds and milliseconds)', () => {
  const t = Date.UTC(2025, 4, 1);
  for (const create_date of [new Date(t).toISOString(), t, t / 1000, String(t)]) {
    expect(cardAddedAt({ create_date, date_added: t + 10000 })).toBe(t);
  }
});

it('does not treat file metadata, invalid dates or ST’s synthesized ISO fallback as imports', () => {
  const date_added = 1720000000000.7;
  for (const create_date of [undefined, null, '', 'bad', 0, Infinity, new Date(Math.round(date_added)).toISOString()]) {
    expect(cardAddedAt({ create_date, date_added })).toBe(0);
  }
});

const rows = ['C', 'B', 'A', 'D', 'E'].map((name, index) => ({
  name, isCurrent: name === 'D', has: name === 'C',
  lastChat: [100, 300, 200, 0, 400][index], addedAt: [20, 20, 10, 0, 0][index],
}));
const names = (sort: CardTableSort) => orderCardRows(rows, sort, (a, b) => a.localeCompare(b)).map(r => r.name).join('');

it('pins current, breaks ties by name and leaves undated cards last in both directions', () => {
  expect(names('oldest')).toBe('DABCE');
  expect(names('newest')).toBe('DBCAE');
  expect(rows.map(r => r.name).join('')).toBe('CBADE');
});

it('preserves dedicated settings, last chat and name modes', () => {
  expect(names('custom')).toBe('DCABE');
  expect(names('recent')).toBe('DEBAC');
  expect(names('name')).toBe('DABCE');
});

it('按双方消息数降序，不置顶正在聊的角色，同数按最近聊天，缺失排在零条之后', () => {
  const input = rows.map((r, i) => ({ ...r, stats: i === 4 ? null : { total: [85, 30, 30, 0][i] } }));
  const ranked = orderCardRows(input, 'most', (a, b) => a.localeCompare(b));
  expect(ranked.map(r => r.name)).toEqual(['C', 'B', 'A', 'D', 'E']);
  expect(input.map(r => r.name).join('')).toBe('CBADE');
});
