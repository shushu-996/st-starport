import { expect, it } from 'vitest';
import { availableSchemes, bindingKey, paletteForTarget, uniqueSchemeNames, type ColorScheme } from './readingPalette';

const warm: ColorScheme = {name:'晨光',scope:'look:warm',accent:'teal',ink:{body:'#123456',em:'#234567',quote:'#345678'}};

it('shares old schemes without losing duplicate names or mutating the originals', () => {
  const old = [warm,{...warm,scope:'look:dark',accent:'pink'}];
  const shared = uniqueSchemeNames(old);
  expect(availableSchemes(shared,'paper:sage').map(s=>s.name)).toEqual(['晨光','晨光 (2)']);
  expect(old[1].name).toBe('晨光');
  expect(uniqueSchemeNames(shared)).toEqual(shared);
});

it('binds to the chosen theme independently of origin and wallpaper, then unbinds', () => {
  const bound = {...warm,boundTo:bindingKey('look:sage:photo')};
  for (const key of ['look:sage','look:sage:photo']) expect(availableSchemes([bound],key)).toEqual([bound]);
  for (const key of ['look:warm','theme:sage','paper:sage']) expect(availableSchemes([bound],key)).toEqual([]);
  expect(availableSchemes([{...bound,boundTo:undefined}],'theme:sage')).toHaveLength(1);
});

it('transfers reading colors into editable native fields, preserving unrelated backgrounds', () => {
  const native = {chatTint:'#ffffff',mainText:'#000000'};
  const next = paletteForTarget(warm,'theme:Paper',native);
  expect(next.palette).toEqual({chatTint:'#ffffff',mainText:'#123456',italicsText:'#234567',quoteText:'#345678'});
  expect(native.mainText).toBe('#000000');
  const original = {...warm, scope:'theme:Paper', palette:next.palette ?? undefined, ink:{em:'#112233'}};
  expect(paletteForTarget(original,'paper:lilac')).toEqual({ink:{...warm.ink,em:'#112233'}});
  expect(paletteForTarget(original,'theme:Paper')).toEqual({ink:original.ink,palette:original.palette});
});

it('keeps portable ink snapshots independent of later edits', () => {
  const saved = {...warm,scope:'theme:Default',nativeInk:warm.ink,ink:{}};
  const result = paletteForTarget(saved,'look:dark');
  result.ink.body = '#fedcba';
  expect(saved.nativeInk.body).toBe('#123456');
});
