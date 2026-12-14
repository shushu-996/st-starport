import { foldOutgoingThoughts, guardReplay, withoutReplay } from '../../core/messageReplay';
import { extractClassicSummaryText, pruneChatMessagesForClassicSummary } from '../../core/starmem';
import type { Any } from '../../st/st';

interface ReplayOptions {
  classic?: {
    tagName: string;
    keepFullFloors: number;
    isOmitted: (message: Any) => boolean;
  };
  thinkTags?: string[];
  history?: Any[];
}

/** Only the outgoing array is replaced. Do not run the generation interceptor, even indirectly. */
function previewFloors(floors: Any[], opts: ReplayOptions, isContinue: boolean) {
  const chat = opts.classic
    ? pruneChatMessagesForClassicSummary(floors, { ...opts.classic, isContinue }).messages
    : floors.slice();
  if (opts.thinkTags) foldOutgoingThoughts(chat, opts.thinkTags, isContinue);
  return chat;
}

const isReply = (message: Any) => message?.role === 'assistant' || message?.role === 'model';

/**
 * TRT / ST emit a new, post-budget chat array without floor IDs. Map it back to visible history
 * instead of counting system prompts, examples, injections or tool calls as recent floors.
 * A rewrite is keyed by the *original* text, so an early-hook result cannot be pruned twice.
 * Never share a mutable "last dry run" flag between concurrent preview requests.
 */
function previewLegacy(chat: Any[], opts: ReplayOptions) {
  const visible = opts.history?.filter(m => m && !m.is_system && m.role !== 'tool');
  const lookup = new Map<string, number[]>();
  // Match a regex-altered floor only by an unambiguous standalone summary.
  const summaries = new Map<string, number>();
  const summaryOf = (text: string) => opts.classic && text.includes('<')
    ? extractClassicSummaryText(text, opts.classic.tagName) : '';
  const add = (s: string, i: number) => {
    const key = s.replace(/\r/g, '').trim();
    const entries = lookup.get(key) ?? [];
    entries.push(i);
    lookup.set(key, entries);
  };
  const floors = visible?.length ? visible.slice() : chat.filter(m => isReply(m) || m?.role === 'user')
    .map(m => ({ ...m, is_user: m.role === 'user', mes: m.content }));
  floors.forEach((m, i) => {
    if (m.is_user || typeof m.mes !== 'string') return;
    add(m.mes, i);
    const summary = summaryOf(m.mes);
    if (summary) summaries.set(summary, summaries.has(summary) ? -1 : i);
    if (m.name) add(m.name + ': ' + m.mes, i);
  });
  const matches = new Map<number, { index: number; prefix: string }>();
  const used = new Set<number>();
  for (let i = chat.length - 1; i >= 0; i--) {
    const m = chat[i];
    if (!isReply(m) || typeof m.content !== 'string' || m.tool_calls?.length) continue;
    const index = lookup.get(m.content.replace(/\r/g, '').trim())?.pop()
      ?? summaries.get(summaryOf(m.content));
    if (index === undefined || index < 0 || used.has(index)) continue;
    used.add(index);
    const floor = floors[index];
    const prefix = floor.name && m.content.startsWith(floor.name + ': ') && m.content !== floor.mes
      ? floor.name + ': ' : '';
    floors[index] = { ...floor, mes: m.content.slice(prefix.length) };
    matches.set(i, { index, prefix });
  }
  if (!matches.size) return;
  // Leave holes for omitted / absent turns: window lengths still follow the source floors.
  const selected = new Array<Any>(floors.length);
  for (const i of used) selected[i] = floors[i];
  const summarized = opts.classic
    ? pruneChatMessagesForClassicSummary(selected, opts.classic).messages : selected;
  const result = summarized.slice();
  if (opts.thinkTags) foldOutgoingThoughts(result, opts.thinkTags, false);
  for (const [i, { index, prefix }] of matches) {
    if (result[index] === floors[index]) continue;
    const content = prefix + result[index].mes;
    const summary = summarized[index] !== selected[index];
    const next = withoutReplay({ ...chat[i], content }, summary);
    if (summary) delete next.signature;
    if (next.extra && typeof next.extra === 'object') next.extra = withoutReplay(next.extra, summary);
    chat[i] = next;
  }
}

export function installPromptReplay(es: Any, et: Any, options: () => ReplayOptions): void {
  es.on(et.GENERATION_CONTEXT_READY ?? 'generation_context_ready', (payload: Any) => {
    if (payload?.dryRun !== true || !Array.isArray(payload.coreChat)) return;
    const opts = options();
    if (!opts.classic && !opts.thinkTags) return;
    const isContinue = payload.isContinue === true || payload.type === 'continue';
    payload.coreChat = previewFloors(payload.coreChat, opts, isContinue);
  });

  const onReady = (data: Any) => {
    if (!Array.isArray(data?.chat)) return;
    const opts = options();
    if (!opts.classic && !opts.thinkTags) return;
    // ST and TRT return the original array after emit(), not data.chat.
    const chat = data.chat === opts.history ? (data.chat = data.chat.slice()) : data.chat;
    if (data.dryRun === true) {
      // Luker exposes a pre-budget hook and consumes the rewritten coreChat directly.
      // Its final projection has lost continuation flags; do not process it a second time.
      if (!et.GENERATION_CONTEXT_READY) previewLegacy(chat, opts);
      return;
    }
    for (let i = 0; i < chat.length; i++) {
      const safe = guardReplay(chat[i]);
      if (safe !== chat[i]) chat[i] = safe;
    }
  };
  const event = et.CHAT_COMPLETION_PROMPT_READY ?? 'chat_completion_prompt_ready';
  if (typeof es.makeFirst === 'function') es.makeFirst(event, onReady);
  else es.on(event, onReady);
}
