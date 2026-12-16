/**
 * 聊天楼层单段落精确定位、局部拼接与 AI 单段重写提示词构造（纯函数，零 DOM 依赖，可独立单测）：
 * 1. 自动保护 `<thinking>`、`<水印>`、`<status>`、代码块、HTML 注释与状态栏等非正文区域，绝不误改 MVU/状态栏数据；
 * 2. 将可见渲染段落文本（剥离 Markdown 星号、引号变体与内联 HTML 标签后）精准映射回 `mes.mes` 原文中的起止偏移 `[start, end]`；
 * 3. 支持同楼层重复短句按出现次序定位，以及预设正则微调标点后的字符二元组相似度兜底匹配；
 * 4. 构造防抢话、承接上下文语气的单段落 AI 局部重写提示词。
 */

export interface LocatedParagraph {
  start: number;
  end: number;
  rawSlice: string;
  prevContext: string;
  nextContext: string;
  confidence: number;
}

export const PARAGRAPH_TAP_MS = 500;

const PROTECTED_PATTERNS: RegExp[] = [
  /<(bbi_image|image)>[\s\S]*?<\/\1>|image###[\s\S]*?###/gi,
  /<!--[\s\S]*?(?:-->|<\/!-->|$)/gi,
  /<\/!-->/gi,
  /```[\s\S]*?(?:```|$)/g,
  /<(thinking|think|thought|思考|内心思考|cot|水印|watermark|disclaimer\w*|status|statusbar|状态栏|sidestory|小剧场|details|style|script)\b[^>]*>[\s\S]*?<\/\1>/gi,
];

function buildProtectedMask(raw: string): Uint8Array {
  const mask = new Uint8Array(raw.length);
  for (const re of PROTECTED_PATTERNS) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(raw)) !== null) {
      const s = m.index;
      const e = Math.min(raw.length, s + m[0].length);
      mask.fill(1, s, e);
      if (m[0].length === 0) re.lastIndex++;
    }
  }
  return mask;
}

