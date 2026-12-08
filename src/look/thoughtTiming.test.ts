import { describe, expect, it } from 'vitest';
import { completedThoughtTime, TaggedThoughtClock, type ThoughtMessage } from './thoughtTiming';

describe('thought timing sources', () => {
  it('uses the host seconds or saved host milliseconds even without a DOM duration', () => {
    expect(completedThoughtTime('native', '12.8', { reasoning_duration: 3456 })).toBe('12.8s');
    expect(completedThoughtTime('native', 'unknown', { reasoning_duration: 3456 })).toBe('3.5s');
    expect(completedThoughtTime('native', null, { stn_usage: { think: 2456 } })).toBe('2.5s');
    expect(completedThoughtTime('native', null, { reasoning_duration: 3456 }, true)).toBe('');
    expect(completedThoughtTime('native', null, { token_count: 100, time_to_first_token: 2500 })).toBe('');
  });
  it('can show a finished tagged phase while the answer is still streaming', () => {
    const m: ThoughtMessage = { extra: { stn_usage: { think: 0 } }, swipe_info: [{}] };
    const clock = new TaggedThoughtClock();
    clock.observe(m, false, true, 1000);
    clock.observe(m, false, true, 2100);
    clock.observe(m, true, true, 4456);
    expect(completedThoughtTime('tagged', null, m.extra, true)).toBe('3.5s');
    expect(m.swipe_info?.[0]?.extra?.stn_thought_ms).toBe(3456);
  });
  it('stops on the actual ending event and never counts old history or an adjacent swipe', () => {
    const m: ThoughtMessage = { swipe_id: 0, swipe_info: [{}, {}] };
    const clock = new TaggedThoughtClock();
    clock.observe(m, false, false, 100);
    clock.observe(m, true, false, 400);
    expect(m.extra).toBeUndefined();
    clock.observe(m, false, true, 1000);
    m.swipe_id = 1;
    expect(clock.finish(m, 1500)).toBe(false);
    clock.observe(m, false, true, 2000);
    expect(clock.finish(m, 4650)).toBe(true);
    expect(clock.finish(m, 5550)).toBe(false);
    expect(m.swipe_info?.[0].extra).toBeUndefined();
    expect(m.swipe_info?.[1].extra?.stn_thought_ms).toBe(2650);
  });
});
