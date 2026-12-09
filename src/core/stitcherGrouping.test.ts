import { describe, expect, it } from 'vitest';
import { attachPromptIdsToTargetBaibaiGroup, buildPresetGroupingModel, detachPromptIdsFromTargetBaibaiGroup, dropPresetItemsIntoGroup, extractPresetInspectItems, movePresetGroupBlock, stepPresetItemInGroupedOrder } from '../bundled/stitcher';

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

describe('dragging an entire preset group', () => {
  const create = () => {
    const ids = ['a1', 'a2', 'b1', 'b2', 'solo', 'c1', 'c2'];
    return {
      prompts: ids.map((identifier) => ({ identifier, name: identifier, content: 'prompt' })),
      prompt_order: [
        { character_id: 100001, order: ids.map((identifier) => ({ identifier, enabled: identifier !== 'b2' })) },
        { character_id: 17, order: ['c1', 'a1', 'a2', 'solo', 'b2', 'b1'].map((identifier) => ({ identifier, enabled: identifier === 'b2' })) },
        { character_id: 42, order: ['b2', 'b1'].map((identifier) => ({ identifier, enabled: false })) },
      ],
      extensions: { baibaiToolkit: { presetPromptGroups: {
        groups: [{ id: 'a', name: '正文' }, { id: 'b', name: '创作要求' }, { id: 'c', name: '结尾' }],
        prompts: { a1: 'a', a2: 'a', b1: 'b', b2: 'b', c1: 'c', c2: 'c' },
      } } },
    };
  };

  it('moves the selected block after the entire destination and preserves each character’s row flags and memberships', () => {
    const p = create();
    const flags = p.prompt_order.map((bucket) => Object.fromEntries(bucket.order.map((r) => [r.identifier, r.enabled])));
    const grouping = JSON.stringify(p.extensions);
    expect(movePresetGroupBlock(p, ['a1', 'a2'], ['b1', 'b2'], 'after')).toBe(true);
    expect(p.prompt_order.map((bucket) => bucket.order.map((row) => row.identifier))).toEqual([
      ['b1', 'b2', 'a1', 'a2', 'solo', 'c1', 'c2'], ['c1', 'solo', 'b2', 'b1', 'a1', 'a2'], ['b2', 'b1'],
    ]);
    expect(p.prompt_order.map((bucket) => Object.fromEntries(bucket.order.map((r) => [r.identifier, r.enabled])))).toEqual(flags);
    expect(JSON.stringify(p.extensions)).toBe(grouping);
    const reopened = JSON.parse(JSON.stringify(p));
    const model = buildPresetGroupingModel(extractPresetInspectItems(reopened).filter((i) => i.inOrder), reopened);
    expect(model.entries.filter((e) => e.kind === 'group').map((e) => e.groupName)).toEqual(['创作要求', '正文', '结尾']);
  });

  it('rejects self drops, unknown targets and no-op drops without editing other character orders', () => {
    const p = create();
    const before = JSON.stringify(p);
    expect(movePresetGroupBlock(p, ['a1', 'a2'], ['a1', 'a2'], 'before')).toBe(false);
    expect(movePresetGroupBlock(p, ['a1', 'a2'], ['missing'], 'after')).toBe(false);
    expect(movePresetGroupBlock(p, ['a1', 'a2'], ['b1', 'b2'], 'before')).toBe(false);
    expect(JSON.stringify(p)).toBe(before);
  });

  it('keeps a purely visual divider group from swallowing a loose row after a move', () => {
    const p = create();
    p.prompts[0] = { identifier: 'a1', name: '──目录──', content: '' };
    p.extensions.baibaiToolkit.presetPromptGroups = {
      groups: p.extensions.baibaiToolkit.presetPromptGroups.groups.slice(1),
      prompts: { a1: '', a2: '', b1: 'b', b2: 'b', c1: 'c', c2: 'c' },
    };
    expect(movePresetGroupBlock(p, ['a1', 'a2'], ['solo'], 'before')).toBe(true);
    const model = buildPresetGroupingModel(extractPresetInspectItems(p).filter((i) => i.inOrder), p);
    expect(model.entries.some((e) => e.kind === 'item' && e.item.identifier === 'solo')).toBe(true);
    const moved = model.entries.find((e) => e.kind === 'group' && e.groupName === '目录');
    expect(moved?.kind === 'group' && moved.items.map((i) => i.identifier)).toEqual(['a1', 'a2']);
  });
});

