import { describe, expect, it } from 'vitest';
import { floorStatsValues, completedCharCount } from './floorUsage';

const times = { gen_started: '2026-12-08T04:00:00Z', gen_finished: '2026-12-08T04:02:18Z' };

describe('history floor statistics', () => {
  it('uses the recorded output and total duration independently of the presence of the native timer', () => {
    const m = { ...times, mes: '正文', extra: { stn_usage: { output: 1284, wait: 10000, think: 100000, write: 28000 }, token_count: 12 } };
    expect(floorStatsValues(m)).toEqual({ duration: 138000, tokens: 1284, estimated: false });
  });

  it('uses native chat history metadata, and does not make up a missing duration', () => {
    expect(floorStatsValues({ ...times, extra: { token_count: 65 } })).toEqual({ duration: 138000, tokens: 65, estimated: false });
    expect(floorStatsValues({ mes: '以前的正文', extra: { token_count: 42 } })).toEqual({ duration: null, tokens: 42, estimated: false });
  });

  it('estimates only reply text and updates on a changed swipe without writing into the message', () => {
    const m = { mes: '<think>一段不参与正文计数的推理</think>正文', extra: {} };
    expect(floorStatsValues(m)).toEqual({ duration: null, tokens: 2, estimated: true });
    m.mes = '另一版正文';
    expect(floorStatsValues(m).tokens).toBe(5);
    expect(m.extra).toEqual({});
    expect(floorStatsValues(m, false).tokens).toBeNull();
  });

  it('matches the upstream footer character count for both U and C', () => {
    expect(completedCharCount({ mes: '你 好🐱' })).toBe(5);
    expect(completedCharCount({ mes: '', extra: { reasoning: '思考' } })).toBe(2);
    expect(completedCharCount({})).toBe(0);
  });

  it('shows real or estimated tokens on U but never a generation duration', () => {
    expect(floorStatsValues({ ...times, mes: '你好', is_user: true, extra: { token_count: 12 } })).toEqual({ duration: null, tokens: 12, estimated: false });
    expect(floorStatsValues({ ...times, is_user: true, mes: '你好' })).toEqual({ duration: null, tokens: 2, estimated: true });
  });

  it('does not guess data for empty replies or invalid times', () => {
    expect(floorStatsValues({ mes: '<think>未完成' })).toEqual({ duration: null, tokens: null, estimated: false });
    expect(floorStatsValues({ gen_started: times.gen_finished, gen_finished: times.gen_started })).toEqual({ duration: null, tokens: null, estimated: false });
  });
});
