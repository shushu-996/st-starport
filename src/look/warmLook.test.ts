import { compactLayout, shellActive } from '../ui/views';
import { beforeEach } from 'vitest';
beforeEach(()=>{shellActive.value=true;});
import { afterEach, expect, it } from 'vitest';
import { CANVAS, contrast } from '../core/quote';
import { builtInLooks, onAccent, ACCENTS, AUTO_ACCENT_ID, LOOKS, WARM_ACCENT_INK, quoteLookKind, accentColor, accentId, derivedAccent, lookId, lookOn, lookOverride, lookSuspended } from './look';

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
  expect(accentColor()).toBe('#8f643e');
  for (const bg of [CANVAS.warm, '#fdfbf7', '#efeae0', '#f5f0e6', '#ffffff']) {
    expect(contrast(WARM_ACCENT_INK, bg)).toBeGreaterThanOrEqual(4.5);
  }
  expect(contrast(accentColor(), CANVAS.warm)).toBeGreaterThanOrEqual(4.5);
  for (const { id, color } of ACCENTS) {
    accentId.value = id;
    expect(accentColor()).toBe(color);
    expect(accentColor(AUTO_ACCENT_ID)).toBe('#8f643e');
  }
});

it('follows the card override and restores third-party and other built-in accents', () => {
  derivedAccent.value = '#123456';
  lookId.value = 'warm';
  expect(accentColor()).toBe('#123456');
  lookOverride.value = 'warm';
  expect(accentColor()).toBe('#8f643e');
  shellActive.value=false;
  expect(accentColor()).toBe('#123456');
  shellActive.value=true;
  lookSuspended.value = true;
  expect(accentColor()).toBe('#123456');
  lookSuspended.value = false;
  for (const id of ['dark', 'light']) {
    lookOverride.value = id;
    expect(accentColor()).toBe(LOOKS.find(l => l.id === id)?.accent);
  }
  lookOn.value = true;
  lookOverride.value = null;
  expect(accentColor()).toBe('#8f643e');
});

it('uses one quote palette and matching automatic accent for each of the twelve looks', () => {
  expect(LOOKS.map(l => l.id)).toEqual(['light', 'warm', 'peach', 'pomegranate', 'sage', 'sakura', 'lilac', 'seasalt', 'frost', 'moonmist', 'dark', 'twilight']);
  lookOn.value = true;
  expect(new Set(LOOKS.map(l => l.short)).size).toBe(12);
  expect(LOOKS.filter(l => l.dark).map(l => l.id)).toEqual(['dark', 'twilight']);
  for (const l of LOOKS) {
    lookId.value = l.id;
    expect(quoteLookKind()).toBe(l.dark ? 'dark' : l.id === 'warm' ? 'warm' : 'light');
    expect(accentColor()).toBe(l.preview.accent);
    expect(accentColor(ACCENTS[1].id)).toBe(ACCENTS[1].color);
  }
  lookOn.value = false;
  expect(accentColor()).toBe(ACCENTS[0].color);
});

it('keeps text on all solid accent fills readable, including third-party accent changes', () => {
  for (const color of [...LOOKS.map(l => l.accent), ...ACCENTS.map(a => a.color),
    '#f4ead5', '#2d1c32', '#767676', '#777777', '#000000', '#ffffff']) {
    expect(contrast(onAccent(color), color)).toBeGreaterThanOrEqual(4.5);
  }
  expect(onAccent('rgb(61, 90, 128)')).toBe('#ffffff');
  expect(onAccent('rgb(219, 183, 224)')).toBe('#000000');
});

it('keeps mobile ink pairs and the third night independent of desktop and paper presets', () => {
  compactLayout.value = true;
  try {
    const choices = builtInLooks();
    expect(choices).toHaveLength(13);
    expect(choices.slice(10).map(l => l.id)).toEqual(['dark','twilight','warmblack']);
    for (const [id,canvas,body,quote] of [
      ['warm','#faf1e5','#49372f','#855542'],
      ['peach','#fcf8ef','#283345','#426585'],
      ['warmblack','#181716','#f2e9db','#e5c28b'],
    ]) {
      const l = choices.find(l => l.id === id)!;
      expect(l.preview.canvas).toBe(canvas);
      expect(l.ink).toMatchObject({body,quote});
      for (const ink of Object.values(l.ink!)) expect(contrast(ink,canvas)).toBeGreaterThanOrEqual(4.5);
    }
  } finally { compactLayout.value = false; }
  expect(builtInLooks()).toBe(LOOKS);
  expect(LOOKS).toHaveLength(12);
});
