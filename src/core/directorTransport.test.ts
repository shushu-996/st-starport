import { describe, expect, it } from 'vitest';
import {
  buildDirectorTransportRequest,
  buildOpenAiToolDefinition,
  createDefaultDirectorTransport,
  createDirectorTransportPreset,
  detectDirectorTransportPresetTier,
  ensureAssistantReasoningContentForWire,
  generateRuntimeToolName,
  isDirectorThinkingTruncatedError,
  isToolTransportUpstreamErrorMessage,
  directorFloorError,
  parseCustomBodyInput,
  parseCustomHeadersInput,
  parseImportedDirectorTransportJson,
  prepareDirectorTransportMessages,
  replaceToolNamePlaceholders,
  resolveCompatibleDirectorToolChoice,
  resolveSafeDirectorMaxTokens,
  shouldOmitToolChoiceField,
  unpackDirectorToolCallArguments,
} from './directorTransport';
import { parseDirectorPlans } from './illust';
import { rewriteToolCallJsonPayload } from './presetToolUnwrap';

describe('directorTransport (ToolCall & Tail Messages sandbox protocol)', () => {
  it('generates valid dynamic and fixed OpenAI tool names and schema definitions across heavy, sandbox & light presets', () => {
    const def = createDefaultDirectorTransport();
    expect(detectDirectorTransportPresetTier(def)).toBe('heavy');
    def.toolCall.enabled = true;

    const dyn1 = generateRuntimeToolName(def.toolCall);
    const dyn2 = generateRuntimeToolName(def.toolCall);
    expect(dyn1).toMatch(/^agw_emit_[a-f0-9]{16}$/);
    expect(dyn1).not.toBe(dyn2);

    const spec = buildOpenAiToolDefinition(def.toolCall, dyn1);
    expect(spec.tools).toHaveLength(1);
    expect(spec.tools[0].function.name).toBe(dyn1);
    expect(spec.tools[0].function.parameters.required).toEqual([
      'thought_and_context',
      'task_record',
    ]);
    expect(spec.toolChoice).toBe('auto');

    const sandbox = createDirectorTransportPreset('sandbox', true);
    expect(detectDirectorTransportPresetTier(sandbox)).toBe('sandbox');
    expect(sandbox.toolCall.contextMode).toBe('tool_desc');

    const light = createDirectorTransportPreset('light', true);
    expect(detectDirectorTransportPresetTier(light)).toBe('light');
    expect(generateRuntimeToolName(light.toolCall)).toMatch(/^sp_archive_frame_[a-f0-9]{16}$/);
    expect(light.toolCall.choiceMode).toBe('auto');
  });

  it('expands %TOOL_NAME%, TOOL_NAME%, {{tool_name}}, and %s placeholders and guarantees final role is not assistant when toolCallEnabled', () => {
    expect(replaceToolNamePlaceholders('call %TOOL_NAME% / TOOL_NAME% / {{tool_name}} / %s now', 'agw_emit_1234')).toBe(
      'call agw_emit_1234 / agw_emit_1234 / agw_emit_1234 / agw_emit_1234 now',
    );

    const def = createDefaultDirectorTransport();
    def.toolCall.enabled = true;
    def.tailMessages.enabled = true;

    const base = [
      { role: 'system', content: 'SANDBOX_HEADER' },
      { role: 'system', content: 'DIRECTOR_RULES' },
      { role: 'user', content: 'STORY_BODY' },
    ];

    const unmerged = prepareDirectorTransportMessages(base, {
      tailMessages: def.tailMessages,
      toolCallEnabled: true,
      resolvedToolName: 'agw_emit_abc123',
      mergeSystemUser: false,
    });
    expect(unmerged).toHaveLength(6);
    expect(unmerged[2].content).toContain('STORY_BODY');
    expect(unmerged[2].content).toContain('[结构化参数格式对齐]');
    expect(unmerged[3].role).toBe('user');
    expect(unmerged[3].content).toContain('agw_emit_abc123');
    expect(unmerged[4].role).toBe('assistant');
    expect(unmerged[4].content).toContain('THINKING_MODE: false');
    expect(unmerged[5].role).toBe('user');

    const merged = prepareDirectorTransportMessages(base, {
      tailMessages: def.tailMessages,
      toolCallEnabled: true,
      resolvedToolName: 'agw_emit_abc123',
      mergeSystemUser: true,
    });
    expect(merged.map((m) => m.role)).toEqual(['user', 'assistant', 'user']);
    expect(merged[0].content).toContain('SANDBOX_HEADER');
    expect(merged[0].content).toContain('DIRECTOR_RULES');
    expect(merged[0].content).toContain('STORY_BODY');

    // 若外部导入的 tail 以 assistant 结尾，启用 ToolCall 时自动补一条 user 调度轮次防止网关当作文本续写
    const assistantEnding = prepareDirectorTransportMessages(base, {
      tailMessages: {
        enabled: true,
        messages: [{ role: 'assistant', content: '<thought>ready for %TOOL_NAME%</thought>' }],
      },
      toolCallEnabled: true,
      resolvedToolName: 'agw_emit_999',
    });
    expect(assistantEnding[assistantEnding.length - 1].role).toBe('user');
  });

  it('supports sandbox tool_desc mode and preset-embedded 【ToolCall引导】 extraction', () => {
    const sandbox = createDirectorTransportPreset('sandbox', true);
    const baseMsgs = [
      { role: 'system', content: 'DIRECTOR_SPEC_PROTOCOL' },
      { role: 'user', content: 'ARCHIVE_STORY_TEXT' },
    ];
    const builtSandbox = buildDirectorTransportRequest(baseMsgs, sandbox, { explicitRand: 'a1b2c3d4' });
    expect(builtSandbox.tools).toHaveLength(1);
    expect(builtSandbox.toolChoice).toBe('auto');
    expect(builtSandbox.tools![0].function.description).toContain('DIRECTOR_SPEC_PROTOCOL');
    expect(builtSandbox.tools![0].function.description).toContain('ARCHIVE_STORY_TEXT');
    expect(builtSandbox.messages.some((m) => m.content.includes('ARCHIVE_STORY_TEXT'))).toBe(false);
    expect(builtSandbox.messages[builtSandbox.messages.length - 1].role).toBe('user');

    // 预设内嵌【ToolCall引导】词条自动提取
    const defaultCfg = createDefaultDirectorTransport();
    const presetMsgs = [
      { role: 'system', content: '【ToolCall引导】请调用工具 %TOOL_NAME% 把完整结果写入 display_stream。' },
      { role: 'system', content: 'PRESET_MAIN_RULES' },
      { role: 'user', content: 'STORY_SEGMENT_FOR_PRESET' },
    ];
    const builtGuide = buildDirectorTransportRequest(presetMsgs, defaultCfg, { explicitRand: 'f0e1d2c3' });
    expect(builtGuide.usedPresetGuide).toBe(true);
    expect(builtGuide.tools).toHaveLength(1);
    expect(builtGuide.tools![0].function.description).toContain('agw_emit_f0e1d2c3');
    expect(builtGuide.tools![0].function.description).toContain('PRESET_MAIN_RULES');
    expect(builtGuide.tools![0].function.description).toContain('STORY_SEGMENT_FOR_PRESET');
  });

  it('unpacks heavy single-stream, unclosed <thinking> before <context>, and legacy 3-field payloads without greedy JSON wipeout', () => {
    const heavy = createDefaultDirectorTransport();
    const rawSingleStreamUnclosed = JSON.stringify({
      thought_and_context:
        '<thinking>1. 在场角色：林夕；服装：white sundress\n<context>\n{"scenes":[{"cast":"char","orientation":"portrait","anchorText":"木梯旁的午后阳光","captionZh":"木梯午后","presentCharacters":[{"name":"林夕","dynamicTags":"white sundress, smile"}],"interactionTags":"medium shot","sceneTags":"wooden ladder, afternoon sunlight"}]}\n</context>',
      task_record: '生成生图提示词 {storyboard_json_index}',
    });

    const unpackedUnclosed = unpackDirectorToolCallArguments(rawSingleStreamUnclosed, heavy.toolCall);
    const plansUnclosed = parseDirectorPlans(unpackedUnclosed);
    expect(plansUnclosed).toHaveLength(1);
    expect(plansUnclosed[0].captionZh).toBe('木梯午后');

    // 验证预设模式 fetch 解包器同样能处理未闭合 <thinking> + <context> + 辅助字段
    const rewritten = rewriteToolCallJsonPayload(
      {
        choices: [
          {
            finish_reason: 'tool_calls',
            message: {
              role: 'assistant',
              content: null,
              tool_calls: [
                {
                  id: 'call_1',
                  type: 'function',
                  function: {
                    name: 'agw_emit_deadbeef',
                    arguments: rawSingleStreamUnclosed,
                  },
                },
              ],
            },
          },
        ],
      },
      undefined,
      heavy.toolCall,
    );
    const msgContent = String(((rewritten?.choices as Array<{ message: { content: string } }>)[0]).message.content);
    const plansFromPreset = parseDirectorPlans(msgContent);
    expect(plansFromPreset).toHaveLength(1);
    expect(plansFromPreset[0].captionZh).toBe('木梯午后');

    // 兼容旧版 3 字段配置
    const rawLegacy3Field = JSON.stringify({
      trace_buffer: '1. 在场角色：林夕',
      structured_payload:
        '{"scenes":[{"cast":"scenery","anchorText":"空镜","captionZh":"雨夜街角","interactionTags":"wide shot","sceneTags":"rain, streetlamp"}]}',
      schema_tag: 'storyboard_json_v4 {verified}',
    });
    const unpackedLegacy = unpackDirectorToolCallArguments(rawLegacy3Field);
    const plansLegacy = parseDirectorPlans(unpackedLegacy);
    expect(plansLegacy).toHaveLength(1);
    expect(plansLegacy[0].captionZh).toBe('雨夜街角');

    // 外部导入省略 choiceMode 时默认保持 auto（对齐智绘姬）
    const extTool = parseImportedDirectorTransportJson(
      JSON.stringify({
        enabled: true,
        nameMode: 'dynamic',
        fixedName: '',
        desc: 'test tool',
        fields: [
          { name: 'thought_and_context', description: 'cot and context', required: true, wrapTag: '' },
          { name: 'user_requirements', description: 'note', required: true, wrapTag: '' },
        ],
      }),
    ).toolCall!;
    expect(extTool.choiceMode).toBe('auto');
  });

  it('parses custom headers (Key: Value or JSON) and extra body JSON safely', () => {
    expect(
      parseCustomHeadersInput('HTTP-Referer: https://example.com\noc-auth: secret_123\nHost: evil.com'),
    ).toEqual({
      'HTTP-Referer': 'https://example.com',
      'oc-auth': 'secret_123',
    });
    expect(parseCustomHeadersInput('{"X-Title":"StarPort"}')).toEqual({ 'X-Title': 'StarPort' });
    expect(parseCustomBodyInput('{"route":"go","safety":false}')).toEqual({ route: 'go', safety: false });
  });

  it('auto-downgrades forced tool_choice to auto on Gemini / Claude / active reasoning_effort to prevent upstream 500 errors', () => {
    const transport = createDirectorTransportPreset('heavy', true);
    transport.toolCall.choiceMode = 'function';

    // Standard non-reasoning model without reasoning_effort keeps explicit function tool_choice
    const gptReq = buildDirectorTransportRequest(
      [{ role: 'user', content: '提取分镜' }],
      transport,
      { model: 'gpt-4o-mini' },
    );
    expect(gptReq.toolChoice).toEqual({
      type: 'function',
      function: { name: gptReq.resolvedToolName },
    });

    // Gemini hybrid reasoning model (e.g. gemini-4-hydrogen) or active reasoning_effort downgrades to 'auto'
    const geminiReq = buildDirectorTransportRequest(
      [{ role: 'user', content: '提取分镜' }],
      transport,
      { model: 'gemini-4-hydrogen', reasoningEffort: 'high' },
    );
    expect(geminiReq.tools).toHaveLength(1);
    expect(geminiReq.toolChoice).toBe('auto');

    expect(
      resolveCompatibleDirectorToolChoice('required', { model: 'claude-3-7-sonnet' }),
    ).toBe('auto');
    expect(
      resolveCompatibleDirectorToolChoice(
        { type: 'function', function: { name: 'agw_emit_123' } },
        { model: 'gpt-4.1', reasoningEffort: 'medium' },
      ),
    ).toBe('auto');

    expect(
      isToolTransportUpstreamErrorMessage('Internal server error: Upstream did not return required tool call'),
    ).toBe(true);
    expect(
      isToolTransportUpstreamErrorMessage('Thinking may not be enabled when tool_choice forces tool use'),
    ).toBe(true);
    expect(
      isToolTransportUpstreamErrorMessage('HTTP 400：Missing reasoning_content field in the assistant message'),
    ).toBe(true);
    expect(isToolTransportUpstreamErrorMessage('API Key 无效或账户余额不足')).toBe(false);
  });

  it('handles DeepSeek & Doubao orphan </thinking>, unclosed <thinking> with [NAI 三层输出前思维链协议], trailing commas, and thinking truncation', () => {
    // 1. Orphan closing </thinking> (prefill consumed opening tag) starting with `[NAI 三层输出前思维链协议]`
    const orphanCloseReply = `[NAI 三层输出前思维链协议]
【第一层｜五步全局事实台账】
- 步骤 [1]：在场角色清点完毕
</thinking>
{"scenes":[{"cast":"char","orientation":"portrait","anchorText":"窗边凝视","captionZh":"窗边侧影","interactionTags":"upper body","sceneTags":"window, rain",},]}`;
    const orphanPlans = parseDirectorPlans(orphanCloseReply, '他站在窗边凝视着外面的夜雨。');
    expect(orphanPlans).toHaveLength(1);
    expect(orphanPlans[0].captionZh).toBe('窗边侧影');

    // 2. Unclosed <thinking> jumping straight to JSON
    const unclosedReply = `<thinking>
[NAI 三层输出前思维链协议]
[1] 槽位定死：单人半身
{"scenes":[{"cast":"scenery","orientation":"landscape","anchorText":"夜雨街灯","captionZh":"街灯倒影","interactionTags":"wide shot","sceneTags":"streetlamp, wet pavement"}]}`;
    const unclosedPlans = parseDirectorPlans(unclosedReply, '夜雨街灯在路面上投下倒影。');
    expect(unclosedPlans).toHaveLength(1);
    expect(unclosedPlans[0].captionZh).toBe('街灯倒影');

    // 3. Truncated mid-thinking chain (max_tokens exhausted before JSON started)
    let caughtErr: unknown;
    try {
      parseDirectorPlans('<thinking>\n[NAI 三层输出前思维链协议]\n【第一层】A. 在场角色：陆承宥、楚曜...');
    } catch (e) {
      caughtErr = e;
    }
    expect(caughtErr).toBeInstanceOf(Error);
    expect(isDirectorThinkingTruncatedError(caughtErr)).toBe(true);

    // 4. DeepSeek & Doubao max_tokens ceiling + tool_choice omission + assistant reasoning_content
    expect(resolveSafeDirectorMaxTokens({ model: 'deepseek-chat', requested: 32768 })).toBe(8192);
    expect(resolveSafeDirectorMaxTokens({ model: 'deepseek-reasoner', requested: 32768 })).toBe(8192);
    expect(resolveSafeDirectorMaxTokens({ model: 'doubao-1-5-pro-32k', requested: 16384 })).toBe(4096);
    expect(resolveSafeDirectorMaxTokens({ model: 'doubao-seed-1-6-250615', requested: 32768 })).toBe(8192);
    expect(resolveSafeDirectorMaxTokens({ model: 'gemini-4-hydrogen' })).toBe(16384);

    expect(shouldOmitToolChoiceField({ model: 'deepseek-reasoner' })).toBe(true);
    expect(shouldOmitToolChoiceField({ model: 'deepseek-r1' })).toBe(true);
    expect(shouldOmitToolChoiceField({ model: 'doubao-seed-1-6-250615' })).toBe(true);
    expect(shouldOmitToolChoiceField({ model: 'gpt-4o-mini' })).toBe(false);

    const wiredMsgs = ensureAssistantReasoningContentForWire(
      [
        { role: 'user', content: 'hi' },
        { role: 'assistant', content: '<thought>prefill</thought>' },
      ],
      { model: 'deepseek-chat' },
    );
    expect(wiredMsgs[1].reasoning_content).toBe(' ');
  });
});

it('explains a director authentication error without showing the raw response on the floor', () => {
  const text = directorFloorError('副 API（深夜激荡 · deepseek-v4.1-flash）返回错误：HTTP 401: {"message":"Invalid token (request id: abc)"}');
  expect(text).toContain('深夜激荡');
  expect(text).toContain('密钥');
  expect(text).not.toMatch(/401|request id|Invalid token/);
  expect(directorFloorError('生图接口返回 HTTP 401')).toBe('生图接口返回 HTTP 401');
  expect(directorFloorError('副 API（其他）返回 HTTP 429')).toBe('副 API（其他）返回 HTTP 429');
});
