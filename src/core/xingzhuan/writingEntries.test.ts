import { describe, expect, it } from 'vitest';
import { createBlankCardDraft } from './cardModel';
import { buildUnifiedXingZaiMessages } from './promptBuilder';
import {
  BUILTIN_WRITING_ENTRIES,
  extractImportableEntriesFromJson,
  getDefaultEnabledEntryIds,
  migrateLegacyCraftTipsToEntryIds,
  resolveActiveWritingEntries,
} from './writingEntries';

describe('星仔可开关写作条目体系（手动工序优先 + 未选智能兜底 + 预设导入）', () => {
  it('内置 25 条分级条目零 Emoji，且默认开启项仅含护栏不阻断智能兜底', () => {
    expect(BUILTIN_WRITING_ENTRIES.length).toBe(25);
    const ids = new Set<string>();
    const emojiRe = /\p{Extended_Pictographic}/u;
    for (const item of BUILTIN_WRITING_ENTRIES) {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.prompt.length).toBeGreaterThan(80);
      expect(emojiRe.test(item.label)).toBe(false);
      expect(emojiRe.test(item.shortDesc)).toBe(false);
      expect(emojiRe.test(item.prompt)).toBe(false);
    }

    const defaults = getDefaultEnabledEntryIds();
    const resolved = resolveActiveWritingEntries(defaults);
    expect(resolved.isManualWorkflowActive).toBe(false);
    expect(resolved.activeGuardrailEntries.length).toBeGreaterThanOrEqual(2);
  });

  it('工序全关时按话题智能兜底并叠加护栏；手动开启工序后最高优先级精准接管', () => {
    const draft = createBlankCardDraft('沈砚');

    // 1. 仅开启护栏（无手动工序） -> 聊开场白时智能兜底挂载开场白规范 + 叠加绝对零度护栏
    const autoMsgs = buildUnifiedXingZaiMessages({
      draft,
      coachMode: 'veteran',
      userMessage: '帮我想三个雨夜开场白的第一幕镜头',
      enabledEntryIds: ['gr-zero-degree', 'gr-direct-prose'],
    });
    expect(autoMsgs[0].content).toContain('[工序规范：角色卡开场白');
    expect(autoMsgs[0].content).toContain('[文风护栏：绝对零度与白描去八股]');
    expect(autoMsgs[0].content).toContain('[文风护栏：直白顺畅表达与模型高频烂俗词禁令]');
    expect(autoMsgs[0].content).not.toContain('作者手动开启的专项写作工序');

    // 2. 手动开启「性格调色盘 + 二次解释 + MVU 变量结构脚本」 -> 精准接管工序，不混入自动猜测的开场白包
    const manualMsgs = buildUnifiedXingZaiMessages({
      draft,
      coachMode: 'veteran',
      userMessage: '哪怕这句话提到了开场白，这轮也只按我手动点开的条目走',
      enabledEntryIds: ['wf-palette', 'wf-reinterpret', 'adv-mvu-schema', 'gr-zero-degree'],
    });
    expect(manualMsgs[0].content).toContain('作者手动开启的专项写作工序');
    expect(manualMsgs[0].content).toContain('[专项工序：性格调色盘');
    expect(manualMsgs[0].content).toContain('[专项工序：二次解释');
    expect(manualMsgs[0].content).toContain('[进阶工序：MVU 变量结构脚本');
    expect(manualMsgs[0].content).toContain('[文风护栏：绝对零度与白描去八股]');
    expect(manualMsgs[0].content).not.toContain('[工序规范：角色卡开场白');
  });

  it('同时开启特化偏好专卡与绝对零度护栏时自动注入放宽克制协调说明', () => {
    const draft = createBlankCardDraft('江彻');
    const msgs = buildUnifiedXingZaiMessages({
      draft,
      coachMode: 'veteran',
      userMessage: '来设计核心反差卖点',
      enabledEntryIds: ['wf-xp-special', 'gr-zero-degree'],
    });
    expect(msgs[0].content).toContain('[专项工序：特化卖点与核心张力专卡]');
    expect(msgs[0].content).toContain('可适度放宽冷峻克制以保障核心张力');
  });

  it('旧版塑造锦囊平滑迁移且支持从酒馆预设/世界书 JSON 清洗宏与 Emoji 后导入', () => {
    const migrated = migrateLegacyCraftTipsToEntryIds(['two-keep-three-free', 'look-mirrors-heart']);
    expect(migrated).toContain('gr-two-keep-three-free');
    expect(migrated).toContain('gr-zero-degree');
    // look-mirrors-heart 对应专项工序，迁移时不默认强制打开以免阻断智能兜底
    expect(migrated).not.toContain('wf-char-basic');

    // 模拟含 ST 宏注释、addvar 包裹与分隔占位的酒馆预设 JSON
    const samplePresetJson = JSON.stringify({
      prompts: [
        { identifier: 'main', name: '作者声明', content: '{{// 内部说明}}{{trim}}' },
        { identifier: '1', name: '防429', content: 'padding'.repeat(20) },
        {
          identifier: '15',
          name: '性格调色盘进阶',
          content:
            '{{// 注释头}}{{addvar::template_knowledge::请引导用户拆解底色与跨特质衍生}}{{trim}}\n<template>\n详细引导流程说明，至少超过三十六个字符以通过有效条目过滤检查。\n</template>',
        },
        {
          identifier: '36',
          name: '私房去味禁词',
          content: '<rule>\n劣等创作：指尖泛白、喉结滚动。\n优化方式：严禁使用以上套词，改为具体动作白描。\n</rule>',
        },
      ],
    });

    const imported = extractImportableEntriesFromJson(samplePresetJson);
    expect(imported).toHaveLength(2);
    expect(imported[0].label).toBe('性格调色盘进阶');
    expect(imported[0].role).toBe('workflow');
    expect(imported[0].prompt).toContain('请引导用户拆解底色与跨特质衍生');
    expect(imported[0].prompt).not.toContain('{{addvar');
    expect(imported[0].prompt).not.toContain('注释头');

    expect(imported[1].label).toBe('私房去味禁词');
    expect(imported[1].role).toBe('guardrail');
  });
});
