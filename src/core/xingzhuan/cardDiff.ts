/**
 * 星撰 · 行级 / 句级自适应红绿对比切块与逐块采纳合成器（纯函数）：
 * - 多行结构化文本（世界书、YAML、分点人设、代码块）默认按行对比，边界清晰；
 * - 单段长叙事散文（开场白段落、连续描写）自动按中英文标点分句对比，避免一整段全红全绿；
 * - 每个差异块可单独切换「采纳 (accept) / 放弃 (reject)」，也可一键全部采纳或全部放弃，绝不直接暴力覆写原文。
 */

export type DiffGranularity = 'auto' | 'line' | 'sentence';
export type DiffDecision = 'accept' | 'reject';

export type CardDiffHunk =
  | {
      id: string;
      type: 'equal';
      text: string;
    }
  | {
      id: string;
      type: 'change';
      oldText: string;
      newText: string;
      decision: DiffDecision;
    };

function splitLinesPreservingNewline(text: string): string[] {
  if (!text) return [];
  const parts: string[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\n') {
      parts.push(text.slice(start, i + 1));
      start = i + 1;
    }
  }
  if (start < text.length) {
    parts.push(text.slice(start));
  }
  return parts;
}

function splitSentences(text: string): string[] {
  if (!text) return [];
  const tokens: string[] = [];
  let cur = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    cur += ch;
    if (/[，。！？；\n.!?;：]/.test(ch)) {
      tokens.push(cur);
      cur = '';
    }
  }
  if (cur) tokens.push(cur);
  return tokens;
}

