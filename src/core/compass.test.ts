import { describe, expect, it } from 'vitest';
import { compassPrefs, defaultItems, moveItem } from './compass';

describe('floating compass preferences', () => {
  it('is opt-in and starts with the seven chat shortcuts', () => {
    expect(compassPrefs()).toEqual({ enabled: false, left: false, y: .7, items: defaultItems });
  });
  it('keeps sparse and empty selections, filters invalid and repeated keys without autofilling', () => {
    expect(compassPrefs({ items: [] }).items).toEqual([]);
    expect(compassPrefs({ items: ['voice', 'card', 'voice', 'unknown' as 'hub'] }).items).toEqual(['voice', 'card']);
    expect(compassPrefs({ items: null as never }).items).toEqual(defaultItems);
  });
  it('bounds corrupt or overscrolled positions', () => {
    expect(compassPrefs({ y: NaN }).y).toBe(.7);
    expect(compassPrefs({ y: -1 }).y).toBe(0);
    expect(compassPrefs({ y: 2 }).y).toBe(1);
  });
  it('reorders drafts without changing stored preferences or losing edge rows', () => {
    const input = compassPrefs().items;
    const next = moveItem(input, 6, 0);
    expect(next[0]).toBe('hub');
    expect(input).toEqual(defaultItems);
    expect(moveItem(next, 0, 6)).toEqual(input);
    expect(moveItem(input, 0, -1)).toBe(input);
    expect(moveItem(input, 6, 7)).toBe(input);
  });
});
