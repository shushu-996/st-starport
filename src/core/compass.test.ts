import { describe, expect, it } from 'vitest';
import { compassDrop, compassPrefs, defaultItems, moveItem } from './compass';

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
  it('keeps old docks, restores floating positions, and drops stale x on re-dock', () => {
    const old = compassPrefs({ left: true, y: .8 });
    expect(old.x).toBeUndefined();
    expect(compassPrefs({ x: Infinity }).x).toBeUndefined();
    const free = compassPrefs({ ...old, ...compassDrop(110, 60, 200, 300) });
    expect(compassPrefs(JSON.parse(JSON.stringify(free)))).toEqual({ ...old, x: .55, left: false, y: .2 });
    expect(compassPrefs({ ...free, ...compassDrop(8, 240, 200, 300) })).toEqual(old);
  });
  it('snaps only near a side, without changing vertical placement or pulling toward the top', () => {
    expect(compassDrop(17, 220, 200, 400).x).toBe(.085);
    expect(compassDrop(183, 220, 200, 400).x).toBe(.915);
    expect(compassDrop(184, 375, 200, 400)).toEqual({ left: false, x: undefined, y: .9375 });
    expect(compassDrop(-42, 900, 200, 400)).toEqual({ left: true, x: undefined, y: 1 });
    expect(compassDrop(100, -10, 200, 400)).toEqual({ left: false, x: .5, y: 0 });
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

it('keeps the compass add-section divider off the StarPaint overflow button', async () => {
  const mod = 'node:fs';
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync: (p: URL, enc: string) => string };
  const css = fs.readFileSync(new URL('../shell/compass.css', import.meta.url), 'utf8');
  const ui = fs.readFileSync(new URL('../shell/Compass.tsx', import.meta.url), 'utf8');
  expect(ui).toContain('sp-compass-add-section');
  expect(css).toMatch(/\.sp-compass-add-section\s*\{[^}]*border-top:/);
  expect(css).not.toMatch(/\.sp-more\b/);
});
