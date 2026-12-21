import { chatToolEnabled } from './chatFeatures';
import { shellActive } from '../ui/views';
/**
 * 聊天正文局部精修与 AI 单段重写运行时桥接（v2.0 精准防误触版）：
 * 1. 默认「先划选（框选）文字」触发：选中聊天内任意一句/一段话时，旁侧浮现轻量「✦ 精修 / AI重写」胶囊（或在选区上再点两下直接打开），
 *    直接按所选文字定位原文，哪怕复杂 HTML / 美化卡片也 100% 不会认错段落；
 * 2. 支持在设置或弹窗顶栏勾选切换「直接双击段落 / 三击段落」快捷免划选触发；
 * 3. 保存时严格对齐酒馆原生 `messageEditDone` 链路（同步更新 `mes.mes` 与 `mes.swipes[swipe_id]`、派发 `MESSAGE_EDITED`、重绘并落盘，带 8 秒撤销）。
 */
import { effect, signal } from '@preact/signals';
import { MAX_MULTI_SELECTION_PASSAGES } from '../core/illust';
import {
  PARAGRAPH_TAP_MS,
  buildParagraphRewritePrompt,
  cleanRewrittenParagraph,
  computeSelectionPillPosition,
  isFloatingSelectionObstacleCandidate,
  locateParagraphInRawMessage,
  locateUnprotectedSubstring,
  normalizeProseForMatch,
  spliceParagraphEdit,
  type LocatedParagraph,
  type SelectionBoxRect,
} from '../core/paraEdit';
import { APP_NAME, chatBusy, ctx, peekSettings, saveSettings, settings, toast } from '../st/st';
import { callDirectorModel, generateIllustrationForMessage, getIllustConfig, illustTick } from './illust/engine';
import { getTtsConfig, speakSelectedPassage } from './tts/engine';
import { addQuoteMarkFromChatFloor, openNotebook } from './notebook';

export type ParaEditTrigger = 'select' | 'dblclick' | 'triple' | 'off';

export interface ParaEditorState {
  open: boolean;
  mesId: number;
  charName: string;
  isUser: boolean;
  renderedPreview: string;
  located: LocatedParagraph | null;
}

const INITIAL_STATE: ParaEditorState = {
  open: false,
  mesId: -1,
  charName: '',
  isUser: false,
  renderedPreview: '',
  located: null,
};

export const paraEditorState = signal<ParaEditorState>({ ...INITIAL_STATE });

export function paraEditorOpen(): boolean {
  return paraEditorState.value.open;
}

export function closeParaEditor(): void {
  document.querySelectorAll('.stm-para-active').forEach((el) => el.classList.remove('stm-para-active'));
  paraEditorState.value = { ...INITIAL_STATE };
}

export function getParaEditTrigger(): ParaEditTrigger {
  const v = peekSettings().paraEditTrigger;
  if (v === 'select' || v === 'dblclick' || v === 'triple' || v === 'off') return v;
  return shellActive.peek() ? 'select' : 'off';
}

export function setParaEditTrigger(mode: ParaEditTrigger): void {
  settings().paraEditTrigger = mode;
  saveSettings();
}

export function getParaEditChannelId(): string {
  const id = settings().paraEditChannelId;
  return id && !id.startsWith('acu:') ? id : 'auto-sub';
}

export function setParaEditChannelId(id: string): void {
  settings().paraEditChannelId = id || 'auto-sub';
  saveSettings();
}

export interface QueuedSelectionPassage {
  id: string;
  text: string;
  anchorText: string;
}

export interface SelectionIllustState {
  open: boolean;
  mesId: number;
  charName: string;
  selectedText: string;
  anchorText: string;
  passages?: QueuedSelectionPassage[];
}

const INITIAL_SEL_ILLUST_STATE: SelectionIllustState = {
  open: false,
  mesId: -1,
  charName: '',
  selectedText: '',
  anchorText: '',
  passages: undefined,
};

export const selectionIllustState = signal<SelectionIllustState>({ ...INITIAL_SEL_ILLUST_STATE });

export interface MultiSelectionQueueState {
  mesId: number;
  charName: string;
  items: QueuedSelectionPassage[];
}

export const multiSelectionQueue = signal<MultiSelectionQueueState>({
  mesId: -1,
  charName: '',
  items: [],
});

