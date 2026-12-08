import { estimateTokens } from './text';
import { readTiming, readUsage } from './usage';

type Floor = Parameters<typeof readTiming>[0] & { is_user?: boolean; mes?: unknown };
const THINK_HEAD = /^\s*<(think|thinking|reasoning)>[\s\S]*?(<\/\1>|$)/i;
const estimates = new WeakMap<Floor, { text: string; tokens: number }>();

function positive(value: unknown): number | null {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/** 优先显示本版已记录的用量。缺 Token 时只估算正文，不补写到计费记录。用时不能从正文补算。 */
export function floorStatsValues(m: Floor, estimate = true): { duration: number | null; tokens: number | null; estimated: boolean } {
  const usage = readUsage(m.extra);
  const recorded = positive(usage?.output) ?? positive(m.extra?.token_count);
  const timing = m.is_user ? null : readTiming(m, recorded);
  const duration = timing?.ok ? timing.total : null;
  if (recorded || !estimate || m.is_user || typeof m.mes !== 'string') return { duration, tokens: recorded, estimated: false };
  const text = m.mes;
  let cached = estimates.get(m);
  if (cached?.text !== text) {
    cached = { text, tokens: estimateTokens(text.replace(THINK_HEAD, '').trim()) };
    estimates.set(m, cached);
  }
  return { duration, tokens: cached.tokens || null, estimated: !!cached.tokens };
}
