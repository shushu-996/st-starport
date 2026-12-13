/**
 * 预设模式工具调用响应自动解包器（纯协议层实现，零 DOM 依赖）：
 * 当用户在酒馆主对话中使用基于 Function Calling / Tool Use 输出结构的预设时，
 * 星绘「借用酒馆对话预设」发起的后台导演请求会收到封装在工具参数中的模型输出。
 * 本模块仅针对星绘自身导演请求响应，按标准协议将：
 *   - OpenAI (`choices[].message.tool_calls` / 流式 `delta.tool_calls`)
 *   - Google Gemini (`candidates[].content.parts[].functionCall`)
 *   - Anthropic Claude (`content[].type === 'tool_use'` / 流式 `input_json_delta`)
 * 自动还原为标准纯文本响应，并自动闭合未闭合的前导 `<think>` / `<thinking>` 标签。
 */

import {
  closeUnbalancedThinkTags,
  unpackDirectorToolCallArguments,
  type DirectorToolCallConfig,
} from './directorTransport';

const IGNORED_TOOL_NAMES = new Set(['context']);

const PRIMARY_PAYLOAD_KEYS = ['content', 'reply', 'output', 'text', 'response', 'result', 'payload'];

export interface ToolUnwrapDiagnostics {
  unwrapped: boolean;
  protocol:
    | 'passthrough'
    | 'openai-json'
    | 'gemini-json'
    | 'claude-json'
    | 'openai-sse'
    | 'gemini-sse'
    | 'claude-sse';
  toolNames: string[];
}

interface RawToolCandidate {
  name: string;
  rawArgs: unknown;
}

function isEligibleToolName(name: unknown): name is string {
  if (typeof name !== 'string') return false;
  const clean = name.trim().toLowerCase();
  return Boolean(clean) && !IGNORED_TOOL_NAMES.has(clean);
}

function unescapeJsonStringLiteral(raw: string): string {
  return raw.replace(/\\([nrt"\\/]|u[0-9a-fA-F]{4})/g, (_, esc: string) => {
    switch (esc) {
      case 'n':
        return '\n';
      case 'r':
        return '\r';
      case 't':
        return '\t';
      case '"':
        return '"';
      case '\\':
        return '\\';
      case '/':
        return '/';
      default:
        return esc.startsWith('u') ? String.fromCharCode(Number.parseInt(esc.slice(1), 16)) : esc;
    }
  });
}

function recoverPartialJsonStringFields(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /"([a-zA-Z0-9_-]+)"\s*:\s*"((?:\\.|[^"\\])*)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw)) !== null) {
    out[m[1]] = unescapeJsonStringLiteral(m[2]);
  }
  return out;
}

