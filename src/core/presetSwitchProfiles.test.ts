import { describe, expect, it } from 'vitest';
import { applyPresetSwitches, capturePresetSwitches, presetSwitchProfileKey } from './presetSwitchProfiles';

const e = (identifier: string, enabled: boolean) => ({ identifier, enabled, extra: 'unchanged' });

describe('preset switch profiles', () => {
  it('restores both on and off by stable identifier after reordering and renaming, without touching anything else', () => {
    const snapshot = capturePresetSwitches({
      prompt_order: [{ character_id: 100001, order: [e('base', true), e('bg', true), e('gl', false), e('removed', true)] }],
    });
    const saved = JSON.parse(JSON.stringify(snapshot)); // settings round-trip
    const current = {
      prompts: [
        { identifier: 'gl', name: 'Moved and renamed', content: 'keep me', role: 'user' },
        { identifier: 'bg', name: 'Same title', role: 'system' },
        { identifier: 'new', name: 'Same title', role: 'assistant' },
        { identifier: 'unordered', name: 'Off-order prompt' },
      ],
      prompt_order: [{ character_id: '100001', order: [e('new', true), e('gl', true), e('base', true), e('bg', false)] }],
      model: 'unchanged', temperature: 0.8, extensions: { grouping: { a: 1 } },
    };
    const expected = structuredClone(current);
    expected.prompt_order[0].order[1].enabled = false;
    expected.prompt_order[0].order[3].enabled = true;
    expect(applyPresetSwitches(current, saved)).toBe(2);
    expect(current).toEqual(expected);
    expect(applyPresetSwitches(current, saved)).toBe(0);
  });

  it('keeps different order buckets independent and never creates a missing bucket', () => {
    const snapshot = capturePresetSwitches({
      prompt_order: [
        { character_id: 1, order: [e('a', true)] },
        { character_id: 2, order: [e('a', false)] },
        { character_id: 3, order: [e('a', true)] },
      ],
    });
    const target = { prompt_order: [
      { character_id: 2, order: [e('a', true)] },
      { character_id: 1, order: [e('a', false)] },
      { character_id: 4, order: [e('a', false)] },
    ] };
    expect(applyPresetSwitches(target, snapshot)).toBe(1);
    expect(target.prompt_order.map(b => [b.character_id, b.order[0].enabled])).toEqual([[2, false], [1, true], [4, false]]);
  });

  it('handles literal object-property identifiers without treating inherited values as switches', () => {
    const source = { prompt_order: [{ character_id: 0, order: [e('__proto__', false)] }] };
    const snapshot = JSON.parse(JSON.stringify(capturePresetSwitches(source)));
    const target = { prompt_order: [{ character_id: 0, order: [e('__proto__', true), e('constructor', true)] }] };
    expect(applyPresetSwitches(target, snapshot)).toBe(1);
    expect(target.prompt_order[0].order.map(x => x.enabled)).toEqual([false, true]);
  });

  it('scopes library entries to different presets and separates same-named card presets', () => {
    const keys = [
      presetSwitchProfileKey('A'), presetSwitchProfileKey('B'),
      presetSwitchProfileKey('A', 'one.png'), presetSwitchProfileKey('A', 'two.png'),
    ];
    expect(new Set(keys).size).toBe(keys.length);
  });
});