describe('dropping preset rows onto a group title', () => {
  it('joins a collapsed legacy group without moving unrelated rows or changing flags', () => {
    const ids = ['a1', 'a2', 'b1', 'status', 'b2'];
    const p = {
      prompts: ids.map((identifier) => ({ identifier, name: identifier === 'status' ? '状态栏' : identifier, content: 'prompt' })),
      prompt_order: [{ character_id: 100001, order: ids.map((identifier) => ({ identifier, enabled: identifier !== 'status' })) }],
      extensions: { luker: { prompt_groups: [
        { id: 'a', name: '正文', collapsed: true, identifiers: ['a1', 'a2'] },
        { id: 'b', name: '创作要求', identifiers: ['b1', 'status', 'b2'] },
      ] } },
    };
    expect(dropPresetItemsIntoGroup(p, ['status'], 'bbt:a')?.id).toBe('a');
    expect(p.prompt_order[0].order.map((e) => e.identifier)).toEqual(['a1', 'a2', 'status', 'b1', 'b2']);
    expect(p.prompt_order[0].order[2].enabled).toBe(false);
    const reopened = JSON.parse(JSON.stringify(p));
    const model = buildPresetGroupingModel(extractPresetInspectItems(reopened), reopened);
    expect(model.entries.map((entry) => entry.kind === 'group' && [entry.groupName, entry.items.map((e) => e.identifier)])).toEqual([['正文',['a1','a2','status']], ['创作要求',['b1','b2']]]);
    const before = JSON.stringify(p);
    expect(dropPresetItemsIntoGroup(p, ['a1','a2','status'], 'bbt:a')).toBeNull();
    expect(dropPresetItemsIntoGroup(p, ['status'], 'bbt:missing')).toBeNull();
    expect(JSON.stringify(p)).toBe(before);
  });

  it('can drop onto a group defined by a visual separator', () => {
    const ids = ['top', 'style', 'status', 'context'];
    const p = {
      prompts: ids.map((identifier) => ({ identifier, name: identifier === 'top' ? '──正文──' : identifier, content: identifier === 'top' ? '' : 'prompt', system_prompt: identifier === 'context' })),
      prompt_order: [{ character_id: 100001, order: ids.map((identifier) => ({ identifier, enabled: true })) }],
    };
    // Only style is shown under the divider; a built-in boundary protects the loose row.
    p.prompt_order[0].order = [0,1,3,2].map((i) => p.prompt_order[0].order[i]);
    const model = buildPresetGroupingModel(extractPresetInspectItems(p), p);
    const target = model.entries.find((entry) => entry.kind === 'group');
    expect(target?.kind).toBe('group');
    if (target?.kind !== 'group') return;
    expect(dropPresetItemsIntoGroup(p, ['status'], target.groupKey)?.name).toBe('正文');
    expect(p.prompt_order[0].order.map((e) => e.identifier)).toEqual(['top','style','status','context']);
  });
});

