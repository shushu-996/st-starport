import { describe, expect, it } from 'vitest';
import { bgShadeMode, clampBgShadePercent, parseBgShadePercent, resolveBgShade } from './bgShade';

describe('background shading', () => {
  it('keeps automatic and legacy presets intact', () => {
    expect(resolveBgShade('auto', 0, .57)).toBe(.57);
    expect(resolveBgShade('darker', 0, .58)).toBeCloseTo(.78);
    expect(resolveBgShade('darkest', 0, .6)).toBe(.9);
    expect(bgShadeMode('darkest')).toBe('manual');
    expect(bgShadeMode('unknown')).toBe('auto');
  });
  it('honors manual endpoints independent of automatic brightness', () => {
    expect(resolveBgShade('manual', 0, .7)).toBe(0);
    expect(resolveBgShade('manual', 100, .4)).toBe(1);
    expect(resolveBgShade('manual', 23.7, .7)).toBe(.24);
    expect(clampBgShadePercent(-2)).toBe(0);
    expect(clampBgShadePercent(400)).toBe(100);
    expect(clampBgShadePercent(null, 65)).toBe(65);
    expect(clampBgShadePercent(NaN, 55)).toBe(55);
  });
  it('accepts typed percentages, clamps out-of-range numbers and never treats blank as zero', () => {
    expect(parseBgShadePercent('0')).toBe(0);
    expect(parseBgShadePercent(' ５５％ ')).toBe(55);
    expect(parseBgShadePercent('120')).toBe(100);
    expect(parseBgShadePercent('-10')).toBe(0);
    for (const text of ['', ' ', '%', '55x', 'NaN']) expect(parseBgShadePercent(text)).toBeNull();
  });
});
