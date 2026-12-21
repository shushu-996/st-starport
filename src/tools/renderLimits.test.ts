import { describe, expect, it } from 'vitest';
import { installRenderLimits, isRenderRead, limitedValue } from './renderLimits';

const script = 'https://test.invalid/script.js';
const both = { load: true, stream: true };
const attach = (target: object) => installRenderLimits(target, both, () => true, () => false, script);

describe('render-only host limits', () => {
  it('caps initial history without increasing smaller windows, including the all sentinel', () => {
    for (const mobile of [true, false]) {
      expect([0, 10, 100, -1].map(v => limitedValue('chat_truncation', v, mobile)))
        .toEqual([mobile ? 28 : 64, 10, mobile ? 28 : 64, -1]);
    }
  });
  it('only caps mobile streaming', () => {
    expect([5, 15, 30, 60].map(v => limitedValue('streaming_fps', v, true))).toEqual([5, 15, 15, 15]);
    expect(limitedValue('streaming_fps', 60, false)).toBe(60);
  });
  it('matches only direct host renderer reads on V8, Gecko and WebKit', () => {
    const v8 = (name: string) => 'Error\n    at Object.get (ext:1:2)\n    at ' + name + ' (' + script + '?v=1:4:3)';
    expect(isRenderRead('chat_truncation', v8('Module.printMessages'), script)).toBe(true);
    expect(isRenderRead('streaming_fps', v8('StreamingProcessor.generate'), script)).toBe(true);
    expect(isRenderRead('chat_truncation', 'getter@ext:2:3\nprintMessages@' + script + ':4:5', script)).toBe(true);
    expect(isRenderRead('streaming_fps', 'get@ext:2:3\ngenerate@' + script + ':4:5', script)).toBe(true);
    for (const stack of [undefined, '', v8('saveSettings') + '\n' + v8('printMessages'), v8('showMoreMessages'),
      v8('printMessages').replace('/script.js', '/other/script.js'), v8('generate')]) {
      expect(isRenderRead('chat_truncation', stack, script)).toBe(false);
    }
  });
  it('keeps originals for persistence and user edits, restores descriptors on release', () => {
    const pu = { chat_truncation: 100, streaming_fps: 60, theme: 'native' };
    const stop = attach(pu);
    expect(structuredClone(pu)).toEqual({ chat_truncation: 100, streaming_fps: 60, theme: 'native' });
    pu.chat_truncation = 12;
    pu.streaming_fps = 25;
    expect(JSON.parse(JSON.stringify({power_user:pu})).power_user).toEqual({ chat_truncation: 12, streaming_fps: 25, theme: 'native' });
    stop();
    expect(Object.getOwnPropertyDescriptor(pu, 'chat_truncation')).toEqual({ value: 12, configurable: true, enumerable: true, writable: true });
    expect(pu.streaming_fps).toBe(25);
  });
  it('leaves other owners and missing settings untouched', () => {
    const pu = { chat_truncation: 80, get streaming_fps() { return 24; } };
    const before = Object.getOwnPropertyDescriptor(pu, 'streaming_fps');
    const stop = attach(pu);
    expect(Object.getOwnPropertyDescriptor(pu, 'streaming_fps')).toEqual(before);
    Object.defineProperty(pu, 'chat_truncation', { value: 8 });
    stop();
    expect(pu.chat_truncation).toBe(8);
    const blank = {};
    attach(blank)();
    expect(Object.getOwnPropertyNames(blank)).toEqual([]);
    const frozen = Object.freeze({ chat_truncation: 100 });
    expect(() => attach(frozen)()).not.toThrow();
  });
});
