import { describe, expect, it } from 'vitest';
import { attachPromptIdsToTargetBaibaiGroup, buildPresetGroupingModel, detachPromptIdsFromTargetBaibaiGroup, extractPresetInspectItems } from '../bundled/stitcher';

describe('stitcher preset grouping model', () => {
  const samplePrompts = [
    { identifier: 'p1', name: '顶部越狱①', role: 'user', content: 'A' },
    { identifier: 'p2', name: '顶部越狱②', role: 'user', content: 'B' },
    { identifier: 'p3', name: '文风控制', role: 'system', content: 'C' },
    { identifier: 'p4', name: '防截断', role: 'user', content: 'D' },
  ];
  const sampleOrder = [
    {
      character_id: 100001,
      order: [
        { identifier: 'p1', enabled: true },
        { identifier: 'p2', enabled: true },
        { identifier: 'p3', enabled: false },
        { identifier: 'p4', enabled: true },
      ],
    },
  ];

  it('extracts standard baibaiToolkit.presetPromptGroups with real group names', () => {
    const preset = {
      prompts: samplePrompts,
      prompt_order: sampleOrder,
      extensions: {
        baibaiToolkit: {
          presetPromptGroups: {
            groups: [
              { id: 'g_jb', name: '破限越狱模块', enabled: true },
              { id: 'g_style', name: '核心文风包', enabled: false },
            ],
            prompts: {
              p1: { groupId: 'g_jb' },
              p2: { groupId: 'g_jb' },
              p3: 'g_style',
            },
          },
        },
      },
    };
    const items = extractPresetInspectItems(preset).filter((x) => x.inOrder);
    const model = buildPresetGroupingModel(items, preset);
    expect(model.hasExplicitGroup).toBe(true);
    expect(model.groupCount).toBe(2);
    const groups = model.entries.filter((e) => e.kind === 'group');
    expect(groups.map((g) => g.groupName)).toEqual(['破限越狱模块', '核心文风包']);
    expect(groups[1]?.groupEnabled).toBe(false);
  });

  it('extracts baibai_toolkit snake_case & group-embedded promptIds variants', () => {
    const preset = {
      prompts: samplePrompts,
      prompt_order: sampleOrder,
      extensions: {
        baibai_toolkit: {
          presetPromptGroups: {
            groups: [
              { id: 'g1', title: '前置世界观模块', promptIds: ['p1', 'p2'] },
            ],
          },
        },
      },
    };
    const items = extractPresetInspectItems(preset).filter((x) => x.inOrder);
    const model = buildPresetGroupingModel(items, preset);
    const groups = model.entries.filter((e) => e.kind === 'group');
    expect(groups).toHaveLength(1);
    expect(groups[0]?.groupName).toBe('前置世界观模块');
    expect(groups[0]?.items).toHaveLength(2);
  });

  it('extracts Luker native extensions.luker.prompt_groups including nested hierarchy', () => {
    const preset = {
      prompts: samplePrompts,
      prompt_order: sampleOrder,
      extensions: {
        luker: {
          prompt_groups: [
            { id: 'root', name: '全局控制', parentId: null, identifiers: ['p1', 'p2', 'p3'] },
            { id: 'sub', name: '越狱子组', parentId: 'root', identifiers: ['p1', 'p2'] },
          ],
        },
      },
    };
    const items = extractPresetInspectItems(preset).filter((x) => x.inOrder);
    const model = buildPresetGroupingModel(items, preset);
    const groups = model.entries.filter((e) => e.kind === 'group');
    expect(groups.map((g) => g.groupName)).toEqual(['全局控制 / 越狱子组', '全局控制']);
  });

  it('infers clean visual header title when explicit group name is left as placeholder', () => {
    const preset = {
      prompts: [
        { identifier: 'h1', name: '┏━━ 状态栏与思维链 ━━┓', role: 'system', content: '' },
        { identifier: 'p1', name: '状态栏正文', role: 'system', content: 'status' },
      ],
      prompt_order: [
        {
          character_id: 100001,
          order: [
            { identifier: 'h1', enabled: true },
            { identifier: 'p1', enabled: true },
          ],
        },
      ],
      extensions: {
        baibaiToolkit: {
          presetPromptGroups: {
            groups: [{ id: 'g_unnamed', name: '柏宝组', enabled: true }],
            prompts: {
              h1: { groupId: 'g_unnamed' },
              p1: { groupId: 'g_unnamed' },
            },
          },
        },
      },
    };
    const items = extractPresetInspectItems(preset).filter((x) => x.inOrder);
    const model = buildPresetGroupingModel(items, preset);
    const groups = model.entries.filter((e) => e.kind === 'group');
    expect(groups[0]?.groupName).toBe('状态栏与思维链');
  });
});

