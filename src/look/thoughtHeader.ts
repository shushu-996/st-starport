/** Small, inert header shared by SillyTavern reasoning and the Toolbox's tagged-text fold. */
export function thoughtTime(value: unknown, units: 'ms' | 's'): string {
  if (typeof value !== 'number' && typeof value !== 'string') return '';
  const seconds = Number(value) / (units === 'ms' ? 1000 : 1);
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  return seconds < 0.1 ? '<0.1s' : `${Number(seconds.toFixed(1))}s`;
}

// Keep the host summary and all of its actions; this is just its visual label.
export function thoughtHeader(state: '' | 'thinking' | 'stopped' = '', count = 0): string {
  const now = state === 'thinking' ? Date.now() : 0;
  const phase = now ? ` style="--stn-thought-turn:-${now % 5000}ms;--stn-thought-wave:-${now % 1700}ms;--stn-thought-breathe:-${now % 1650}ms"` : '';
  return '<span class="stn-thought-head" data-stn-thought-state="' + state + '"' + phase + '>'
    + '<span class="stn-thought-icon" aria-hidden="true">'
    + '<svg class="stn-thought-star" viewBox="0 0 24 24" width="24" height="24" fill="none"><path d="M12 2c.9 5.9 4.1 9.1 10 10-5.9.9-9.1 4.1-10 10-.9-5.9-4.1-9.1-10-10 5.9-.9 9.1-4.1 10-10Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'
    + '<svg class="stn-thought-wave" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 11v2m4-5v8m5-12v16m5-12v8m4-5v2"/></svg>'
    + '<svg class="stn-thought-dots" viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/></svg>'
    + '</span><span class="stn-thought-label"><span class="stn-thought-title">思考片刻</span><span class="stn-thought-en" lang="en">THOUGHTS</span></span>'
    + '<span class="stn-thought-line" aria-hidden="true"></span>'
    + '<span class="stn-thought-meta"><span class="stn-thought-time"></span>'
    + '<span class="stn-thought-active"><span>思</span><span>考</span><span>中</span>…</span><span class="stn-thought-stopped">已停止</span>'
    + (count ? `<span class="stn-thought-count">${count} 字</span>` : '')
    + '</span><svg class="stn-thought-arrow" aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
}
