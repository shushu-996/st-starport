import { estimateTokens } from '../core/text';
import { ctx, stModule, type Any } from '../st/st';
import { captures, previewNextPrompt } from '../tools/flow/capture';

type Row = {
  identifier?: string; uid?: number; content: string; enabled: boolean;
  isPureMarker?: boolean; constant?: boolean; name?: string; title?: string; slotLabel?: string;
};
type Draft = { dirty: boolean; baseName: string };
type Count = { n: number; approx: boolean };
type Preview = { total: number; items: Map<string, number>; scanned: boolean };
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const id = (r: Row) => String(r.identifier ?? r.uid);
const cache = new WeakMap<Draft, { model: string; values: Map<string, Count> }>();

export function summarizeRows(rows: Row[], counts: Map<string, Count>) {
  let total = 0, fixed = 0, enabled = 0, approx = false;
  for (const row of rows) {
    if (!row.enabled || row.isPureMarker) continue;
    const value = counts.get(row.content)!;
    enabled++;
    total += value.n;
    if (row.constant) fixed += value.n;
    approx ||= value.approx;
  }
  return { total, fixed, enabled, approx };
}

function fallback(text: string): Count {
  return text ? { n: Math.max(1, estimateTokens(text)), approx: true } : { n: 0, approx: false };
}

async function measure(text: string): Promise<Count> {
  if (text) {
    try {
      const n = await ctx().getTokenCountAsync?.(text);
      if (Number.isFinite(n) && n > 0) return { n, approx: false };
    } catch { /* No native tokenizer in this host. */ }
  }
  return fallback(text);
}

export function watchEditorTokens(field: HTMLTextAreaElement, output: HTMLElement) {
  let timer: ReturnType<typeof setTimeout>;
  const update = () => {
    clearTimeout(timer);
    const text = field.value;
    const show = (c: Count) => { output.textContent = text.length + ' 字 · ' + (c.approx ? '约 ' : '') + fmt(c.n) + ' Token'; };
    show(fallback(text));
    timer = setTimeout(async () => {
      if (!field.isConnected) return;
      const result = await measure(text);
      if (field.value === text && field.isConnected) show(result);
    }, 400);
  };
  field.addEventListener('input', update);
  update();
}

// Use the host's dry run. Never guess activation from keywords or expand arbitrary macros on list render.
async function preview(world: boolean, name: string): Promise<Preview> {
  const c = ctx(), chat = c.getCurrentChatId?.();
  if (!chat || c.mainApi !== 'openai') throw Error('请先打开聊天并使用 Chat Completion');
  if (!world && c.getPresetManager?.('openai')?.getSelectedPresetName?.() !== name) throw Error('请先切换到这个预设');
  const previous = captures.peek()[0]?.id ?? 0;
  const event = c.eventTypes?.WORLDINFO_SCAN_DONE;
  let hits: Map<string, string> | undefined;
  const listen = (scan: Any) => {
    if (!(scan?.activated?.entries instanceof Map)) return;
    hits = new Map();
    for (const e of scan.activated.entries.values()) {
      if (e.world === name) hits.set(String(e.uid), String(e.content ?? ''));
    }
  };
  const bus = world && event && c.eventSource?.on && c.eventSource?.removeListener ? c.eventSource : null;
  bus?.on(event, listen);
  try {
    if (!await previewNextPrompt()) throw Error('预览未完成，请稍后重试');
  } finally { bus?.removeListener(event, listen); }
  const cap = captures.peek().find(x => x.id > previous && x.genType === 'preview' && x.chatId === chat);
  if (!cap || ctx().getCurrentChatId?.() !== chat) throw Error('聊天已变化，请重新预览');
  const items = new Map<string, number>();
  if (world) {
    if (!hits) throw Error('酒馆未返回逐条扫描结果');
    for (const [key, text] of hits) items.set(key, (await measure(text)).n);
    return { total: [...items.values()].reduce((a, b) => a + b, 0), items, scanned: true };
  }
  if (cap.presetName && cap.presetName !== name) throw Error('预设已变化，请重新预览');
  for (const msg of cap.result.messages) for (const seg of msg.segments) {
    if (seg.category !== 'preset' || !seg.refKey) continue;
    items.set(seg.refKey, (items.get(seg.refKey) ?? 0) + seg.tokens);
  }
  if (!cap.result.aligned && !items.size && !cap.result.totals.preset) throw Error('未能识别预设来源');
  return { total: cap.result.totals.preset, items, scanned: false };
}

export const tokenPanel = `
  <div data-stn-part="stats" class="st-ps-tokens">
    <button type="button" data-stn-action="text" data-tk-list><small>已启用正文</small><strong></strong><small data-tk-note></small></button>
    <button type="button" data-stn-action="text" data-tk-next title="按当前聊天和已保存设置预览，不发送给模型"><small>下轮预计 ↻</small><strong>点此预览</strong><small>按当前聊天计算</small></button>
    <div data-stn-part="stats-footer" class="st-ps-tk-foot"><span></span><button type="button" data-stn-action="text" data-tk-rank>Token 明细 ↓</button></div>
  </div>`;