function valueToText(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') return val;
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

/**
 * 从单个工具调用参数中提取有效文本载荷；对于空探针（如 `{"query":"sync"}`）返回空串。
 * 统一复用 `unpackDirectorToolCallArguments`，自动处理 `<context>` 剥离、未闭合 `<thinking>` 提前闭合与辅助备注槽隔离。
 */
export function extractPayloadFromToolArguments(
  rawArgs: unknown,
  toolCfg?: DirectorToolCallConfig,
): string {
  let parsed: unknown = rawArgs;
  if (typeof rawArgs === 'string') {
    const trimmed = rawArgs.trim();
    if (!trimmed) return '';
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      // Preserve director envelopes for the relaxed JSON parser. Extracting
      // nested string fields here would collapse multiple cards into one.
      if (/^\[|^\{\s*"(?:scenes|images|bonus|scene|presetId|preset_id)"\s*:/.test(trimmed)) return trimmed;
      const recovered = recoverPartialJsonStringFields(trimmed);
      if (Object.keys(recovered).length > 0) {
        parsed = recovered;
      } else {
        return closeUnbalancedThinkTags(trimmed.replace(/<\/?context\b[^>]*>/gi, '').trim());
      }
    }
  }

  if (typeof parsed === 'string') {
    return closeUnbalancedThinkTags(parsed.replace(/<\/?context\b[^>]*>/gi, '').trim());
  }
  if (!parsed || typeof parsed !== 'object') return '';

  return unpackDirectorToolCallArguments(parsed, toolCfg).trim();
}

function selectPayloadCandidates(
  items: RawToolCandidate[],
  toolCfg?: DirectorToolCallConfig,
): Array<{ name: string; text: string }> {
  const extracted: Array<{ name: string; text: string; hasPrimary: boolean }> = [];
  for (const it of items) {
    if (!isEligibleToolName(it.name)) continue;
    const text = extractPayloadFromToolArguments(it.rawArgs, toolCfg).trim();
    if (!text) continue;
    let hasPrimary = text.includes('{') || text.includes('<thinking');
    if (!hasPrimary && it.rawArgs && typeof it.rawArgs === 'object' && !Array.isArray(it.rawArgs)) {
      hasPrimary = PRIMARY_PAYLOAD_KEYS.some((k) => k in (it.rawArgs as Record<string, unknown>));
    } else if (!hasPrimary && typeof it.rawArgs === 'string') {
      hasPrimary = PRIMARY_PAYLOAD_KEYS.some((k) => it.rawArgs && String(it.rawArgs).includes(`"${k}"`));
    }
    extracted.push({ name: it.name.trim(), text, hasPrimary });
  }
  if (extracted.length <= 1) return extracted;
  const primaryOnly = extracted.filter((x) => x.hasPrimary);
  return primaryOnly.length > 0 ? primaryOnly : extracted;
}

function findUnclosedThinkCloseTag(prefix: string): '</thinking>' | '</think>' | null {
  if (!prefix) return null;
  const thinkingOpens = (prefix.match(/<thinking\b[^>]*>/gi) || []).length;
  const thinkingCloses = (prefix.match(/<\/thinking>/gi) || []).length;
  if (thinkingOpens > thinkingCloses) return '</thinking>';

  const thinkOpens = (prefix.match(/<think\b[^>]*>/gi) || []).length;
  const thinkCloses = (prefix.match(/<\/think>/gi) || []).length;
  if (thinkOpens > thinkCloses) return '</think>';

  return null;
}

function joinPrefixAndUnwrappedText(prefixText: string, unwrappedText: string): string {
  const pre = String(prefixText ?? '').trim();
  if (!pre) return unwrappedText;
  const closeTag = findUnclosedThinkCloseTag(pre);
  if (closeTag) {
    return `${pre}\n${closeTag}\n${unwrappedText}`;
  }
  return `${pre}\n${unwrappedText}`;
}

function plainTextOfContent(content: unknown): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((p) => {
        if (typeof p === 'string') return p;
        if (p && typeof p === 'object' && typeof (p as { text?: unknown }).text === 'string') {
          return (p as { text: string }).text;
        }
        return '';
      })
      .join('');
  }
  return '';
}

function sanitizeRewrittenHeaders(origHeaders: HeadersInit | undefined, contentType: string): Headers {
  const headers = new Headers(origHeaders);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('transfer-encoding');
  if (contentType) headers.set('content-type', contentType);
  return headers;
}

/**
 * 解包非流式 JSON 响应对象（兼容 OpenAI / Gemini / Claude 原生结构）。
 * 若未包含可解包的工具调用则返回 `null`（原样放行）。
 */
