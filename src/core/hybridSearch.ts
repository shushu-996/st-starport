/**
 * 零接口纯本地中英混合检索引擎（借鉴 `shujuku 2.0` 的 `hybrid-algo-recall` 思路，纯 TS 零外部依赖）：
 * 1. 支持多关键词空格组合（如 `"钟楼 怀表"`）、自然连写中文短语跨距召回（如 `"林雪受伤"` 命中 `"林雪左肩受了重伤"`）与手机拼音分隔符容错（`"n'b't"` -> `"NBT"`）；
 * 2. 采用 CJK 二元词组 (2-gram) + 英文词根切分 + 语料级 BM25 IDF 稀有词加权 + 标题/书签高权重乘子 + 楼层时间近度微调；
 * 3. 提供正文高密度命中窗口摘要提取 (`extractHybridMatchSnippet`)，用于长楼层搜楼时直接预览命中原句。
 */

import { searchKey } from './text';

const CJK_STOP_CHARS = new Set(['的', '了', '着', '过', '在', '是', '和', '与', '及', '或', '把', '被', '让', '给', '向', '往', '从']);

export interface HybridSearchDoc<T> {
  item: T;
  /** 高权重标题域（如书签备注、章节名、条目标题、角色名） */
  titleText: string;
  /** 正文全文域（如整层楼剧情文本、手账正文、世界书内容） */
  bodyText: string;
  /** 越大代表越新（用于在同等分值下优先排近期楼层或新条目） */
  recencyOrder?: number;
  /** 额外静态加分（如已收藏书签、已置顶备忘） */
  boost?: number;
}

export interface HybridSearchHit<T> {
  item: T;
  score: number;
  /** 当命中发生在正文中而非标题时，提取一段高密度上下文原句预览 */
  matchSnippet: string;
}

interface ParsedQueryClause {
  raw: string;
  normCompact: string;
  tokens: string[];
  requiredChars: string[];
}

function normalizeText(s: string): string {
  return String(s ?? '').normalize('NFKC').toLowerCase();
}

