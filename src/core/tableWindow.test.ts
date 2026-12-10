import { describe, expect, it } from 'vitest';
import { rowAnchorShift, rowAt, rowOffsets, tableWindow } from './tableWindow';

describe('character table window', () => {
  it('selects only visible and near rows, including at the end of 204 cards', () => {
    const keys = Array.from({ length: 204 }, (_, i) => String(i));
    const offsets = rowOffsets(keys, new Map(), 60);
    expect(tableWindow(offsets, 0, 420)).toEqual({ start: 0, end: 11, top: 0, bottom: 11580 });
    const end = tableWindow(offsets, 11820, 420);
    expect(end.end).toBe(204);
    expect(end.bottom).toBe(0);
    expect(end.end - end.start).toBeLessThan(14);
  });
  it('keeps exact offsets after measurements and compensates changes above the current row', () => {
    const keys = ['a', 'b', 'c', 'd'];
    const oldLayout = rowOffsets(keys, new Map(), 60);
    const changed = rowOffsets(keys, new Map([['a', 100], ['c', 92]]), 60);
    expect(changed).toEqual([0, 100, 160, 252, 312]);
    expect(rowAt(oldLayout, 121)).toBe(2);
    expect(rowAnchorShift(oldLayout, changed, 121)).toBe(40);
    expect(rowAnchorShift(oldLayout, changed, 10)).toBe(0);
  });
  it('handles empty results and clamps offsets after filtering', () => {
    expect(tableWindow([0], 900, 400)).toEqual({ start: 0, end: 0, top: 0, bottom: 0 });
    expect(tableWindow([0, 53], 900, 400)).toEqual({ start: 0, end: 1, top: 0, bottom: 0 });
  });
});