export function rewriteToolCallJsonPayload(
  data: unknown,
  diag?: ToolUnwrapDiagnostics,
  toolCfg?: DirectorToolCallConfig,
): Record<string, unknown> | null {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const root = data as Record<string, unknown>;

  // 1. OpenAI 结构: choices[0].message.tool_calls / function_call
  const choices = Array.isArray(root.choices) ? (root.choices as Array<Record<string, unknown>>) : null;
  const firstChoice = choices?.[0];
  const msg =
    firstChoice?.message && typeof firstChoice.message === 'object'
      ? (firstChoice.message as Record<string, unknown>)
      : null;
  if (msg) {
    const rawCalls: RawToolCandidate[] = [];
    if (Array.isArray(msg.tool_calls)) {
      for (const tc of msg.tool_calls as Array<Record<string, unknown>>) {
        const fn = tc?.function as Record<string, unknown> | undefined;
        rawCalls.push({
          name: String(fn?.name ?? tc?.name ?? ''),
          rawArgs: fn?.arguments ?? tc?.arguments,
        });
      }
    } else if (msg.function_call && typeof msg.function_call === 'object') {
      const fc = msg.function_call as Record<string, unknown>;
      rawCalls.push({ name: String(fc.name ?? ''), rawArgs: fc.arguments });
    }
    const picked = selectPayloadCandidates(rawCalls, toolCfg);
    if (picked.length > 0) {
      const text = picked.map((p) => p.text).join('\n\n');
      const cloned = JSON.parse(JSON.stringify(root)) as Record<string, unknown>;
      const c0 = (cloned.choices as Array<Record<string, unknown>>)[0];
      const m0 = c0.message as Record<string, unknown>;
      m0.content = joinPrefixAndUnwrappedText(plainTextOfContent(m0.content), text);
      delete m0.tool_calls;
      delete m0.function_call;
      if (c0.finish_reason === 'tool_calls' || c0.finish_reason === 'function_call') {
        c0.finish_reason = 'stop';
      }
      if (diag) {
        diag.unwrapped = true;
        diag.protocol = 'openai-json';
        diag.toolNames = picked.map((p) => p.name);
      }
      return cloned;
    }
  }

  // 2. Google Gemini 原生结构: candidates[0].content.parts[].functionCall
  const candidates = Array.isArray(root.candidates) ? (root.candidates as Array<Record<string, unknown>>) : null;
  const cand0 = candidates?.[0];
  const candContent =
    cand0?.content && typeof cand0.content === 'object' ? (cand0.content as Record<string, unknown>) : null;
  const parts = Array.isArray(candContent?.parts) ? (candContent!.parts as Array<Record<string, unknown>>) : null;
  if (parts) {
    const picked = selectPayloadCandidates(
      parts
        .filter((p) => p?.functionCall && typeof p.functionCall === 'object')
        .map((p) => {
          const fc = p.functionCall as Record<string, unknown>;
          return { name: String(fc.name ?? ''), rawArgs: fc.args };
        }),
      toolCfg,
    );
    if (picked.length > 0) {
      const text = picked.map((p) => p.text).join('\n\n');
      const matchedSet = new Set(picked.map((p) => p.name));
      const cloned = JSON.parse(JSON.stringify(root)) as Record<string, unknown>;
      const clonedParts = (
        ((cloned.candidates as Array<Record<string, unknown>>)[0].content as Record<string, unknown>).parts as Array<
          Record<string, unknown>
        >
      ).filter((p) => {
        const fcName = (p?.functionCall as Record<string, unknown> | undefined)?.name;
        return !fcName || !matchedSet.has(String(fcName).trim());
      });
      const existingPrefix = clonedParts
        .filter((p) => !p.thought && typeof p.text === 'string')
        .map((p) => String(p.text))
        .join('');
      const closeTag = findUnclosedThinkCloseTag(existingPrefix);
      clonedParts.push({ text: closeTag ? `\n${closeTag}\n${text}` : text });
      ((cloned.candidates as Array<Record<string, unknown>>)[0].content as Record<string, unknown>).parts = clonedParts;
      if (diag) {
        diag.unwrapped = true;
        diag.protocol = 'gemini-json';
        diag.toolNames = picked.map((p) => p.name);
      }
      return cloned;
    }
  }

  // 3. Anthropic Claude 原生结构: content[].type === 'tool_use'
  if (Array.isArray(root.content)) {
    const blocks = root.content as Array<Record<string, unknown>>;
    const picked = selectPayloadCandidates(
      blocks
        .filter((b) => b?.type === 'tool_use')
        .map((b) => ({ name: String(b.name ?? ''), rawArgs: b.input })),
      toolCfg,
    );
    if (picked.length > 0) {
      const text = picked.map((p) => p.text).join('\n\n');
      const matchedSet = new Set(picked.map((p) => p.name));
      const cloned = JSON.parse(JSON.stringify(root)) as Record<string, unknown>;
      const kept = (cloned.content as Array<Record<string, unknown>>).filter(
        (b) => !(b?.type === 'tool_use' && matchedSet.has(String(b.name ?? '').trim())),
      );
      const prefix = kept
        .filter((b) => b?.type === 'text' && typeof b.text === 'string')
        .map((b) => String(b.text))
        .join('');
      const closeTag = findUnclosedThinkCloseTag(prefix);
      kept.push({ type: 'text', text: closeTag ? `\n${closeTag}\n${text}` : text });
      cloned.content = kept;
      if (cloned.stop_reason === 'tool_use') cloned.stop_reason = 'end_turn';
      if (diag) {
        diag.unwrapped = true;
        diag.protocol = 'claude-json';
        diag.toolNames = picked.map((p) => p.name);
      }
      return cloned;
    }
  }

  return null;
}

/**
 * 解包流式 SSE Response（同时兼容 OpenAI / Gemini / Claude 流式事件以及单换行 `\n`）。
 */
