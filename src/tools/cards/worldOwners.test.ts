import { afterEach, expect, it } from 'vitest';
import { indexedBookOwners, invalidateExtraBooks, invalidateWorldOwners, refreshCardWorld, worldIndex } from './worldOwners';

afterEach(invalidateWorldOwners);

it('answers repeated lookups without opening unrelated cards again', () => {
  let reads = 0;
  const chars = Array.from({length: 600}, (_, i) => ({
    avatar: i + '.png', name: '卡' + i,
    get data() { reads++; return { extensions: { world: '书' + (i % 5) } }; },
  }));
  const lore = [{ name: '0', extraBooks: ['仅甲'] }, { name: '1', extraBooks: ['仅乙'] }];
  expect(indexedBookOwners(chars, '0.png', lore).get('书0')).toBe('卡5');
  expect(reads).toBe(600);
  for (let n = 0; n < 25; n++) {
    const owners = indexedBookOwners(chars, '0.png', lore, ['仅甲', '仅乙']);
    expect([...owners]).toEqual([['仅乙', '卡1']]);
  }
  expect(reads).toBe(600);
  lore[1].extraBooks[0] = '改名';
  invalidateExtraBooks();
  expect(indexedBookOwners(chars, '0.png', lore).get('改名')).toBe('卡1');
  expect(reads).toBe(600);
});

it('tracks new primary bindings, hydrated cards, removed books and catalogue replacements', () => {
  const ch = {avatar: 'a.png', name: '甲', shallow: true, data: {
    extensions: { world: '原书' }, character_book: {entries: [] as number[]},
  }};
  const chars = [ch];
  expect(indexedBookOwners(chars,'a.png').size).toBe(0);
  expect(worldIndex(chars).embedded.get('a.png')?.key).toBeDefined();
  ch.shallow = false;
  ch.data.extensions.world = '新书';
  ch.data.character_book.entries.push(1);
  refreshCardWorld(ch);
  expect([...indexedBookOwners(chars,'b.png')]).toEqual([['新书','甲']]);
  expect(worldIndex(chars).embedded.get('a.png')?.bound).toBe('新书');
  ch.data.character_book.entries.length = 0;
  refreshCardWorld(ch);
  expect(worldIndex(chars).embedded.size).toBe(0);
  expect(indexedBookOwners([{avatar:'b.png', name:'乙'}],'a.png').size).toBe(0);
  chars.length = 0;
  expect(indexedBookOwners(chars,'b.png').size).toBe(0);
});
