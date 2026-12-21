import { expect, it } from 'vitest';
import { characterIndex, characterByAvatar, invalidateCharacterIndex } from './characterIndex';

it('uses current id first and verifies cached indices after reorder, removal and replacement', () => {
  let other = 0;
  const a = { get avatar() { other++; return 'a.png'; }, name: '同名' };
  const b = { avatar: 'b.png', name: '同名' };
  const c = { characters: [a,b], characterId: '1' };
  expect(characterByAvatar(c,'b.png')).toBe(b);
  expect(other).toBe(0);
  expect(characterIndex(c,'a.png')).toBe(0);
  c.characters.reverse();
  c.characterId = '0';
  expect(characterByAvatar(c,'a.png')).toBe(a);
  c.characters[1] = {avatar:'c.png',name:'同名'};
  expect(characterByAvatar(c,'a.png')).toBeUndefined();
  expect(characterIndex(c,'c.png')).toBe(1);
  c.characters.pop();
  expect(characterIndex(c,'c.png')).toBe(-1);
  invalidateCharacterIndex();
  expect(characterByAvatar(c,'b.png')).toBe(b);
});
