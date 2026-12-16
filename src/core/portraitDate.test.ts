import { it, expect } from 'vitest';
import { portraitDay } from './portraitDate';
import { buildBigAvatarCss, normalizeBigAvatarConfig } from './themeCssScan';
it('preserves local chat dates without manufacturing dates',()=>{
  for(const value of ['2026-12-15','2026-12-15 @07h 42m 00s','December 15, 2026 7:42am',new Date(2026,11,15).getTime()]) expect(portraitDay(value)).toBe('2026.12.15');
  for(const value of ['2026-02-30','',undefined,'15:46']) expect(portraitDay(value)).toBe('');
});
it('preserves the visual signature of each classic small header',()=>{
  for(const [mode,rule] of Object.entries({'top-center':'width:30px','top-left':'width:60px',poster:'53% 100%',polaroid:'rotate(-4deg)',banner:'padding:var(--stn-paper-banner-inset,13px) 12px var(--stn-paper-banner-inset,13px) 41%','side-portrait':'mask-composite:intersect'})){
    expect(buildBigAvatarCss(normalizeBigAvatarConfig({mode} as any),true)).toContain(rule);
  }
});
