/**
 * 世界书条目（酒馆自己的世界书面板）的两处补充，只在三栏界面里起作用：
 *
 * 1. 摘要行：收起时，手机上只看「这是哪条、开没开、怎么触发」，下面一行灰字写关键词、位置、顺序
 *    （触发概率不是 100% 时也写上）。位置 / 顺序这些输入框展开后才出现。
 * 2. 「更多设置」：展开后先只放常用的（主要关键字、内容、位置、顺序、触发概率），
 *    其余设置（逻辑、过滤器、扫描深度、递归、分组、黏性冷却、角色绑定…）收进「更多设置」，
 *    点开后按酒馆原来的紧凑排法显示。
 *
 * 不搬动酒馆的任何元素，只加两个节点、给条目加一个 class，样式在 shell.css「世界书条目」。
 * 注意：酒馆只在条目展开时才生成编辑区（关键词输入框在里面），收起后还会把它拆掉，
 * 所以收起时的关键词从世界书数据里读。
 */
import { observeViewportWidth } from '../core/mobileViewportGuard';
import { openDrawers } from './drawers';
import { shellActive } from '../ui/views';
import { ctx } from '../st/st';

type Entries = Record<string, { key?: string[]; constant?: boolean }>;
const books = new Map<string, Entries>();
let activeList: HTMLElement | null = null;
// Keep at most the current book. A close cancels pending work, while a
// quick reopen can reuse the keys unless the host reports an edit.
const pendingSummaries = new Set<HTMLElement>();
let expiry = 0;
let revision = 0;
let loading = '';
let failed = '';
function invalidate(clear = true) {
  clearTimeout(expiry);
  pendingSummaries.clear();
  revision++;
  loading = failed = '';
  if (clear) books.clear();
}

function bookName(): string {
  const sel = document.getElementById('world_editor_select') as HTMLSelectElement | null;
  return sel?.value ? sel.selectedOptions[0]?.textContent?.trim() ?? '' : '';
}

async function loadBook(name: string): Promise<void> {
  if (!name || loading === name || failed === name) return;
  const request = ++revision;
  loading = name;
  try {
    const data = await ctx().loadWorldInfo?.(name);
    if (request !== revision || !activeList?.isConnected || bookName() !== name) return;
    books.clear();
    books.set(name, (data?.entries ?? {}) as Entries);
  } catch {
    // Avoid retrying a missing book on each frame of a large list.
    if (request === revision) failed = name;
  } finally {
    if (request === revision) {
      loading = '';
      if (pendingSummaries.size) scan([]);
    }
  }
}

/** 主要关键字：展开时从输入框读（可能是文本框，也可能是多选标签），收起时从世界书数据读。 */
function keywords(entry: Element, entries?: Entries): string {
  const field = entry.querySelector('[name="key"]');
  if (field instanceof HTMLTextAreaElement || field instanceof HTMLInputElement) return field.value.split(',').map((s) => s.trim()).filter(Boolean).join(', ');
  if (field instanceof HTMLSelectElement) return [...field.selectedOptions].map((o) => o.text.trim()).filter(Boolean).join(', ');
  const uid = entry.getAttribute('uid');
  const keys = uid !== null ? entries?.[uid]?.key : undefined;
  return (keys ?? []).map((k) => String(k).trim()).filter(Boolean).join(', ');
}

function summary(entry: Element, entries?: Entries): string {
  const parts: string[] = [];
  const state = entry.querySelector<HTMLSelectElement>('select[name="entryStateSelector"]');
  if (state?.value !== 'constant') parts.push(keywords(entry, entries) || '没有关键词');
  const pos = entry.querySelector<HTMLSelectElement>('select[name="position"]');
  const posText = pos?.selectedOptions[0]?.textContent?.trim() ?? '';
  const depth = entry.querySelector<HTMLInputElement>('input[name="depth"]');
  if (posText) parts.push(depth && !depth.disabled && depth.value ? `${posText} · 深度 ${depth.value}` : posText);
  const order = entry.querySelector<HTMLInputElement>('input[name="order"]');
  if (order?.value) parts.push(`顺序 ${order.value}`);
  const prob = entry.querySelector<HTMLInputElement>('input[name="probability"]');
  if (prob?.value && prob.value !== '100') parts.push(`触发 ${prob.value}%`);
  return parts.join(' · ');
}

function refresh(entry: Element, entries?: Entries): void {
  const el = entry.querySelector<HTMLElement>('.stn-wi-sum');
  if (!el) return;
  const s = summary(entry, entries);
  if (el.textContent !== s) el.textContent = s;
}

