import { describe, expect, it } from 'vitest';
import { choices, designs, normalizeThought } from './thoughtDesign';

describe('thought style settings', () => {
  it('keeps all approved designs independent of subsequent palette changes', () => {
    expect(choices).toHaveLength(9);
    for (const design of choices) {
      const saved = normalizeThought({design,duration:false,titles:{margin:'页边注'}});
      expect(normalizeThought(JSON.parse(JSON.stringify(saved)), 'auto', 'twilight')).toEqual(saved);
      expect(saved.design).toBe(design);
      expect(saved.duration).toBe(false);
    }
  });
  it('uses the live fold palette for every SVG and keeps the waveform control discreet', () => {
    for (const design of choices) {
      for (const match of designs[design][2].matchAll(/var\((--[\w-]+)/g)) {
        expect(match[1]).toMatch(/^--stm-ft-/);
      }
    }
    expect(designs.cat[2]).toContain('stroke="var(--stm-ft-paper');
    expect(designs.cat[2]).toContain('fill="var(--stm-ft-paper');
    expect(designs.audio[2]).toContain('stm-audio-toggle');
    expect(designs.audio[2]).not.toContain('class="play"');
  });
  it('resolves automatic styles once, including the three classic presets', () => {
    expect(normalizeThought(null,'auto','warm').design).toBe('wave');
    expect(normalizeThought(null,'auto','lilac').design).toBe('star');
    expect(normalizeThought(null,'auto','dark').design).toBe('pill');
    expect(normalizeThought(null,'echo').design).toBe('audio');
  });
  it('bounds custom text and preserves intentional empty labels',()=>{
    const options=normalizeThought({design:'__proto__', titles:{cat:'ignore',margin:'',folder:'文'.repeat(50)}});
    expect(options.titles).toEqual({margin:'',folder:'文'.repeat(16)});
    expect(options.design).toBe('star');
    expect(designs.cat[2]).toContain('tracks');
    expect(designs.cat[2]).toContain('awake');
  });
});
