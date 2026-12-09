/**
 * 阅读增强核心纯算法模块：
 * 1. 单换行 <br> 零文本首行缩进（复制文字 0 污染）；
 * 2. 第 0 楼开场白全局 <style> 安全提取（防止动态楼层收起导致美化卡片崩坏）；
 * 3. 零 Token 本地楼层剧情目录提取（自动识别 Markdown 标题、章节号、方括号/龟甲场景头或首句叙事）与书签过滤；
 * 4. 轻触正文「纯享全屏阅读」防误触判定。
 */

const BR_SKIP_ANCESTOR_TAGS = new Set([
  'BLOCKQUOTE', 'DETAILS', 'LI', 'TD', 'TH', 'PRE', 'CODE', 'KBD', 'SAMP', 'TABLE', 'FORM', 'BUTTON', 'SCRIPT', 'STYLE',
]);

const BR_BLOCK_NEXT_TAGS = new Set([
  'BR', 'DIV', 'P', 'HR', 'UL', 'OL', 'LI', 'TABLE', 'BLOCKQUOTE', 'DETAILS', 'PRE',
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'IMG', 'FIGURE', 'IFRAME', 'STYLE', 'SCRIPT', 'SVG', 'CANVAS', 'VIDEO', 'AUDIO',
]);

function hasSkippedBrAncestor(node: Node | null, boundary: Element): boolean {
  let cur = node?.parentNode as Element | null;
  while (cur && cur !== boundary) {
    const tag = String(cur.tagName || '').toUpperCase();
    if (BR_SKIP_ANCESTOR_TAGS.has(tag)) return true;
    if (cur.classList?.contains('stm-illust-mount') || cur.classList?.contains('stm-no-indent')) return true;
    cur = cur.parentNode as Element | null;
  }
  return false;
}

function shouldSkipIndentText(rawText: string): boolean {
  const cleaned = String(rawText || '').replace(/^[\r\n]+/, '');
  if (!cleaned || /^[ \t]*$/.test(cleaned)) return true;
  if (/^[ \t]*\u3000/.test(cleaned) || /^\u00a0{2,}/.test(cleaned)) return true;
  const firstLine = cleaned.split(/\r?\n/, 1)[0].trim();
  if (/^[-_=*~·•─━═]{3,}$/.test(firstLine)) return true;
  return false;
}

export function stripSoftBreakIndents(rootEl: Element | null): number {
  if (!rootEl) return 0;
  const spans = Array.from(rootEl.querySelectorAll('.stm-br-indent'));
  for (const s of spans) s.remove();
  return spans.length;
}

/**
 * 为使用单换行 <br> 软分段的卡片补齐视觉首行缩进（插入零文本 aria-hidden span，复制不污染剪贴板）。
 */
export function syncSoftBreakIndentsInRoot(rootEl: Element | null, active: boolean, doc: Document = document): number {
  if (!rootEl) return 0;
  if (!active) {
    stripSoftBreakIndents(rootEl);
    return 0;
  }
  let inserted = 0;
  const mesList = rootEl.classList.contains('mes')
    ? [rootEl]
    : Array.from(rootEl.querySelectorAll(':scope > .mes:not(.smallSysMes)'));

  for (const mes of mesList) {
    const mesText = mes.querySelector('.mes_text');
    if (!mesText) continue;

    for (const orphan of Array.from(mesText.querySelectorAll('.stm-br-indent'))) {
      if ((orphan.previousSibling as Element | null)?.tagName?.toUpperCase() !== 'BR') {
        orphan.remove();
      }
    }

    for (const p of Array.from(mesText.querySelectorAll('p'))) {
      if (hasSkippedBrAncestor(p, mesText)) continue;
      if (p.hasAttribute('align')) continue;
      const align = (p as HTMLElement).style?.textAlign?.trim().toLowerCase() ?? '';
      if (align === 'center' || align === 'right') continue;

      for (const br of Array.from(p.querySelectorAll('br'))) {
        if (!br.parentNode || hasSkippedBrAncestor(br, p)) continue;
        if ((br.nextSibling as Element | null)?.classList?.contains('stm-br-indent')) continue;

        let next: ChildNode | null = br.nextSibling;
        while (next && next.nodeType === 3 && /^[ \t\r\n]*$/.test(next.textContent || '')) {
          next = next.nextSibling;
        }
        if (!next) continue;
        if (next.nodeType === 1) {
          const tag = (next as Element).tagName.toUpperCase();
          if (BR_BLOCK_NEXT_TAGS.has(tag) || (next as Element).classList.contains('stm-br-indent')) continue;
        }
        if (shouldSkipIndentText(next.textContent || '')) continue;

        const spacer = doc.createElement('span');
        spacer.className = 'stm-br-indent';
        spacer.setAttribute('aria-hidden', 'true');
        br.parentNode.insertBefore(spacer, br.nextSibling);
        inserted++;
      }
    }
  }
  return inserted;
}