function showRank(panel: HTMLElement, rows: Row[], values: Map<string, Count>, next?: Preview) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('data-stn-part', 'dialog');
  dialog.dataset.stnDialog = 'prompt';
  dialog.className = 'st-ps-tk-dialog';
  dialog.innerHTML = '<form method="dialog"><b>正文 Token 明细</b><button data-stn-part="icon" aria-label="关闭">×</button></form><p></p><button type="button" data-stn-part="filter" data-sort></button><div></div>';
  dialog.querySelector('p')!.textContent = '只统计启用的正文，停用条目保留原数。≈ 表示本地估算。排序仅用于查看。' +
    (next?.scanned ? ' 下轮按本书扫描命中的正文估算，最终插入还会受正则和位置影响。' : ' 预设正文不含系统占位槽。下轮按拼装后的来源估算，含宏展开和辅助提示。');
  const sort = dialog.querySelector('button[data-sort]')!;
  const list = dialog.querySelector('div')!;
  let desc = true;
  const render = () => {
    sort.textContent = desc ? '正文 Token ↓' : '正文 Token ↑';
    const ranked = rows.map((r, i) => ({ r, i })).filter(x => !x.r.isPureMarker);
    ranked.sort((a,b) => (desc ? -1 : 1) * (values.get(a.r.content)!.n - values.get(b.r.content)!.n));
    list.replaceChildren();
    for (const { r, i } of ranked) {
      const line = document.createElement('div'), label = document.createElement('span'), n = document.createElement('b');
      const count = values.get(r.content)!;
      label.textContent = '#' + (i + 1) + ' ' + (r.slotLabel || r.title || r.name || id(r)) + (r.enabled ? '' : ' · 已停用');
      n.textContent = (count.approx ? '≈' : '') + fmt(count.n);
      if (next && r.enabled) {
        const value = next.items.get(id(r));
        if (value != null) n.textContent += ' · 下轮 ≈' + fmt(value);
        else if (next.scanned) n.textContent += ' · 未命中';
      }
      line.append(label, n);
      list.append(line);
    }
  };
  sort.addEventListener('click', () => { desc = !desc; render(); });
  render();
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  panel.append(dialog);
  dialog.showModal();
}

const active = new WeakMap<HTMLElement, { cancel: () => void; refresh: () => void; stopCount: () => void }>();
export function cancelTokenCount(modal: HTMLElement) {
  const panel = modal.querySelector<HTMLElement>('.st-ps-tokens');
  if (panel) active.get(panel)?.stopCount();
}

export function refreshTokenRows(modal: HTMLElement) {
  const panel = modal.querySelector<HTMLElement>('.st-ps-tokens');
  if (panel) active.get(panel)?.refresh();
}

