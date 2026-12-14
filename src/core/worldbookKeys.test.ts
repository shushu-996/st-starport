import { expect, it } from 'vitest';
import { ensureValidWorldbookObject as normalize } from '../bundled/stitcher';
import { splitWorldKeys } from './worldbookKeys';

it('keeps regex delimiters, escapes and commas intact in both key fields', () => {
  const text = String.raw`/雾.{1,3}港/i, 渡船， /a\/[x,y]，b/g, ,海`;
  const expected = ['/雾.{1,3}港/i', '渡船', String.raw`/a\/[x,y]，b/g`, '海'];
  expect(splitWorldKeys(text)).toEqual(expected);
  const e = normalize({ entries: [{ key: text, keysecondary: text }] }).entries[0];
  expect(e.key).toEqual(expected);
  expect(e.keysecondary).toEqual(expected);
  expect(splitWorldKeys(' /未完成, 旧港，月 ')).toEqual(['/未完成', '旧港', '月']);
});

it('round trips native filters and unknown fields after an unrelated edit without aliasing the host', () => {
  const filter = { isExclude: true, names: ['甲'], tags: ['25'] };
  const source = { meta: { v: 1 }, entries: { 8: { uid: 8, characterFilter: filter, other: [42], key: ['/a{1,2}/'] } } };
  const draft = normalize(source);
  draft.entries[8].comment = '新标题';
  expect(normalize(draft)).toMatchObject(source);
  expect(draft.entries[8].characterFilter).not.toBe(filter);
  expect(normalize({ data: { character_book: source }, avatar: 'x' })).not.toHaveProperty('avatar');
});