function makePassageId(): string {
  return `sel_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function clearMultiSelectionQueue(): void {
  if (typeof document !== 'undefined') {
    document.querySelectorAll('.stm-para-queued').forEach((el) => el.classList.remove('stm-para-queued'));
  }
  if (multiSelectionQueue.value.items.length > 0 || multiSelectionQueue.value.mesId >= 0) {
    multiSelectionQueue.value = { mesId: -1, charName: '', items: [] };
  }
}

export function setMultiSelectionQueue(mesId: number, charName: string, items: readonly QueuedSelectionPassage[]): void {
  const normalized = items
    .map((it) => ({
      id: it.id || makePassageId(),
      text: String(it.text ?? '').trim(),
      anchorText: String(it.anchorText || it.text || '').trim(),
    }))
    .filter((it) => it.text.length > 0)
    .slice(0, MAX_MULTI_SELECTION_PASSAGES);
  if (!normalized.length || mesId < 0) {
    clearMultiSelectionQueue();
    return;
  }
  multiSelectionQueue.value = { mesId, charName, items: normalized };
}

export function removeQueuedSelectionPassage(id: string): void {
  const cur = multiSelectionQueue.value;
  const next = cur.items.filter((x) => x.id !== id);
  if (!next.length) {
    clearMultiSelectionQueue();
    return;
  }
  multiSelectionQueue.value = { ...cur, items: next };
}

export function enqueueSelectionPassage(
  mesId: number,
  charName: string,
  rawText: string,
  rawAnchor?: string,
): { added: boolean; count: number; switchedFloor?: boolean; reason?: 'duplicate' | 'limit' } {
  const text = String(rawText ?? '').trim();
  const anchorText = String(rawAnchor || text).trim();
  const cur = multiSelectionQueue.value;
  if (!text || mesId < 0) return { added: false, count: cur.items.length };

  const switchedFloor = cur.items.length > 0 && cur.mesId !== mesId;
  const baseItems = switchedFloor ? [] : cur.items;
  if (baseItems.some((x) => x.text === text)) {
    return { added: false, count: baseItems.length, reason: 'duplicate' };
  }
  if (baseItems.length >= MAX_MULTI_SELECTION_PASSAGES) {
    return { added: false, count: baseItems.length, reason: 'limit' };
  }
  const nextItems = [...baseItems, { id: makePassageId(), text, anchorText }];
  multiSelectionQueue.value = { mesId, charName, items: nextItems };
  return { added: true, count: nextItems.length, switchedFloor };
}

export function launchMultiSelectionIllust(
  mesId: number,
  charName: string,
  items: readonly QueuedSelectionPassage[],
  opts?: { forceDirectDraw?: boolean },
): void {
  const valid = items
    .map((it) => ({
      id: it.id || makePassageId(),
      text: String(it.text ?? '').trim(),
      anchorText: String(it.anchorText || it.text || '').trim(),
    }))
    .filter((it) => it.text.length > 0)
    .slice(0, MAX_MULTI_SELECTION_PASSAGES);
  if (!valid.length || mesId < 0) return;

  clearMultiSelectionQueue();
  const cfg = getIllustConfig();
  const wantDirect = opts?.forceDirectDraw || cfg.selectionPreviewMode === false;
  if (wantDirect) {
    toast(
      'info',
      valid.length >= 2
        ? `正在单次调用批量解析 ${valid.length} 段选区并逐段生图…`
        : '正在围绕框选段落拆解画面并生图…',
      APP_NAME,
      { timeOut: 3200 },
    );
    void generateIllustrationForMessage(mesId, {
      ...(valid.length >= 2
        ? { focusPassages: valid }
        : { focusPassage: valid[0].text, anchorOverride: valid[0].anchorText || valid[0].text }),
      channelChoiceId: cfg.selectionChannelId || 'auto-sub',
    });
    return;
  }

  openSelectionIllust({
    mesId,
    charName,
    selectedText: valid[0].text,
    anchorText: valid[0].anchorText || valid[0].text,
    passages: valid,
  });
}

export function selectionIllustOpen(): boolean {
  return selectionIllustState.value.open;
}

export function openSelectionIllust(payload: Omit<SelectionIllustState, 'open'>): void {
  selectionIllustState.value = { ...payload, open: true };
}

export function closeSelectionIllust(): void {
  document.querySelectorAll('.stm-para-active').forEach((el) => el.classList.remove('stm-para-active'));
  selectionIllustState.value = { ...INITIAL_SEL_ILLUST_STATE };
}

const IGNORE_SELECTOR = [
  'a', 'button', 'input', 'textarea', 'select', 'label',
  '[contenteditable=true]', '[role=button]', '.bbs-fp-host', 'summary', 'details', 'code', 'pre', 'img', 'svg', 'canvas', 'audio', 'video', 'iframe',
  '.stm-illust-mount', '.custom-stn-think', '.stn-think', '.stn-bird', '.mes_buttons', '.mes_edit_buttons', '.stm-sel-pill', '.stm-multisel-bar',
].join(', ');

function findProseBlock(target: HTMLElement, mesText: HTMLElement): HTMLElement | null {
  const block = target.closest<HTMLElement>('.mes_text, p, li, blockquote, div, section');
  return block && mesText.contains(block) ? block : null;
}

// 有些渲染器直接输出文本与 <br>。只取落点所在的行，不能将整楼当作一段。
function tappedLine(block: HTMLElement, e: PointerEvent) {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
  };
  const pos = doc.caretPositionFromPoint?.(e.clientX, e.clientY);
  const range = document.createRange();
  if (pos) range.setStart(pos.offsetNode, pos.offset);
  else {
    const hit = document.caretRangeFromPoint?.(e.clientX, e.clientY);
    if (!hit) return null;
    range.setStart(hit.startContainer, hit.startOffset);
  }
  if (!block.contains(range.startContainer)) return null;
  const before = range.cloneRange(), after = range.cloneRange();
  before.setStart(block, 0);
  after.setEnd(block, block.childNodes.length);
  const lines = (r: Range) => {
    const fragment = r.cloneContents();
    fragment.querySelectorAll('br,p,div,section,li,blockquote,details,pre').forEach(el => el.replaceWith('\n'));
    return (fragment.textContent || '').split(/\r?\n/);
  };
  const preceding = lines(before);
  const text = ((preceding.pop() || '') + lines(after)[0]).trim();
  if (!text) return null;
  const norm = normalizeProseForMatch(text);
  const occurrence = preceding.filter(line => normalizeProseForMatch(line) === norm).length;
  return { text, occurrence };
}

function openForTextOrBlock(mesEl: HTMLElement, mesText: HTMLElement, blockEl: HTMLElement | null, explicitText?: string, occurrenceIndex = 0): void {
  const mesId = Number(mesEl.getAttribute('mesid'));
  if (!Number.isFinite(mesId) || mesId < 0) return;
  const c = ctx();
  const mes = c.chat?.[mesId];
  if (!mes || (mes.is_system && (mes.extra?.isSmallSys || mes.extra?.type))) return;

  const renderedText = (explicitText?.trim()) || (blockEl ? (blockEl.innerText || blockEl.textContent || '').trim() : '');
  if (!renderedText) return;

  const targetNorm = normalizeProseForMatch(renderedText);
  if (!targetNorm) return;

  if (blockEl && !explicitText) {
    const candidates = Array.from(mesText.querySelectorAll<HTMLElement>('p, li, blockquote, div, section'));
    let seen = 0;
    for (const el of candidates) {
      if (el === blockEl) {
        occurrenceIndex = seen;
        break;
      }
      if (!el.querySelector('p,li,blockquote,div,section') && normalizeProseForMatch(el.innerText || el.textContent || '') === targetNorm) {
        seen++;
      }
    }
  }

  const rawMes = String(mes.mes ?? '');
  let located = locateParagraphInRawMessage(rawMes, renderedText, occurrenceIndex);
  // 若用户只框选了某一段里的一小句话，进一步尝试定位受保护区域外的原文字面子串或完整自然段
  if (!located && explicitText) {
    located = locateUnprotectedSubstring(rawMes, explicitText);
    if (!located && blockEl && blockEl !== mesText && !blockEl.querySelector('br,p,div,li,section')) {
      const fullBlockText = (blockEl.innerText || blockEl.textContent || '').trim();
      if (fullBlockText) located = locateParagraphInRawMessage(rawMes, fullBlockText, 0);
    }
  }

  try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }

  document.querySelectorAll('.stm-para-active').forEach((el) => el.classList.remove('stm-para-active'));
  if (blockEl) blockEl.classList.add('stm-para-active');

  paraEditorState.value = {
    open: true,
    mesId,
    charName: String(mes.name ?? ''),
    isUser: Boolean(mes.is_user),
    renderedPreview: renderedText,
    located,
  };
}

async function applyRawMessageUpdate(mesId: number, nextRaw: string, onRendered?: () => void): Promise<void> {
  const c = ctx();
  const mes = c.chat?.[mesId];
  if (!mes) throw new Error('未找到对应消息楼层');

  const chatId = c.getCurrentChatId?.();
  const swipe = mes.swipe_id;
  if (typeof c.saveChat !== 'function') throw new Error('酒馆暂时无法保存聊天');
  mes.mes = nextRaw;
  if (Array.isArray(mes.swipes) && mes.swipe_id !== undefined && mes.swipe_id >= 0 && mes.swipe_id < mes.swipes.length) {
    mes.swipes[mes.swipe_id] = nextRaw;
  }
  if (mes.extra && 'display_text' in mes.extra) {
    delete mes.extra.display_text;
  }
  if (c.chatMetadata) {
    c.chatMetadata.tainted = true;
  }

  if (c.eventTypes?.MESSAGE_EDITED) {
    await c.eventSource?.emit(c.eventTypes.MESSAGE_EDITED, mesId);
  }
  if (ctx().getCurrentChatId?.() !== chatId || ctx().chat?.[mesId] !== mes || mes.swipe_id !== swipe) {
    throw new Error('聊天或消息版本已切换，请回到原对话核对修改');
  }
  c.updateMessageBlock?.(mesId, mes);
  onRendered?.();
  const result = await c.saveChat();
  if (result === false || result?.ok === false) throw new Error('酒馆未确认写入');
}

export async function commitParagraphEdit(mesId: number, located: LocatedParagraph, newText: string): Promise<void> {
  const c = ctx();
  const mes = c.chat?.[mesId];
  if (!mes) throw new Error('该楼层已不存在');
  const prevRaw = String(mes.mes ?? '');
  if (prevRaw.slice(located.start, located.end) !== located.rawSlice) {
    const reloc = locateParagraphInRawMessage(prevRaw, located.rawSlice, 0);
    if (!reloc) throw new Error('该楼层原文刚刚发生了变动，请重新选取再改');
    located = reloc;
  }

  const nextRaw = spliceParagraphEdit(prevRaw, located.start, located.end, newText);
  if (nextRaw === prevRaw) {
    closeParaEditor();
    return;
  }

  const editor = paraEditorState.peek();
  const chatId = c.getCurrentChatId?.();
  const swipe = mes.swipe_id;
  let rendered = false;
  let committed = nextRaw;
  const current = () => ctx().getCurrentChatId?.() === chatId && ctx().chat?.[mesId] === mes
    && mes.swipe_id === swipe && mes.mes === committed;
  try {
    await applyRawMessageUpdate(mesId, nextRaw, () => {
      rendered = true;
      committed = mes.mes;
      if (paraEditorState.peek() === editor) closeParaEditor();
    });
  } catch (err) {
    if (!rendered) throw err;
    toast('error', '正文已更新，但酒馆未确认保存。请回到原对话检查连接并重试。');
    return;
  }
  if (!current()) return;

  const isDelete = !newText.trim();
  toast('success', `${isDelete ? '已移除' : '已局部更新'}第 #${mesId + 1} 楼段落。点这里撤销。`, APP_NAME, {
    timeOut: 8000,
    onclick: () => {
      if (!current()) {
        toast('warning', '聊天或正文已变化，未撤销。');
        return;
      }
      void applyRawMessageUpdate(mesId, prevRaw).then(() => {
        toast('info', `已恢复第 #${mesId + 1} 楼修改前的原文`);
      }).catch(() => toast('error', '撤销未能确认保存，请核对原对话。'));
    },
  });
}