/** 剥离 Markdown 强调符、Ruby 注音标签、内联 HTML 标签并统一空白与引号，用于和浏览器 innerText 比对 */
export function normalizeProseForMatch(s: string): string {
  return s
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, '')
    .replace(/<rp\b[^>]*>[\s\S]*?<\/rp>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/(\*\*|__|~~|\*|_)/g, '')
    .replace(/^>\s*/gm, '')
    .replace(/[“”„‟"「」『』]/g, '"')
    .replace(/[‘’‚‛']/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function diceSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
  const counts = new Map<string, number>();
  for (let i = 0; i < a.length - 1; i++) {
    const bg = a.slice(i, i + 2);
    counts.set(bg, (counts.get(bg) ?? 0) + 1);
  }
  let inter = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const bg = b.slice(i, i + 2);
    const n = counts.get(bg) ?? 0;
    if (n > 0) {
      inter++;
      counts.set(bg, n - 1);
    }
  }
  return (2 * inter) / (a.length - 1 + (b.length - 1));
}

interface CandidateSpan {
  start: number;
  end: number;
  raw: string;
  norm: string;
  kind: 'line' | 'block';
}

function collectCandidateSpans(rawMes: string, mask: Uint8Array): CandidateSpan[] {
  const spans: CandidateSpan[] = [];
  const isUnmasked = (s: number, e: number): boolean => {
    for (let i = s; i < e; i++) if (mask[i]) return false;
    return true;
  };

  // 1. 单行非空段落（绝大多数轻小说/酒馆正文一段就是一个换行块或空行块）
  const lineRe = /[^\r\n]+/g;
  let m: RegExpExecArray | null;
  while ((m = lineRe.exec(rawMes)) !== null) {
    let s = m.index;
    let e = s + m[0].length;
    while (s < e && /\s/.test(rawMes[s])) s++;
    while (e > s && /\s/.test(rawMes[e - 1])) e--;
    if (e <= s || !isUnmasked(s, e)) continue;
    const slice = rawMes.slice(s, e);
    // 跳过纯闭合/开启块级 HTML 标签行
    if (/^<\/?(div|section|article|aside|header|footer|blockquote|hr)\b[^>]*>$/i.test(slice)) continue;
    const norm = normalizeProseForMatch(slice);
    if (!norm) continue;
    spans.push({ start: s, end: e, raw: slice, norm, kind: 'line' });
  }

  // 2. 连续非空行组成的双换行段落块（兼容段内单换行被 Markdown 合并进同一个 <p> 的情形）
  const blockRe = /(?:[^\r\n]+(?:\r?\n[^\r\n]+)+)/g;
  while ((m = blockRe.exec(rawMes)) !== null) {
    let s = m.index;
    let e = s + m[0].length;
    while (s < e && /\s/.test(rawMes[s])) s++;
    while (e > s && /\s/.test(rawMes[e - 1])) e--;
    if (e <= s || !isUnmasked(s, e)) continue;
    const slice = rawMes.slice(s, e);
    const norm = normalizeProseForMatch(slice);
    if (!norm) continue;
    spans.push({ start: s, end: e, raw: slice, norm, kind: 'block' });
  }

  return spans;
}

/**
 * 在消息原文 `rawMes` 中精确定位被点击的可见段落。
 * `occurrenceIndex`：若同一楼层有多个完全相同的渲染段落（如两处「“……”」），传入这是第几个（0 起）。
 */
export function locateParagraphInRawMessage(
  rawMes: string,
  renderedText: string,
  occurrenceIndex = 0,
): LocatedParagraph | null {
  const targetNorm = normalizeProseForMatch(renderedText);
  if (!rawMes || !targetNorm) return null;

  const mask = buildProtectedMask(rawMes);
  const spans = collectCandidateSpans(rawMes, mask);
  if (!spans.length) return null;

  const lineSpans = spans.filter((x) => x.kind === 'line');

  const withNeighbors = (chosen: CandidateSpan, confidence: number): LocatedParagraph => {
    const prevLines = lineSpans.filter((l) => l.end <= chosen.start);
    const nextLines = lineSpans.filter((l) => l.start >= chosen.end);
    const prevContext = prevLines.slice(-2).map((l) => l.raw).join('\n\n');
    const nextContext = nextLines.slice(0, 2).map((l) => l.raw).join('\n\n');
    return {
      start: chosen.start,
      end: chosen.end,
      rawSlice: chosen.raw,
      prevContext,
      nextContext,
      confidence,
    };
  };

  // 第 1 优先级：归一化精确相等（优先单行精确命中，其次跨行块命中）
  const exactLines = lineSpans.filter((s) => s.norm === targetNorm);
  if (exactLines.length > 0) {
    const picked = exactLines[Math.min(Math.max(0, occurrenceIndex), exactLines.length - 1)];
    return withNeighbors(picked, 1);
  }
  const exactBlocks = spans.filter((s) => s.kind === 'block' && s.norm === targetNorm);
  if (exactBlocks.length > 0) {
    const picked = exactBlocks[Math.min(Math.max(0, occurrenceIndex), exactBlocks.length - 1)];
    return withNeighbors(picked, 1);
  }

  // 第 2 优先级：包含关系（如预设正则给段落头尾加了装饰符号）或高置信度二元组相似度
  let best: CandidateSpan | null = null;
  let bestScore = 0;
  for (const sp of spans) {
    let score = diceSimilarity(sp.norm, targetNorm);
    if (targetNorm.length >= 6 && sp.norm.includes(targetNorm)) {
      const ratio = targetNorm.length / sp.norm.length;
      score = Math.max(score, 0.72 + ratio * 0.25);
    } else if (sp.norm.length >= 6 && targetNorm.includes(sp.norm)) {
      const ratio = sp.norm.length / targetNorm.length;
      score = Math.max(score, 0.7 + ratio * 0.25);
    }
    if (score > bestScore) {
      bestScore = score;
      best = sp;
    }
  }

  if (best && bestScore >= 0.62) {
    return withNeighbors(best, Number(bestScore.toFixed(3)));
  }

  return null;
}

/** 在跳过 `<thinking>` / `<status>` 等受保护区域的前提下，按字面子串精确定位用户框选的短句 */
export function locateUnprotectedSubstring(rawMes: string, sub: string): LocatedParagraph | null {
  const needle = sub.trim();
  if (!rawMes || !needle) return null;
  const mask = buildProtectedMask(rawMes);
  let from = 0;
  while (from <= rawMes.length - needle.length) {
    const idx = rawMes.indexOf(needle, from);
    if (idx < 0) break;
    const end = idx + needle.length;
    let masked = false;
    for (let i = idx; i < end; i++) {
      if (mask[i]) {
        masked = true;
        break;
      }
    }
    if (!masked) {
      return {
        start: idx,
        end,
        rawSlice: needle,
        prevContext: rawMes.slice(Math.max(0, idx - 260), idx).trim(),
        nextContext: rawMes.slice(end, Math.min(rawMes.length, end + 260)).trim(),
        confidence: 1,
      };
    }
    from = idx + 1;
  }
  return null;
}

/**
 * 将修改后（或置空删除）的段落安全拼回 `rawMes`，完整保留前后 `<thinking>`、`<status>` 与其余正文。
 */
export function spliceParagraphEdit(rawMes: string, start: number, end: number, replacement: string): string {
  const safeStart = Math.max(0, Math.min(rawMes.length, start));
  const safeEnd = Math.max(safeStart, Math.min(rawMes.length, end));
  const before = rawMes.slice(0, safeStart);
  const after = rawMes.slice(safeEnd);
  const trimmed = replacement.replace(/^\r?\n+|\r?\n+$/g, '').trim();

  if (!trimmed) {
    // 删除整段：消除拼接缝处多余的连续空行，避免留下大块断层空白
    if (!before.trim()) return after.replace(/^(?:\r?\n)+/, '');
    if (!after.trim()) return before.replace(/(?:\r?\n)+$/, '');
    const cleanBefore = before.replace(/(?:\r?\n)+$/, '');
    const cleanAfter = after.replace(/^(?:\r?\n)+/, '');
    return `${cleanBefore}\n\n${cleanAfter}`;
  }

  return `${before}${trimmed}${after}`;
}

export function buildParagraphRewritePrompt(opts: {
  charName: string;
  userName: string;
  prevContext: string;
  targetParagraph: string;
  nextContext: string;
  instruction?: string;
}): { system: string; user: string } {
  const dir = (opts.instruction ?? '').trim();
  const system = [
    '你是一位精通角色扮演与小说文风衔接的局部精修编辑。',
    '任务：仅重写用户指定的【目标段落】，使它自然承接前后文并严格保持原有叙事人称、标点引号习惯（如中文引号/星号动作描写）与角色性格。',
    '硬性边界：',
    '1. 只输出重写后的那一段正文原文，严禁输出任何解释、寒暄、引号外包裹、代码块、状态栏或 <thinking> 思考标签；',
    `2. 严禁替玩家角色（${opts.userName || 'User'}）抢话、代写台词或擅自决定其心理与行动；`,
    '3. 不要重复抄写【前文紧邻】或【后文紧邻】已有的句子。',
  ].join('\n');

  const user = [
    `当前互动角色：${opts.charName || '角色'} | 玩家：${opts.userName || 'User'}`,
    opts.prevContext ? `\n【前文紧邻（仅供衔接参考，勿重复输出）】\n${opts.prevContext}` : '',
    `\n【待重写的目标段落】\n${opts.targetParagraph}`,
    opts.nextContext ? `\n【后文紧邻（仅供衔接参考，勿重复输出）】\n${opts.nextContext}` : '',
    `\n【本次重写要求】\n${dir || '保持本段核心剧情动作不变，换一种更自然生动、贴合角色气质且不油腻的写法。'}`,
    '\n请直接输出重写后的目标段落：',
  ].filter(Boolean).join('\n');

  return { system, user };
}

/** 剥离模型偶发带出的思考块、代码块或前缀导语，只留纯净重写段落 */
export function cleanRewrittenParagraph(rawReply: string): string {
  let s = String(rawReply ?? '');
  s = s.replace(/<(thinking|think|thought|思考)\b[^>]*>[\s\S]*?<\/\1>/gi, '').trim();
  s = s.replace(/^```[\w-]*\r?\n?([\s\S]*?)\r?\n?```$/g, '$1').trim();
  s = s.replace(/^(?:好的[，,。！!\s]*)?(?:(?:以下是|为您)?(?:重写|修改)(?:后的(?:目标)?段落|如下|后)?[：:]\s*)/i, '');
  return s.trim();
}

export interface SelectionBoxRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export function rectsOverlapWithPad(a: SelectionBoxRect, b: SelectionBoxRect, pad = 6): boolean {
  return !(
    a.right + pad <= b.left ||
    a.left - pad >= b.right ||
    a.bottom + pad <= b.top ||
    a.top - pad >= b.bottom
  );
}

export interface FloatingObstacleCandidateInput {
  rect: SelectionBoxRect;
  firstRect: SelectionBoxRect;
  lastRect: SelectionBoxRect;
  viewportWidth: number;
  viewportHeight: number;
  position: string;
  pointerEvents?: string;
  knownMatch?: boolean;
}

/**
 * 通用判定某个页面悬浮节点（含 Shadow DOM 内浮层）是否属于第三方划词悬浮按钮/工具条：
 * - 已知白名单选择器（如书摘 `#be-float-bar`、柏宝系/划线系浮条）只要尺寸可见即纳入避让；
 * - 任意未知插件挂载的 `position: fixed / absolute` 小型胶囊/按钮（宽 18..460px、高 16..128px、可交互），
 *   只要落在当前选区周边（水平外扩 110px、垂直外扩 120px 内），一律自动识别为避让障碍物；
 * - 自动排除全屏透明遮罩（`pointer-events: none` 或宽高过大）、侧栏、顶底常驻大栏与不可见节点。
 */
export function isFloatingSelectionObstacleCandidate(input: FloatingObstacleCandidateInput): boolean {
  const {
    rect,
    firstRect,
    lastRect,
    viewportWidth,
    viewportHeight,
    position,
    pointerEvents = 'auto',
    knownMatch = false,
  } = input;

  if (rect.width < 16 || rect.height < 14) return false;
  if (pointerEvents === 'none') return false;

  const maxW = Math.min(480, Math.max(260, viewportWidth * 0.92));
  if (rect.width > maxW || rect.height > 132) return false;
  if (rect.right <= 0 || rect.bottom <= 0 || rect.left >= viewportWidth || rect.top >= viewportHeight) {
    return false;
  }

  if (knownMatch) return true;

  const pos = String(position || '').toLowerCase();
  if (pos !== 'fixed' && pos !== 'absolute') return false;

  const selLeft = Math.min(firstRect.left, lastRect.left);
  const selRight = Math.max(firstRect.right, lastRect.right);
  const selTop = Math.min(firstRect.top, lastRect.top);
  const selBottom = Math.max(firstRect.bottom, lastRect.bottom);

  const nearHoriz = rect.right >= selLeft - 110 && rect.left <= selRight + 110;
  const nearVert = rect.bottom >= selTop - 120 && rect.top <= selBottom + 120;
  return nearHoriz && nearVert;
}

/**
 * 计算划词悬浮胶囊（精修重写 | 划线生图 | 摘录）的无冲突坐标：
 * 1. 将选区首行正上方（`firstRect.top - 58 .. firstRect.top - 4`）划为手机系统原生菜单保留禁区，避免遮挡系统「复制 / 全选 / 分享」；
 * 2. 通用避让页面与 Shadow DOM 中已挂载的任意第三方划词浮条/按钮（柏宝绘、书摘 `#be-float-bar` 等），空间足够时与其左右水平并排，窄屏时自动上下错行；
 * 3. 当选区靠近屏幕底部且下方已被第三方按钮占据时，自动跨过禁区跳到选区/障碍物上方，绝不回落叠压在第三方按钮上。
 */
export function computeSelectionPillPosition(params: {
  firstRect: SelectionBoxRect;
  lastRect: SelectionBoxRect;
  pillWidth: number;
  pillHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  obstacleRects?: SelectionBoxRect[];
}): { left: number; top: number } {
  const {
    firstRect,
    lastRect,
    pillWidth,
    pillHeight,
    viewportWidth,
    viewportHeight,
    obstacleRects = [],
  } = params;
  const margin = 8;
  const gap = 8;
  const endHandleGap = 10;

  const clampLeft = (x: number) =>
    Math.min(Math.max(margin, x), Math.max(margin, viewportWidth - pillWidth - margin));
  const clampTop = (y: number) =>
    Math.min(Math.max(margin, y), Math.max(margin, viewportHeight - pillHeight - margin));

  const makeBox = (left: number, top: number): SelectionBoxRect => ({
    left,
    top,
    right: left + pillWidth,
    bottom: top + pillHeight,
    width: pillWidth,
    height: pillHeight,
  });

  const mobileNativeMenuZone: SelectionBoxRect | null =
    firstRect.top > 24
      ? {
          left: Math.max(0, firstRect.left - 24),
          top: Math.max(0, firstRect.top - 58),
          right: Math.min(viewportWidth, Math.max(firstRect.right, lastRect.right) + 24),
          bottom: firstRect.top - 4,
          width: Math.max(80, firstRect.width + 48),
          height: Math.min(54, firstRect.top - 4),
        }
      : null;

  const hitsRealObstacle = (box: SelectionBoxRect): boolean =>
    obstacleRects.some((obs) => rectsOverlapWithPad(box, obs, 6));

  const hitsObstacle = (box: SelectionBoxRect): boolean => {
    if (hitsRealObstacle(box)) return true;
    if (mobileNativeMenuZone && rectsOverlapWithPad(box, mobileNativeMenuZone, 2)) return true;
    return false;
  };

  const inlineEndTop = clampTop(Math.max(lastRect.top, lastRect.top + (lastRect.height - pillHeight) / 2));
  const belowTop = lastRect.bottom + 8;
  const rightAlignedLastX = clampLeft(lastRect.right - pillWidth);
  const leftAlignedLastX = clampLeft(lastRect.left);
  const centerAlignedLastX = clampLeft((lastRect.left + lastRect.right - pillWidth) / 2);

  const candidates: Array<{ left: number; top: number }> = [];

  // 1. 末行句尾右侧仍有充足余量时，直接贴在划词结束点右侧
  if (lastRect.right + endHandleGap + pillWidth <= viewportWidth - margin) {
    candidates.push({ left: lastRect.right + endHandleGap, top: inlineEndTop });
  }

  // 2. 若检测到第三方划词按钮/浮条（柏宝绘、#be-float-bar 等），优先紧贴其右侧或左侧水平并排
  for (const obs of obstacleRects) {
    const obsMidTop = clampTop(obs.top + (obs.height - pillHeight) / 2);
    const obsRight = obs.right + gap;
    if (obsRight + pillWidth <= viewportWidth - margin) {
      candidates.push({ left: obsRight, top: obsMidTop });
    }
    const obsLeft = obs.left - pillWidth - gap;
    if (obsLeft >= margin) {
      candidates.push({ left: obsLeft, top: obsMidTop });
    }
  }

  // 3. 末行正下方靠右、居中或靠左
  if (belowTop + pillHeight <= viewportHeight - margin) {
    candidates.push({ left: rightAlignedLastX, top: belowTop });
    candidates.push({ left: leftAlignedLastX, top: belowTop });
    candidates.push({ left: centerAlignedLastX, top: belowTop });
  }

  // 4. 短选区靠屏幕右侧、左侧有充足空白时，贴在起点左侧
  if (lastRect.left - endHandleGap - pillWidth >= margin) {
    candidates.push({ left: lastRect.left - endHandleGap - pillWidth, top: inlineEndTop });
  }

  // 5. 若第三方浮条占满同行，落在该浮条正下方错行显示
  for (const obs of obstacleRects) {
    const underObsTop = obs.bottom + gap;
    if (underObsTop + pillHeight <= viewportHeight - margin) {
      candidates.push({ left: rightAlignedLastX, top: underObsTop });
      candidates.push({ left: leftAlignedLastX, top: underObsTop });
      candidates.push({ left: clampLeft(obs.left), top: underObsTop });
    }
  }
  if (obstacleRects.length > 1) {
    const maxObsBottom = Math.max(...obstacleRects.map((o) => o.bottom));
    if (maxObsBottom + gap + pillHeight <= viewportHeight - margin) {
      candidates.push({ left: rightAlignedLastX, top: maxObsBottom + gap });
      candidates.push({ left: leftAlignedLastX, top: maxObsBottom + gap });
    }
  }

  // 6. 当选区靠近屏幕底部（下方无空间或已被第三方按钮占满）时，跨过系统原生菜单禁区放到上方
  const aboveMenuTop = firstRect.top - 64 - pillHeight;
  if (aboveMenuTop >= margin) {
    candidates.push({ left: rightAlignedLastX, top: aboveMenuTop });
    candidates.push({ left: leftAlignedLastX, top: aboveMenuTop });
  }
  for (const obs of obstacleRects) {
    const aboveObsTop = obs.top - gap - pillHeight;
    if (aboveObsTop >= margin) {
      candidates.push({ left: rightAlignedLastX, top: aboveObsTop });
      candidates.push({ left: leftAlignedLastX, top: aboveObsTop });
    }
  }

  for (const cand of candidates) {
    const rounded = { left: Math.round(cand.left), top: Math.round(cand.top) };
    if (!hitsObstacle(makeBox(rounded.left, rounded.top))) {
      return rounded;
    }
  }

  // 二次兜底：若选区极大导致系统菜单保留区与第三方按钮夹死所有候选，放宽原生菜单禁区但严格保证绝不压住真实第三方按钮
  const emergencyCandidates: Array<{ left: number; top: number }> = [
    ...candidates,
    ...(firstRect.top - gap - pillHeight >= margin
      ? [
          { left: rightAlignedLastX, top: firstRect.top - gap - pillHeight },
          { left: leftAlignedLastX, top: firstRect.top - gap - pillHeight },
        ]
      : []),
  ];
  for (const cand of emergencyCandidates) {
    const rounded = { left: Math.round(clampLeft(cand.left)), top: Math.round(clampTop(cand.top)) };
    if (!hitsRealObstacle(makeBox(rounded.left, rounded.top))) {
      return rounded;
    }
  }

  if (belowTop + pillHeight > viewportHeight - margin && firstRect.top > pillHeight + 68) {
    return { left: Math.round(rightAlignedLastX), top: Math.round(clampTop(firstRect.top - pillHeight - 64)) };
  }
  return { left: Math.round(rightAlignedLastX), top: Math.round(clampTop(belowTop)) };
}
