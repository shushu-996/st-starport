import { completedCharCount, floorStatsValues } from '../../core/floorUsage';
import { fmtDuration } from '../../core/usage';
import { metaLine } from '../../shell/metaLine';
import { parseTime } from '../../shell/recent';
import { floorVisible, type FloorField } from './floorDisplay';
import type { Any } from '../../st/st';

export function paperTime(value: unknown, stamp: string) {
  const s = String(value ?? '').trim();
  const t = /^\d{10,13}$/.test(s) ? Number(s) * (s.length === 10 ? 1000 : 1) : parseTime(value);
  if (t && Number.isFinite(t)) {
    const date = new Date(t);
    if (Number.isFinite(date.getTime())) return [date.getHours(),date.getMinutes()].map(n => String(n).padStart(2,'0')).join(':');
  }
  return stamp.match(/\b(?:[01]?\d|2[0-3]):[0-5]\d\b(?:\s?[AP]M)?/i)?.[0] ?? '';
}

// One local display row. The native nodes stay intact for the host and for
// switching away. Read cached history only, never ask a tokenizer on scroll.
export function renderPaperFloor(el: Element, id: number, m: Any, busy: boolean, footer = false) {
  const row = metaLine(el, true);
  if (!row) return;
  const count = !busy && floorVisible('tokens');
  const timer = !busy && floorVisible('timer');
  const usage = timer || count ? floorStatsValues(m, count) : null;
  const stamp = row.querySelector('.timestamp')?.textContent ?? '';
  const time = floorVisible('timestamp') ? paperTime(m.send_date ?? m.timestamp ?? m.date, stamp) : '';
  const values: Record<FloorField,string> = {
    number: floorVisible('number') ? '第 ' + id + ' 楼' : '',
    tokens: count && usage?.tokens ? (usage.estimated ? '约 ' : '') + usage.tokens.toLocaleString('zh-CN') + ' Token' : '',
    timer: timer && usage?.duration != null ? fmtDuration(usage.duration) : '',
    timestamp: time,
  };
  const block = el.querySelector(':scope > .mes_block');
  let summary = block?.querySelector<HTMLButtonElement>(':scope > .stn-reply-stats');
  if (footer && block && !m.is_user && !busy && (timer || count)) {
    const chars = count ? completedCharCount(m) : 0;
    const line = [chars ? chars + ' 字' : '', values.tokens, values.timer && '耗时 ' + values.timer].filter(Boolean).join('  ·  ');
    if (line) {
      if (!summary) {
        summary = document.createElement('button');
        summary.type = 'button';
        summary.title = '查看本楼用量明细';
        summary.className = 'stn-reply-stats';
      }
      if (summary.textContent !== line) summary.textContent = line;
      const actions = block.querySelector(':scope > .stn-mes-actions');
      if (!summary.isConnected || summary.nextElementSibling !== actions) block.insertBefore(summary, actions);
      values.tokens = values.timer = '';
    } else summary?.remove();
  } else summary?.remove();
  for (const field of Object.keys(values) as FloorField[]) {
    const text = values[field];
    let node = row.querySelector<HTMLElement>(':scope > [data-paper-field="' + field + '"]');
    if (!text) { node?.remove(); continue; }
    if (!node) {
      if (field === 'tokens' || field === 'timer') {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'stn-mes-usage';
        btn.title = '查看本楼用量明细';
        node = btn;
      } else node = document.createElement('span');
      node.dataset.paperField = field;
      row.append(node);
    }
    if (node.textContent !== text) node.textContent = text;
    if (field === 'timestamp') {
      const title = stamp || String(m.send_date ?? '');
      if (node.title !== title) node.title = title;
    }
  }
  const state = Object.values(values).some(Boolean) ? 'shown' : 'empty';
  if (row.dataset.paperFields !== state) row.dataset.paperFields = state;
}
