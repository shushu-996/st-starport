import { describe, expect, it } from 'vitest';
import { matchesPlaceholder } from './portraitPlaceholder';

describe('default portrait recognition', () => {
  const ref = new Uint8ClampedArray(20 * 30 * 4).fill(105);
  it('accepts mild compression noise', () => {
    expect(matchesPlaceholder(ref, ref)).toBe(true);
    expect(matchesPlaceholder(ref.map((v,i) => v + i % 7 - 3),ref)).toBe(true);
  });
  it('rejects different shapes, palettes and incomplete data', () => {
    const other = ref.slice();
    other[17] = 5;
    expect(matchesPlaceholder(other, ref)).toBe(false);
    expect(matchesPlaceholder(ref.map(v => v + 7),ref)).toBe(false);
    expect(matchesPlaceholder(ref.slice(5), ref)).toBe(false);
    expect(matchesPlaceholder(new Uint8ClampedArray(), new Uint8ClampedArray())).toBe(false);
  });
});