export async function rewriteParagraphWithAI(opts: {
  mesId: number;
  located: LocatedParagraph;
  currentDraft: string;
  instruction: string;
  channelChoiceId?: string;
  signal?: AbortSignal;
}): Promise<string> {
  const c = ctx();
  const mes = c.chat?.[opts.mesId];
  const charName = String(mes?.name ?? c.name2 ?? '角色');
  const userName = String(c.name1 ?? 'User');
  const { system, user } = buildParagraphRewritePrompt({
    charName,
    userName,
    prevContext: opts.located.prevContext,
    targetParagraph: opts.currentDraft.trim() || opts.located.rawSlice,
    nextContext: opts.located.nextContext,
    instruction: opts.instruction,
  });
  const rawReply = await callDirectorModel(system, user, undefined, {
    bypassPreset: true,
    channelChoiceId: opts.channelChoiceId ?? getParaEditChannelId(),
    signal: opts.signal,
  });
  const cleaned = cleanRewrittenParagraph(rawReply);
  if (!cleaned) throw new Error('模型返回为空，请重试或换一句微调要求');
  return cleaned;
}

export function triggerNativeFullMessageEdit(mesId: number): void {
  closeParaEditor();
  const btn = document.querySelector<HTMLElement>(`#chat .mes[mesid="${mesId}"] .mes_edit`);
  btn?.click();
}

let installed = false;

