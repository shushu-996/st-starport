import { SHADE_UNKNOWN } from './quote';

/** Legacy modes remain readable so saved settings and profiles render as before. */
export type BgShade = 'auto' | 'manual' | 'darker' | 'darkest';

export function bgShadeMode(value: unknown): 'auto' | 'manual' {
  return value === 'manual' || value === 'darker' || value === 'darkest' ? 'manual' : 'auto';
}

export function clampBgShadePercent(value: unknown, fallback = SHADE_UNKNOWN * 100): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function resolveBgShade(mode: unknown, value: unknown, autoAlpha: number): number {
  if (mode === 'manual') return clampBgShadePercent(value) / 100;
  if (mode === 'darker' || mode === 'darkest') return Math.min(0.9, autoAlpha + (mode === 'darker' ? .2 : .4));
  return autoAlpha;
}

/** Accept plain numbers (including full-width digits) and a pasted percent sign. */
export function parseBgShadePercent(input: string): number | null {
  const text = input.normalize('NFKC').trim();
  if (!/^[+-]?\d+(?:\.\d+)?\s*%?$/.test(text)) return null;
  const n = Number(text.replace(/%$/, '').trim());
  return Number.isFinite(n) ? clampBgShadePercent(n) : null;
}
