import { describe, expect, it } from 'vitest';
import { buildPresetGroupingModel, duplicatePresetDraftPrompt, extractPresetInspectItems } from '../bundled/stitcher';

describe('duplicate a StarPort draft preset entry', () => {
  it('keeps every entry setting, inserts next to the original, and does not share writable data', () => {
    const source = {
      identifier: 'a', name: 'Title', content: 'Body', role: 'assistant',
      injection_position: 1, injection_depth: 6, injection_order: 75,
      forbid_overrides: true, extensions: { custom: { tags: ['one'] } },
    };
    const meta = { groupId: 'g', custom: { flags: ['a'] } };
    const row = (identifier: string, enabled = true) => ({ identifier, enabled, unknown: { score: 4 } });
    const preset = {
      prompts: [source, { ...source, identifier: 'b' }],
      prompt_order: [
        { character_id: 100001, order: [row('a', false), row('b')] },
        { character_id: 42, order: [row('b'), row('a')] },
        { character_id: 43, order: [row('b')] },
      ],
      extensions: { baibaiToolkit: { presetPromptGroups: {
        starportExplicitGroups: true, groups: [{ id: 'g', name: 'Group' }],
        prompts: { a: meta, b: { groupId: 'g', custom: { flags: [] } } } as Record<string, typeof meta>,
      } } },
    };
    const id = duplicatePresetDraftPrompt(preset, 'a')!;
    expect(id).toBeTruthy();
    expect(id).not.toBe('a');
    expect(preset.prompts.map(p => p.identifier)).toEqual(['a', id, 'b']);
    expect(preset.prompts[1]).toEqual({ ...source, identifier: id });
    expect(preset.prompt_order.map(bucket => bucket.order.map(r => r.identifier)))
      .toEqual([['a', id, 'b'], ['b', 'a', id], ['b']]);
    expect(preset.prompt_order[0].order[1]).toEqual(row(id, false));
    expect(preset.prompt_order[1].order[2]).toEqual(row(id, true));
    const currentMeta = preset.extensions.baibaiToolkit.presetPromptGroups.prompts;
    expect(currentMeta[id]).toEqual(meta);
    const model = buildPresetGroupingModel(extractPresetInspectItems(preset), preset);
    const group = model.entries.find(entry => entry.kind === 'group');
    expect(group?.kind === 'group' && group.items.map(item => item.identifier)).toEqual(['a', id, 'b']);

    preset.prompts[1].extensions.custom.tags.push('two');
    preset.prompt_order[0].order[1].unknown.score = 8;
    currentMeta[id].custom.flags.push('copy');
    expect(source.extensions.custom.tags).toEqual(['one']);
    expect(preset.prompt_order[0].order[0].unknown.score).toBe(4);
    expect(currentMeta.a.custom.flags).toEqual(['a']);
    expect(duplicatePresetDraftPrompt(preset, 'a')).not.toBe(id);
  });

  it('keeps the copy in the existing native Luker subgroup hierarchy', () => {
    const preset = {
      prompts: [{ identifier: 'a', content: 'A' }, { identifier: 'b', content: 'B' }],
      prompt_order: [{ character_id: 100001, order: [{ identifier: 'a' }, { identifier: 'b' }] }],
      extensions: { luker: { prompt_groups: [
        { id: 'root', name: 'Root', identifiers: ['a', 'b'] },
        { id: 'sub', name: 'Sub', parentId: 'root', identifiers: ['a'] },
      ] } },
    };
    const id = duplicatePresetDraftPrompt(preset, 'a');
    expect(id).toBeTruthy();
    expect(preset.extensions.luker.prompt_groups.map(group => group.identifiers))
      .toEqual([['a', id, 'b'], ['a', id]]);
    const model = buildPresetGroupingModel(extractPresetInspectItems(preset), preset);
    const sub = model.entries.find(entry => entry.kind === 'group' && entry.groupName === 'Root / Sub');
    expect(sub?.kind === 'group' && sub.items.map(item => item.identifier)).toEqual(['a', id]);
  });

  it('leaves protected platform slots alone and does not enable an unordered entry', () => {
    const preset = {
      prompts: [{ identifier: 'history', marker: true }, { identifier: 'free', content: 'text' }],
      prompt_order: [{ character_id: 100001, order: [{ identifier: 'history', enabled: true }] }],
    };
    expect(duplicatePresetDraftPrompt(preset, 'history')).toBeNull();
    expect(duplicatePresetDraftPrompt(preset, 'missing')).toBeNull();
    const id = duplicatePresetDraftPrompt(preset, 'free');
    expect(id).toBeTruthy();
    expect(preset.prompts.map(p => p.identifier)).toEqual(['history', 'free', id]);
    expect(preset.prompt_order[0].order).toEqual([{ identifier: 'history', enabled: true }]);
  });
});
