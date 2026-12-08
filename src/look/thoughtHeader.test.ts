import { describe, expect, it } from 'vitest';
import { thoughtHeader, thoughtTime } from './thoughtHeader';

describe('thought block label and measured duration', () => {
  it('formats host seconds and plugin milliseconds identically', () => {
    expect(thoughtTime('12.824', 's')).toBe('12.8s');
    expect(thoughtTime(12824, 'ms')).toBe('12.8s');
    expect(thoughtTime(50, 'ms')).toBe('<0.1s');
  });
  it('does not invent a duration if the data was not recorded', () => {
    for (const value of [null, undefined, '', 'unknown', 0, -1, Infinity, true]) expect(thoughtTime(value, 's')).toBe('');
  });
  it('reuses one static or streaming visual label, leaving folding to its parent summary', () => {
    const streaming = thoughtHeader('thinking', 34);
    expect(streaming).toContain('思考片刻');
    expect(streaming).toContain('THOUGHTS');
    expect(streaming).toContain('34 字');
    expect(streaming).toContain('<span>思</span><span>考</span><span>中</span>…');
    expect(streaming).toContain('<span class="stn-thought-star"><svg');
    expect(streaming).toContain('<span class="stn-thought-wave"><svg');
    expect(streaming).toContain('<span class="stn-thought-dots"><span></span><span></span><span></span></span>');
    expect(streaming).toContain('data-stn-thought-state="thinking"');
    expect(thoughtHeader()).not.toContain('--stn-thought-turn:');
    expect(thoughtHeader('stopped')).toContain('data-stn-thought-state="stopped"');
    expect(streaming).not.toMatch(/<summary|<details/);
  });
});
