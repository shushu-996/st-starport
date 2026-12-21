import { shellActive } from '../ui/views';
/**
 * 存档页（酒馆的聊天记录列表 `#select_chat_div`）每一条的排法与增强：
 *
 *   [📌] 备注别名（原存档名） ……… ⋯   （⋯ 里含 分支置顶 / 中文备注别名 / 改底层名 / 导出 / 删除…）
 *   最后一条消息，最多两行
 *   11/7 15:37 · 3.6 KB · 7 条消息
 *
 * 安全铁律：绝不覆写酒馆原生 `.select_chat_block_filename` 的 `textContent`！
 * 酒馆 jQuery 的 `.renameChatButton` 与 `.exportChatButton` 会直接读取 `.select_chat_block_filename` 文本拼 `.jsonl` 路径；
 * 我们仅在三栏界面下用兄弟节点 `.stm-chat-title-view` 呈现中文备注与置顶徽标，底层原名原封不动保留。
 */
import { normalizeChatId, type ChatSaveTarget } from '../core/chatNotes';
import { toast } from '../st/st';
import {
  chatNotesTick,
  currentChatOwnerTarget,
  getChatAlias,
  installChatNotesWatch,
  isChatBranchPinned,
  promptEditChatAlias,
  setChatAlias,
  toggleChatBranchPinned,
} from '../tools/chatNotes';
import { openFloatMenu } from '../ui/floatMenu';

const DONE = 'stn-chat-enhanced';

function p2(n: number): string {
  return String(n).padStart(2, '0');
}