export function mountTokenPanel(modal: HTMLElement, draft: Draft, rows: Row[], world: boolean) {
  const panel = modal.querySelector<HTMLElement>('.st-ps-tokens');
  if (!panel || !draft) return;
  active.get(panel)?.cancel();
  let cancelled = false;
  const live = () => !cancelled && panel.isConnected;
  const c = ctx();
  let model = String(c.mainApi) + '/' + c.powerUserSettings?.tokenizer + '/' + c.chatCompletionSettings?.chat_completion_source;
  try { model += '/' + c.getTokenizerModel?.(); } catch { /* optional */ }
  let bucket = cache.get(draft);
  if (bucket?.model !== model) {
    bucket = { model, values: new Map() };
    cache.set(draft, bucket);
  }
  const values = bucket.values;
  const texts = new Set(rows.filter(r => !r.isPureMarker).map(r => r.content));
  for (const key of values.keys()) if (!texts.has(key)) values.delete(key);
  for (const text of texts) if (!values.has(text)) values.set(text, fallback(text));
  const byId = new Map(rows.map(r => [id(r), r]));
  const nextBtn = panel.querySelector<HTMLButtonElement>('[data-tk-next]')!;
  const nextValue = nextBtn.querySelector('strong')!;
  const note = nextBtn.querySelector<HTMLElement>('small:last-child')!;
  let next: Preview | undefined;
  let running = false;
  const paint = () => {
    if (!live()) return;
    const summary = summarizeRows(rows, values);
    const prefix = summary.approx ? '≈' : '';
    panel.querySelector('[data-tk-list] strong')!.textContent = prefix + fmt(summary.total) + ' Token';
    panel.querySelector('[data-tk-note]')!.textContent = summary.enabled + ' 条启用' + (draft.dirty ? ' · 草稿' : '');
    panel.querySelector('.st-ps-tk-foot span')!.textContent = world
      ? '常驻 ' + prefix + fmt(summary.fixed) + ' · 条件 ' + prefix + fmt(summary.total - summary.fixed)
      : '正文不含系统槽 · 宏按原文计';
    if (draft.dirty) {
      nextBtn.disabled = true;
      nextValue.textContent = '保存后预览';
      note.textContent = '草稿尚未生效';
    }
    const max = Math.max(1, ...Array.from(values.values(), v => v.n));
    for (const el of modal.querySelectorAll<HTMLElement>('[data-tk-id]')) {
      const r = byId.get(el.dataset.tkId!);
      if (!r) continue;
      const value = values.get(r.content)!;
      const hit = next?.items.get(id(r));
      const main = (value.approx ? '≈' : '') + fmt(value.n);
      const sub = next && r.enabled && hit != null ? '预 ' + fmt(hit) : next?.scanned && r.enabled ? '未命中' : 'Token';
      if (el.textContent !== main) el.textContent = main;
      if (el.dataset.sub !== sub) el.dataset.sub = sub;
      el.style.setProperty('--tk-fill', (100 * value.n / max) + '%');
      el.title = '正文 ' + main + ' Token' + (!r.enabled ? '（停用，不计入合计）' : '');
    }
    for (const el of modal.querySelectorAll<HTMLElement>('[data-tk-group]')) {
      const ids: string[] = JSON.parse(el.dataset.tkGroup!);
      const group = summarizeRows(ids.flatMap(k => byId.get(k) ?? []), values);
      el.textContent = (group.approx ? '≈' : '') + fmt(group.total) + ' t';
    }
    for (const el of modal.querySelectorAll<HTMLElement>('[data-ed-stats]')) {
      const k = el.dataset.edStats!;
      const r = byId.get(k.slice(k.indexOf(':') + 1));
      if (!r || r.isPureMarker) continue;
      const count = values.get(r.content)!;
      el.textContent = r.content.length + ' 字 · ' + (count.approx ? '约 ' : '') + fmt(count.n) + ' Token';
    }
  };
  let counting = true;
  active.set(panel, { cancel: () => { cancelled = true; counting = false; }, refresh: paint, stopCount: () => { counting = false; } });
  const rank = () => showRank(panel, rows, values, next);
  panel.querySelector<HTMLButtonElement>('[data-tk-rank]')!.onclick = rank;
  panel.querySelector<HTMLButtonElement>('[data-tk-list]')!.onclick = rank;
  nextBtn.disabled = draft.dirty;
  nextValue.textContent = '点此预览';
  note.textContent = '按当前聊天计算';
  nextBtn.onclick = async () => {
    if (draft.dirty || running) return;
    running = true;
    nextBtn.disabled = true;
    next = undefined;
    nextValue.textContent = '预览中…';
    note.textContent = '不发送给模型';
    paint();
    try {
      const result = await preview(world, draft.baseName);
      if (!live() || draft.dirty) return;
      next = result;
      nextValue.textContent = '≈' + fmt(result.total) + ' Token';
      note.textContent = world ? '本书命中 ' + result.items.size + ' 条' : '本预设 · 含宏展开';
    } catch (err) {
      nextValue.textContent = '重新预览';
      note.textContent = err instanceof Error ? err.message : '预览失败';
      note.title = note.textContent;
    } finally {
      running = false;
      nextBtn.disabled = draft.dirty;
      paint();
    }
  };
  paint();
  // Native counting can involve HTTP. Debounce editing and throttle both requests and DOM updates.
  if (!c.getTokenCountAsync) return;
  const pending = [...texts].filter(t => values.get(t)?.approx);
  if (!pending.length) return;
  setTimeout(async () => {
    if (!counting || !live()) return;
    const tokenizer = c.mainApi === 'openai' && pending.length > 2
      ? await stModule('/scripts/tokenizers.js') : null;
    let batch = tokenizer?.getTokenCountsAsync;
    let lastPaint = performance.now();
    let sliceStart = lastPaint;
    for (let i = 0; i < pending.length && counting && live();) {
      // Luker 可批量计数。旧宿主保留双路计数，缓存命中时也要让出主线程。
      const chunk = pending.slice(i, i + (batch ? 8 : 2));
      if (batch) {
        try {
          const counts = await batch(chunk);
          if (!counting || !live()) return;
          if (!Array.isArray(counts) || counts.length !== chunk.length) throw Error();
          chunk.forEach((text, n) => {
            if (Number.isFinite(counts[n]) && counts[n] > 0) values.set(text, { n: counts[n], approx: false });
          });
        } catch {
          batch = undefined;
          continue;
        }
      } else {
        await Promise.all(chunk.map(async text => {
          const result = await measure(text);
          if (counting && live()) values.set(text, result);
        }));
      }
      if (!counting || !live()) return;
      i += chunk.length;
      if (performance.now() - lastPaint > 250 && i < pending.length) {
        paint();
        lastPaint = performance.now();
      }
      if (performance.now() - sliceStart >= 8 && i < pending.length) {
        await new Promise(resolve => setTimeout(resolve, 0));
        sliceStart = performance.now();
      }
    }
    if (counting && live()) paint();
  }, 350);
}