/* ============================================================================
 * 第 0 楼美化 <style> 提取与长对话离屏分区
 * ============================================================================ */

export function extractSafeStyleCss(rawText: string): string {
  const src = String(rawText ?? '');
  if (!src || !/<style\b/i.test(src)) return '';
  const blocks: string[] = [];
  const re = /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const css = String(m[1] || '').replace(/<\/style/gi, '').trim();
    if (css) blocks.push(css);
  }
  return blocks.join('\n\n');
}

export function partitionChatFloors<T>(items: T[], awakeTail = 8, minTotal = 12): { hibernate: T[]; awake: T[] } {
  if (items.length < minTotal) return { hibernate: [], awake: [...items] };
  const split = Math.max(0, items.length - Math.max(1, awakeTail));
  return {
    hibernate: items.slice(0, split),
    awake: items.slice(split),
  };
}

/* ============================================================================
 * 零 Token 本地楼层剧情目录提取与书签检索
 * ============================================================================ */

import { rankHybridDocuments } from './hybridSearch';

export interface FloorCatalogItem {
  mesId: number;
  isUser: boolean;
  name: string;
  autoTitle: string;
  hasHeading: boolean;
  bookmarked: boolean;
  bookmarkNote: string;
  displayTitle: string;
  /** 搜索命中正文深处时的原句上下文摘要（无搜索词或标题已完整覆盖时为空） */
  matchSnippet?: string;
}

function clampSnippet(text: string, maxChars = 36): string {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  return clean.length <= maxChars ? clean : `${clean.slice(0, maxChars).trim()}…`;
}

function stripNarrativeNoise(raw: string): string {
  return String(raw ?? '')
    .replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi, '\n')
    .replace(/<thinking\b[^>]*>[\s\S]*?<\/thinking>/gi, '\n')
    .replace(/<thought\b[^>]*>[\s\S]*?<\/thought>/gi, '\n')
    .replace(/<details\b[^>]*>[\s\S]*?<\/details>/gi, '\n')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '\n')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '\n')
    .replace(/```[\s\S]*?```/g, '\n')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li|h[1-6]|blockquote)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