function extractClauseTokens(clause: string): { tokens: string[]; requiredChars: string[] } {
  const tokens: string[] = [];
  const requiredChars: string[] = [];
  const seenTok = new Set<string>();
  const seenChar = new Set<string>();

  const pushTok = (t: string) => {
    if (t && !seenTok.has(t)) {
      seenTok.add(t);
      tokens.push(t);
    }
  };

  // 1. 提取拉丁字母 / 数字词块
  for (const m of clause.matchAll(/[a-z0-9_#-]+/g)) {
    const w = m[0];
    if (w) pushTok(w);
  }

  // 2. 提取连续中文字符块：生成完整短语 + 滑动 2-gram，并记录核心实义字用于覆盖率门禁
  for (const m of clause.matchAll(/[\u3400-\u9fff\uf900-\ufaff]+/g)) {
    const run = m[0];
    const chars = Array.from(run);
    for (const ch of chars) {
      if (!CJK_STOP_CHARS.has(ch) && !seenChar.has(ch)) {
        seenChar.add(ch);
        requiredChars.push(ch);
      }
    }
    if (chars.length === 1) {
      pushTok(chars[0]);
    } else {
      pushTok(run);
      for (let i = 0; i < chars.length - 1; i++) {
        pushTok(chars[i] + chars[i + 1]);
      }
    }
  }

  // 若整句全是虚词（如用户单搜一个「的」），回退保留原字符
  if (requiredChars.length === 0) {
    for (const m of clause.matchAll(/[\u3400-\u9fff\uf900-\ufaff]/g)) {
      if (!seenChar.has(m[0])) {
        seenChar.add(m[0]);
        requiredChars.push(m[0]);
      }
    }
  }

  return { tokens, requiredChars };
}

export function parseHybridQuery(rawQuery: string): ParsedQueryClause[] {
  const norm = normalizeText(rawQuery).trim();
  if (!norm) return [];
  const parts = norm.split(/[\s,，、；;|]+/).filter(Boolean);
  return parts.map((raw) => {
    const { tokens, requiredChars } = extractClauseTokens(raw);
    return {
      raw,
      normCompact: searchKey(raw),
      tokens,
      requiredChars,
    };
  });
}

function countOccurrences(haystack: string, needle: string): number {
  if (!needle || !haystack) return 0;
  let count = 0;
  let pos = 0;
  while (true) {
    const idx = haystack.indexOf(needle, pos);
    if (idx === -1) break;
    count++;
    pos = idx + Math.max(1, needle.length);
    if (count >= 16) break; // TF 饱和上限，避免超长复读刷分
  }
  return count;
}

function clauseMatchesDoc(clause: ParsedQueryClause, fullNorm: string, fullCompact: string): boolean {
  // 1. 完整连续子串或拼音紧凑串直接命中（兼容手机输入法 "n'b't" -> "nbt"）
  if (fullNorm.includes(clause.raw)) return true;
  if (clause.normCompact && fullCompact.includes(clause.normCompact)) return true;

  // 2. 包含拉丁词块时，每个拉丁词块必须出现
  for (const tok of clause.tokens) {
    if (/^[a-z0-9_#-]+$/.test(tok) && !fullNorm.includes(tok) && !fullCompact.includes(tok)) {
      return false;
    }
  }

  // 3. 中文自然短语跨距召回门禁：短词 (<=2 字) 必须全部实义字出现；长短语 (>=3 字) 至少命中 75% 实义字
  const req = clause.requiredChars;
  if (req.length === 0) return false;
  let hitChars = 0;
  for (const ch of req) {
    if (fullNorm.includes(ch)) hitChars++;
  }
  if (req.length <= 2) return hitChars === req.length;
  return hitChars / req.length >= 0.75;
}

/**
 * 提取正文中命中关键词密度最高的上下文片段（约 44 字）。
 */
export function extractHybridMatchSnippet(bodyText: string, rawQuery: string, maxChars = 46): string {
  const clean = String(bodyText ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const clauses = parseHybridQuery(rawQuery);
  if (clauses.length === 0) return '';

  const lower = normalizeText(clean);
  const probes: string[] = [];
  for (const c of clauses) {
    probes.push(c.raw);
    for (const t of c.tokens) {
      if (!probes.includes(t)) probes.push(t);
    }
    for (const ch of c.requiredChars) {
      if (!probes.includes(ch)) probes.push(ch);
    }
  }

  // 找最早出现且周围 44 字窗口内命中词最多的锚点
  let bestStart = -1;
  let bestScore = -1;
  for (const p of probes) {
    const idx = lower.indexOf(p);
    if (idx < 0) continue;
    const winStart = Math.max(0, idx - 12);
    const winEnd = Math.min(lower.length, winStart + maxChars);
    const winSlice = lower.slice(winStart, winEnd);
    let score = p.length >= 2 ? 3 : 1;
    for (const other of probes) {
      if (winSlice.includes(other)) score += other.length >= 2 ? 2 : 0.6;
    }
    if (score > bestScore) {
      bestScore = score;
      bestStart = winStart;
    }
  }

  if (bestStart < 0) return '';
  const end = Math.min(clean.length, bestStart + maxChars);
  const rawSlice = clean.slice(bestStart, end).trim();
  const prefix = bestStart > 0 ? '…' : '';
  const suffix = end < clean.length ? '…' : '';
  return `${prefix}${rawSlice}${suffix}`;
}

/**
 * 对文档集合执行零 API 本地混合检索与 BM25 相关性排序。
 */
export function rankHybridDocuments<T>(
  docs: readonly HybridSearchDoc<T>[],
  rawQuery: string,
  opts: { withSnippet?: boolean } = {},
): HybridSearchHit<T>[] {
  const clauses = parseHybridQuery(rawQuery);
  const fullCompactQuery = searchKey(rawQuery);
  if (clauses.length === 0) {
    return docs.map((d) => ({ item: d.item, score: 0, matchSnippet: '' }));
  }

  const prepared = docs.map((d, idx) => {
    const titleNorm = normalizeText(d.titleText);
    const bodyNorm = normalizeText(d.bodyText);
    const fullNorm = `${titleNorm}\n${bodyNorm}`;
    const fullCompact = searchKey(fullNorm);
    return {
      doc: d,
      idx,
      titleNorm,
      bodyNorm,
      fullNorm,
      fullCompact,
      docLen: Math.max(12, titleNorm.length * 2 + bodyNorm.length),
    };
  });

  // 第一步：门禁过滤（所有空格子句都必须满足，或整串拼音紧凑命中）
  const matched = prepared.filter((p) => {
    if (fullCompactQuery && p.fullCompact.includes(fullCompactQuery)) return true;
    return clauses.every((c) => clauseMatchesDoc(c, p.fullNorm, p.fullCompact));
  });

  if (matched.length === 0) return [];

  // 第二步：计算候选集上的 BM25 IDF 与平均文档长度
  const allTokens: string[] = [];
  for (const c of clauses) {
    for (const t of c.tokens) {
      if (!allTokens.includes(t)) allTokens.push(t);
    }
  }

  const N = Math.max(docs.length, 1);
  const dfMap = new Map<string, number>();
  for (const tok of allTokens) {
    let df = 0;
    for (const p of prepared) {
      if (p.fullNorm.includes(tok)) df++;
    }
    dfMap.set(tok, df);
  }

  const avgLen =
    prepared.reduce((acc, p) => acc + p.docLen, 0) / Math.max(1, prepared.length);
  const k1 = 1.2;
  const b = 0.55; // 适度降低超长 RP 楼层的长度惩罚

  const hits: HybridSearchHit<T>[] = matched.map((p) => {
    let score = p.doc.boost ?? 0;

    // 整句精确命中大额奖励
    for (const c of clauses) {
      if (p.titleNorm.includes(c.raw)) score += 6.5;
      else if (p.bodyNorm.includes(c.raw)) score += 3.2;
      else if (c.normCompact && searchKey(p.titleNorm).includes(c.normCompact)) score += 4.5;
    }

    // BM25 词项积分（标题域 TF × 2.5 倍加权）
    const normFactor = k1 * (1 - b + b * (p.docLen / Math.max(1, avgLen)));
    for (const tok of allTokens) {
      const titleTf = countOccurrences(p.titleNorm, tok);
      const bodyTf = countOccurrences(p.bodyNorm, tok);
      const weightedTf = titleTf * 2.5 + bodyTf;
      if (weightedTf <= 0) continue;
      const df = dfMap.get(tok) ?? 1;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      const lenWeight = tok.length >= 3 ? 1.35 : tok.length === 2 ? 1.15 : 0.7;
      const bm25 = idf * ((weightedTf * (k1 + 1)) / (weightedTf + normFactor)) * lenWeight;
      score += bm25;
    }

    // 轻微近期度加成（不压过真实相关度差异，仅在同档命中时优先排近期楼层）
    if (typeof p.doc.recencyOrder === 'number' && docs.length > 1) {
      score += (p.doc.recencyOrder / docs.length) * 0.25;
    }

    let matchSnippet = '';
    if (opts.withSnippet) {
      const titleHasAll = clauses.every(
        (c) => p.titleNorm.includes(c.raw) || (c.normCompact && searchKey(p.titleNorm).includes(c.normCompact)),
      );
      if (!titleHasAll) {
        matchSnippet = extractHybridMatchSnippet(p.doc.bodyText, rawQuery);
      }
    }

    return {
      item: p.doc.item,
      score,
      matchSnippet,
    };
  });

  hits.sort((a, bHit) => bHit.score - a.score);
  return hits;
}

/**
 * 轻量布尔加权匹配辅助（供单条记录快速筛选，如手账、世界书或预设搜索）。
 */
export function matchHybridQuery(rawQuery: string, ...fields: (string | undefined)[]): boolean {
  const q = String(rawQuery ?? '').trim();
  if (!q) return true;
  const joined = fields.filter(Boolean).join('\n');
  if (!joined) return false;
  const fullNorm = normalizeText(joined);
  const fullCompact = searchKey(fullNorm);
  const qCompact = searchKey(q);
  if (qCompact && fullCompact.includes(qCompact)) return true;
  const clauses = parseHybridQuery(q);
  if (clauses.length === 0) return true;
  return clauses.every((c) => clauseMatchesDoc(c, fullNorm, fullCompact));
}
