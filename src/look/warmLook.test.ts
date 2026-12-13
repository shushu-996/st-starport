import { afterEach, expect, it } from 'vitest';
import { CANVAS, contrast } from '../core/quote';
import { ACCENTS, AUTO_ACCENT_ID, LOOKS, accentColor, accentId, derivedAccent, lookId, lookOn, lookOverride, lookSuspended } from './look';

afterEach(() => {
  accentId.value = AUTO_ACCENT_ID;
  lookOn.value = lookSuspended.value = false;
  lookId.value = 'dark';
  lookOverride.value = derivedAccent.value = null;
});

it('uses readable warm ink only for the automatic warm accent', () => {
  lookOn.value = true;
  lookId.value = 'warm';
  expect(LOOKS.find(l => l.id === 'warm')?.preview.canvas).toBe(CANVAS.warm);
  expect(accentColor()).toBe('#80540a');
  for (const bg of [CANVAS.warm, '#f2ede2', '#f3ede0', '#ffffff']) {
    expect(contrast(accentColor(), bg)).toBeGreaterThanOrEqual(4.5);
  }
  for (const { id, color } of ACCENTS) {
    accentId.value = id;
    expect(accentColor()).toBe(color);
    expect(accentColor(AUTO_ACCENT_ID)).toBe('#80540a');
  }
});

it('follows the card override and restores third-party and other built-in accents', () => {
  derivedAccent.value = '#123456';
  lookId.value = 'warm';
  expect(accentColor()).toBe('#123456');
  lookOverride.value = 'warm';
  expect(accentColor()).toBe('#80540a');
  lookSuspended.value = true;
  expect(accentColor()).toBe('#123456');
  lookSuspended.value = false;
  for (const id of ['dark', 'light']) {
    lookOverride.value = id;
    expect(accentColor()).toBe(ACCENTS[0].color);
  }
  lookOn.value = true;
  lookOverride.value = null;
  expect(accentColor()).toBe('#80540a');
});
