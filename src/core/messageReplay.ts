import { DEFAULT_THINK_TAGS, prefixTag, splitThink } from './think';

type Message = Record<string, any>;
const replayKeys = ['native_parts', 'native_content_blocks', 'responses_output_items', 'native', 'provider_replay'];
const reasoningKeys = ['reasoning', 'reasoning_blocks', 'reasoning_details', 'reasoning_signature'];

/** invalidate the serialized provider answer, never the saved chat / swipe. */
export function withoutReplay<T extends Message>(message: T, summary: boolean): T {
  const copy = { ...message };
  for (const key of replayKeys) delete copy[key];
  if (summary) for (const key of reasoningKeys) delete copy[key];
  return copy;
}

export function rewriteFloor<T extends { mes?: unknown; extra?: unknown }>(message: T, mes: string, summary: boolean): T {
  const copy = { ...message, mes };
  if (message.extra && typeof message.extra === 'object') copy.extra = withoutReplay(message.extra, summary);
  return copy;
}

export function effectiveThinkTags(configured: readonly string[] | undefined, prefix: unknown): string[] {
  const tags = [...(configured ?? DEFAULT_THINK_TAGS)];
  const own = prefixTag(String(prefix ?? ''));
  if (own && !tags.includes(own)) tags.push(own);
  return tags;
}

/** chat must be the host's outgoing array, not its chat log. */
export function foldOutgoingThoughts(chat: Message[], tags: readonly string[], isContinue: boolean): void {
  chat.forEach((m, i) => {
    if (!m || m.is_user || m.is_system || m.role === 'tool' || typeof m.mes !== 'string') return;
    if (isContinue && i === chat.length - 1) return;
    const s = splitThink(m.mes, tags);
    if (s?.closed) chat[i] = rewriteFloor(m, (s.lead + s.rest).trimStart(), false);
  });
}

function visibleText(parts: unknown): string[] {
  if (!Array.isArray(parts)) return [];
  const text: string[] = [];
  for (const part of parts) {
    if (!part || part.thought || part.thinking) continue;
    if (typeof part === 'string') text.push(part);
    else if (part.type === 'message' || part.type === 'model_output') {
      if (!part.role || ['assistant', 'model'].includes(part.role)) text.push(...visibleText(part.content));
    } else if ((!part.type || ['text', 'output_text', 'input_text'].includes(part.type)) && typeof part.text === 'string') {
      text.push(part.text);
    }
  }
  return text;
}

function matchesText(parts: string[], content: string): boolean {
  // A pure tool, image, or thought turn carries no comparable prose.
  if (!parts.length) return true;
  // Hosts differ on block separators, CR stripping and speaker prefixes.
  return ['', '\n', '\n\n'].some(separator => {
    const text = parts.join(separator).replace(/\r/g, '').trim();
    if (text === content) return true;
    const prefix = content.length - text.length;
    return !!text && prefix > 0 && prefix <= 100 && content.endsWith(text)
      && /^[^:\n]+:\s+$/.test(content.slice(0, prefix));
  });
}

/** The host serializes the original provider payload in preference to content. */
export function guardReplay(message: Message): Message {
  if (!message || !['assistant', 'model'].includes(message.role)) return message;
  const native = message.native;
  if (!native && !message.native_parts && !message.native_content_blocks && !message.responses_output_items) return message;
  const text = typeof message.content === 'string' ? message.content : visibleText(message.content).join('');
  if (!text && typeof message.content !== 'string') return message;
  const body = text.replace(/\r/g, '').trim();
  const versions = [message.native_parts, message.native_content_blocks, message.responses_output_items,
    native?.gemini?.content?.parts, native?.claude?.content, native?.gemini_interactions?.steps];
  if (versions.some(parts => !matchesText(visibleText(parts), body))) return withoutReplay(message, false);
  return message;
}