function chooseTokens(oldText: string, newText: string, mode: DiffGranularity): { oldArr: string[]; newArr: string[] } {
  if (mode === 'line') {
    return { oldArr: splitLinesPreservingNewline(oldText), newArr: splitLinesPreservingNewline(newText) };
  }
  if (mode === 'sentence') {
    return { oldArr: splitSentences(oldText), newArr: splitSentences(newText) };
  }
  // auto：若含 3 行以上或包含 YAML/XML/标题/列表符号，按行切块更直观；否则按句细切
  const oldLines = (oldText.match(/\n/g) ?? []).length;
  const newLines = (newText.match(/\n/g) ?? []).length;
  const structured = /^(\s*[-*#]|<[^>]+>|[^:\n]{1,24}[:：])/m.test(oldText) || /^(\s*[-*#]|<[^>]+>|[^:\n]{1,24}[:：])/m.test(newText);
  if (Math.max(oldLines, newLines) >= 3 || structured) {
    return { oldArr: splitLinesPreservingNewline(oldText), newArr: splitLinesPreservingNewline(newText) };
  }
  return { oldArr: splitSentences(oldText), newArr: splitSentences(newText) };
}

/**
 * 计算旧文本与新文本的差异补丁块列表（默认每个差异块初始状态为 `'accept'`，需用户点击确认后才真正写入字段）。
 */
export function computeCardDiffHunks(
  oldText: string,
  newText: string,
  mode: DiffGranularity = 'auto',
  defaultDecision: DiffDecision = 'accept',
): CardDiffHunk[] {
  const a = String(oldText ?? '');
  const b = String(newText ?? '');
  if (a === b) {
    return a ? [{ id: 'hunk_0', type: 'equal', text: a }] : [];
  }

  let { oldArr, newArr } = chooseTokens(a, b, mode);

  // 剥离首尾完全一致的公共前后缀，缩小 LCS 动态规划矩阵
  let start = 0;
  while (start < oldArr.length && start < newArr.length && oldArr[start] === newArr[start]) {
    start++;
  }
  let endOld = oldArr.length - 1;
  let endNew = newArr.length - 1;
  while (endOld >= start && endNew >= start && oldArr[endOld] === newArr[endNew]) {
    endOld--;
    endNew--;
  }

  const prefixText = start > 0 ? oldArr.slice(0, start).join('') : '';
  const suffixText = endOld < oldArr.length - 1 ? oldArr.slice(endOld + 1).join('') : '';

  let midOld = oldArr.slice(start, endOld + 1);
  let midNew = newArr.slice(start, endNew + 1);

  // 超长句级回退为行级，若行级仍超矩阵上限则整段合并为单块，保证窄屏手机零卡顿
  if (midOld.length * midNew.length > 640_000 && mode !== 'line') {
    const byLine = chooseTokens(midOld.join(''), midNew.join(''), 'line');
    midOld = byLine.oldArr;
    midNew = byLine.newArr;
  }

  let seq = 0;
  const nextId = () => `hunk_${seq++}`;

  if (midOld.length * midNew.length > 640_000) {
    const out: CardDiffHunk[] = [];
    if (prefixText) out.push({ id: nextId(), type: 'equal', text: prefixText });
    out.push({
      id: nextId(),
      type: 'change',
      oldText: midOld.join(''),
      newText: midNew.join(''),
      decision: defaultDecision,
    });
    if (suffixText) out.push({ id: nextId(), type: 'equal', text: suffixText });
    return out;
  }

  const m = midOld.length;
  const n = midNew.length;
  const dp: Uint16Array[] = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (midOld[i - 1] === midNew[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = dp[i - 1][j] >= dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
      }
    }
  }

  const ops: Array<{ kind: 'equal' | 'insert' | 'delete'; value: string }> = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && midOld[i - 1] === midNew[j - 1]) {
      ops.push({ kind: 'equal', value: midOld[i - 1] });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      ops.push({ kind: 'insert', value: midNew[j - 1] });
      j--;
    } else {
      ops.push({ kind: 'delete', value: midOld[i - 1] });
      i--;
    }
  }
  ops.reverse();

  const out: CardDiffHunk[] = [];
  if (prefixText) out.push({ id: nextId(), type: 'equal', text: prefixText });

  let pendingOld = '';
  let pendingNew = '';
  const flushChange = () => {
    if (!pendingOld && !pendingNew) return;
    out.push({
      id: nextId(),
      type: 'change',
      oldText: pendingOld,
      newText: pendingNew,
      decision: defaultDecision,
    });
    pendingOld = '';
    pendingNew = '';
  };

  for (const op of ops) {
    if (op.kind === 'equal') {
      flushChange();
      const prev = out[out.length - 1];
      if (prev && prev.type === 'equal') prev.text += op.value;
      else out.push({ id: nextId(), type: 'equal', text: op.value });
    } else if (op.kind === 'delete') {
      pendingOld += op.value;
    } else {
      pendingNew += op.value;
    }
  }
  flushChange();

  if (suffixText) {
    const prev = out[out.length - 1];
    if (prev && prev.type === 'equal') prev.text += suffixText;
    else out.push({ id: nextId(), type: 'equal', text: suffixText });
  }

  return out;
}

export function setHunkDecision(
  hunks: readonly CardDiffHunk[],
  hunkId: string,
  decision: DiffDecision,
): CardDiffHunk[] {
  return hunks.map((h) => (h.type === 'change' && h.id === hunkId ? { ...h, decision } : h));
}

export function setAllHunkDecisions(
  hunks: readonly CardDiffHunk[],
  decision: DiffDecision,
): CardDiffHunk[] {
  return hunks.map((h) => (h.type === 'change' ? { ...h, decision } : h));
}

export function summarizeDiffHunks(hunks: readonly CardDiffHunk[]): {
  totalChanges: number;
  accepted: number;
  rejected: number;
} {
  let totalChanges = 0;
  let accepted = 0;
  let rejected = 0;
  for (const h of hunks) {
    if (h.type !== 'change') continue;
    totalChanges++;
    if (h.decision === 'accept') accepted++;
    else rejected++;
  }
  return { totalChanges, accepted, rejected };
}

/**
 * 按每个补丁块的「采纳 / 放弃」状态合成最终文本。
 */
export function applyCardDiffHunks(
  hunks: readonly CardDiffHunk[],
  overrideAll?: DiffDecision,
): string {
  let out = '';
  for (const h of hunks) {
    if (h.type === 'equal') {
      out += h.text;
    } else {
      const choice = overrideAll ?? h.decision;
      out += choice === 'accept' ? h.newText : h.oldText;
    }
  }
  return out;
}