describe('inserting a dragged row between the rows of a different group', () => {
  function example(initial: string[]) {
    return {
      prompts: initial.map((identifier) => ({ identifier, name: identifier, content: 'prompt' })),
      prompt_order: [
        { character_id: 100001, order: initial.map((identifier) => ({ identifier, enabled: identifier !== 'mo' })) },
        { character_id: 17, order: initial.map((identifier) => ({ identifier, enabled: identifier === 'mo' })) },
      ],
      extensions: { baibaiToolkit: { presetPromptGroups: {
        groups: [{ id: 'top', name: '顶部' }, { id: 'jail', name: '顶部越狱' }],
        prompts: { mo: 'top', other: 'top', j1: 'jail', j2: 'jail', j3: 'jail' },
      } } },
    };
  }
  it.each([
    ['mo','other','j1','j2','j3'],
    ['other','j1','j2','mo','j3'],
  ])('moves and regroups, including a row already physically at the target slot: %j', (...initial) => {
    const p = example(initial);
    const targetKey = buildPresetGroupingModel(extractPresetInspectItems(p), p).entries.find(
      (entry) => entry.kind === 'group' && entry.items.some((item) => item.identifier === 'j3'),
    );
    expect(targetKey?.kind).toBe('group');
    if (targetKey?.kind !== 'group') return;
    const beforeFlags = p.prompt_order.map((bucket) => Object.fromEntries(bucket.order.map((row) => [row.identifier, row.enabled])));
    expect(dropPresetItemsIntoGroup(p, ['mo'], targetKey.groupKey, { identifier: 'j3', side: 'before' })?.name).toBe('顶部越狱');
    expect(p.prompt_order[0].order.map((row) => row.identifier)).toEqual(['other','j1','j2','mo','j3']);
    expect(p.prompt_order.map((bucket) => Object.fromEntries(bucket.order.map((row) => [row.identifier, row.enabled])))).toEqual(beforeFlags);
    const reopened = JSON.parse(JSON.stringify(p));
    expect(buildPresetGroupingModel(extractPresetInspectItems(reopened), reopened).entries.map((e) =>
      e.kind === 'group' && [e.groupName, e.items.map((item) => item.identifier)],
    )).toEqual([['顶部',['other']],['顶部越狱',['j1','j2','mo','j3']]]);
  });
  it('does not accept an anchor outside the destination group', () => {
    const p = example(['mo','other','j1','j2','j3']);
    const before = JSON.stringify(p);
    expect(dropPresetItemsIntoGroup(p, ['mo'], 'bbt:jail', { identifier: 'other', side: 'before' })).toBeNull();
    expect(JSON.stringify(p)).toBe(before);
  });
});

describe('preset arrow keys follow the neighboring row in grouped view', () => {
  it('moves 1→2→3, joins the destination group in the first step, and never splits it', () => {
    const initial = ['mo', 'j1', 'j2', 'j3', 'loose', 't2'];
    const preset = {
      prompts: initial.map(identifier => ({ identifier, name: identifier, content: 'prompt' })),
      prompt_order: [
        { character_id: 100001, order: initial.map(identifier => ({ identifier, enabled: identifier === 'mo' })) },
        { character_id: 17, order: initial.map(identifier => ({ identifier, enabled: identifier !== 'mo' })) },
      ],
      extensions: {
        luker: { prompt_groups: [
          { id: 'top', name: '顶部', identifiers: ['mo','t2'] },
          { id: 'jail', name: '顶部越狱', identifiers: ['j1','j2','j3'], collapsed: true },
        ] },
      },
    };
    const model = () => buildPresetGroupingModel(extractPresetInspectItems(preset), preset).entries;
    const groupNames = () => model().filter(e => e.kind === 'group').map(e => e.groupName);
    const order = () => preset.prompt_order[0].order.map(row => row.identifier);
    expect(stepPresetItemInGroupedOrder(preset, 'mo', 'up')).toBe(false);
    expect(stepPresetItemInGroupedOrder(preset, 'mo', 'down')).toBe(true);
    expect(order()).toEqual(['j1','mo','j2','j3','loose','t2']);
    expect(groupNames()).toEqual(['顶部越狱','顶部']);
    expect(stepPresetItemInGroupedOrder(preset, 'mo', 'down')).toBe(true);
    expect(order()).toEqual(['j1','j2','mo','j3','loose','t2']);
    expect(groupNames()).toEqual(['顶部越狱','顶部']);
    expect(stepPresetItemInGroupedOrder(preset, 'mo', 'down')).toBe(true);
    expect(stepPresetItemInGroupedOrder(preset, 'mo', 'down')).toBe(true);
    expect(model().some(e => e.kind === 'item' && e.item.identifier === 'mo')).toBe(true);
    expect(stepPresetItemInGroupedOrder(preset, 'mo', 'up')).toBe(true);
    expect(stepPresetItemInGroupedOrder(preset, 'mo', 'up')).toBe(true);
    expect(groupNames()).toEqual(['顶部越狱','顶部']);
    expect(preset.prompt_order.map(b => b.order.find(row => row.identifier === 'mo')?.enabled)).toEqual([true,false]);
  });
});
