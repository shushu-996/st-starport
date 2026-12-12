import { expect, it } from 'vitest';
import { rememberStyle, shortList } from './styleShortcuts';

const styles = 'abcdefgh'.split('').map(id => ({id}));
const rank = (favorites: string[], recent: string[]) =>
  shortList(styles, { favorites, recent }).map(p => p.id).join('');

it('pins favorites before unique recent choices, with six shortcuts at most', () => {
  expect(rank(['g','c'], ['d','c','a','b','h','e'])).toBe('gcdabh');
  expect(rank('abcdefgh'.split(''), ['h'])).toBe('abcdef');
});

it('ignores unavailable styles and falls back to visible recommendations', () => {
  expect(rank([], [])).toBe('abcdef');
  expect(rank(['deleted'], ['other-backend'])).toBe('abcdef');
  expect(rank(['deleted'], ['a','b'])).toBe('ab');
});

it('moves a reused style to the front without mutating the old list', () => {
  const recent = ['a','b','c'];
  expect(rememberStyle(recent,'b')).toEqual(['b','a','c']);
  expect(recent).toEqual(['a','b','c']);
});