export function installParagraphQuickEdit(): void {
  if (installed) return;
  installed = true;

  // 1. 划选文字悬浮三联胶囊（「✦ 精修 | 🎨 生图 | ★ 摘录」）+ 「先选中文字再连点两下」保留快照
  type SelectionSnap = { mesEl: HTMLElement; mesText: HTMLElement; blockEl: HTMLElement | null; text: string };
  let pillEl: HTMLDivElement | null = null;
  let editBtnEl: HTMLButtonElement | null = null;
  let sepEl: HTMLSpanElement | null = null;
  let illustBtnEl: HTMLButtonElement | null = null;
  let sepMultiEl: HTMLSpanElement | null = null;
  let multiBtnEl: HTMLButtonElement | null = null;
  let sep2El: HTMLSpanElement | null = null;
  let quoteBtnEl: HTMLButtonElement | null = null;
  let ttsSepEl: HTMLSpanElement | null = null;
  let ttsBtnEl: HTMLButtonElement | null = null;
  let multiBarEl: HTMLDivElement | null = null;
  let pendingSelection: SelectionSnap | null = null;
  let recentSelection: (SelectionSnap & { expiresAt: number }) | null = null;
  let selTimer: ReturnType<typeof setTimeout> | undefined;
  let followObstacleTimers: Array<ReturnType<typeof setTimeout>> = [];

  const clearFollowTimers = () => {
    for (const t of followObstacleTimers) clearTimeout(t);
    followObstacleTimers = [];
  };

  const toBoxRect = (r: DOMRect): SelectionBoxRect => ({
    left: r.left,
    top: r.top,
    right: r.right,
    bottom: r.bottom,
    width: r.width,
    height: r.height,
  });

  const KNOWN_SELECTION_BAR_SELECTOR = [
    '#be-float-bar',
    '.be-float-bar',
    '#bbi-select-draw-bar',
    '.bbi-select-draw-bar',
    '[id*="excerpt"][id*="bar"]',
    '[class*="excerpt"][class*="float"]',
    '[id*="bbi"][class*="float"]',
    '[class*="bbi-"][class*="sel"]',
    '[class*="baibai"][class*="sel"]',
    '[class*="selection"][class*="float"]',
    '[class*="selection"][class*="bar"]',
    '[class*="selection"][class*="btn"]',
    '[class*="selection"][class*="pop"]',
    '[class*="selection"][class*="pill"]',
  ].join(', ');

  const SKIP_CHROME_SELECTOR = [
    '#top-bar',
    '#top-settings-holder',
    '#form_sheld',
    '#send_form',
    '#left-nav-panel',
    '#right-nav-panel',
    '#movingDivs',
    '#extensionsMenu',
    '#options',
    '#toast-container',
    '.toast',
    '.stn-scope',
    '.stn-shell-left',
    '.stn-shell-right',
    '.stn-shell-top',
    '.mes_buttons',
    '.extraMesButtons',
    '.mes_edit_buttons',
    '.stm-illust-mount',
  ].join(', ');

  const collectThirdPartySelectionObstacles = (
    selfEl: HTMLElement | null,
    firstRect: SelectionBoxRect,
    lastRect: SelectionBoxRect,
    vw: number,
    vh: number,
  ): SelectionBoxRect[] => {
    const out: SelectionBoxRect[] = [];
    const acceptedEls = new Set<Element>();

    const tryAccept = (node: Element, knownMatch: boolean): boolean => {
      if (!(node instanceof HTMLElement)) return false;
      if (node === selfEl || (selfEl && selfEl.contains(node)) || node.hidden) return false;
      for (const acc of acceptedEls) {
        if (acc.contains(node)) return true;
      }
      if (!knownMatch && node.closest(SKIP_CHROME_SELECTOR)) return false;
      // 排除聊天正文内部常规排版块（仅放行真正脱离文档流的 fixed/absolute 悬浮工具按钮）
      if (!knownMatch && node.closest('#chat .mes .mes_text')) return false;

      const st = getComputedStyle(node);
      if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) <= 0.05) return false;
      const r = node.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      const box = toBoxRect(r);

      if (
        isFloatingSelectionObstacleCandidate({
          rect: box,
          firstRect,
          lastRect,
          viewportWidth: vw,
          viewportHeight: vh,
          position: st.position,
          pointerEvents: st.pointerEvents,
          knownMatch,
        })
      ) {
        acceptedEls.add(node);
        out.push(box);
        return true;
      }
      return false;
    };

    // 1. 已知第三方划词浮条选择器优先精确采集
    for (const node of Array.from(document.querySelectorAll<HTMLElement>(KNOWN_SELECTION_BAR_SELECTOR))) {
      tryAccept(node, true);
    }

    // 2. 通用扫描 body / #sheld / #chat 浅层挂载的第三方悬浮胶囊，以及开放 Shadow DOM（如 #bbi-app-host 等）内的悬浮按钮
    const scanTree = (root: ParentNode, maxDepth: number, depth = 0) => {
      if (depth > maxDepth) return;
      const children = root instanceof ShadowRoot || root instanceof Document || root instanceof HTMLElement
        ? Array.from(root.children)
        : [];
      for (const child of children) {
        const tag = child.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'SVG') continue;
        if (child === selfEl) continue;
        if (child instanceof HTMLElement && child.id === 'chat' && depth === 0) {
          // #chat 只检查非 .mes 直接挂载的悬浮子节点，不遍历成百上千条历史消息正文
          for (const chatChild of Array.from(child.children)) {
            if (!chatChild.classList.contains('mes')) scanTree(chatChild, 2, 1);
          }
          continue;
        }
        if (child instanceof HTMLElement && child.matches?.(SKIP_CHROME_SELECTOR)) continue;

        const accepted = tryAccept(child, false);
        if (!accepted) {
          scanTree(child, maxDepth, depth + 1);
        }
        if (child instanceof HTMLElement && child.shadowRoot) {
          scanTree(child.shadowRoot, 4, 0);
        }
      }
    };

    if (document.body) {
      scanTree(document.body, 3, 0);
    }
    return out;
  };

  const triggerSelectionIllust = (snap: SelectionSnap) => {
    const mesId = Number(snap.mesEl.getAttribute('mesid'));
    if (!Number.isFinite(mesId) || mesId < 0) return;
    const blockText = (snap.blockEl ? (snap.blockEl.innerText || snap.blockEl.textContent || '') : snap.text).trim();
    const charName = String(ctx().chat?.[mesId]?.name ?? '');
    try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }

    // 若本楼多段待生图篮里已有前序片段，直接点「生图」自动把当前新片段一并合并进去，一次 API 全部解析！
    const q = multiSelectionQueue.value;
    if (q.mesId === mesId && q.items.length > 0) {
      const merged = q.items.some((x) => x.text === snap.text)
        ? q.items
        : [...q.items, { id: makePassageId(), text: snap.text, anchorText: blockText || snap.text }].slice(0, MAX_MULTI_SELECTION_PASSAGES);
      launchMultiSelectionIllust(mesId, charName, merged);
      return;
    }

    const cfg = getIllustConfig();
    if (cfg.selectionPreviewMode !== false) {
      document.querySelectorAll('.stm-para-active').forEach((el) => el.classList.remove('stm-para-active'));
      if (snap.blockEl) snap.blockEl.classList.add('stm-para-active');
      openSelectionIllust({
        mesId,
        charName,
        selectedText: snap.text,
        anchorText: blockText || snap.text,
      });
      return;
    }
    if (snap.blockEl) {
      snap.blockEl.classList.add('stm-para-active');
      setTimeout(() => snap.blockEl?.classList.remove('stm-para-active'), 1400);
    }
    toast('info', '正在围绕框选段落拆解画面并生图…', APP_NAME, { timeOut: 3200 });
    void generateIllustrationForMessage(mesId, {
      focusPassage: snap.text,
      anchorOverride: blockText || snap.text,
      channelChoiceId: cfg.selectionChannelId || 'auto-sub',
    });
  };

  const triggerQueueMultiPassage = (snap: SelectionSnap) => {
    const mesId = Number(snap.mesEl.getAttribute('mesid'));
    if (!Number.isFinite(mesId) || mesId < 0) return;
    const blockText = (snap.blockEl ? (snap.blockEl.innerText || snap.blockEl.textContent || '') : snap.text).trim();
    const charName = String(ctx().chat?.[mesId]?.name ?? '');
    try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }

    const res = enqueueSelectionPassage(mesId, charName, snap.text, blockText || snap.text);
    if (!res.added) {
      if (res.reason === 'duplicate') {
        toast('info', '这一段已在同楼待生图篮中，请继续框选其他段落或点底部「一次解析生词」');
      } else if (res.reason === 'limit') {
        toast('warning', `同一楼一次最多批量选择 ${MAX_MULTI_SELECTION_PASSAGES} 段`);
      }
      return;
    }
    if (res.switchedFloor) {
      toast('info', `已切换到第 #${mesId} 楼，重新加入第 1 段（继续框选本楼其他段落，完事点下方一次解析）`, APP_NAME, { timeOut: 2600 });
    } else if (res.count === 1) {
      toast('info', `已加入第 1 段！继续在本楼框选其他段落点「+第2段」，选完单次调用批量解析`, APP_NAME, { timeOut: 2800 });
    }
  };

  const captureLiveSelection = (): SelectionSnap | null => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
    const text = sel.toString().trim();
    if (text.length < 2) return null;
    const range = sel.getRangeAt(0);
    const startNode = range.startContainer instanceof HTMLElement ? range.startContainer : range.startContainer.parentElement;
    if (!startNode) return null;
    const mesText = startNode.closest<HTMLElement>('#chat .mes .mes_text');
    const mesEl = mesText?.closest<HTMLElement>('.mes');
    if (!mesText || !mesEl || !mesText.contains(range.endContainer) || startNode.closest(IGNORE_SELECTOR)) return null;
    const blockEl = findProseBlock(startNode, mesText);
    return { mesEl, mesText, blockEl, text };
  };

  const hidePill = (preserveRecentMs = 750) => {
    clearFollowTimers();
    if (pendingSelection && preserveRecentMs > 0) {
      recentSelection = { ...pendingSelection, expiresAt: performance.now() + preserveRecentMs };
    }
    pendingSelection = null;
    if (pillEl && !pillEl.hidden) pillEl.hidden = true;
    if (!shellActive.peek()) pillEl?.remove();
  };

  const consumeSnap = (): SelectionSnap | null => {
    const snap = pendingSelection ?? (recentSelection && performance.now() <= recentSelection.expiresAt ? recentSelection : null);
    recentSelection = null;
    hidePill(0);
    return snap;
  };

  const triggerSelectionQuote = (snap: SelectionSnap) => {
    const mesId = Number(snap.mesEl.getAttribute('mesid'));
    if (!Number.isFinite(mesId) || mesId < 0) return;
    try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }
    const saved = addQuoteMarkFromChatFloor(mesId, snap.text);
    if (!saved) return;
    if (snap.blockEl) {
      snap.blockEl.classList.add('stm-para-active');
      setTimeout(() => snap.blockEl?.classList.remove('stm-para-active'), 1100);
    }
    toast('success', '已摘录到金句手账 · 点此打开手账查看', APP_NAME, {
      timeOut: 4500,
      onclick: () => openNotebook('quotes'),
    });
  };

  const ensurePill = (): HTMLDivElement => {
    if (pillEl && document.body.contains(pillEl)) return pillEl;
    pillEl = document.createElement('div');
    pillEl.dataset.stnPart = 'float-tools';
    pillEl.className = 'stm-sel-pill stn-scope';
    pillEl.setAttribute('role', 'toolbar');
    pillEl.setAttribute('aria-label', '选区快捷操作');
    pillEl.hidden = true;

    editBtnEl = document.createElement('button');
    editBtnEl.type = 'button';
    editBtnEl.className = 'stm-sel-pill-act';
    editBtnEl.title = '局部精修重写选中段落';
    editBtnEl.innerHTML = '<span class="stm-sel-pill-star">✦</span><span>精修</span>';
    editBtnEl.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const snap = consumeSnap();
      if (snap) openForTextOrBlock(snap.mesEl, snap.mesText, snap.blockEl, snap.text);
    });

    sepEl = document.createElement('span');
    sepEl.className = 'stm-sel-pill-sep';
    sepEl.setAttribute('aria-hidden', 'true');

    illustBtnEl = document.createElement('button');
    illustBtnEl.type = 'button';
    illustBtnEl.className = 'stm-sel-pill-act';
    illustBtnEl.title = '围绕选中文字划线生图';
    illustBtnEl.innerHTML = '<i class="fa-solid fa-palette stm-sel-pill-pal" aria-hidden="true"></i><span data-sel-illust-label>生图</span>';
    illustBtnEl.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const snap = consumeSnap();
      if (snap) triggerSelectionIllust(snap);
    });

    sepMultiEl = document.createElement('span');
    sepMultiEl.className = 'stm-sel-pill-sep';
    sepMultiEl.setAttribute('aria-hidden', 'true');

    multiBtnEl = document.createElement('button');
    multiBtnEl.type = 'button';
    multiBtnEl.className = 'stm-sel-pill-act stm-sel-pill-multi';
    multiBtnEl.title = '加入同楼多段选区篮（可在一层内连续选好几段，单次调用解析出全部生图 Tag）';
    multiBtnEl.innerHTML = '<i class="fa-solid fa-layer-group stm-sel-pill-layers" aria-hidden="true"></i><span data-sel-multi-label>+多段</span>';
    multiBtnEl.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const snap = consumeSnap();
      if (snap) triggerQueueMultiPassage(snap);
    });

    sep2El = document.createElement('span');
    sep2El.className = 'stm-sel-pill-sep';
    sep2El.setAttribute('aria-hidden', 'true');

    quoteBtnEl = document.createElement('button');
    quoteBtnEl.type = 'button';
    quoteBtnEl.className = 'stm-sel-pill-act';
    quoteBtnEl.title = '一键收藏到金句摘录手账';
    quoteBtnEl.innerHTML = '<i class="fa-solid fa-star stm-sel-pill-mark" aria-hidden="true"></i><span>摘录</span>';
    quoteBtnEl.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const snap = consumeSnap();
      if (snap) triggerSelectionQuote(snap);
    });

    pillEl.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
    });

    ttsSepEl = document.createElement('span');
    ttsSepEl.className = 'stm-sel-pill-sep';
    ttsSepEl.setAttribute('aria-hidden', 'true');

    ttsBtnEl = document.createElement('button');
    ttsBtnEl.type = 'button';
    ttsBtnEl.className = 'stm-sel-pill-act';
    ttsBtnEl.title = '星声：朗读选中的文字';
    ttsBtnEl.innerHTML = '<i class="fa-solid fa-volume-high stm-sel-pill-voice" aria-hidden="true"></i><span>朗读</span>';
    ttsBtnEl.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const snap = consumeSnap();
      if (!snap) return;
      const mesId = Number(snap.mesEl.getAttribute('mesid'));
      const msg = Number.isFinite(mesId) ? ctx().chat?.[mesId] : null;
      try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }
      void speakSelectedPassage(snap.text, {
        mesId: Number.isFinite(mesId) ? mesId : undefined,
        charName: String(msg?.name ?? ''),
        isUser: Boolean(msg?.is_user),
      });
    });

    pillEl.append(editBtnEl, sepEl, illustBtnEl, sepMultiEl, multiBtnEl, sep2El, quoteBtnEl, ttsSepEl, ttsBtnEl);
    document.body.appendChild(pillEl);
    return pillEl;
  };

  const applyPillLayout = (pill: HTMLDivElement, range: Range, estW: number) => {
    const clientRects = Array.from(range.getClientRects()).filter((r) => r.width > 0 || r.height > 0);
    const bounding = range.getBoundingClientRect();
    const firstDomRect = clientRects[0] ?? bounding;
    const lastDomRect = clientRects[clientRects.length - 1] ?? bounding;
    const firstBox = toBoxRect(firstDomRect);
    const lastBox = toBoxRect(lastDomRect);
    const vw = window.innerWidth || 390;
    const vh = window.innerHeight || 800;
    const pillW = pill.offsetWidth || estW;
    const pillH = pill.offsetHeight || 34;
    const pos = computeSelectionPillPosition({
      firstRect: firstBox,
      lastRect: lastBox,
      pillWidth: pillW,
      pillHeight: pillH,
      viewportWidth: vw,
      viewportHeight: vh,
      obstacleRects: collectThirdPartySelectionObstacles(pill, firstBox, lastBox, vw, vh),
    });
    pill.style.left = `${pos.left}px`;
    pill.style.top = `${pos.top}px`;
  };

  const scheduleObstacleFollowUps = (delays: readonly number[], estW: number) => {
    clearFollowTimers();
    for (const ms of delays) {
      followObstacleTimers.push(
        setTimeout(() => {
          if (pillEl && !pillEl.hidden && pendingSelection) {
            const liveSel = window.getSelection();
            if (liveSel && !liveSel.isCollapsed && liveSel.rangeCount > 0) {
              applyPillLayout(pillEl, liveSel.getRangeAt(0), estW);
            }
          }
        }, ms),
      );
    }
  };

  const updateSelectionPill = () => {
    const canIllust = chatToolEnabled('illust') && getIllustConfig().selectionPillEnabled !== false;
    const canSpeak = chatToolEnabled('tts') && getTtsConfig().selectionPillEnabled;
    if (!shellActive.peek() && getParaEditTrigger() === 'off' && !canIllust && !canSpeak) {
      hidePill(0);
      return;
    }
    if (paraEditorOpen() || selectionIllustOpen() || chatBusy()) {
      hidePill(0);
      return;
    }
    const snap = captureLiveSelection();
    if (!snap) {
      hidePill(750);
      return;
    }
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) {
      hidePill(750);
      return;
    }
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) {
      hidePill(750);
      return;
    }

    const canEdit = getParaEditTrigger() !== 'off' && snap.text.length <= 2400;
    pendingSelection = snap;
    recentSelection = { ...snap, expiresAt: performance.now() + 2500 };

    const pill = ensurePill();
    const snapMesId = Number(snap.mesEl.getAttribute('mesid'));
    const q = multiSelectionQueue.value;
    const sameFloorCount = q.mesId === snapMesId ? q.items.length : 0;
    const alreadyInQueue = sameFloorCount > 0 && q.items.some((x) => x.text === snap.text);
    const mergedPreviewCount = sameFloorCount > 0 ? (alreadyInQueue ? sameFloorCount : Math.min(MAX_MULTI_SELECTION_PASSAGES, sameFloorCount + 1)) : 1;

    if (editBtnEl) editBtnEl.hidden = !canEdit;
    if (illustBtnEl) {
      illustBtnEl.hidden = !canIllust;
      const lbl = illustBtnEl.querySelector('[data-sel-illust-label]');
      if (lbl) lbl.textContent = sameFloorCount > 0 ? `合并生图(${mergedPreviewCount})` : '生图';
    }
    if (sepMultiEl) sepMultiEl.hidden = !canIllust;
    if (multiBtnEl) {
      multiBtnEl.hidden = !canIllust;
      const mlbl = multiBtnEl.querySelector('[data-sel-multi-label]');
      if (mlbl) mlbl.textContent = sameFloorCount > 0 ? `+第${Math.min(MAX_MULTI_SELECTION_PASSAGES, sameFloorCount + 1)}段` : '+多段';
    }
    if (sepEl) sepEl.hidden = !(canEdit && canIllust);
    if (sep2El) sep2El.hidden = !(canEdit || canIllust);
    if (quoteBtnEl) quoteBtnEl.hidden = false;
    if (ttsSepEl) ttsSepEl.hidden = !canSpeak;
    if (ttsBtnEl) ttsBtnEl.hidden = !canSpeak;

    const btnCount = (canEdit ? 1 : 0) + (canIllust ? 2 : 0) + 1 + (canSpeak ? 1 : 0);
    const estW = btnCount * 66;
    pill.hidden = false;
    applyPillLayout(pill, range, estW);

    // 兼容第三方划线按钮（柏宝绘、#be-float-bar 等）延迟挂载，在 85ms / 240ms 自动二次对齐避让
    scheduleObstacleFollowUps([85, 240], estW);
  };

  const selectionEnabled = () => shellActive.peek() || getParaEditTrigger() !== 'off' ||
    (chatToolEnabled('illust') && peekSettings().illust?.selectionPillEnabled !== false) ||
    (chatToolEnabled('tts') && peekSettings().tts?.selectionPillEnabled !== false);
  document.addEventListener('selectionchange', () => {
    if (!pendingSelection) {
      const node = window.getSelection()?.anchorNode;
      if (!(node instanceof Element ? node : node?.parentElement)?.closest('#chat .mes_text')) return;
    }
    if (!selectionEnabled()) { hidePill(0); return; }
    clearTimeout(selTimer);
    selTimer = setTimeout(updateSelectionPill, 120);
  });
  // 许多插件在松手（mouseup / touchend / pointerup）时才弹出划词按钮，松手后立即补跑两次对齐实现零遮挡
  const recheckAfterPointerRelease = () => {
    if (window.getSelection()?.isCollapsed || !selectionEnabled() || !captureLiveSelection()) return;
    if (!pillEl || pillEl.hidden) {
      clearTimeout(selTimer);
      selTimer = setTimeout(updateSelectionPill, 40);
      return;
    }
    scheduleObstacleFollowUps([35, 160], pillEl.offsetWidth || 180);
  };
  document.addEventListener('pointerup', recheckAfterPointerRelease, { passive: true });
  document.addEventListener('touchend', recheckAfterPointerRelease, { passive: true });
  window.addEventListener('scroll', () => {
    if (pendingSelection || followObstacleTimers.length || (pillEl && !pillEl.hidden)) hidePill(0);
  }, { capture: true, passive: true });

  // 用第一次按下前的选区，避免浏览器在第二下自动选词、第三下自动选段。
  let down: PointerEvent | null = null;
  let streak: { block: HTMLElement; line: string | null; at: number; x: number; y: number;
    kind: string; count: number; selection: SelectionSnap | null } | null = null;
  let initialSelection: SelectionSnap | null = null;
  const resetGesture = () => { down = null; streak = null; initialSelection = null; };
  const capture = { capture: true, passive: true };
  document.addEventListener('pointercancel', resetGesture, capture);
  window.addEventListener('blur', resetGesture);
  document.addEventListener('pointerdown', (e) => {
    const target = e.target;
    if (!e.isPrimary || e.button !== 0 || !(target instanceof HTMLElement)
      || !target.closest('#chat .mes .mes_text') || getParaEditTrigger() === 'off' || target.closest(IGNORE_SELECTOR)) return resetGesture();
    down = e;
    initialSelection = captureLiveSelection();
    if (initialSelection) {
      const rects = window.getSelection()?.getRangeAt(0).getClientRects();
      if (!rects || !Array.from(rects).some(r => e.clientX >= r.left - 8 && e.clientX <= r.right + 8
        && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8)) initialSelection = null;
    }
  }, capture);

  document.addEventListener('pointerup', (e) => {
    const start = down;
    down = null;
    if (!start || start.pointerId !== e.pointerId || e.timeStamp - start.timeStamp > PARAGRAPH_TAP_MS
      || Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 14) return resetGesture();
    const target = e.target;
    if (!(target instanceof HTMLElement) || target.closest(IGNORE_SELECTOR)) return resetGesture();
    const mesText = target.closest<HTMLElement>('#chat .mes .mes_text');
    const mesEl = mesText?.closest<HTMLElement>('.mes');
    if (!mesText || !mesEl || !mesText.contains(start.target as Node)) return resetGesture();
    const mode = getParaEditTrigger();
    if (mode === 'off' || paraEditorOpen() || selectionIllustOpen() || chatBusy()) return resetGesture();
    const block = findProseBlock(target, mesText);
    if (!block || !block.contains(start.target as Node)) return resetGesture();
    const needLine = block === mesText || !!block.querySelector('br,p,div,li,section,details,pre');
    const hit = needLine ? tappedLine(block, e) : null;
    const line = hit?.text ?? null;
    if (needLine && !line) return resetGesture();
    if (streak && streak.block === block && streak.line === line && streak.kind === e.pointerType
      && e.timeStamp - streak.at <= PARAGRAPH_TAP_MS
      && Math.hypot(e.clientX - streak.x, e.clientY - streak.y) <= (e.pointerType === 'touch' ? 36 : 26)) {
      streak.count++;
      streak.at = e.timeStamp;
    } else {
      const selection = initialSelection?.mesText === mesText && initialSelection.blockEl === block
        && initialSelection.text.length <= 2400 ? initialSelection : null;
      streak = { block, line, kind: e.pointerType, at: e.timeStamp, x: e.clientX, y: e.clientY, count: 1, selection };
    }
    const selected = streak.selection;
    if (mode === 'select' && !selected) return;
    if (streak.count < (!selected && mode === 'triple' ? 3 : 2)) return;
    resetGesture();
    recentSelection = null;
    hidePill(0);
    openForTextOrBlock(mesEl, mesText, block, selected?.text ?? line ?? undefined, selected ? 0 : hit?.occurrence);
  }, capture);

  // 3. 同楼多段划线待生图悬浮篮（自动高亮已选段落，支持一键单次 API 批量拆解全部生图词或直接批量出图）
  const syncMultiSelectionDom = () => {
    const q = multiSelectionQueue.value;
    // Only a live basket needs to track the illustration settings.
    if (!q.items.length) {
      multiBarEl?.remove();
      return;
    }
    void illustTick.value;
    if (!chatToolEnabled('illust', shellActive.value) || peekSettings().illust?.selectionPillEnabled === false) {
      multiBarEl?.remove();
      clearMultiSelectionQueue();
      return;
    }
    const dialogOpen = selectionIllustState.value.open;
    document.querySelectorAll('.stm-para-queued').forEach((el) => el.classList.remove('stm-para-queued'));

    if (q.items.length > 0 && q.mesId >= 0) {
      const mesText = document.querySelector<HTMLElement>(`#chat .mes[mesid="${q.mesId}"] .mes_text`);
      if (mesText) {
        const blocks = Array.from(mesText.querySelectorAll<HTMLElement>('p, li, blockquote, div'));
        for (const item of q.items) {
          const probe = (item.anchorText || item.text).slice(0, 18);
          if (!probe) continue;
          const hit = blocks.find((b) => !b.querySelector('p') && (b.textContent || '').includes(probe));
          hit?.classList.add('stm-para-queued');
        }
      }
    }

    if (dialogOpen) {
      multiBarEl?.remove();
      return;
    }

    if (!multiBarEl || !document.body.contains(multiBarEl)) {
      multiBarEl = document.createElement('div');
      multiBarEl.dataset.stnPart = 'action-dock';
      multiBarEl.className = 'stm-multisel-bar stn-scope';
      multiBarEl.setAttribute('role', 'region');
      multiBarEl.setAttribute('aria-label', '同楼多段划线生图篮');
      document.body.appendChild(multiBarEl);
    }

    multiBarEl.hidden = false;
    multiBarEl.replaceChildren();

    const head = document.createElement('div');
    head.className = 'stm-multisel-head';
    const title = document.createElement('span');
    title.className = 'stm-multisel-title';
    title.innerHTML = `<i class="fa-solid fa-layer-group" aria-hidden="true"></i> <b>第 #${q.mesId} 楼已选 ${q.items.length} 段</b> <small>可继续在本楼划选，一次 API 解析全部 Tag</small>`;
    head.appendChild(title);

    const acts = document.createElement('div');
    acts.className = 'stm-multisel-acts';

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'stn-btn stn-btn-small stn-btn-quiet';
    clearBtn.textContent = '清空';
    clearBtn.addEventListener('click', () => clearMultiSelectionQueue());

    const parseBtn = document.createElement('button');
    parseBtn.type = 'button';
    parseBtn.className = 'stn-btn stn-btn-small stn-btn-primary';
    parseBtn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> 一次解析生词 (${q.items.length})`;
    parseBtn.addEventListener('click', () => {
      openSelectionIllust({
        mesId: q.mesId,
        charName: q.charName,
        selectedText: q.items[0].text,
        anchorText: q.items[0].anchorText || q.items[0].text,
        passages: [...q.items],
      });
      clearMultiSelectionQueue();
    });

    const drawBtn = document.createElement('button');
    drawBtn.type = 'button';
    drawBtn.className = 'stn-btn stn-btn-small';
    drawBtn.title = '跳过预览，单次调用拆词后直接为每段生成插图';
    drawBtn.innerHTML = `<i class="fa-solid fa-palette" aria-hidden="true"></i> 直接出图`;
    drawBtn.addEventListener('click', () => {
      launchMultiSelectionIllust(q.mesId, q.charName, [...q.items], { forceDirectDraw: true });
    });

    acts.append(clearBtn, drawBtn, parseBtn);
    head.appendChild(acts);
    multiBarEl.appendChild(head);

    const chips = document.createElement('div');
    chips.className = 'stm-multisel-chips';
    q.items.forEach((item, idx) => {
      const chip = document.createElement('span');
      chip.className = 'stm-multisel-chip';
      chip.title = item.text;
      const txt = document.createElement('span');
      const snippet = item.text.replace(/\s+/g, ' ').trim();
      txt.textContent = `${idx + 1}. ${snippet.length > 16 ? `${snippet.slice(0, 16)}…` : snippet}`;
      const del = document.createElement('button');
      del.type = 'button';
      del.setAttribute('aria-label', `移除第 ${idx + 1} 段`);
      del.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
      del.addEventListener('click', () => removeQueuedSelectionPassage(item.id));
      chip.append(txt, del);
      chips.appendChild(chip);
    });
    multiBarEl.appendChild(chips);
  };

  shellActive.subscribe(active => {
    if (active) return;
    clearTimeout(selTimer);
    resetGesture();
    hidePill(0);
    pillEl?.remove();
  });
  effect(syncMultiSelectionDom);
  const c = ctx();
  c.eventSource?.on(c.eventTypes.CHAT_CHANGED, () => {
    clearMultiSelectionQueue();
  });
}
