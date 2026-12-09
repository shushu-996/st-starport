import { describe, expect, it } from 'vitest';
import { deriveThemeAccent, parseThemeColorRgba, wcagContrast } from './themeAccent';

describe('themeAccent', () => {
  it('parses rgb/rgba and hex colors accurately', () => {
    expect(parseThemeColorRgba('rgba(229, 175, 162, 1)')).toEqual([229, 175, 162, 1]);
    expect(parseThemeColorRgba('rgb(23 36 55 / 90%)')).toEqual([23, 36, 55, 0.9]);
    expect(parseThemeColorRgba('#5b8def')).toEqual([91, 141, 239, 1]);
    expect(parseThemeColorRgba('#abc')).toEqual([170, 187, 204, 1]);
    expect(parseThemeColorRgba('')).toBeNull();
  });

  it('derives a warm peach-rose accent for Celestial Macaron instead of cold blue', () => {
    // Celestial Macaron: quote is neutral grey-silver (chroma 9), body is signature peach-rose
    const bg: [number, number, number] = [21, 32, 50];
    const hex = deriveThemeAccent(
      {
        quote: 'rgba(197, 202, 206, 1)',
        body: 'rgba(229, 175, 162, 1)',
        underline: 'rgba(157, 215, 198, 1)',
        em: 'rgba(146, 147, 161, 1)',
      },
      bg,
      false,
    );
    expect(hex).not.toBeNull();
    const rgb = parseThemeColorRgba(hex!)!;
    // Warm red-dominant coral/rose (R > G > B)
    expect(rgb[0]).toBeGreaterThan(rgb[1]);
    expect(rgb[1]).toBeGreaterThan(rgb[2]);
    // Readable both against dark navy panel and white button text
    expect(wcagContrast([rgb[0], rgb[1], rgb[2]], bg)).toBeGreaterThanOrEqual(3.4);
    expect(wcagContrast([rgb[0], rgb[1], rgb[2]], [255, 255, 255])).toBeGreaterThanOrEqual(3.0);
  });

  it('derives a warm coffee-amber accent for Cappuccino', () => {
    const bg: [number, number, number] = [32, 29, 30];
    const hex = deriveThemeAccent(
      {
        quote: 'rgba(165, 140, 115, 1)',
        body: 'rgba(235, 235, 235, 1)',
        underline: 'rgba(205, 180, 160, 1)',
        em: 'rgba(230, 210, 190, 1)',
      },
      bg,
      false,
    );
    expect(hex).not.toBeNull();
    const rgb = parseThemeColorRgba(hex!)!;
    expect(rgb[0]).toBeGreaterThan(rgb[1]);
    expect(rgb[1]).toBeGreaterThan(rgb[2]);
    expect(wcagContrast([rgb[0], rgb[1], rgb[2]], bg)).toBeGreaterThanOrEqual(3.4);
  });

  it('derives a periwinkle blue accent for Azure and readable dark accent on light surfaces', () => {
    const darkBg: [number, number, number] = [14, 18, 20];
    const azureHex = deriveThemeAccent(
      {
        quote: 'rgba(111, 133, 253, 1)',
        body: 'rgba(171, 198, 223, 1)',
      },
      darkBg,
      false,
    );
    expect(azureHex).not.toBeNull();
    const azureRgb = parseThemeColorRgba(azureHex!)!;
    expect(azureRgb[2]).toBeGreaterThan(azureRgb[0]);

    const lightBg: [number, number, number] = [246, 241, 230];
    const lightHex = deriveThemeAccent(
      {
        quote: 'rgba(186, 112, 74, 1)',
        body: 'rgba(54, 43, 35, 1)',
      },
      lightBg,
      true,
    );
    expect(lightHex).not.toBeNull();
    const lightRgb = parseThemeColorRgba(lightHex!)!;
    expect(wcagContrast([lightRgb[0], lightRgb[1], lightRgb[2]], lightBg)).toBeGreaterThanOrEqual(3.5);
  });

  it('returns null for pure monochrome themes so default StarPort accent can be used', () => {
    const hex = deriveThemeAccent(
      {
        quote: 'rgba(200, 200, 204, 1)',
        body: 'rgba(232, 232, 235, 1)',
        underline: 'rgba(170, 172, 176, 1)',
        em: 'rgba(150, 150, 152, 1)',
      },
      [24, 25, 28],
      false,
    );
    expect(hex).toBeNull();
  });
});