function enhance(entry: HTMLElement, entries?: Entries): void {
  // 摘要行：加在标题区里，一直都在（CSS 决定什么时候显示）
  const header = entry.querySelector<HTMLElement>(':scope > form > .inline-drawer > .inline-drawer-header');
  if (header && !header.querySelector(':scope > .stn-wi-sum')) {
    const sum = document.createElement('div');
    sum.className = 'stn-wi-sum';
    header.appendChild(sum);
  }
  // Collapsed entries lack an editor. Wait for their keys without
  // rebuilding their buttons or rendering a transient “没有关键词”.
  if (!entries && loading && !entry.querySelector('[name="key"]')) pendingSummaries.add(entry);
  else {
    pendingSummaries.delete(entry);
    refresh(entry, entries);
  }

  // 「更多设置」：编辑区每次展开都是新生成的，所以每次都要检查
  const edit = entry.querySelector<HTMLElement>('.world_entry_edit');
  if (edit && !edit.querySelector(':scope > .stn-wi-more')) {
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'stn-wi-more';
    const label = () => { more.innerHTML = entry.classList.contains('stn-wi-adv') ? '<i class="fa-solid fa-chevron-up"></i> 收起更多设置' : '<i class="fa-solid fa-chevron-down"></i> 更多设置'; };
    label();
    more.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      entry.classList.toggle('stn-wi-adv');
      label();
    });
    edit.appendChild(more);
  }
}

/**
 * 美化或别的扩展用 CSS 把条目的开关 / 展开箭头 / 移动复制删除 / 拖动手柄挪出了正常排版（absolute / fixed）：
 * 说明条目已经有人排过，我们整段条目样式让开（#WorldInfo.stn-wi-off，见 shell.css「世界书条目」）。
 * 酒馆和我们自己都不给这些元素设 position，所以不会误判。这类 CSS 对每个条目都一样，看第一条就够。
 */
const MOVED = '.killSwitch, .inline-drawer-toggle, .move_entry_button, .duplicate_entry_button, .delete_entry_button, .drag-handle';
function detectMoved(): void {
  const header = document.querySelector('#world_popup_entries_list .world_entry .inline-drawer-header');
  if (!header) return;
  const moved = [...header.querySelectorAll(MOVED)].some((el) => /absolute|fixed/.test(getComputedStyle(el).position));
  document.getElementById('WorldInfo')?.classList.toggle('stn-wi-off', moved);
}

let frame = 0;
let checkPosition = true;
/** 等着处理的条目；null 表示整页都看一遍（第一次、换书、数据重读后）。大世界书（数百条目）分帧增量处理，杜绝一次性锁死主线程 1~2 秒。 */
let queue: Set<HTMLElement> | null = null;
const ENHANCE_CHUNK = 40;

function pumpQueue(): void {
  frame = 0;
  if (!activeList?.isConnected || !shellActive.peek()) {
    queue = new Set();
    return;
  }
  if (checkPosition) { detectMoved(); checkPosition = false; }
  const name = bookName();
  const entries = books.get(name);
  if (name && !entries) void loadBook(name);

  if (queue === null) {
    queue = new Set(activeList.querySelectorAll<HTMLElement>('.world_entry'));
  }

  const until = performance.now() + 4;
  let processed = 0;
  for (const el of queue) {
    queue.delete(el);
    if (activeList.contains(el)) enhance(el, entries);
    processed += 1;
    if (queue.size && (processed >= ENHANCE_CHUNK || performance.now() >= until)) {
      frame = requestAnimationFrame(pumpQueue);
      return;
    }
  }
  if (loading) return;
  for (const el of pendingSummaries) {
    if (processed >= ENHANCE_CHUNK || (processed && performance.now() >= until)) {
      frame = requestAnimationFrame(pumpQueue);
      return;
    }
    pendingSummaries.delete(el);
    if (activeList.contains(el)) refresh(el, entries);
    processed++;
  }
}

function scan(entries?: Iterable<HTMLElement>): void {
  if (!activeList) return;
  if (!entries) { queue = null; checkPosition = true; }
  else if (queue !== null) { for (const e of entries) queue.add(e); }
  if (!frame) frame = requestAnimationFrame(pumpQueue);
}

const ENTRY = '.world_entry, .world_entry_edit';
/**
 * 只关心新加进来的条目和编辑区（翻页、排序、换书、展开）。打字时酒馆在条目里更新字数统计之类的小节点，
 * 那些变动不用管：以前每次都把整页条目重新检查一遍，手机上打字会慢。
 */