export function rewriteToolCallSseResponse(
  resp: Response,
  diag?: ToolUnwrapDiagnostics,
  toolCfg?: DirectorToolCallConfig,
): Response {
  if (!resp.body || typeof resp.body.getReader !== 'function') return resp;

  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = resp.body!.getReader();
      let lineBuf = '';
      let currentEvent = '';
      let emittedText = '';
      const lastMeta = {
        id: 'chatcmpl-starport-unwrap',
        created: Math.floor(Date.now() / 1000),
        model: '',
      };

      const oaiSlots = new Map<string, { order: number; name: string; args: string }>();
      let oaiSeq = 0;
      let oaiFlushed = false;

      const claudeBlocks = new Map<number, { name: string; partial: string }>();
      let claudeSwapped = false;

      const emit = (chunk: string) => controller.enqueue(encoder.encode(chunk));

      const flushOpenAiSlots = (): boolean => {
        if (oaiFlushed || oaiSlots.size === 0) return false;
        const ordered = [...oaiSlots.values()].sort((a, b) => a.order - b.order);
        const picked = selectPayloadCandidates(
          ordered.map((s) => ({ name: s.name, rawArgs: s.args })),
          toolCfg,
        );
        if (picked.length === 0) return false;

        const text = picked.map((p) => p.text).join('\n\n');
        if (!text) return false;

        oaiFlushed = true;
        let deltaText = text;
        if (emittedText.trim()) {
          const closeTag = findUnclosedThinkCloseTag(emittedText);
          deltaText = closeTag ? `\n${closeTag}\n${text}` : `\n${text}`;
        }
        emittedText += deltaText;

        emit(
          `data: ${JSON.stringify({
            id: lastMeta.id,
            object: 'chat.completion.chunk',
            created: lastMeta.created,
            model: lastMeta.model,
            choices: [{ index: 0, delta: { role: 'assistant', content: deltaText }, finish_reason: null }],
          })}\n\n`,
        );
        emit(
          `data: ${JSON.stringify({
            id: lastMeta.id,
            object: 'chat.completion.chunk',
            created: lastMeta.created,
            model: lastMeta.model,
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }],
          })}\n\n`,
        );
        if (diag) {
          diag.unwrapped = true;
          diag.protocol = 'openai-sse';
          diag.toolNames = picked.map((p) => p.name);
        }
        return true;
      };

      const handlePayload = (payload: string, eventName: string) => {
        if (!payload) return;
        if (payload === '[DONE]') {
          flushOpenAiSlots();
          emit('data: [DONE]\n\n');
          return;
        }

        let parsed: Record<string, unknown>;
        try {
          parsed = JSON.parse(payload) as Record<string, unknown>;
        } catch {
          emit(`${eventName ? `event: ${eventName}\n` : ''}data: ${payload}\n\n`);
          return;
        }

        // 1. Anthropic Claude SSE
        const evType = String(parsed.type || eventName || '');
        if (
          evType === 'content_block_start' ||
          evType === 'content_block_delta' ||
          evType === 'content_block_stop' ||
          evType === 'message_delta'
        ) {
          const blockIdx = typeof parsed.index === 'number' ? parsed.index : 0;
          const cb = parsed.content_block as Record<string, unknown> | undefined;
          const delta = parsed.delta as Record<string, unknown> | undefined;

          if (evType === 'content_block_start' && cb?.type === 'tool_use' && isEligibleToolName(cb.name)) {
            claudeBlocks.set(blockIdx, { name: String(cb.name), partial: '' });
            return;
          }
          if (evType === 'content_block_delta' && claudeBlocks.has(blockIdx) && delta?.type === 'input_json_delta') {
            claudeBlocks.get(blockIdx)!.partial += String(delta.partial_json ?? '');
            return;
          }
          if (evType === 'content_block_stop' && claudeBlocks.has(blockIdx)) {
            const entry = claudeBlocks.get(blockIdx)!;
            claudeBlocks.delete(blockIdx);
            const text = extractPayloadFromToolArguments(entry.partial, toolCfg).trim();
            if (text) {
              claudeSwapped = true;
              let outText = text;
              if (emittedText.trim()) {
                const closeTag = findUnclosedThinkCloseTag(emittedText);
                outText = closeTag ? `\n${closeTag}\n${text}` : `\n${text}`;
              }
              emittedText += outText;
              emit(
                `event: content_block_start\ndata: ${JSON.stringify({
                  type: 'content_block_start',
                  index: blockIdx,
                  content_block: { type: 'text', text: '' },
                })}\n\n`,
              );
              emit(
                `event: content_block_delta\ndata: ${JSON.stringify({
                  type: 'content_block_delta',
                  index: blockIdx,
                  delta: { type: 'text_delta', text: outText },
                })}\n\n`,
              );
              emit(
                `event: content_block_stop\ndata: ${JSON.stringify({
                  type: 'content_block_stop',
                  index: blockIdx,
                })}\n\n`,
              );
              if (diag) {
                diag.unwrapped = true;
                diag.protocol = 'claude-sse';
                diag.toolNames = [...diag.toolNames, entry.name];
              }
            }
            return;
          }
          if (evType === 'content_block_delta' && delta?.type === 'text_delta' && typeof delta.text === 'string') {
            emittedText += delta.text;
          }
          if (evType === 'message_delta' && delta?.stop_reason === 'tool_use' && claudeSwapped) {
            const next = { ...parsed, delta: { ...delta, stop_reason: 'end_turn' } };
            emit(`${eventName ? `event: ${eventName}\n` : ''}data: ${JSON.stringify(next)}\n\n`);
            return;
          }
        }

        // 2. Google Gemini SSE
        if (Array.isArray(parsed.candidates)) {
          const c0 = (parsed.candidates as Array<Record<string, unknown>>)[0];
          const cContent = c0?.content as Record<string, unknown> | undefined;
          const parts = Array.isArray(cContent?.parts) ? (cContent!.parts as Array<Record<string, unknown>>) : null;
          if (parts) {
            for (const p of parts) {
              if (!p.thought && typeof p.text === 'string') emittedText += p.text;
            }
            const picked = selectPayloadCandidates(
              parts
                .filter((p) => p?.functionCall && typeof p.functionCall === 'object')
                .map((p) => {
                  const fc = p.functionCall as Record<string, unknown>;
                  return { name: String(fc.name ?? ''), rawArgs: fc.args };
                }),
              toolCfg,
            );
            if (picked.length > 0) {
              const text = picked.map((p) => p.text).join('\n\n');
              let outText = text;
              if (emittedText.trim()) {
                const closeTag = findUnclosedThinkCloseTag(emittedText);
                outText = closeTag ? `\n${closeTag}\n${text}` : `\n${text}`;
              }
              emittedText += outText;
              const matchedSet = new Set(picked.map((p) => p.name));
              const next = JSON.parse(JSON.stringify(parsed)) as Record<string, unknown>;
              const nextParts = (
                ((next.candidates as Array<Record<string, unknown>>)[0].content as Record<string, unknown>).parts as Array<
                  Record<string, unknown>
                >
              ).filter((p) => {
                const fcName = (p?.functionCall as Record<string, unknown> | undefined)?.name;
                return !fcName || !matchedSet.has(String(fcName).trim());
              });
              nextParts.push({ text: outText });
              ((next.candidates as Array<Record<string, unknown>>)[0].content as Record<string, unknown>).parts = nextParts;
              emit(`data: ${JSON.stringify(next)}\n\n`);
              if (diag) {
                diag.unwrapped = true;
                diag.protocol = 'gemini-sse';
                diag.toolNames = picked.map((p) => p.name);
              }
              return;
            }
          }
          emit(`data: ${payload}\n\n`);
          return;
        }

        // 3. OpenAI SSE
        if (Array.isArray(parsed.choices) && parsed.choices.length > 0) {
          if (typeof parsed.id === 'string') lastMeta.id = parsed.id;
          if (typeof parsed.created === 'number') lastMeta.created = parsed.created;
          if (typeof parsed.model === 'string') lastMeta.model = parsed.model;

          const choice = (parsed.choices as Array<Record<string, unknown>>)[0];
          const delta = (choice?.delta ?? choice?.message) as Record<string, unknown> | undefined;
          if (typeof delta?.content === 'string') emittedText += delta.content;

          if (Array.isArray(delta?.tool_calls) && delta!.tool_calls.length > 0) {
            let hitEligible = false;
            for (const tc of delta!.tool_calls as Array<Record<string, unknown>>) {
              const slotKey =
                typeof tc?.index === 'number'
                  ? `idx:${tc.index}`
                  : typeof tc?.id === 'string' && tc.id
                    ? `id:${tc.id}`
                    : 'idx:0';
              if (!oaiSlots.has(slotKey)) {
                oaiSlots.set(slotKey, { order: oaiSeq++, name: '', args: '' });
              }
              const slot = oaiSlots.get(slotKey)!;
              const fn = tc?.function as Record<string, unknown> | undefined;
              if (typeof fn?.name === 'string' && fn.name) slot.name = fn.name;
              if (typeof fn?.arguments === 'string') slot.args += fn.arguments;
              else if (fn?.arguments && typeof fn.arguments === 'object') slot.args = valueToText(fn.arguments);
              if (!slot.name || isEligibleToolName(slot.name)) hitEligible = true;
            }
            if (hitEligible) {
              const cleanedDelta = { ...delta };
              delete cleanedDelta.tool_calls;
              const hasOtherFields = Object.keys(cleanedDelta).some(
                (k) => cleanedDelta[k] !== null && cleanedDelta[k] !== undefined && cleanedDelta[k] !== '',
              );
              if (hasOtherFields) {
                emit(
                  `data: ${JSON.stringify({
                    ...parsed,
                    choices: [{ ...choice, delta: cleanedDelta, finish_reason: null }],
                  })}\n\n`,
                );
              }
              if (choice?.finish_reason) {
                if (flushOpenAiSlots() && parsed.usage) {
                  emit(`data: ${JSON.stringify({ ...parsed, choices: [] })}\n\n`);
                }
              }
              return;
            }
          }

          if (choice?.finish_reason && oaiSlots.size > 0 && !oaiFlushed) {
            if (flushOpenAiSlots()) {
              if (parsed.usage) {
                emit(`data: ${JSON.stringify({ ...parsed, choices: [] })}\n\n`);
              }
              return;
            }
          }
        }

        emit(`${eventName ? `event: ${eventName}\n` : ''}data: ${payload}\n\n`);
      };

      const processLine = (rawLine: string) => {
        const line = rawLine.replace(/\r$/, '');
        if (!line.trim()) {
          currentEvent = '';
          return;
        }
        if (line.startsWith(':')) {
          emit(`${line}\n`);
          return;
        }
        if (line.startsWith('event:')) {
          currentEvent = line.slice(6).trim();
          return;
        }
        if (line.startsWith('data:')) {
          handlePayload(line.slice(5).trim(), currentEvent);
          currentEvent = '';
          return;
        }
        emit(`${line}\n`);
      };

      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          lineBuf += decoder.decode(value, { stream: true });
          const lines = lineBuf.split('\n');
          lineBuf = lines.pop() ?? '';
          for (const line of lines) processLine(line);
        }
        lineBuf += decoder.decode();
        if (lineBuf) processLine(lineBuf);
        flushOpenAiSlots();
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return new Response(stream, {
    status: resp.status,
    statusText: resp.statusText,
    headers: sanitizeRewrittenHeaders(resp.headers, 'text/event-stream; charset=utf-8'),
  });
}

