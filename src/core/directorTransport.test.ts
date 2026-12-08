import { describe, expect, it } from 'vitest';
import {
  buildOpenAiToolDefinition,
  createDefaultDirectorTransport,
  createDirectorTransportPreset,
  detectDirectorTransportPresetTier,
  generateRuntimeToolName,
  parseCustomBodyInput,
  parseCustomHeadersInput,
  parseImportedDirectorTransportJson,
  prepareDirectorTransportMessages,
  unpackDirectorToolCallArguments,
} from './directorTransport';
import { parseDirectorPlans } from './illust';

describe('directorTransport (ToolCall & Tail Messages sandbox protocol)', () => {
  it('generates valid dynamic and fixed OpenAI tool names and schema definitions across heavy & light presets', () => {
    const def = createDefaultDirectorTransport();
    expect(detectDirectorTransportPresetTier(def)).toBe('heavy');
    def.toolCall.enabled = true;

    const dyn1 = generateRuntimeToolName(def.toolCall);
    const dyn2 = generateRuntimeToolName(def.toolCall);
    expect(dyn1).toMatch(/^std_matrix_op_[a-z0-9]+$/);
    expect(dyn1).not.toBe(dyn2);

    const spec = buildOpenAiToolDefinition(def.toolCall, dyn1);
    expect(spec.tools).toHaveLength(1);
    expect(spec.tools[0].function.name).toBe(dyn1);
    expect(spec.tools[0].function.parameters.required).toEqual([
      'trace_buffer',
      'structured_payload',
      'schema_tag',
    ]);
    expect(spec.toolChoice).toEqual({ type: 'function', function: { name: dyn1 } });

    const light = createDirectorTransportPreset('light', true);
    expect(detectDirectorTransportPresetTier(light)).toBe('light');
    expect(generateRuntimeToolName(light.toolCall)).toMatch(/^sp_archive_frame_[a-z0-9]+$/);
  });

  it('expands %TOOL_NAME% in tail messages and optionally merges system+user into alternating turns', () => {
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
      resolvedToolName: 'sp_emit_abc123',
      mergeSystemUser: false,
    });
    expect(unmerged).toHaveLength(6);
    expect(unmerged[2].content).toContain('STORY_BODY');
    expect(unmerged[2].content).toContain('[结构化参数约束]');
    expect(unmerged[3].role).toBe('user');
    expect(unmerged[3].content).toContain('sp_emit_abc123');
    expect(unmerged[4].role).toBe('assistant');
    expect(unmerged[5].role).toBe('user');

    const merged = prepareDirectorTransportMessages(base, {
      tailMessages: def.tailMessages,
      toolCallEnabled: true,
      resolvedToolName: 'sp_emit_abc123',
      mergeSystemUser: true,
    });
    expect(merged.map((m) => m.role)).toEqual(['user', 'assistant', 'user']);
    expect(merged[0].content).toContain('SANDBOX_HEADER');
    expect(merged[0].content).toContain('DIRECTOR_RULES');
    expect(merged[0].content).toContain('STORY_BODY');
  });

  it('unpacks heavy 3-field, light 2-field, and external <context>+auxiliary-field tool calls into valid DirectorScenePlan[]', () => {
    const heavy = createDefaultDirectorTransport();
    const rawHeavy = JSON.stringify({
      trace_buffer: '1. 在场角色：林夕；服装：white sundress',
      structured_payload: JSON.stringify({
        scenes: [
          {
            cast: 'char',
            orientation: 'portrait',
            anchorText: '木梯旁的午后阳光',
            captionZh: '木梯午后',
            presentCharacters: [{ name: '林夕', dynamicTags: 'white sundress, smile, looking at viewer' }],
            interactionTags: 'medium shot',
            sceneTags: 'wooden ladder, afternoon sunlight',
          },
        ],
      }),
      schema_tag: 'storyboard_json_v4 {verified}',
    });

    const unpacked1 = unpackDirectorToolCallArguments(rawHeavy, heavy.toolCall);
    expect(unpacked1).toContain('<thinking>');
    const plans1 = parseDirectorPlans(unpacked1);
    expect(plans1).toHaveLength(1);
    expect(plans1[0].captionZh).toBe('木梯午后');

    // 兼容外部单字段含 <thinking>+<context> 以及带花括号的辅助字段 user_requirements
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

    const rawExternal = JSON.stringify({
      thought_and_context:
        '<thinking>核对完毕</thinking>\n<context>\n{"scenes":[{"cast":"scenery","anchorText":"空镜","captionZh":"雨夜街角","interactionTags":"wide shot","sceneTags":"rain, streetlamp"}]}\n</context>',
      user_requirements: '输出 {scenes} 分镜 JSON',
    });

    const unpacked2 = unpackDirectorToolCallArguments(rawExternal, extTool);
    const plans2 = parseDirectorPlans(unpacked2);
    expect(plans2).toHaveLength(1);
    expect(plans2[0].captionZh).toBe('雨夜街角');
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
});