function onMutations(records: MutationRecord[]): void {
  const hit = new Set<HTMLElement>();
  for (const r of records) {
    for (const n of r.addedNodes) {
      if (!(n instanceof HTMLElement) || n.matches('.stn-wi-sum, .stn-wi-more')) continue;
      if (n.matches(ENTRY)) { const e = n.closest<HTMLElement>('.world_entry'); if (e) hit.add(e); }
      else for (const e of n.querySelectorAll<HTMLElement>('.world_entry')) hit.add(e);
      if (!n.matches('.world_entry') && n.querySelector('.world_entry_edit')) { const e = n.closest<HTMLElement>('.world_entry'); if (e) hit.add(e); }
    }
  }
  if (hit.size) {
    if (!activeList?.querySelector('.stn-wi-sum')) checkPosition = true;
    scan(hit);
  }
}

let installed = false;

export function installWorldEntries(): void {
  if (installed) return;
  installed = true;
  let timer = 0;
  let stopWidth: (() => void) | undefined;
  const observer = new MutationObserver(onMutations);
  const waitForList = new MutationObserver(attach);
  // Some hosts detach the list while parked. Keep its reference for cleanup
  // when the user disables the shell with the book already closed.
  let lastList: HTMLElement | null = null;
  function clearList(list: HTMLElement | null) {
    list?.querySelectorAll('.stn-wi-sum, .stn-wi-more').forEach(el => el.remove());
    list?.querySelectorAll('.stn-wi-adv').forEach(el => el.classList.remove('stn-wi-adv'));
  }
  function onEdit(event: Event) {
    const field = event.target;
    if (!(field instanceof Element)) return;
    const entry = field.closest<HTMLElement>('.world_entry');
    if (!entry || !field.matches('[name="key"],[name="entryStateSelector"],[name="position"],[name="depth"],[name="order"],[name="probability"]')) return;
    scan([entry]);
    if (event.type === 'change' && field.matches('[name="key"]')) {
      clearTimeout(timer);
      timer = window.setTimeout(() => { timer = 0; invalidate(); scan(); }, 1500);
    }
  }
  function detach() {
    waitForList.disconnect();
    observer.disconnect();
    stopWidth?.();
    stopWidth = undefined;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame = 0;
    queue = null;
    activeList?.removeEventListener('input', onEdit);
    activeList?.removeEventListener('change', onEdit);
    activeList = null;
    invalidate(!shellActive.peek() || !!timer);
    timer = 0;
    if (books.size) expiry = window.setTimeout(() => invalidate(), 30_000);
  }
  function attach() {
    if (!shellActive.peek() || !openDrawers.peek().includes('worldinfo')) return;
    const list = document.getElementById('world_popup_entries_list');
    if (!list) {
      const panel = document.getElementById('WorldInfo');
      if (panel) waitForList.observe(panel, { childList: true, subtree: true });
      return;
    }
    waitForList.disconnect();
    clearTimeout(expiry);
    if (lastList !== list) clearList(lastList);
    activeList = lastList = list;
    observer.observe(list, { childList: true, subtree: true });
    list.addEventListener('input', onEdit);
    list.addEventListener('change', onEdit);
    stopWidth = observeViewportWidth(() => { checkPosition = true; scan([]); });
    scan();
  }
  openDrawers.subscribe(open => {
    if (!open.includes('worldinfo') || !shellActive.peek()) {
      if (activeList || timer || frame) detach();
      else waitForList.disconnect();
    }
    else if (!activeList?.isConnected) { detach(); attach(); }
  });
  shellActive.subscribe(on => {
    if (on) return;
    detach();
    clearList(lastList);
    lastList = null;
    document.getElementById('WorldInfo')?.classList.remove('stn-wi-off');
  });
  const changed = (updated?: unknown) => {
    if (!activeList && !books.size) return;
    const name = typeof updated === 'string' ? updated.trim().replace(/\.json$/i, '') : '';
    if (name && !books.has(name) && (!activeList || name !== bookName())) return;
    clearTimeout(timer);
    timer = 0;
    invalidate();
    if (activeList) scan();
  };
  const c = ctx();
  c.eventSource?.on?.(c.eventTypes?.WORLDINFO_UPDATED || 'worldinfo_updated', changed);
  window.addEventListener('stm:resources-mutated', () => changed());
  document.getElementById('world_editor_select')?.addEventListener('change', () => changed());
  for (const k of ['CHAT_CHANGED', 'WORLDINFO_SETTINGS_UPDATED', 'WORLDINFO_RENAMED', 'WORLDINFO_DELETED']) {
    if (c.eventTypes?.[k]) c.eventSource?.on?.(c.eventTypes[k], () => changed());
  }
}