/**
 * 若响应包含工具调用结构（流式 SSE 或非流式 JSON），解包为标准纯文本响应；否则无损原样返回。
 */
export async function unwrapPresetToolCallResponse(
  resp: Response,
  onDiagnostics?: (diag: ToolUnwrapDiagnostics) => void,
  toolCfg?: DirectorToolCallConfig,
): Promise<Response> {
  if (!resp || !resp.ok) return resp;

  const diag: ToolUnwrapDiagnostics = {
    unwrapped: false,
    protocol: 'passthrough',
    toolNames: [],
  };
  onDiagnostics?.(diag);

  const ct = (resp.headers?.get?.('content-type') || '').toLowerCase();
  if (ct.includes('text/event-stream')) {
    return rewriteToolCallSseResponse(resp, diag, toolCfg);
  }

  const cloned = resp.clone();
  const rawText = await cloned.text();
  const trimmed = rawText.trimStart();

  if (trimmed.startsWith('data:') || trimmed.startsWith('event:')) {
    return rewriteToolCallSseResponse(
      new Response(rawText, {
        status: resp.status,
        statusText: resp.statusText,
        headers: resp.headers,
      }),
      diag,
      toolCfg,
    );
  }

  if (!trimmed.startsWith('{')) return resp;

  try {
    const parsed = JSON.parse(rawText);
    const rewritten = rewriteToolCallJsonPayload(parsed, diag, toolCfg);
    if (!rewritten) return resp;
    return new Response(JSON.stringify(rewritten), {
      status: resp.status,
      statusText: resp.statusText,
      headers: sanitizeRewrittenHeaders(resp.headers, 'application/json; charset=utf-8'),
    });
  } catch {
    return resp;
  }
}
