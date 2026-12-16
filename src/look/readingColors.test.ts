import { it, expect } from 'vitest';
import { readingInks } from '../core/readingPalette';
import { contrast } from '../core/quote';
import { LOOKS } from './look';
import { papers } from './fufuPalette';
import { readingOverrides, scopedTypography } from './readingColors';
import { DEFAULT_TYPOGRAPHY } from '../core/themeCssScan';

it('keeps all three inks readable and separated on both sets of twelve surfaces', () => {
  expect(Object.keys(readingInks)).toEqual(LOOKS.map(l => l.id));
  expect(LOOKS.map(l => readingInks[l.id].em)).toEqual([
    '#234a78', '#68401e', '#733b2b', '#74203d', '#285337', '#732b4e',
    '#513675', '#204d72', '#214865', '#303f82', '#c7c8d2', '#cec6d6',
  ]);
  expect(readingInks.dark).toEqual({body:'#dcdde1', em:'#c7c8d2', quote:'#f3efe9'});
  expect(readingInks.twilight).toEqual({body:'#e1dee4', em:'#cec6d6', quote:'#f2eff4'});
  for (const look of LOOKS) {
    const colors = Object.values(readingInks[look.id]);
    for (const bg of [look.preview.canvas, papers[look.id].paper]) {
      for (const c of colors) expect(contrast(c,bg),look.id + c).toBeGreaterThanOrEqual(4.5);
    }
    expect(new Set(colors).size).toBe(3);
    const { body, em } = readingInks[look.id];
    expect(contrast(em,look.preview.canvas),look.id).toBeGreaterThanOrEqual(8);
    expect(contrast(body,look.preview.canvas)).toBeGreaterThan(contrast(em,look.preview.canvas));
  }
});

it('isolates edits, legacy overrides, resets and saved copies across surfaces', () => {
  const original = {...DEFAULT_TYPOGRAPHY, customBodyColor:'#abcdef'};
  const cfg = {...original, ...scopedTypography(original,{customQuoteColor:'#123456'},'look:warm')};
  const copy = structuredClone(cfg);
  const reset = {...cfg, ...scopedTypography(cfg,{customQuoteColor:'',customBodyColor:''},'look:warm')};
  expect(readingOverrides(reset,'look:warm')).toEqual({});
  expect(readingOverrides(reset,'paper:warm')).toEqual({body:'#abcdef'});
  expect(readingOverrides(copy,'look:warm')).toEqual({body:'#abcdef',quote:'#123456'});
});
