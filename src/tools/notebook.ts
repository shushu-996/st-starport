import { characterIndex } from '../st/characterIndex';
/**
 * 星港手账运行时能力层：
 * - 小剧场与指令备忘录 CRUD、分组管理、角色卡绑定、一键填入酒馆输入框 (`#send_textarea`)；
 * - 聊天划线金句摘录保存、批注编辑、一键跳回原楼层、纯前端 Canvas 高清语录分享卡导出；
 * - 整份手账 JSON 导出与导入合并。
 */
import { signal } from '@preact/signals';
import {
  collectMemoGroups,
  DEFAULT_MEMO_GROUPS,
  deriveMemoTitle,
  normalizeMemoGroup,
  parseNotebookBundle,
  serializeNotebookBundle,
  sortMemos,
  sortQuotes,
  type MemoItem,
  type QuoteMarkItem,
} from '../core/notebook';
import { saveFiles } from '../st/saveFile';
import {
  APP_NAME,
  canSwitchChat,
  ctx,
  currentCharacter,
  openGroup,
  saveSettings,
  settings,
  toast,
  type Any,
} from '../st/st';
import { markDeleted } from '../st/store';
import { closePanel } from '../ui/Panel';
import { closeSheet, openGlobal, openView } from '../ui/views';

export type NotebookSubTab = 'memos' | 'quotes';

export const notebookTick = signal(0);
export const notebookSubTab = signal<NotebookSubTab>('memos');

function bumpNotebook(): void {
  notebookTick.value++;
}

export function openNotebook(subTab?: NotebookSubTab, preferGlobal = false): void {
  if (subTab) notebookSubTab.value = subTab;
  const c = ctx();
  const inChat = Boolean(currentCharacter() || c.groupId);
  if (!preferGlobal && inChat) {
    openView('notebook');
  } else {
    openGlobal('notebook');
  }
}

// ------------------------------------------------------------ 备忘录 CRUD ---

export function listMemos(): MemoItem[] {
  void notebookTick.value;
  return sortMemos(Object.values(settings().memos ?? {}));
}

export function listAllMemoGroups(): string[] {
  void notebookTick.value;
  const s = settings();
  return collectMemoGroups(Object.values(s.memos ?? {}), s.memoGroups);
}

export function addCustomMemoGroup(rawName: string): string {
  const name = normalizeMemoGroup(rawName);
  const s = settings();
  const existing = collectMemoGroups(Object.values(s.memos ?? {}), s.memoGroups);
  if (!existing.includes(name)) {
    s.memoGroups = [...(s.memoGroups ?? []), name];
    saveSettings();
    bumpNotebook();
  }
  return name;
}

export function removeCustomMemoGroup(groupName: string): boolean {
  const clean = String(groupName ?? '').trim();
  if (!clean || (DEFAULT_MEMO_GROUPS as readonly string[]).includes(clean)) return false;
  const s = settings();
  s.memoGroups = (s.memoGroups ?? []).filter((g) => g !== clean);
  // 将原属该分组的备忘平滑归入默认分组「随手记」，不删任何正文
  const now = new Date().toISOString();
  for (const m of Object.values(s.memos ?? {})) {
    if (m.group === clean) {
      m.group = '随手记';
      m.updatedAt = now;
    }
  }
  saveSettings();
  bumpNotebook();
  return true;
}

