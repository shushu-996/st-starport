import { describe, expect, it, vi } from 'vitest';
import { readThemeOrder, sortThemeGroup, themeImportTime, type ThemeOrder } from './themeOrder';

describe('third-party theme view order', () => {
  const names = ['legacy B', 'latest', 'old', 'legacy A', 'same', 'middle'];
  const times = new Map([['latest', 40], ['old', 10], ['middle', 20], ['same', 10]]);
  const view = (order: ThemeOrder, list = names) =>
    sortThemeGroup(list, order, (a, b) => a.localeCompare(b), (name) => times.get(name));
  it('orders a group chronologically while retaining manual order on ties and unknown dates', () => {
    expect(view('oldest')).toEqual(['old', 'same', 'middle', 'latest', 'legacy B', 'legacy A']);
    expect(view('newest')).toEqual(['latest', 'middle', 'old', 'same', 'legacy B', 'legacy A']);
    expect(view('custom')).toBe(names);
    expect(names[0]).toBe('legacy B');
  });
  it('keeps alphabetical and partial search results independent without injecting items', () => {
    expect(view('name', ['middle', 'latest'])).toEqual(['latest', 'middle']);
    expect(view('oldest', ['legacy B', 'legacy A'])).toEqual(['legacy B', 'legacy A']);
    expect(view('newest', [])).toEqual([]);
  });
  it('does not use invalid or inferred dates', () => {
    for (const v of [null, 0, -1, 1.2, NaN, Infinity, 'today', undefined]) expect(themeImportTime(v)).toBeUndefined();
  });
  it('reads sort preferences safely even with damaged or unavailable storage', () => {
    try {
      vi.stubGlobal('localStorage', { getItem: () => 'oldest' });
      expect(readThemeOrder()).toBe('oldest');
      vi.stubGlobal('localStorage', { getItem: () => 'other' });
      expect(readThemeOrder()).toBe('custom');
      vi.stubGlobal('localStorage', { getItem: () => { throw Error('unavailable'); } });
      expect(readThemeOrder()).toBe('custom');
    } finally { vi.unstubAllGlobals(); }
  });
});
