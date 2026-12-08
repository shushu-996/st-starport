import { readUsage } from '../core/usage';
import { thoughtTime } from './thoughtHeader';

type MessageExtra = Record<string, unknown>;
export type ThoughtMessage = {
  extra?: MessageExtra;
  swipe_id?: number;
  swipe_info?: { extra?: MessageExtra }[];
};
const KEY = 'stn_thought_ms';

/** Exact host phase or the phase measured from streamed tags, never total generation time. */
export function completedThoughtTime(kind: 'native' | 'tagged', hostSeconds: unknown, extra: MessageExtra | undefined, generating = false): string {
  if (kind === 'native') {
    return thoughtTime(hostSeconds, 's')
      || (generating ? '' : thoughtTime(extra?.reasoning_duration, 'ms') || thoughtTime(readUsage(extra)?.think, 'ms'));
  }
  return thoughtTime(extra?.[KEY], 'ms') || (generating ? '' : thoughtTime(readUsage(extra)?.think, 'ms'));
}

/** Measure only from a live opening tag to its closing tag (or the stop event);
    historical/static formatting must not turn into a synthetic measurement. */
export class TaggedThoughtClock {
  private active: { message: ThoughtMessage; swipe: number; started: number } | null = null;

  observe(message: ThoughtMessage, closed: boolean, streaming: boolean, now: number): void {
    if (closed) { this.finish(message, now); return; }
    if (!streaming) return;
    const swipe = message.swipe_id ?? 0;
    if (this.active?.message === message && this.active.swipe === swipe) return;
    this.active = { message, swipe, started: now };
    // A new pass can reuse the current slot (regenerate or continue).
    this.edit(message, undefined);
  }

  finish(message: ThoughtMessage | undefined, now: number): boolean {
    const phase = this.active;
    if (!phase || phase.message !== message || phase.swipe !== (message.swipe_id ?? 0)) return false;
    this.active = null;
    const ms = Math.round(now - phase.started);
    if (ms <= 0) return false;
    this.edit(message, ms);
    return true;
  }

  reset(): void { this.active = null; }

  private edit(message: ThoughtMessage, ms: number | undefined): void {
    if (ms !== undefined) message.extra ??= {};
    const sw = message.swipe_info?.[message.swipe_id ?? 0];
    if (sw && ms !== undefined) sw.extra ??= {};
    for (const extra of [message.extra, sw?.extra]) {
      if (!extra) continue;
      if (ms === undefined) delete extra[KEY];
      else extra[KEY] = ms;
    }
  }
}
