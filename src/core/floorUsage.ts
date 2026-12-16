import { estimateTokens } from './text';
import { readTiming, readUsage } from './usage';

type Floor = Parameters<typeof readTiming>[0] & { is_user?: boolean; mes?: unknown };
const THINK_HEAD = /^\s*<(think|thinking|reasoning)>[\s\S]*?(<\/\1>|$)/i;
const estimates = new WeakMap<Floor, { text: string; tokens: number }>();

function positive(value: unknown): number | null {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

// 只投影显示字数。保留原消息、思考计时和实际发送给模型的 Token 用量。
export function readingText(text: string, streaming = false): string {
  if (!/(?:<(?:bbi_image|image)>|image###)/i.test(text)) return text;
  const image = /(?:\r?\n(?:\r?\n(?=<bbi_image>[^\r\n]*<bonus>))?)?(?:<(bbi_image|image)>|image###)/gi;
  let visible = '', start = 0;
  for (let match; (match = image.exec(text));) {
    const end = match[1] ? new RegExp('</' + match[1] + '>', 'ig') : /###/g;
    end.lastIndex = image.lastIndex;
    const close = end.exec(text);
    if (!close) return visible + text.slice(start, streaming ? match.index : undefined);
    visible += text.slice(start, match.index);
    start = image.lastIndex = end.lastIndex;
    if (match.index !== 0) continue;
    if (text.startsWith('\r\n', start)) start += 2;
    else if (text[start] === '\n') start++;
    image.lastIndex = start;
  }
  return visible + text.slice(start);
}

export function completedCharCount(m: Floor): number {
  const raw = String(m.mes ?? '');
  return raw ? readingText(raw).length : String(m.extra?.reasoning ?? '').length;
}

/** 优先显示本版已记录的用量。缺 Token 时估算正文，不补写到计费记录。 */
export function floorStatsValues(m: Floor, estimate = true): { duration: number | null; tokens: number | null; estimated: boolean } {
  const usage = readUsage(m.extra);
  const recorded = positive(usage?.output) ?? positive(m.extra?.token_count);
  const timing = m.is_user ? null : readTiming(m, recorded);
  const duration = timing?.ok ? timing.total : null;
  if (recorded || !estimate || typeof m.mes !== 'string') return { duration, tokens: recorded, estimated: false };
  const text = m.mes;
  let cached = estimates.get(m);
  if (cached?.text !== text) {
    cached = { text, tokens: estimateTokens(text.replace(THINK_HEAD, '').trim()) };
    estimates.set(m, cached);
  }
  return { duration, tokens: cached.tokens || null, estimated: !!cached.tokens };
}
