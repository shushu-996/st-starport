import { describe, expect, it } from 'vitest';
import {
  extractPayloadFromToolArguments,
  rewriteToolCallJsonPayload,
  unwrapPresetToolCallResponse,
} from './presetToolUnwrap';

describe('presetToolUnwrap multi-protocol response unwrapper', () => {
  it('unwraps OpenAI JSON tool_calls, ignores sync probes, and closes unclosed <think> prefixes', () => {
    const raw = {
      id: 'chatcmpl-1',
      choices: [
        {
          index: 0,
          finish_reason: 'tool_calls',
          message: {
            role: 'assistant',
            content: '<think>\n正在清点镜头构图与人物穿着',
            tool_calls: [
              {
                id: 'call_probe',
                type: 'function',
                function: { name: 'state_probe', arguments: '{"query":"sync"}' },
              },
              {
                id: 'call_out',
                type: 'function',
                function: {
                  name: 'emit_response',
                  arguments: JSON.stringify({
                    content: '{"scenes":[{"cast":"solo","captionZh":"雨夜街灯"}]}',
                  }),
                },
              },
            ],
          },
        },
      ],
    };

    const out = rewriteToolCallJsonPayload(raw);
    expect(out).not.toBeNull();
    const msg = (out!.choices as Array<{ finish_reason: string; message: Record<string, unknown> }>)[0];
    expect(msg.finish_reason).toBe('stop');
    expect(msg.message.tool_calls).toBeUndefined();
    expect(msg.message.content).toBe(
      '<think>\n正在清点镜头构图与人物穿着\n</think>\n{"scenes":[{"cast":"solo","captionZh":"雨夜街灯"}]}',
    );
  });

  it('unwraps Google Gemini native functionCall and Anthropic Claude native tool_use JSON responses', () => {
    const gemini = {
      candidates: [
        {
          content: {
            role: 'model',
            parts: [
              { functionCall: { name: 'context', args: { note: 'ignored' } } },
              {
                functionCall: {
                  name: 'structured_output',
                  args: { content: '<thinking>核对完毕</thinking>\n{"scenes":[]}' },
                },
              },
            ],
          },
        },
      ],
    };
    const gOut = rewriteToolCallJsonPayload(gemini) as {
      candidates: Array<{ content: { parts: Array<{ text?: string; functionCall?: unknown }> } }>;
    };
    expect(gOut).not.toBeNull();
    expect(gOut.candidates[0].content.parts.some((p) => Boolean(p.functionCall) && (p.functionCall as { name: string }).name === 'structured_output')).toBe(false);
    expect(gOut.candidates[0].content.parts.at(-1)?.text).toContain('{"scenes":[]}');

    const claude = {
      content: [
        { type: 'text', text: '<thinking>前置构图分析' },
        {
          type: 'tool_use',
          id: 'toolu_01',
          name: 'structured_output',
          input: { content: '{"scenes":[{"captionZh":"钟楼雪夜"}]}' },
        },
      ],
      stop_reason: 'tool_use',
    };
    const cOut = rewriteToolCallJsonPayload(claude) as {
      content: Array<{ type: string; text?: string }>;
      stop_reason: string;
    };
    expect(cOut).not.toBeNull();
    expect(cOut.stop_reason).toBe('end_turn');
    expect(cOut.content.map((b) => b.text).join('')).toContain('</thinking>\n{"scenes":[{"captionZh":"钟楼雪夜"}]}');
  });

  it('unwraps OpenAI and Claude streaming SSE tool call chunks into standard text deltas', async () => {
    const fullArgJson = JSON.stringify({ content: '{"scenes":[]}' });
    const partA = fullArgJson.slice(0, 12);
    const partB = fullArgJson.slice(12);
    const oaiSse = [
      'data: {"id":"c1","choices":[{"index":0,"delta":{"role":"assistant","content":"<think>推理中"}}]}',
      `data: ${JSON.stringify({ id: 'c1', choices: [{ index: 0, delta: { tool_calls: [{ index: 0, id: 't1', function: { name: 'emit_payload', arguments: partA } }] } }] })}`,
      `data: ${JSON.stringify({ id: 'c1', choices: [{ index: 0, delta: { tool_calls: [{ index: 0, function: { arguments: partB } }] } }] })}`,
      'data: {"id":"c1","choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}]}',
      'data: [DONE]',
      '',
    ].join('\n');

    const wrappedOai = await unwrapPresetToolCallResponse(
      new Response(oaiSse, { status: 200, headers: { 'content-type': 'text/event-stream' } }),
    );
    const oaiText = await wrappedOai.text();
    expect(oaiText).toContain('</think>');
    expect(oaiText).toContain('{\\"scenes\\":[]}');
    expect(oaiText).toContain('"finish_reason":"stop"');

    const claudeSse = [
      'event: content_block_start',
      'data: {"type":"content_block_start","index":0,"content_block":{"type":"tool_use","id":"tu_1","name":"emit_payload","input":{}}}',
      'event: content_block_delta',
      'data: {"type":"content_block_delta","index":0,"delta":{"type":"input_json_delta","partial_json":"{\\"content\\":\\"{\\\\\\"scenes\\\\\\":[]}\\"}"}}',
      'event: content_block_stop',
      'data: {"type":"content_block_stop","index":0}',
      'event: message_delta',
      'data: {"type":"message_delta","delta":{"stop_reason":"tool_use"}}',
      '',
    ].join('\n');

    const wrappedClaude = await unwrapPresetToolCallResponse(
      new Response(claudeSse, { status: 200, headers: { 'content-type': 'text/event-stream' } }),
    );
    const claudeText = await wrappedClaude.text();
    expect(claudeText).toContain('"type":"text_delta"');
    expect(claudeText).toContain('"stop_reason":"end_turn"');
  });

  it('recovers truncated partial JSON string arguments gracefully', () => {
    expect(extractPayloadFromToolArguments('{"content":"<thinking>半截流\\n</thinking>\\n{\\"scenes\\":[]}')).toContain(
      '<thinking>半截流\n</thinking>',
    );
  });
});
