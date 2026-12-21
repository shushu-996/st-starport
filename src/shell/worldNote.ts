/**
 * 世界书面板：酒馆的「已启用的世界书」只列全局世界书，编辑器也不会自动打开这张卡的书，
 * 看起来就像"没加载"。这里做两件事：
 * 1. 写清楚现在实际加载了哪些书（按 这张卡 / 聊天 / 用户设定 / 全局 分组），书名可以点，点了就在编辑器里打开。
 *    电脑上写在标题栏里（一行，放不下截断）；手机上写在标题栏下面、跟着页面滚走：
 *    手机上要换行，书多了会很高，放在钉住的标题栏里会挡住内容，打开输入法时更是什么都看不到；
 * 2. 换卡或开新聊天后第一次打开面板时，如果编辑器是空的，就自动打开这张卡的书。
 *    同一个聊天里，你自己选了别的书就不再动它。
 */
import { shellActive } from '../ui/views';
import { ctx } from '../st/st';
import { currentBookScopes } from '../tools/flow/capture';
import { isPhone } from '../ui/Menu';
import { openDrawers, sheetNoteElement } from './drawers';

function editorSelect(): HTMLSelectElement | null {
  return document.getElementById('world_editor_select') as HTMLSelectElement | null;
}

function selectedBook(): string {
  const sel = editorSelect();
  return sel && sel.value !== '' ? (sel.selectedOptions[0]?.textContent ?? '') : '';
}

export function openBookInEditor(name: string): void {
  const sel = editorSelect();
  if (!sel) return;
  const opt = [...sel.options].find((o) => o.value !== '' && o.textContent === name);
  if (!opt || sel.value === opt.value) return;
  sel.value = opt.value;
  const $ = window.jQuery;
  if ($) $(sel).trigger('change');
  else sel.dispatchEvent(new Event('change', { bubbles: true }));
}

function loadedGroups(): { label: string; books: string[] }[] {
  const s = currentBookScopes();
  return [
    { label: '这张卡', books: [...s.character] },
    { label: '这个聊天', books: [...s.chat] },
    { label: '用户人设', books: [...s.persona] },
    { label: '全局', books: [...s.global] },
  ].filter((g) => g.books.length);
}

/** 手机上的位置：标题栏下面，内容最上面 */
function phoneSlot(head: HTMLElement): HTMLElement {
  let slot = head.nextElementSibling as HTMLElement | null;
  if (!slot?.classList.contains('stn-world-loaded')) {
    slot = document.createElement('div');
    slot.className = 'stn-sheet-note stn-world-loaded';
    head.after(slot);
  }
  return slot;
}

function render(groups: ReturnType<typeof loadedGroups>): void {
  const headNote = sheetNoteElement('worldinfo');
  const head = headNote?.closest<HTMLElement>('.stn-sheet-head');
  if (!headNote || !head) return;
  const slot = phoneSlot(head);
  const note = isPhone() ? slot : headNote;
  headNote.textContent = headNote.title = '';
  slot.textContent = slot.title = '';
  if (!groups.length) {
    note.textContent = '现在没有加载任何世界书';
    return;
  }
  const current = selectedBook();
  note.append('已加载 — ');
  groups.forEach((g, gi) => {
    if (gi) note.append('；');
    note.append(`${g.label}：`);
    g.books.forEach((b, bi) => {
      if (bi) note.append('、');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `stn-note-book${b === current ? ' active' : ''}`;
      btn.textContent = b;
      btn.title = b === current ? '编辑器里正在显示这本' : '在编辑器里打开这本';
      btn.addEventListener('click', () => { openBookInEditor(b); scheduleRender(); });
      note.append(btn);
    });
  });
  note.title = groups.map((g) => `${g.label}：${g.books.join('、')}`).join('；');
}

let autoDoneFor = '';

function autoSelect(groups: ReturnType<typeof loadedGroups>): void {
  const chatId = String(ctx().getCurrentChatId?.() ?? '');
  if (!chatId || autoDoneFor === chatId) return;
  autoDoneFor = chatId;
  if (selectedBook()) return; // 保留原生编辑器里已经选中的书。
  const preferred = groups.find((g) => g.label === '这张卡')?.books[0] ?? groups.find((g) => g.label === '这个聊天')?.books[0];
  if (preferred) openBookInEditor(preferred);
}

let frame = 0;
function scheduleRender(): void {
  if (frame || !shellActive.peek() || !openDrawers.peek().includes('worldinfo')) return;
  frame = requestAnimationFrame(() => {
    try {
      if (!shellActive.peek() || !openDrawers.peek().includes('worldinfo')) return;
      const groups = loadedGroups();
      autoSelect(groups);
      render(groups);
    } finally { frame = 0; }
  });
}

export function installWorldNote(): void {
  openDrawers.subscribe(open => {
    if (!open.includes('worldinfo') || !shellActive.peek()) {
      cancelAnimationFrame(frame);
      frame = 0;
      return;
    }
    scheduleRender();
  });
  const mq = window.matchMedia('(max-width: 1000px)');
  const change = (e: Event) => {
    if ((e.target as HTMLElement)?.id === 'world_editor_select') scheduleRender();
  };
  shellActive.subscribe(on => {
    if (on) {
      mq.addEventListener?.('change', scheduleRender);
      document.addEventListener('change', change);
    } else {
      mq.removeEventListener?.('change', scheduleRender);
      document.removeEventListener('change', change);
      autoDoneFor = '';
    }
  });
}