describe('moving preset groups without collateral changes', () => {
  const make = (legacy = false) => {
    const names: Record<string, string> = { h: '──目录──', loose: '散项', status: '状态栏', ch: '现代汉语' };
    return {
      prompts: ['body1', 'body2', 'write1', 'ch', 'write2', 'status', 'h', 'loose', 'note'].map((identifier) => ({
        identifier, name: names[identifier] || identifier, content: identifier === 'h' ? '' : 'prompt',
      })),
      prompt_order: [
        { character_id: 100001, order: ['body1', 'body2', 'write1', 'ch', 'write2', 'status', 'h', 'loose', 'note'].map((identifier) => ({ identifier, enabled: identifier !== 'ch' })) },
        { character_id: 42, order: ['write1', 'ch', 'write2', 'body2', 'status'].map((identifier) => ({ identifier, enabled: identifier === 'ch' })) },
      ],
      extensions: legacy
        ? { luker: { prompt_groups: [
          { id: 'body', name: '正文', identifiers: ['body1', 'body2'] },
          { id: 'write', name: '创作要求', identifiers: ['write1', 'ch', 'write2'] },
        ] } }
        : { baibaiToolkit: { presetPromptGroups: {
          groups: [{ id: 'body', name: '正文' }, { id: 'write', name: '创作要求' }],
          prompts: { body1: 'body', body2: 'body', write1: 'write', ch: 'write', write2: 'write' },
        } } },
    };
  };
  const order = (p: ReturnType<typeof make>, i = 0) => p.prompt_order[i].order.map((entry) => entry.identifier);
  const entries = (p: ReturnType<typeof make>) => buildPresetGroupingModel(extractPresetInspectItems(p).filter((x) => x.inOrder), p).entries;
  const groupFor = (p: ReturnType<typeof make>, id: string) => {
    const entry = entries(p).find((row) => row.kind === 'group' && row.items.some((item) => item.identifier === id));
    return entry?.kind === 'group' ? entry.groupName : undefined;
  };

  it.each([false, true])('moves only the selected item to the top group; legacy=%s', (legacy) => {
    const p = make(legacy);
    const beforeFlags = p.prompt_order.map(({ order }) => Object.fromEntries(order.map((item) => [item.identifier, item.enabled])));
    const initialOtherBucket = order(p, 1);
    expect(attachPromptIdsToTargetBaibaiGroup(p, ['status'], '正文', 'body')?.id).toBe('body');
    expect(order(p)).toEqual(['body1', 'body2', 'status', 'write1', 'ch', 'write2', 'h', 'loose', 'note']);
    expect(order(p, 1)).toEqual(initialOtherBucket);
    expect(p.prompt_order.map(({ order }) => Object.fromEntries(order.map((item) => [item.identifier, item.enabled])))).toEqual(beforeFlags);
    const reopened = JSON.parse(JSON.stringify(p));
    expect(groupFor(reopened, 'status')).toBe('正文');
    expect(groupFor(reopened, 'ch')).toBe('创作要求');
    expect(groupFor(reopened, 'loose')).toBe('目录');
  });

  it('gathers the highest and lowest selected items without reversing them', () => {
    const p = make();
    attachPromptIdsToTargetBaibaiGroup(p, ['note', 'body1'], '新组');
    expect(order(p).slice(0, 4)).toEqual(['body1', 'note', 'body2', 'write1']);
    expect(groupFor(p, 'note')).toBe('新组');
  });
  it('does not split the source group when creating a group from its middle', () => {
    const p = make();
    attachPromptIdsToTargetBaibaiGroup(p, ['ch', 'status'], '新组');
    expect(order(p).slice(2, 6)).toEqual(['write1', 'write2', 'ch', 'status']);
    expect(groupFor(p, 'write2')).toBe('创作要求');
  });
  it('keeps order and flags if the advanced setting is enabled', () => {
    const p = make();
    const original = JSON.stringify(p.prompt_order);
    attachPromptIdsToTargetBaibaiGroup(p, ['status'], '正文', 'body', true);
    expect(JSON.stringify(p.prompt_order)).toBe(original);
    expect(groupFor(p, 'status')).toBe('正文');
  });
  it('does not re-infer a group for detached items after reopening', () => {
    const p = make();
    detachPromptIdsFromTargetBaibaiGroup(p, ['loose']);
    expect(groupFor(JSON.parse(JSON.stringify(p)), 'loose')).toBeUndefined();
    expect(groupFor(p, 'note')).toBe('目录');
    const legacy = make(true);
    detachPromptIdsFromTargetBaibaiGroup(legacy, ['body1', 'body2', 'write1', 'ch', 'write2', 'h', 'loose', 'note']);
    expect(entries(JSON.parse(JSON.stringify(legacy))).every((e) => e.kind === 'item')).toBe(true);
  });
  it('repeated moves never move or rename unrelated groups', () => {
    const p = make(true);
    attachPromptIdsToTargetBaibaiGroup(p, ['status'], '正文', 'body');
    attachPromptIdsToTargetBaibaiGroup(p, ['status'], '创作要求', 'write');
    expect(order(p)).toEqual(['body1', 'body2', 'write1', 'ch', 'write2', 'status', 'h', 'loose', 'note']);
    expect(groupFor(p, 'ch')).toBe('创作要求');
  });
});