function cleanLineMarkdown(line: string): string {
  return String(line || '')
    .replace(/^>+\s*/, '')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractFloorCatalogTitle(
  rawMes: string,
  opts: { isUser?: boolean; name?: string } = {},
): { title: string; hasHeading: boolean; plainText: string } {
  const stripped = stripNarrativeNoise(rawMes);
  const lines = stripped.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const probe = Math.min(lines.length, 6);
  for (let i = 0; i < probe; i++) {
    const rawLine = lines[i];
    const mdHeading = rawLine.match(/^#{1,4}\s+(.+)$/);
    if (mdHeading) {
      const c = cleanLineMarkdown(mdHeading[1]);
      if (c.length >= 2) return { title: clampSnippet(c, 38), hasHeading: true, plainText: stripped };
    }

    const cleaned = cleanLineMarkdown(rawLine);
    if (!cleaned || cleaned.length < 2) continue;

    if (/^(?:第\s*[0-9一二三四五六七八九十百千万零两]+\s*[章回节幕卷集篇]|Chapter\s+\d+|Scene\s+\d+|序章|楔子|尾声|番外)/i.test(cleaned)) {
      return { title: clampSnippet(cleaned, 38), hasHeading: true, plainText: stripped };
    }

    // 匹配 〔5月19日 星期日...〕 / 【时间 · 地点】 / 「场景头」
    const bracketScene = cleaned.match(/^[【\[〔「『]([^】\]〕」』]{3,56})[】\]〕」』]$/);
    if (bracketScene) {
      return { title: clampSnippet(bracketScene[1].trim(), 38), hasHeading: true, plainText: stripped };
    }
  }

  for (const rawLine of lines) {
    const cleaned = cleanLineMarkdown(rawLine);
    if (!cleaned || cleaned.length <= 1) continue;
    if (/^[-_=*~·•—─═.\s]+$/.test(cleaned)) continue;
    const firstSentence = cleaned.split(/(?<=[。！？!?])\s*/)[0] || cleaned;
    const chosen = firstSentence.length >= 6 ? firstSentence : cleaned;
    return { title: clampSnippet(chosen, 34), hasHeading: false, plainText: stripped };
  }

  const fallbackName = String(opts.name || '').trim();
  return {
    title: opts.isUser ? `${fallbackName || '我'}的发言` : `${fallbackName || '角色'}的回复`,
    hasHeading: false,
    plainText: stripped,
  };
}

export interface RawChatFloorLike {
  mes?: string;
  is_user?: boolean;
  is_system?: boolean;
  name?: string;
}

export function buildFloorCatalogEntries(
  chat: RawChatFloorLike[],
  opts: {
    bookmarks?: Record<string, string>;
    filter?: 'ai' | 'all' | 'bookmarked';
    query?: string;
  } = {},
): {
  items: FloorCatalogItem[];
  totalCount: number;
  aiCount: number;
  bookmarkCount: number;
} {
  const bookmarks = opts.bookmarks ?? {};
  const filter = opts.filter ?? 'ai';
  const q = String(opts.query ?? '').trim().toLowerCase();

  const all: (FloorCatalogItem & { plainText: string })[] = [];
  for (let idx = 0; idx < chat.length; idx++) {
    const msg = chat[idx];
    if (!msg || typeof msg !== 'object') continue;
    const rawMes = typeof msg.mes === 'string' ? msg.mes : '';
    if (msg.is_system && !rawMes.trim()) continue;
    const isUser = Boolean(msg.is_user);
    const name = String(msg.name || (isUser ? '我' : '角色')).trim();
    const { title: autoTitle, hasHeading, plainText } = extractFloorCatalogTitle(rawMes, { isUser, name });
    const bmKey = String(idx);
    const bookmarked = Object.prototype.hasOwnProperty.call(bookmarks, bmKey);
    const bookmarkNote = bookmarked ? String(bookmarks[bmKey] || '').trim() : '';
    const displayTitle = bookmarkNote || autoTitle;
    all.push({
      mesId: idx,
      isUser,
      name,
      autoTitle,
      hasHeading,
      bookmarked,
      bookmarkNote,
      displayTitle,
      plainText,
    });
  }

  const aiCount = all.filter((x) => !x.isUser).length;
  const bookmarkCount = all.filter((x) => x.bookmarked).length;
  const effectiveFilter = filter === 'ai' && aiCount === 0 && all.length > 0 ? 'all' : filter;

  let filtered = all;
  if (effectiveFilter === 'ai') filtered = all.filter((x) => !x.isUser);
  else if (effectiveFilter === 'bookmarked') filtered = all.filter((x) => x.bookmarked);

  let outItems: FloorCatalogItem[];
  if (q) {
    const numM = q.match(/^#?(\d+)$/);
    if (numM) {
      const targetNum = Number(numM[1]);
      outItems = filtered
        .filter((x) => x.mesId === targetNum || x.plainText.toLowerCase().includes(q) || x.displayTitle.toLowerCase().includes(q))
        .map(({ plainText: _p, ...rest }) => rest);
    } else {
      const ranked = rankHybridDocuments(
        filtered.map((x) => ({
          item: x,
          titleText: `#${x.mesId} ${x.name} ${x.bookmarkNote} ${x.autoTitle}`,
          bodyText: x.plainText,
          recencyOrder: x.mesId,
          boost: (x.bookmarked ? 0.6 : 0) + (x.hasHeading ? 0.35 : 0),
        })),
        opts.query ?? '',
        { withSnippet: true },
      );
      outItems = ranked.map(({ item: { plainText: _p, ...rest }, matchSnippet }) =>
        matchSnippet ? { ...rest, matchSnippet } : rest,
      );
    }
  } else {
    outItems = filtered.map(({ plainText: _p, ...rest }) => rest);
  }

  return {
    items: outItems,
    totalCount: all.length,
    aiCount,
    bookmarkCount,
  };
}

/* ============================================================================
 * 轻触正文「纯享全屏阅读」安全点击判定
 * ============================================================================ */

const INTERACTIVE_CLOSEST_SEL = [
  'a', 'button', 'input', 'textarea', 'select', 'label', 'summary', 'details',
  'audio', 'video', 'iframe', 'pre', 'code',
  '.avatar', '.mes_buttons', '.mes_button', '.extraMesButtons', '.swipe_left', '.swipe_right', '.swipes-counter',
  '.stn-mes-actions', '.stn-edit-bar', '.stm-illust-mount', '.stm-illust-status-mount', '.stn-statusbar',
  '[role="button"]', '[contenteditable="true"]',
].join(',');

export function isSafePureReadingTapTarget(
  target: Element | null,
  gesture: { dx: number; dy: number; durationMs: number; button: number },
  selectionText: string,
): boolean {
  if (!target) return false;
  if (gesture.button !== 0) return false;
  if (Math.hypot(gesture.dx, gesture.dy) > 10) return false;
  if (gesture.durationMs > 420) return false;
  if (selectionText.trim().length > 0) return false;
  if (target.closest(INTERACTIVE_CLOSEST_SEL)) return false;
  return Boolean(target.closest('#chat .mes_text') || target.id === 'chat' || target.classList.contains('mes'));
}

/* ============================================================================
 * 删楼防跳回顶部（锁定最新楼层）纯判定算法（修复 TT iOS 等 WebView 删楼跳回第 1 楼）
 * ============================================================================ */

export function computeBottomScrollTop(scrollHeight: number, clientHeight: number): number {
  const sh = Number(scrollHeight) || 0;
  const ch = Number(clientHeight) || 0;
  return Math.max(0, Math.round(sh - ch));
}

export function shouldSnapBackAfterDelete(params: {
  enabled: boolean;
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
  userInteracted: boolean;
  forceBottom?: boolean;
}): boolean {
  const { enabled, scrollTop, scrollHeight, clientHeight, userInteracted, forceBottom = false } = params;
  if (!enabled || userInteracted) return false;
  const maxScroll = computeBottomScrollTop(scrollHeight, clientHeight);
  if (maxScroll <= 4) return false;
  if (forceBottom) return true;
  return scrollTop < Math.max(0, maxScroll - 24);
}

export function isChatMesRemovalMutation(params: {
  enabled: boolean;
  removedMesCount: number;
  addedMesCount: number;
  remainingMesCount: number;
  sameChatIdentity: boolean;
  hasDeleteIntent: boolean;
}): boolean {
  const { enabled, removedMesCount, addedMesCount, remainingMesCount, sameChatIdentity, hasDeleteIntent } = params;
  if (!enabled || !sameChatIdentity || !hasDeleteIntent) return false;
  return removedMesCount > 0 && addedMesCount === 0 && remainingMesCount > 0;
}
