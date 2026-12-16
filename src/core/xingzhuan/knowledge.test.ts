import { describe, expect, it } from 'vitest';
import { createBlankCardDraft, createBlankWorldEntry } from './cardModel';
import { CHARACTER_CRAFT_TIPS, getKnowledgePacket } from './knowledge';
import {
  buildAutoRepairMessages,
  buildCopilotMessages,
  buildTrialRunPlan,
  parseAndValidateCopilotOutput,
} from './promptBuilder';

describe('knowledge 单点按需知识包与 promptBuilder 协议校验', () => {
  it('六大模块知识包按需独立挂载（每段 3~7KB 以内且互不串味）', () => {
    const modules = ['meta', 'character', 'worldbook', 'rules', 'greetings', 'regex'] as const;
    for (const mod of modules) {
      const pkt = getKnowledgePacket(mod);
      expect(pkt.module).toBe(mod);
      expect(pkt.body.length).toBeGreaterThan(200);
      expect(pkt.body.length).toBeLessThan(7000);
    }

    const draft = createBlankCardDraft('温言');
    const msgs = buildCopilotMessages({
      draft,
      module: 'greetings',
      targetField: 'first_mes',
      targetFieldLabel: '主开场白',
      currentText: '',
      userInstruction: '写一段雨夜茶馆初遇开场白',
      mode: 'draft',
    });

    expect(msgs[0].content).toContain('工序规范：角色卡开场白');
    // 绝不混入正则或世界书专项工序规范包
    expect(msgs[0].content).not.toContain('工序规范：本卡绑定正则规则');
    expect(msgs[0].content).not.toContain('工序规范：本卡世界书');
    expect(CHARACTER_CRAFT_TIPS.length).toBeGreaterThanOrEqual(5);
  });

  it('剥离 <think> 思考链并支持 <xz_field> 与 <xz_patch> 双轨解析与硬校验拦截', () => {
    const okFull = parseAndValidateCopilotOutput(
      '<think>构思一下如何自然开场</think>\n已调整语气：\n<xz_field name="description">在海港守灯的 {{char}} 瞥了 {{user}} 一眼。</xz_field>',
      { expectedField: 'description', currentText: '' },
    );
    expect(okFull.ok).toBe(true);
    expect(okFull.proposedText).toBe('在海港守灯的 {{char}} 瞥了 {{user}} 一眼。');
    expect(okFull.explanation).toContain('已调整语气');

    // 局部补丁合成
    const orig = '第一段保持不动。\n第二段年龄是 19 岁。\n第三段保持不动。';
    const okPatch = parseAndValidateCopilotOutput(
      '<xz_patch field="description"><find>第二段年龄是 19 岁。</find><replace>第二段年龄是 24 岁。</replace></xz_patch>',
      { expectedField: 'description', currentText: orig },
    );
    expect(okPatch.ok).toBe(true);
    expect(okPatch.proposedText).toBe('第一段保持不动。\n第二段年龄是 24 岁。\n第三段保持不动。');

    // 未闭合标签或错误宏拼写一律拦截并可构造返修消息
    const badMacro = parseAndValidateCopilotOutput(
      '<xz_field name="description">你好 {{user}</xz_field>',
      { expectedField: 'description', currentText: '' },
    );
    expect(badMacro.ok).toBe(false);
    expect(badMacro.errors.join(' ')).toContain('{{user}');

    const repairMsgs = buildAutoRepairMessages(
      [{ role: 'system', content: 'sys' }, { role: 'user', content: 'req' }],
      '<xz_field name="description">你好 {{user}',
      badMacro.errors,
      'description',
    );
    expect(repairMsgs).toHaveLength(4);
    expect(repairMsgs[3].content).toContain('系统硬校验未通过');
  });

  it('免建档试跑精准拼装常驻设定并按用户输入激活绿灯世界书', () => {
    const draft = createBlankCardDraft('裴渡');
    draft.character.description = '{{char}}是渡口摆渡人。';
    draft.greetings.firstMes = '江面起雾了，{{char}}把竹篙抵在青石阶上。';
    draft.worldbook.entries = [
      {
        ...createBlankWorldEntry(0),
        comment: '渡口铁律',
        content: '子时之后渡船只载持有铜钱信物之人。',
        mode: 'always',
        enabled: true,
      },
      {
        ...createBlankWorldEntry(1),
        comment: '白骨灯笼传闻',
        content: '雾中亮起白骨灯笼时，江心会有旧船浮出。',
        mode: 'keyword',
        keys: ['灯笼', '白骨灯笼'],
        enabled: true,
      },
      {
        ...createBlankWorldEntry(2),
        comment: '未命中支线',
        content: '这段不该被触发。',
        mode: 'keyword',
        keys: ['皇城司'],
        enabled: true,
      },
    ];

    const plan = buildTrialRunPlan({
      draft,
      userMessage: '我提着一盏灯笼走下石阶，问他今夜还渡不渡江。',
      userName: '阿宁',
    });

    expect(plan.alwaysEntriesCount).toBe(1);
    expect(plan.matchedGreenEntries.map((e) => e.comment)).toEqual(['白骨灯笼传闻']);
    expect(plan.messages[0].content).toContain('裴渡是渡口摆渡人。');
    expect(plan.messages[0].content).toContain('子时之后渡船只载持有铜钱信物之人。');
    expect(plan.messages[0].content).toContain('雾中亮起白骨灯笼时');
    expect(plan.messages[0].content).not.toContain('这段不该被触发');
    expect(plan.messages[1]).toEqual({
      role: 'assistant',
      content: '江面起雾了，裴渡把竹篙抵在青石阶上。',
    });
  });
});
