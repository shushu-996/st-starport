import { describe, expect, it, vi } from 'vitest';
import { foldOutgoingThoughts, guardReplay } from '../../core/messageReplay';
import { installPromptReplay } from './promptReplay';

const old = '正文'.repeat(1400) + '<summary>旧楼</summary>';
const cut = '<summary>\n旧楼\n</summary>';
const thought = '<think>草稿</think>正式回答';
const classic = { tagName: 'summary', keepFullFloors: 2, isOmitted: (m: any) => m.extra?.bbs_omit };
function runtime(opts: Parameters<typeof installPromptReplay>[2]) {
  const handlers: Record<string, (payload: any) => void> = {};
  const on = (name: string, cb: (payload: any) => void) => { handlers[name] = cb; };
  installPromptReplay({ on, makeFirst: on }, {}, opts);
  return { early: handlers.generation_context_ready, ready: handlers.chat_completion_prompt_ready };
}

describe('StarMem outgoing copies', () => {
  it('clears native copies for complete thought tags only; leaves structured reasoning and the chat intact', () => {
    const extra = Object.freeze({ native_parts: [{ text: thought }], native_content_blocks: [{}],
      responses_output_items: [{}], native: { gemini: {} }, provider_replay: {}, reasoning: 'kept', model: 'test' });
    const m = Object.freeze({ mes: thought, extra });
    const original = [m, { ...m, is_user: true }, { ...m, is_system: true }, { ...m, mes: '<think>未完' }, m];
    const send = original.slice();
    foldOutgoingThoughts(send, ['think'], true);
    expect(send[0]).toEqual({ mes: '正式回答', extra: { reasoning: 'kept', model: 'test' } });
    original.slice(1).forEach((item, i) => expect(send[i + 1]).toBe(item));
    expect(original[0].mes).toBe(thought);
    expect(original[0].extra).toBe(extra);
  });

  it.each([
    { native_parts: [{ thought: true, text: 'draft' }, { text: old }] },
    { native_content_blocks: [{ type: 'thinking', thinking: 'draft' }, { type: 'text', text: old }] },
    { responses_output_items: [{ type: 'reasoning' }, { type: 'message', content: [{ type: 'output_text', text: old }] }] },
    { native: { gemini: { content: { parts: [{ text: old }] } } } },
    { native: { claude: { content: [{ type: 'text', text: old }] } } },
    { native: { gemini_interactions: { steps: [{ type: 'model_output', content: [{ type: 'text', text: old }] }] } } },
  ])('guards stale assistant/model wire data without mutating the input', replay => {
    const original = Object.freeze({ role: 'model', content: cut, name: 'A', ...replay });
    const chat = [original];
    runtime(() => ({ classic })).ready({ dryRun: false, chat });
    expect(chat[0]).toEqual({ role: 'model', content: cut, name: 'A' });
    expect(original).toMatchObject(replay);
    const match = { ...original, role: 'assistant', content: old };
    expect(guardReplay(match)).toBe(match);
    const user = { ...original, role: 'user' };
    expect(guardReplay(user)).toBe(user);
  });
  it('does not discard media-only, tool-only, or equivalent multi-part text and thought signatures', () => {
    for (const parts of [[{ functionCall: {} }], [{ inlineData: {} }], [{ thought: true, text: 'secret' }],
      [{ text: 'A' }, { text: 'B' }]]) {
      const row = { role: 'assistant', content: '角色: A\n\nB', native_parts: parts };
      expect(guardReplay(row)).toBe(row);
    }
    const body = { role: 'assistant', content: [{ type: 'text', text: cut }], native_parts: [{ text: old }] };
    expect(guardReplay(body)).not.toHaveProperty('native_parts');
  });

  it('prepares a read-only early preview and leaves the interactive send path alone', () => {
    const extra = Object.freeze({ native_parts: [{ text: old }], reasoning: 'draft' });
    const history = [Object.freeze({ mes: old, extra }), { mes: old, extra: { bbs_omit: true } },
      { is_user: true, mes: '玩家' }, { mes: thought, extra }];
    const original = structuredClone(history);
    Object.freeze(history);
    const opts = vi.fn(() => ({ classic, history, thinkTags: ['think'] }));
    const { early, ready } = runtime(opts);
    early({ coreChat: history, dryRun: false });
    expect(opts).not.toHaveBeenCalled();
    const payload = { coreChat: history, dryRun: true };
    early(payload);
    expect(payload.coreChat[0]).toEqual({ mes: cut, extra: {} });
    expect(payload.coreChat[1]).toBe(history[1]);
    expect(payload.coreChat[3]).toEqual({ mes: '正式回答', extra: { reasoning: 'draft' } });
    const chat = payload.coreChat.map(f => ({ role: 'assistant', content: f.mes }));
    const before = chat.slice();
    ready({ chat, dryRun: true });
    before.forEach((row, i) => expect(chat[i]).toBe(row));
    expect(history).toEqual(original);
  });

  it('legacy prompt-only event ignores hidden, injected, tool and system messages when applying keepFullFloors', () => {
    const recent = old + '最近';
    const history = [{ is_system: true, mes: 'hidden' }, { mes: old, name: '甲' }, { is_user: true, mes: '下一楼' }, { mes: recent }];
    const { ready } = runtime(() => ({ classic, history }));
    const msg = { role: 'assistant', content: '甲: ' + old, signature: 'old', reasoning: 'draft', native_parts: [{ text: old }] };
    const rest = [{ role: 'user', content: '下一楼' }, { role: 'model', content: recent },
      { role: 'tool', content: old }, { role: 'system', content: old }, { role: 'assistant', content: '示例' + old }];
    const chat = [msg, ...rest];
    ready({ dryRun: true, chat });
    expect(chat[0]).toEqual({ role: 'assistant', content: '甲: ' + cut });
    rest.forEach((item, i) => expect(chat[i + 1]).toBe(item));
    expect(msg.native_parts[0].text).toBe(old);
  });

  it('uses outgoing regex-filtered content, never restores text from the archive', () => {
    const history = [{ mes: old }, { mes: 'recent' }, { mes: 'last' }];
    const { ready } = runtime(() => ({ classic, history }));
    const chat = [{ role: 'assistant', content: '替换过的正文'.repeat(20) + '<summary>旧楼</summary>' }];
    ready({ chat, dryRun: true });
    expect(chat[0].content).toBe(cut);
    expect(history[0].mes).toBe(old);
  });

  it('does not repeat thought stripping on a pre-budget continuation or run extra callbacks', () => {
    const handlers: Record<string, (data: any) => void> = {};
    const es = { on: (id: string, cb: (data: any) => void) => { handlers[id] = cb; } };
    const history = [{ mes: thought }];
    installPromptReplay(es, { GENERATION_CONTEXT_READY: 'early', CHAT_COMPLETION_PROMPT_READY: 'late' },
      () => ({ history, thinkTags: ['think'] }));
    const data = { coreChat: history, dryRun: true, isContinue: true };
    handlers.early(data);
    const output = { chat: [{ role: 'assistant', content: data.coreChat[0].mes }], dryRun: true };
    handlers.late(output);
    expect(output.chat[0].content).toBe(thought);
  });

  it('disables real-send guard when both features are off', () => {
    const msg = { role: 'assistant', content: cut, native_parts: [{ text: old }] };
    const payload = { chat: [msg], dryRun: false };
    runtime(() => ({})).ready(payload);
    expect(payload.chat[0]).toBe(msg);
  });
});
