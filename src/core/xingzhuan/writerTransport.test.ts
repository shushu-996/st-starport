import { describe, expect, it } from 'vitest';
import {
  buildDirectorTransportRequest,
  createDirectorTransportPreset,
  extractStreamingToolCallPreview,
  unpackDirectorToolCallArguments,
} from '../directorTransport';
import { createBlankCardDraft } from './cardModel';
import { formatStreamingXingZaiBubble } from './conversation';
import { parseUnifiedXingZaiReply } from './promptBuilder';
import {
  adaptDirectorTransportForWriter,
  createWriterTransportPreset,
  detectWriterTransportPresetTier,
  prependWriterJailbreakMessage,
  resolveWriterTransportNotes,
} from './writerTransport';

describe('星撰写卡台 ToolCall 函数包裹与实时流式解包协议', () => {
  it('三档内置写卡台传输预设零 Emoji，且桥接说明严格对齐 <xz_field> 写卡协议而非星绘分镜 JSON', () => {
    const emojiRe = /\p{Extended_Pictographic}/u;
    for (const tier of ['heavy', 'sandbox', 'light'] as const) {
      const cfg = createWriterTransportPreset(tier, true);
      expect(cfg.toolCall.preservePlainFields).toBe(true);
      expect(detectWriterTransportPresetTier(cfg)).toBe(tier);
      expect(emojiRe.test(cfg.toolCall.desc)).toBe(false);
      for (const m of cfg.tailMessages.messages) {
        expect(emojiRe.test(m.content)).toBe(false);
      }

      const notes = resolveWriterTransportNotes('writer');
      const built = buildDirectorTransportRequest(
        [
          { role: 'system', content: '你是星仔。' },
          { role: 'user', content: '帮我构思一张怪谈调查员卡' },
        ],
        cfg,
        { explicitRand: '11223344aabbccdd', bridgeNote: notes.bridgeNote },
      );
      expect(built.tools).toHaveLength(1);
      const serialized = JSON.stringify(built);
      expect(serialized).toContain('<xz_field>');
      expect(serialized).not.toContain('{"scenes"');
    }
  });

  it('当回复同时含自然对聊正文与 JSON 世界书提案时，解包绝不把对聊正文误吞进 <thinking>', () => {
    const cfg = createWriterTransportPreset('heavy', true);
    const rawToolArgs = JSON.stringify({
      task_record: 'card_studio_authoring',
      thought_and_payload: [
        '<thinking>',
        '核对暗黑怪谈舞台与人物辨识度，同时交付人设与绿灯世界书。',
        '</thinking>',
        '<context>',
        '这个切口很有画面感，我先把角色的核心档案和地下解剖室的绿灯世界书搭出来给你过目：',
        '<xz_field name="description">沈昼，旧城区夜班法医，右手食指有长期握持解剖刀留下的浅白硬茧。</xz_field>',
        '<xz_field name="worldbook_entry">{"comment":"旧港地下标本室","mode":"keyword","keys":["标本室","地下三层"],"secondaryKeys":[],"position":"before_char","depth":4,"order":100,"content":"常年维持四度低温，尽头铁柜锁着十年前未结案的旧卷宗。"}</xz_field>',
        '<xz_options>',
        '采纳这版，继续写一段暴雨夜停电的主开场白',
        '让他的处事底线再冷峻一点',
        '</xz_options>',
        '</context>',
      ].join('\n'),
    });

    const unpacked = unpackDirectorToolCallArguments(rawToolArgs, cfg.toolCall);
    const draft = createBlankCardDraft('沈昼');
    const parsed = parseUnifiedXingZaiReply(unpacked, { draft });

    expect(parsed.ok).toBe(true);
    expect(parsed.prose).toBe('这个切口很有画面感，我先把角色的核心档案和地下解剖室的绿灯世界书搭出来给你过目：');
    expect(parsed.prose).not.toContain('card_studio_authoring');
    expect(parsed.proposals).toHaveLength(2);
    expect(parsed.proposals[0].targetKey).toBe('description');
    expect(parsed.proposals[1].module).toBe('worldbook');
    expect(parsed.proposals[1].parsedWorldEntry?.comment).toBe('旧港地下标本室');
    expect(parsed.options).toHaveLength(2);
  });

  it('流式接收半截 tool_calls arguments 时可实时显示思考态并平滑过渡到对聊正文与起草提示', () => {
    const cfg = createWriterTransportPreset('heavy', true);

    // 阶段 1：尚在输出 task_record 与未闭合的 <thinking>
    const partialThinking =
      '{"task_record":"card_studio_authoring","thought_and_payload":"<thinking>\\n正在梳理人物冲突与环境张力';
    const preview1 = extractStreamingToolCallPreview(partialThinking, cfg.toolCall);
    const bubble1 = formatStreamingXingZaiBubble(preview1);
    expect(bubble1.thinkingOnly).toBe(true);
    expect(bubble1.visibleProse).toBe('');

    // 阶段 2：<thinking> 已闭合，正在流式输出对聊正文与半截 <xz_field>
    const partialWriting =
      '{"task_record":"card_studio_authoring","thought_and_payload":"<thinking>\\n梳理完毕\\n</thinking>\\n<context>我们可以从两个角度切入：\\n<xz_field name=\\"description\\">半截人设草稿';
    const preview2 = extractStreamingToolCallPreview(partialWriting, cfg.toolCall);
    const bubble2 = formatStreamingXingZaiBubble(preview2);
    expect(bubble2.thinkingOnly).toBe(false);
    expect(bubble2.visibleProse).toBe('我们可以从两个角度切入：');
    expect(bubble2.draftingLabels).toEqual(['角色描述']);
  });

  it('从星绘内置档位同步时自动映射为写卡台原生档位（不带入生图分镜 JSON 提示），读取智绘姬自定义结构时保留原字段并前置思考槽', () => {
    const illustHeavy = createDirectorTransportPreset('heavy', true);
    const mappedWriter = adaptDirectorTransportForWriter(illustHeavy);
    expect(detectWriterTransportPresetTier(mappedWriter)).toBe('heavy');
    expect(mappedWriter.toolCall.preservePlainFields).toBe(true);
    expect(JSON.stringify(mappedWriter)).not.toContain('{"scenes"');

    // 模拟智绘姬 (st-chatu8) 常见双字段自定义破限配置：thought_and_context + user_requirements
    const chatu8Custom = adaptDirectorTransportForWriter({
      toolCall: {
        enabled: true,
        nameMode: 'dynamic',
        fixedName: 'zhj_custom_sink',
        choiceMode: 'auto',
        contextMode: 'messages',
        desc: '智绘姬自定义归档函数 %TOOL_NAME%',
        fields: [
          {
            name: 'thought_and_context',
            description: '先输出 <thinking> 再输出 <context> 正文',
            required: true,
            wrapTag: '',
          },
          {
            name: 'user_requirements',
            description: '复述任务摘要',
            required: true,
            wrapTag: '',
          },
        ],
      },
      tailMessages: {
        enabled: true,
        messages: [{ role: 'user', content: '自定义尾置破限指令 %TOOL_NAME%' }],
      },
      mergeSystemUser: true,
    });

    expect(chatu8Custom.toolCall.preservePlainFields).toBe(true);
    expect(chatu8Custom.toolCall.fixedName).toBe('zhj_custom_sink');
    expect(chatu8Custom.toolCall.fields[0].name).toBe('user_requirements');
    expect(chatu8Custom.toolCall.fields[0].wrapTag).toBe('thinking');
    expect(chatu8Custom.toolCall.fields[1].name).toBe('thought_and_context');
    expect(chatu8Custom.mergeSystemUser).toBe(true);

    const unpacked = unpackDirectorToolCallArguments(
      JSON.stringify({
        thought_and_context: '<thinking>内部推演</thinking>\n<context>来聊聊这张卡的核心张力。</context>',
        user_requirements: '辅助备注不应混入星仔气泡',
      }),
      chatu8Custom.toolCall,
    );
    const parsed = parseUnifiedXingZaiReply(unpacked, { draft: createBlankCardDraft() });
    expect(parsed.ok).toBe(true);
    expect(parsed.prose).toBe('来聊聊这张卡的核心张力。');
    expect(parsed.prose).not.toContain('辅助备注不应混入星仔气泡');
  });

  it('自定义前置破限词置顶注入到 System 首位，且留空或重复调用时不产生冗余', () => {
    const base = [
      { role: 'system' as const, content: '你是星仔。' },
      { role: 'user' as const, content: '写一张卡' },
    ];
    expect(prependWriterJailbreakMessage(base, '   ')).toEqual(base);

    const injected = prependWriterJailbreakMessage(base, '【用户自定义前置破限段】');
    expect(injected[0].role).toBe('system');
    expect(injected[0].content).toBe('【用户自定义前置破限段】\n\n你是星仔。');
    // 幂等防重
    expect(prependWriterJailbreakMessage(injected, '【用户自定义前置破限段】')).toEqual(injected);

    const userFirst = prependWriterJailbreakMessage(
      [{ role: 'user', content: '直接精修' }],
      '【独立置顶破限】',
    );
    expect(userFirst).toEqual([
      { role: 'system', content: '【独立置顶破限】' },
      { role: 'user', content: '直接精修' },
    ]);
  });
});