export function upsertMemo(input: {
  id?: string;
  title: string;
  content: string;
  group?: string;
  cardAvatar?: string;
  cardName?: string;
  pinned?: boolean;
}): MemoItem {
  const s = settings();
  s.memos ??= {};
  const now = new Date().toISOString();
  const id = input.id?.trim() || `memo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const prev = s.memos[id];
  const content = String(input.content ?? '');
  const group = normalizeMemoGroup(input.group ?? prev?.group);
  const cardAvatar = input.cardAvatar !== undefined ? input.cardAvatar.trim() : (prev?.cardAvatar ?? '');
  const cardName = input.cardName !== undefined ? input.cardName.trim() : (prev?.cardName ?? '');

  const next: MemoItem = {
    id,
    title: deriveMemoTitle(input.title, content),
    content,
    group,
    ...(cardAvatar ? { cardAvatar } : {}),
    ...(cardAvatar && cardName ? { cardName } : {}),
    ...(input.pinned ?? prev?.pinned ? { pinned: true } : {}),
    createdAt: prev?.createdAt ?? now,
    updatedAt: now,
  };

  s.memos[id] = next;
  if (!(DEFAULT_MEMO_GROUPS as readonly string[]).includes(group)) {
    const custom = new Set(s.memoGroups ?? []);
    custom.add(group);
    s.memoGroups = [...custom];
  }
  saveSettings();
  bumpNotebook();
  return next;
}

export function toggleMemoPinned(id: string): boolean {
  const s = settings();
  const hit = s.memos?.[id];
  if (!hit) return false;
  const pinned = !hit.pinned;
  s.memos[id] = {
    ...hit,
    ...(pinned ? { pinned: true } : { pinned: undefined }),
    updatedAt: new Date().toISOString(),
  };
  if (!pinned) delete s.memos[id].pinned;
  saveSettings();
  bumpNotebook();
  return pinned;
}

export function deleteMemo(id: string): boolean {
  const s = settings();
  if (!s.memos?.[id]) return false;
  delete s.memos[id];
  markDeleted('memos', id);
  saveSettings();
  bumpNotebook();
  return true;
}

export async function copyTextToClipboard(text: string, okMsg = '已复制到剪贴板'): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    toast('success', okMsg);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    if (ok) toast('success', okMsg);
    else toast('error', '复制失败，请手动选中复制');
    return ok;
  }
}

/**
 * 将小剧场或指令一键填入酒馆聊天输入框 `#send_textarea`（若当前不在对话页，则自动降级为复制）。
 */
export function insertMemoIntoChatInput(
  rawText: string,
  mode: 'append' | 'replace' = 'append',
): boolean {
  const text = String(rawText ?? '').trim();
  if (!text) return false;
  const c = ctx();
  const inChat = Boolean(currentCharacter() || c.groupId);
  const textarea = typeof document !== 'undefined'
    ? (document.getElementById('send_textarea') as HTMLTextAreaElement | null)
    : null;

  if (!inChat || !textarea) {
    void copyTextToClipboard(text, '当前未打开对话，已自动复制到剪贴板');
    return false;
  }

  const prev = textarea.value;
  const nextVal =
    mode === 'replace' || !prev.trim()
      ? text
      : `${prev.replace(/\s+$/, '')}\n${text}`;

  textarea.value = nextVal;
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  textarea.dispatchEvent(new Event('change', { bubbles: true }));

  // 窄屏/手机上自动收起遮罩抽屉，方便玩家立刻看到并发送输入框里的内容
  closeSheet();
  if (typeof window !== 'undefined' && (window.innerWidth || 1280) <= 1000) {
    closePanel();
  }

  requestAnimationFrame(() => {
    try {
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    } catch {
      /* ignore */
    }
  });

  toast('success', mode === 'replace' ? '已替换到聊天输入框' : '已填入聊天输入框');
  return true;
}

// ------------------------------------------------------------ 金句摘录 CRUD ---

export function listQuoteMarks(): QuoteMarkItem[] {
  void notebookTick.value;
  return sortQuotes(Object.values(settings().quoteMarks ?? {}));
}

export function addQuoteMark(input: {
  text: string;
  note?: string;
  charName: string;
  charAvatar?: string;
  groupId?: string;
  chatId?: string;
  floor: number;
  isUser?: boolean;
}): QuoteMarkItem | null {
  const cleanText = String(input.text ?? '').trim();
  if (!cleanText) return null;
  const s = settings();
  s.quoteMarks ??= {};
  const now = new Date().toISOString();
  const id = `qt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const item: QuoteMarkItem = {
    id,
    text: cleanText,
    ...(input.note?.trim() ? { note: input.note.trim() } : {}),
    charName: String(input.charName ?? '').trim() || '角色',
    ...(input.charAvatar?.trim() ? { charAvatar: input.charAvatar.trim() } : {}),
    ...(input.groupId?.trim() ? { groupId: input.groupId.trim() } : {}),
    ...(input.chatId?.trim() ? { chatId: input.chatId.trim() } : {}),
    floor: Math.max(0, Math.floor(Number(input.floor) || 0)),
    ...(input.isUser ? { isUser: true } : {}),
    createdAt: now,
    updatedAt: now,
  };
  s.quoteMarks[id] = item;
  saveSettings();
  bumpNotebook();
  return item;
}

export function addQuoteMarkFromChatFloor(
  mesId: number,
  selectedText: string,
  note?: string,
): QuoteMarkItem | null {
  const c = ctx();
  const msg: Any = c.chat?.[mesId];
  const char = currentCharacter();
  const groupId = String(c.groupId ?? '');
  const chatId = String(c.getCurrentChatId?.() ?? '');
  const isUser = Boolean(msg?.is_user);
  const speakerName = String(msg?.name || char?.name || '角色').trim();
  const charAvatar = !groupId && char?.avatar
    ? String(char.avatar)
    : typeof msg?.original_avatar === 'string' && msg.original_avatar
      ? msg.original_avatar
      : '';

  return addQuoteMark({
    text: selectedText,
    note,
    charName: speakerName,
    charAvatar,
    groupId,
    chatId,
    floor: mesId,
    isUser,
  });
}

export function updateQuoteMark(
  id: string,
  patch: { text?: string; note?: string; pinned?: boolean },
): QuoteMarkItem | null {
  const s = settings();
  const prev = s.quoteMarks?.[id];
  if (!prev) return null;
  const nextText = patch.text !== undefined ? patch.text.trim() : prev.text;
  if (!nextText) return null;
  const nextNote = patch.note !== undefined ? patch.note.trim() : (prev.note ?? '');
  const nextPinned = patch.pinned !== undefined ? patch.pinned : Boolean(prev.pinned);

  const next: QuoteMarkItem = {
    ...prev,
    text: nextText,
    updatedAt: new Date().toISOString(),
  };
  if (nextNote) next.note = nextNote;
  else delete next.note;
  if (nextPinned) next.pinned = true;
  else delete next.pinned;

  s.quoteMarks[id] = next;
  saveSettings();
  bumpNotebook();
  return next;
}

export function deleteQuoteMark(id: string): boolean {
  const s = settings();
  if (!s.quoteMarks?.[id]) return false;
  delete s.quoteMarks[id];
  markDeleted('quoteMarks', id);
  saveSettings();
  bumpNotebook();
  return true;
}

function scrollFloorIntoView(floor: number): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.querySelector<HTMLElement>(`#chat .mes[mesid="${floor}"]`);
  if (!el) return false;
  closeSheet();
  if ((window.innerWidth || 1280) <= 1000) {
    closePanel();
  }
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const textEl = el.querySelector<HTMLElement>('.mes_text') ?? el;
  textEl.classList.add('stm-para-active');
  setTimeout(() => textEl.classList.remove('stm-para-active'), 1800);
  return true;
}

export async function jumpToQuoteFloor(item: QuoteMarkItem): Promise<boolean> {
  const c = ctx();
  const curChatId = String(c.getCurrentChatId?.() ?? '');
  const curAvatar = String(currentCharacter()?.avatar ?? '');
  const curGroup = String(c.groupId ?? '');

  const sameOwner = item.groupId
    ? curGroup === item.groupId
    : item.charAvatar
      ? curAvatar === item.charAvatar
      : Boolean(curChatId);
  const sameChat = !item.chatId || curChatId === item.chatId;

  try {
    if (!sameOwner || !sameChat) {
      if (!canSwitchChat(item.groupId ? 'group' : 'single')) return false;
      if (item.groupId) {
        await openGroup(item.groupId, item.chatId);
      } else if (item.charAvatar) {
        const idx = characterIndex(c, item.charAvatar);
        if (idx < 0) {
          toast('warning', `未找到角色卡「${item.charName}」，无法跳转原存档`);
          return false;
        }
        if (String(c.characterId) !== String(idx)) {
          await c.selectCharacterById(idx);
        }
        if (item.chatId && String(ctx().getCurrentChatId?.() ?? '') !== item.chatId) {
          await ctx().openCharacterChat(item.chatId);
        }
      } else {
        toast('info', '该条摘录未关联具体角色卡存档');
        return false;
      }
    }

    const target = ctx();
    const chatId = String(target.getCurrentChatId?.() ?? '');
    if (item.chatId && chatId !== item.chatId) {
      toast('warning', '原存档尚未打开，请稍后重试');
      return false;
    }
    if (scrollFloorIntoView(item.floor)) return true;
    await target.executeSlashCommandsWithOptions?.(`/chat-jump ${item.floor}`, {
      handleParserErrors: true,
      handleExecutionErrors: true,
    });
    const locate = () => String(ctx().getCurrentChatId?.() ?? '') === chatId && scrollFloorIntoView(item.floor);
    if (locate()) return true;
    const chat = document.getElementById('chat');
    if (chat && await new Promise<boolean>(resolve => {
      const observer = new MutationObserver(() => {
        if (locate()) {
          observer.disconnect();
          clearTimeout(timer);
          resolve(true);
        }
      });
      const timer = setTimeout(() => {
        observer.disconnect();
        resolve(false);
      }, 2000);
      observer.observe(chat, { childList: true, subtree: true, attributeFilter: ['mesid'] });
    })) return true;
    toast('warning', `未找到第 #${item.floor} 楼，消息可能已删除或尚未加载`);
    return false;
  } catch (err) {
    toast('error', `跳转失败：${(err as Error)?.message || String(err)}`);
    return false;
  }
}

// ------------------------------------------------------------ Canvas 语录分享卡 ---

function wrapCanvasParagraphs(
  g: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  const paragraphs = String(text ?? '').replace(/\r\n/g, '\n').split('\n');
  for (const para of paragraphs) {
    const trimmed = para.trimEnd();
    if (!trimmed) {
      if (lines.length > 0 && lines[lines.length - 1] !== '') lines.push('');
      continue;
    }
    let cur = '';
    for (const ch of Array.from(trimmed)) {
      const test = cur + ch;
      if (cur && g.measureText(test).width > maxWidth) {
        lines.push(cur);
        cur = ch;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
  }
  return lines.length ? lines : [''];
}

function drawRoundedRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export async function exportQuoteCardPng(item: QuoteMarkItem): Promise<void> {
  const W = 720;
  const PAD_X = 64;
  const INNER_W = W - PAD_X * 2;
  const DPR = 2;

  const measureCanvas = document.createElement('canvas');
  const mg = measureCanvas.getContext('2d');
  if (!mg) throw new Error('浏览器不支持 Canvas 绘图');

  const bodyFont = '500 25px "Noto Serif SC", "Songti SC", "Source Han Serif SC", "PingFang SC", "Microsoft YaHei", serif';
  const noteFont = '400 18px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  const metaFont = '600 19px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  const subMetaFont = '400 15px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

  mg.font = bodyFont;
  const bodyLines = wrapCanvasParagraphs(mg, item.text, INNER_W);
  const BODY_LH = 42;

  let noteLines: string[] = [];
  if (item.note?.trim()) {
    mg.font = noteFont;
    noteLines = wrapCanvasParagraphs(mg, `批注：${item.note.trim()}`, INNER_W - 36);
  }
  const NOTE_LH = 29;

  const topSpace = 112;
  const bodyH = bodyLines.reduce((acc, l) => acc + (l === '' ? 20 : BODY_LH), 0);
  const noteBlockH = noteLines.length > 0 ? 28 + noteLines.length * NOTE_LH + 26 : 0;
  const footerH = 112;
  const H = Math.max(420, topSpace + bodyH + noteBlockH + footerH);

  const canvas = document.createElement('canvas');
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  const g = canvas.getContext('2d')!;
  g.scale(DPR, DPR);

  // 背景：深邃午夜纸感渐变
  const bgGrad = g.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#131722');
  bgGrad.addColorStop(0.55, '#171c29');
  bgGrad.addColorStop(1, '#10131c');
  g.fillStyle = bgGrad;
  g.fillRect(0, 0, W, H);

  // 柔和微光装饰
  const glow = g.createRadialGradient(W * 0.85, 70, 10, W * 0.85, 70, 320);
  glow.addColorStop(0, 'rgba(110, 152, 245, 0.13)');
  glow.addColorStop(1, 'rgba(110, 152, 245, 0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);

  // 内层细线描边卡片框
  drawRoundedRect(g, 24, 24, W - 48, H - 48, 20);
  g.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  g.lineWidth = 1.2;
  g.stroke();

  // 顶部引号徽记
  g.font = '700 68px Georgia, "Times New Roman", serif';
  g.fillStyle = 'rgba(130, 168, 255, 0.34)';
  g.textBaseline = 'top';
  g.fillText('“', PAD_X - 6, 44);

  // 正文段落
  g.font = bodyFont;
  g.fillStyle = '#eef2fa';
  let y = topSpace;
  for (const line of bodyLines) {
    if (line === '') {
      y += 20;
      continue;
    }
    g.fillText(line, PAD_X, y);
    y += BODY_LH;
  }

  // 可选批注块
  if (noteLines.length > 0) {
    y += 18;
    const boxH = noteLines.length * NOTE_LH + 24;
    drawRoundedRect(g, PAD_X, y, INNER_W, boxH, 12);
    g.fillStyle = 'rgba(255, 255, 255, 0.045)';
    g.fill();
    g.fillStyle = 'rgba(130, 168, 255, 0.65)';
    g.fillRect(PAD_X, y + 10, 3, boxH - 20);

    g.font = noteFont;
    g.fillStyle = '#b4bfd3';
    let ny = y + 12;
    for (const nl of noteLines) {
      g.fillText(nl, PAD_X + 18, ny);
      ny += NOTE_LH;
    }
    y += boxH + 10;
  }

  // 底部分割线与角色落款
  const footY = H - 84;
  g.beginPath();
  g.moveTo(PAD_X, footY);
  g.lineTo(W - PAD_X, footY);
  g.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  g.lineWidth = 1;
  g.stroke();

  g.font = metaFont;
  g.fillStyle = '#dfe6f5';
  g.fillText(`— ${item.charName}`, PAD_X, footY + 20);

  const dateStr = item.createdAt ? item.createdAt.slice(0, 10) : '';
  const rightMeta = [`#${item.floor} 楼`, dateStr, APP_NAME].filter(Boolean).join(' · ');
  g.font = subMetaFont;
  g.fillStyle = 'rgba(180, 191, 211, 0.62)';
  const rw = g.measureText(rightMeta).width;
  g.fillText(rightMeta, W - PAD_X - rw, footY + 23);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('生成图片失败');
  const safeChar = item.charName.replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 20) || 'quote';
  const fileName = `星港金句_${safeChar}_F${item.floor}_${Date.now().toString(36)}.png`;
  await saveFiles([new File([blob], fileName, { type: 'image/png' })]);
  toast('success', '已导出高清语录分享卡');
}

// ------------------------------------------------------------ JSON 备份导入导出 ---

export async function exportNotebookJson(): Promise<void> {
  const s = settings();
  const memos = Object.values(s.memos ?? {});
  const quotes = Object.values(s.quoteMarks ?? {});
  if (!memos.length && !quotes.length) {
    toast('info', '当前手账还是空的，暂无内容可导出');
    return;
  }
  const json = serializeNotebookBundle(memos, quotes);
  const date = new Date().toISOString().slice(0, 10);
  await saveFiles([
    new File([json], `星港手账备份_${date}.json`, { type: 'application/json' }),
  ]);
  toast('success', `已导出 ${memos.length} 条备忘与 ${quotes.length} 条金句摘录`);
}

export async function importNotebookJsonText(
  rawText: string,
  mode: 'merge' | 'overwrite' = 'merge',
): Promise<{ memosAdded: number; quotesAdded: number }> {
  const parsed = parseNotebookBundle(rawText);
  const s = settings();
  if (mode === 'overwrite') {
    for (const oldId of Object.keys(s.memos ?? {})) markDeleted('memos', oldId);
    for (const oldId of Object.keys(s.quoteMarks ?? {})) markDeleted('quoteMarks', oldId);
    s.memos = {};
    s.quoteMarks = {};
  } else {
    s.memos ??= {};
    s.quoteMarks ??= {};
  }

  let memosAdded = 0;
  for (const m of parsed.memos) {
    const existing = s.memos[m.id];
    if (!existing || m.updatedAt >= existing.updatedAt) {
      s.memos[m.id] = m;
      memosAdded++;
    }
  }

  let quotesAdded = 0;
  for (const q of parsed.quotes) {
    const existing = s.quoteMarks[q.id];
    if (!existing || q.updatedAt >= existing.updatedAt) {
      s.quoteMarks[q.id] = q;
      quotesAdded++;
    }
  }

  saveSettings();
  bumpNotebook();
  return { memosAdded, quotesAdded };
}