/** 「Nov 7, 2026 3:37 PM」→「11/7 15:37」（不是今年的写年份）。读不懂就照原样。 */
function shortDate(text: string): string {
  const zh = text.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{2})/);
  const t = zh ? new Date(+zh[1], +zh[2] - 1, +zh[3], +zh[4], +zh[5]).getTime() : Date.parse(text);
  if (Number.isNaN(t)) return text;
  const d = new Date(t);
  const md = `${d.getMonth() + 1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
  return d.getFullYear() === new Date().getFullYear() ? md : `${d.getFullYear()}/${md}`;
}

function metaText(block: Element): string {
  const date = block.querySelector('.chat_messages_date')?.textContent?.trim() ?? '';
  const size = (block.querySelector('.chat_file_size')?.textContent ?? '')
    .replace(/[(),\s]/g, '')
    .replace(/([\d.]+)\s*([KMG]?B)/i, '$1 $2');
  const num = (block.querySelector('.chat_messages_num')?.textContent ?? '').replace(/[^\d]/g, '');
  return [date && shortDate(date), size, num && `${num} 条消息`].filter(Boolean).join(' · ');
}

function press(el: Element | null): void {
  if (!el) return;
  const $ = window.jQuery;
  if ($) $(el).trigger('click');
  else (el as HTMLElement).click();
}

function resolveBlockChatId(block: Element): string {
  const attr = block.getAttribute('file_name') ?? '';
  if (attr.trim()) return normalizeChatId(attr);
  const raw = block.querySelector('.select_chat_block_filename')?.textContent ?? '';
  return normalizeChatId(raw);
}

function resolveBlockTarget(block: Element): ChatSaveTarget {
  return currentChatOwnerTarget(resolveBlockChatId(block));
}

const renderedTitles = new WeakMap<HTMLElement, { rawName: string; alias: string; pinned: boolean }>();
function refreshBlockTitleView(block: Element): boolean {
  const titleView = block.querySelector<HTMLElement>('.stm-chat-title-view');
  if (!titleView) return false;
  const rawName = (block.querySelector('.select_chat_block_filename')?.textContent ?? '').trim();
  const cleanOrig = rawName.replace(/\.jsonl$/i, '');
  const target = resolveBlockTarget(block);
  const alias = getChatAlias(target);
  const pinned = isChatBranchPinned(target);

  block.classList.toggle('stm-branch-pinned', pinned);
  const previous = renderedTitles.get(titleView);
  if (previous && previous.rawName === rawName && previous.alias === alias &&
      previous.pinned === pinned && titleView.childElementCount) return pinned;
  renderedTitles.set(titleView, { rawName, alias, pinned });
  titleView.textContent = '';

  if (pinned) {
    const pinEl = document.createElement('span');
    pinEl.className = 'stm-chat-pin-badge';
    pinEl.title = '已置顶存档分支';
    pinEl.innerHTML = '<i class="fa-solid fa-thumbtack" aria-hidden="true"></i>';
    titleView.appendChild(pinEl);
  }

  const mainEl = document.createElement('span');
  mainEl.className = 'stm-chat-title-main';
  mainEl.textContent = alias || rawName || '存档';
  titleView.appendChild(mainEl);

  if (alias && cleanOrig) {
    const subEl = document.createElement('small');
    subEl.className = 'stm-chat-title-orig';
    subEl.textContent = cleanOrig;
    titleView.appendChild(subEl);
  }

  return pinned;
}

let sortingList = false;

// Replace just the file slots. Third-party rows, filters and paging buttons
// must keep their positions even while the user has a pinned chat.
function reorder(entries: HTMLElement[], desired: HTMLElement[]) {
  if (entries.every((item, i) => item === desired[i])) return;
  const slots = entries.map(el => {
    const slot = document.createComment('stn');
    el.replaceWith(slot);
    return slot;
  });
  slots.forEach((slot, i) => slot.replaceWith(desired[i]));
}

function refreshAndSortChatList(list: HTMLElement, refreshExisting: boolean): void {
  if (sortingList || !shellActive.peek()) return;
  const wrappers = Array.from(list.children).filter((el): el is HTMLElement =>
    el.classList.contains('select_chat_block_wrapper') || el.classList.contains('select_chat_block'),
  );
  if (!wrappers.length) return;

  wrappers.forEach((w, idx) => {
    if (!w.dataset.stmOrigOrder) {
      w.dataset.stmOrigOrder = String(idx);
    }
  });

  const entries = wrappers.map((wrapper) => {
    const block = wrapper.classList.contains('select_chat_block')
      ? wrapper
      : wrapper.querySelector('.select_chat_block');
    const existing = block?.classList.contains(DONE);
    if (block && !existing) enhance(block);
    const pinned = !!block && (existing && !refreshExisting
      ? block.classList.contains('stm-branch-pinned') : refreshBlockTitleView(block));
    const origOrder = Number(wrapper.dataset.stmOrigOrder ?? 0);
    return { wrapper, pinned, origOrder };
  });

  const desired = [...entries].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || a.origOrder - b.origOrder,
  );

  sortingList = true;
  try {
    reorder(wrappers, desired.map(item => item.wrapper));
  } finally {
    sortingList = false;
  }
}

// ---------------------------------------------------------------- 菜单 ---

function openMenu(block: Element, anchor: HTMLElement): void {
  const rawName = block.querySelector('.select_chat_block_filename')?.textContent?.trim() ?? '存档';
  const cleanOrig = rawName.replace(/\.jsonl$/i, '');
  const target = resolveBlockTarget(block);
  const alias = getChatAlias(target);
  const pinned = isChatBranchPinned(target);

  openFloatMenu(anchor, alias ? `${alias}（${cleanOrig}）` : cleanOrig, [
    {
      label: pinned ? '取消分支置顶' : '置顶此存档分支',
      icon: 'fa-thumbtack',
      run: () => {
        const nextPinned = toggleChatBranchPinned(target);
        toast('success', nextPinned ? '已置顶该存档分支' : '已取消存档分支置顶');
      },
    },
    {
      label: alias ? '修改中文备注名…' : '设置中文备注名（不改原档名）…',
      icon: 'fa-tag',
      run: async () => {
        await promptEditChatAlias(target, cleanOrig);
      },
    },
    ...(alias
      ? [
          {
            label: '清除中文备注名',
            icon: 'fa-eraser',
            run: () => {
              setChatAlias(target, '');
              toast('info', '已恢复显示原存档文件名');
            },
          },
        ]
      : []),
    { label: '改底层文件名…', icon: 'fa-pen', run: () => press(block.querySelector('.renameChatButton')) },
    { intent: 'export' as const, label: '导出 JSONL', icon: 'fa-file-export', run: () => press(block.querySelector('.exportRawChatButton')) },
    { intent: 'export' as const, label: '导出 TXT', icon: 'fa-file-lines', run: () => press(block.querySelector('.exportChatButton')) },
    { intent: 'delete' as const, label: '删除…', icon: 'fa-trash-can', danger: true, run: () => press(block.querySelector('.PastChat_cross')) },
  ], 'stn-chat-save-menu');
}

// ------------------------------------------------------------- 每一条 ---

function enhance(block: Element): void {
  if (block.classList.contains(DONE)) return;
  block.classList.add(DONE, 'stm-title-managed');

  const titleView = document.createElement('div');
  titleView.className = 'stm-chat-title-view';

  const more = document.createElement('button');
  more.type = 'button';
  more.className = 'stn-chat-more';
  more.title = '分支置顶、中文备注名、改名、导出、删除';
  more.setAttribute('aria-label', '更多');
  more.setAttribute('aria-haspopup', 'menu');
  more.innerHTML = '<i class="fa-solid fa-ellipsis"></i>';
  more.addEventListener('click', (e) => {
    e.stopPropagation();
    e.preventDefault();
    openMenu(block, more);
  });

  const meta = document.createElement('div');
  meta.className = 'stn-chat-meta';
  meta.textContent = metaText(block);

  block.append(titleView, more, meta);
}

let installed = false;

export function installChatSaves(): void {
  if (installed) return;
  installed = true;
  installChatNotesWatch();
  let stop: (() => void) | undefined;
  let retry = 0;
  const mount = () => {
    if (!shellActive.peek()) return;
    const list = document.getElementById('select_chat_div');
    if (list) stop = watchSaves(list);
    else retry = window.setTimeout(mount, 1000);
  };
  shellActive.subscribe(on => {
    clearTimeout(retry);
    stop?.();
    stop = undefined;
    if (on) mount();
  });
}

function watchSaves(list: HTMLElement) {
  let dirty = false, refreshExisting = true, frame = 0;
  let owner: ChatSaveTarget | undefined;
  const scan = () => {
    frame = 0;
    if (!dirty || !shellActive.peek() || !list.isConnected || !list.getClientRects().length) return;
    dirty = false;
    const next = currentChatOwnerTarget('');
    refreshAndSortChatList(list, refreshExisting || owner?.avatar !== next.avatar || owner?.group !== next.group);
    owner = next;
    refreshExisting = false;
    // Sorting moved our own rows. Do not schedule a second pass for those moves.
    observer.takeRecords();
  };
  const request = () => {
    if (dirty && !frame) frame = requestAnimationFrame(scan);
  };
  const observer = new MutationObserver(() => { dirty = true; request(); });
  observer.observe(list, { childList: true });
  // Host versions hide the list, the popup, or its backdrop. Leave a hidden
  // list dirty until the host shows it, including a parent-only display change.
  const visibility = new MutationObserver(request);
  for (const el of [list, list.closest('#select_chat_popup'), list.closest('#shadow_select_chat_popup')]) {
    if (el) visibility.observe(el, { attributes: true, attributeFilter: ['hidden', 'open', 'class', 'style'] });
  }
  const size = typeof ResizeObserver === 'function' ? new ResizeObserver(request) : null;
  size?.observe(list);
  const stop = chatNotesTick.subscribe(() => { dirty = refreshExisting = true; request(); });
  return () => {
    stop();
    cancelAnimationFrame(frame);
    size?.disconnect();
    visibility.disconnect();
    observer.disconnect();
    const entries = Array.from(list.children).filter((n): n is HTMLElement =>
      n instanceof HTMLElement && n.dataset.stmOrigOrder !== undefined);
    const original = [...entries].sort((a, b) => Number(a.dataset.stmOrigOrder) - Number(b.dataset.stmOrigOrder));
    reorder(entries, original);
    for (const el of entries) delete el.dataset.stmOrigOrder;
    for (const el of list.querySelectorAll('.' + DONE)) {
      el.classList.remove(DONE, 'stm-title-managed', 'stm-branch-pinned');
      el.querySelectorAll(':scope > .stm-chat-title-view, :scope > .stn-chat-more, :scope > .stn-chat-meta').forEach(n => n.remove());
    }
  };
}
