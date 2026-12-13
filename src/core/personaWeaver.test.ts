import { describe, expect, it } from 'vitest';
import {
  applyWeaverTagFilters,
  assembleWeaverDiffBlocks,
  buildWeaverPromptMessages,
  computeNextAutoUpdateFloor,
  computeWeaverDiffBlocks,
  copyEligibleBranchSnapshots,
  createDefaultAutoUpdateConfig,
  DEFAULT_USER_YAML_TEMPLATE,
  extractPersonaNamesFromYaml,
  extractYamlResultFromReply,
  formatFilteredChatHistory,
  generateMultiNpcKeywords,
  generateSmartWorldbookKeywords,
  migrateLegacyPersonaWeaverStorage,
  parseOpeningSceneOptions,
  parseYamlTemplateBlocks,
  scanMessageXmlTags,
  shouldTriggerWeaverAutoUpdate,
} from './personaWeaver';

describe('personaWeaver core engine', () => {
  it('parses YAML template top-level blocks and unwraps accidental single-root wrappers', () => {
    const chips = parseYamlTemplateBlocks(DEFAULT_USER_YAML_TEMPLATE);
    expect(chips.map((c) => c.key)).toContain('基本信息');
    expect(chips.map((c) => c.key)).toContain('背景故事');
    expect(chips.find((c) => c.key === '基本信息')?.snippet).toContain('年龄:');

    const wrapped = `\`\`\`yaml
人物档案:
  根骨境界:
    灵根:
    境界:
  宗门背景:
    师承:
\`\`\``;
    const unwrappedChips = parseYamlTemplateBlocks(wrapped);
    expect(unwrappedChips.map((c) => c.key)).toEqual(['根骨境界', '宗门背景']);
  });

  it('scans XML tags from AI replies and filters chat history by floor range + include/exclude tags', () => {
    const msgs = [
      { is_user: true, mes: '<secret>user raw</secret>你好' },
      { is_user: false, mes: '<thinking>内部推理</thinking><content>黎深推了推眼镜。</content><status>好感+2</status>' },
      { is_user: false, mes: '<thinking>第二轮推理</thinking><content>风雪渐大。</content>' },
    ];
    const tags = scanMessageXmlTags(msgs);
    expect(tags).toEqual([
      { tag: 'thinking', count: 2 },
      { tag: 'content', count: 2 },
      { tag: 'status', count: 1 },
    ]);

    expect(
      applyWeaverTagFilters(
        '<!-- hidden --><thinking>推理</thinking><content>正文段落</content><status>状态栏</status>',
        ['content'],
        ['thinking'],
      ),
    ).toBe('正文段落');

    const formatted = formatFilteredChatHistory(
      [
        { floorId: 1, isUser: true, name: '你', text: '我刚下飞机' },
        { floorId: 2, isUser: false, name: '黎深', text: '<thinking>想念</thinking><content>外套披好，别着凉。</content>' },
        { floorId: 3, isUser: true, name: '你', text: '去吃火锅吧' },
      ],
      {
        preset: 'custom',
        floorFrom: '1',
        floorTo: '2',
        includeTags: ['content'],
        excludeTags: ['thinking'],
      },
    );
    expect(formatted.floorCount).toBe(2);
    expect(formatted.text).toContain('[#1] User: 我刚下飞机');
    expect(formatted.text).toContain('[#2] 黎深: 外套披好，别着凉。');
    expect(formatted.text).not.toContain('想念');
    expect(formatted.tokenEstimate).toBeGreaterThan(5);
  });

  it('extracts YAML names and generates smart worldbook trigger keywords including aliases and translated first names', () => {
    const yaml = `基本信息:
  姓名: 艾莉娅·温特斯
  别名: 白鸦, 银月医官 / 小艾
---
基本信息:
  姓名: 陆沉`;
    const names = extractPersonaNamesFromYaml(yaml);
    expect(names).toEqual(['艾莉娅·温特斯', '陆沉']);

    const userKeys = generateSmartWorldbookKeywords('艾莉娅·温特斯', yaml, ['主角']);
    expect(userKeys).toEqual(expect.arrayContaining(['艾莉娅·温特斯', '主角', '白鸦', '银月医官', '小艾', '艾莉娅']));

    const englishKeys = generateSmartWorldbookKeywords('Arthur Morgan', '基本信息:\n  姓名: Arthur Morgan');
    expect(englishKeys).toEqual(['Arthur Morgan', 'Arthur']);

    const npcKeys = generateMultiNpcKeywords(names, yaml);
    expect(npcKeys).toEqual(expect.arrayContaining(['NPC', '艾莉娅·温特斯', '艾莉娅', '陆沉']));
  });

  it('builds XiTa-wrapped prompts across preset/pure/multimodal/chat-infer/opening modes and strips {{world_info}} duplicates', () => {
    const built = buildWeaverPromptMessages({
      op: 'persona_gen',
      targetMode: 'user',
      userName: '沈星回',
      charName: '搭档',
      charInfoText: '特遣署深空猎人',
      charPersonaText: '特遣署深空猎人',
      userPersonaText: '旧人设',
      wiText: '临空市设定集',
      greetingsText: '初雪的街头',
      templateText: '基本信息:\n  姓名: {{user}}',
      requestText: '外冷内热的法医',
      currentText: '',
      presetStrategy: '自定义文风预设',
      resolvedPresetSystemPrompt: '你是作家，主角={{user}}，对手={{char}}，{{world_info}}',
      referenceImageDataUrls: ['data:image/png;base64,AAAA'],
    });

    expect(built.prefill).toBe('```yaml\n基本信息:');
    expect(built.messages).toHaveLength(4); // system(preset) + system(wi) + user(multimodal) + assistant(prefill)
    expect(built.messagesWithoutPrefill).toHaveLength(3);
    expect(String(built.messages[0].content)).toBe('你是作家，主角=沈星回，对手=搭档，');
    expect(String(built.messages[1].content)).toContain('[FILE: Global State Variables]');
    expect(Array.isArray(built.messages[2].content)).toBe(true);
    expect(built.debugPreview).toContain('附带参考图片 1 张');

    const pureOpening = buildWeaverPromptMessages({
      op: 'opening_gen',
      targetMode: 'user',
      userName: '旅人',
      charName: '馆长',
      charInfoText: '',
      charPersonaText: '神秘馆长',
      userPersonaText: '夜班实习生',
      wiText: '深夜博物馆',
      greetingsText: '',
      templateText: '',
      requestText: '雨夜停电相遇',
      currentText: '',
      presetStrategy: 'pure',
    });
    expect(pureOpening.prefill).toBe('');
    expect(pureOpening.messages).toHaveLength(1);
    expect(String(pureOpening.messages[0].content)).toContain('雨夜停电相遇');
  });

  it('extracts YAML cleanly from <think> + prefill replies and parses 4-option opening scenes', () => {
    const rawWithThinkAndPrefill = `<think>先构思年龄与职业</think>
  姓名: 林栖
  年龄: 24
  身份: 古籍修复师`;
    const extracted = extractYamlResultFromReply(rawWithThinkAndPrefill, '```yaml\n基本信息:');
    expect(extracted).toBe(`基本信息:\n  姓名: 林栖\n  年龄: 24\n  身份: 古籍修复师`);

    const rawOpenings = `<thinking>设计四个不同张力的开场</thinking>
\`\`\`markdown
【雨夜重逢】霓虹倒映在积水里，他撑着黑伞停在你面前。
\`\`\`
\`\`\`markdown
【审讯室对峙】桌上的台灯晃得人睁不开眼。
\`\`\`
\`\`\`markdown
【旧书店偶遇】顶层木梯吱呀作响，一本羊皮笔记掉进你怀里。
\`\`\`
\`\`\`markdown
【急诊室深夜】消毒水气味弥漫，他带着一身寒气推门而入。
\`\`\``;
    const slides = parseOpeningSceneOptions(rawOpenings);
    expect(slides).toHaveLength(4);
    expect(slides[0]).toContain('雨夜重逢');
    expect(slides[3]).toContain('急诊室深夜');
  });

  it('computes sentence-level LCS diff blocks and reassembles mixed old/new user selections', () => {
    const oldYaml = '姓名：林栖。\n性格：温和内敛，慢热。\n爱好：修复古籍。';
    const newYaml = '姓名：林栖。\n性格：表面温和，实则护短果决。\n爱好：修复古籍。';

    const blocks = computeWeaverDiffBlocks(oldYaml, newYaml);
    expect(blocks.some((b) => b.type === 'diff')).toBe(true);
    expect(assembleWeaverDiffBlocks(blocks)).toBe(newYaml);
    expect(assembleWeaverDiffBlocks(blocks, 'old')).toBe(oldYaml);

    const toggled = blocks.map((b) => (b.type === 'diff' ? { ...b, active: 'old' as const } : b));
    expect(assembleWeaverDiffBlocks(toggled)).toBe(oldYaml);
  });

  it('evaluates floor-interval auto-update triggers and inherits branch snapshots strictly prior to branch floor', () => {
    const cfg = {
      ...createDefaultAutoUpdateConfig(),
      enabled: true,
      interval: 20,
      delay: 3,
    };
    expect(computeNextAutoUpdateFloor({ lastUpdateFloor: 10 }, cfg)).toBe(33);
    expect(shouldTriggerWeaverAutoUpdate({ lastUpdateFloor: 10 }, 32, cfg)).toBe(false);
    expect(shouldTriggerWeaverAutoUpdate({ lastUpdateFloor: 10 }, 33, cfg)).toBe(true);

    const states = {
      'Hero_main-chat': {
        lastUpdateFloor: 40,
        lastUpdateTime: '2026-12-12T10:00:00Z',
        userUpdateCount: 2,
        npcUpdateCount: 0,
        snapshots: [
          { floor: 15, time: 't1', user: '阶段1' },
          { floor: 35, time: 't2', user: '阶段2' },
        ],
      },
    };
    const inherited = copyEligibleBranchSnapshots(states, 'Hero', 'Hero_branch-at-25', 25);
    expect(inherited).toHaveLength(1);
    expect(inherited[0].floor).toBe(15);
    expect(inherited[0].user).toBe('阶段1');
  });

  it('losslessly migrates legacy standalone st-persona-weaver localStorage keys (pw_*)', () => {
    const fakeStore = new Map<string, string>([
      [
        'pw_data_user_v1',
        JSON.stringify({
          template: '基本信息:\n  姓名: {{user}}\n  灵根:',
          request: '修仙剑修',
          result: '基本信息:\n  姓名: 苏澈\n  灵根: 天雷灵根',
        }),
      ],
      [
        'pw_data_npc_v1',
        JSON.stringify({
          template: '基本信息:\n  姓名:',
          request: '师尊',
          result: '基本信息:\n  姓名: 谢清寒',
        }),
      ],
      [
        'pw_history_v29_new_template',
        JSON.stringify([
          {
            title: '苏澈初版',
            request: '修仙剑修',
            timestamp: '12/12 16:00',
            data: { resultText: '基本信息:\n  姓名: 苏澈', genType: 'user_persona' },
          },
        ]),
      ],
      [
        'pw_ui_state_v4_preset',
        JSON.stringify({
          generationMode: 'npc',
          generationPreset: 'pure',
          avatarRef: { selectedIds: ['__user_current__', 'img_1'] },
          chatHistory: { enabled: true, preset: '30', includeTags: ['content'], excludeTags: ['thinking'] },
        }),
      ],
      [
        'pw_avatar_images_v1',
        JSON.stringify([
          { id: 'img_1', name: '立绘1', base64: 'data:image/png;base64,BBBB', tags: ['user', 'npc'], addedAt: 1700000000 },
        ]),
      ],
    ]);

    const res = migrateLegacyPersonaWeaverStorage({
      getItem: (k) => fakeStore.get(k) ?? null,
    });

    expect(res.foundLegacy).toBe(true);
    expect(res.config.migratedLegacy).toBe(true);
    expect(res.config.mode).toBe('npc');
    expect(res.config.presetStrategy).toBe('pure');
    expect(res.config.useCurrentAvatarRef).toBe(true);
    expect(res.config.selectedRefImageIds).toEqual(['img_1']);
    expect(res.config.chatFilter.enabled).toBe(true);
    expect(res.config.chatFilter.includeTags).toEqual(['content']);
    expect(res.config.userDraft.result).toContain('天雷灵根');
    expect(res.config.npcDraft.result).toContain('谢清寒');
    expect(res.config.history).toHaveLength(1);
    expect(res.avatarImages).toHaveLength(1);
    expect(res.avatarImages[0].name).toBe('立绘1');
  });
});
