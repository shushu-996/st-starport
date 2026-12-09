/**
 * 星港手账（小剧场/指令备忘录 + 划线金句摘录）纯数据模型与导入导出逻辑：
 * - 备忘录支持按分组（小剧场 / 常用指令 / 剧情灵感 / 随手记 + 自定义分组）与角色卡绑定管理；
 * - 金句摘录记录角色名、头像、存档 ID、楼层号、原句正文与玩家批注；
 * - 支持整套手账 JSON 备份导出与合并导入。
 */
import { rankHybridDocuments } from './hybridSearch';

export const DEFAULT_MEMO_GROUPS = ['小剧场', '常用指令', '剧情灵感', '随手记'] as const;

export interface MemoItem {
  id: string;
  title: string;
  content: string;
  group: string;
  /** 绑定指定角色卡（character.avatar）；为空代表全部角色通用 */
  cardAvatar?: string;
  cardName?: string;
  pinned?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuoteMarkItem {
  id: string;
  text: string;
  /** 玩家为这句台词/描写补的批注或心情 */
  note?: string;
  charName: string;
  charAvatar?: string;
  groupId?: string;
  chatId?: string;
  /** 0-based 消息索引（展示时 +1 为楼层号，或按 ST `#floor` 习惯显示） */
  floor: number;
  isUser?: boolean;
  pinned?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotebookExportBundle {
  format: 'starport-notebook';
  version: 1;
  exportedAt: string;
  memos: MemoItem[];
  quotes: QuoteMarkItem[];
}

export function normalizeMemoGroup(raw?: string): string {
  const clean = String(raw ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
  return clean || DEFAULT_MEMO_GROUPS[0];
}

export function deriveMemoTitle(title: string, content: string): string {
  const cleanTitle = String(title ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 48);
  if (cleanTitle) return cleanTitle;
  const firstLine = String(content ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean) ?? '';
  if (!firstLine) return '未命名备忘';
  return firstLine.length > 26 ? `${firstLine.slice(0, 26)}…` : firstLine;
}

export function collectMemoGroups(
  memos: readonly MemoItem[],
  customGroups?: readonly string[],
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const push = (g?: string) => {
    const clean = String(g ?? '').trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    out.push(clean);
  };
  for (const g of DEFAULT_MEMO_GROUPS) push(g);
  for (const g of customGroups ?? []) push(g);
  for (const m of memos) push(m.group);
  return out;
}

export function sortMemos(memos: readonly MemoItem[]): MemoItem[] {
  return [...memos].sort(
    (a, b) =>
      Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
      String(b.updatedAt ?? '').localeCompare(String(a.updatedAt ?? '')),
  );
}

export type MemoScopeFilter = 'available' | 'card-only' | 'global-only' | 'all';

export function filterMemos(
  memos: readonly MemoItem[],
  opts: {
    query?: string;
    group?: string;
    scope?: MemoScopeFilter;
    currentAvatar?: string;
  },
): MemoItem[] {
  const q = String(opts.query ?? '').trim();
  const grp = String(opts.group ?? '').trim();
  const scope = opts.scope ?? 'all';
  const curAv = String(opts.currentAvatar ?? '').trim();

  const scoped = sortMemos(memos).filter((m) => {
    if (grp && grp !== 'all' && normalizeMemoGroup(m.group) !== grp) return false;
    const boundAv = String(m.cardAvatar ?? '').trim();
    if (scope === 'available' && curAv) {
      if (boundAv && boundAv !== curAv) return false;
    } else if (scope === 'card-only') {
      if (!curAv || boundAv !== curAv) return false;
    } else if (scope === 'global-only') {
      if (boundAv) return false;
    }
    return true;
  });

  if (!q) return scoped;
  return rankHybridDocuments(
    scoped.map((m, i) => ({
      item: m,
      titleText: `${m.title} ${m.group ?? ''} ${m.cardName ?? ''}`,
      bodyText: m.content ?? '',
      recencyOrder: scoped.length - i,
      boost: m.pinned ? 0.8 : 0,
    })),
    q,
  ).map((h) => h.item);
}

export function sortQuotes(quotes: readonly QuoteMarkItem[]): QuoteMarkItem[] {
  return [...quotes].sort(
    (a, b) =>
      Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
      String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')),
  );
}

export function filterQuotes(
  quotes: readonly QuoteMarkItem[],
  opts: {
    query?: string;
    charName?: string;
  },
): QuoteMarkItem[] {
  const q = String(opts.query ?? '').trim();
  const wantChar = String(opts.charName ?? '').trim();
  const scoped = sortQuotes(quotes).filter((item) => {
    if (wantChar && wantChar !== 'all' && item.charName !== wantChar) return false;
    return true;
  });
  if (!q) return scoped;
  return rankHybridDocuments(
    scoped.map((item, i) => ({
      item,
      titleText: `${item.charName} ${item.note ?? ''}`,
      bodyText: item.text,
      recencyOrder: scoped.length - i,
      boost: item.pinned ? 0.8 : 0,
    })),
    q,
  ).map((h) => h.item);
}

export function serializeNotebookBundle(
  memos: readonly MemoItem[],
  quotes: readonly QuoteMarkItem[],
): string {
  const bundle: NotebookExportBundle = {
    format: 'starport-notebook',
    version: 1,
    exportedAt: new Date().toISOString(),
    memos: sortMemos(memos),
    quotes: sortQuotes(quotes),
  };
  return JSON.stringify(bundle, null, 2);
}

export function parseNotebookBundle(rawJson: string): {
  memos: MemoItem[];
  quotes: QuoteMarkItem[];
} {
  const parsed = JSON.parse(rawJson) as Record<string, unknown> | null;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('文件格式无效');
  }
  if (
    parsed.format !== 'starport-notebook' &&
    !Array.isArray(parsed.memos) &&
    !Array.isArray(parsed.quotes)
  ) {
    throw new Error('不是有效的星港手账备份文件');
  }

  const now = new Date().toISOString();
  const memos: MemoItem[] = [];
  for (const raw of Array.isArray(parsed.memos) ? parsed.memos : []) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    const content = String(r.content ?? '').trim();
    const rawTitle = String(r.title ?? '').trim();
    if (!content && !rawTitle) continue;
    const id = String(r.id ?? '').trim() || `memo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = typeof r.createdAt === 'string' && r.createdAt ? r.createdAt : now;
    const updatedAt = typeof r.updatedAt === 'string' && r.updatedAt ? r.updatedAt : createdAt;
    memos.push({
      id,
      title: deriveMemoTitle(rawTitle, content),
      content,
      group: normalizeMemoGroup(typeof r.group === 'string' ? r.group : undefined),
      ...(typeof r.cardAvatar === 'string' && r.cardAvatar.trim() ? { cardAvatar: r.cardAvatar.trim() } : {}),
      ...(typeof r.cardName === 'string' && r.cardName.trim() ? { cardName: r.cardName.trim() } : {}),
      ...(r.pinned ? { pinned: true } : {}),
      createdAt,
      updatedAt,
    });
  }

  const quotes: QuoteMarkItem[] = [];
  for (const raw of Array.isArray(parsed.quotes) ? parsed.quotes : []) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    const text = String(r.text ?? '').trim();
    if (!text) continue;
    const id = String(r.id ?? '').trim() || `qt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = typeof r.createdAt === 'string' && r.createdAt ? r.createdAt : now;
    const updatedAt = typeof r.updatedAt === 'string' && r.updatedAt ? r.updatedAt : createdAt;
    const floorNum = Number(r.floor);
    quotes.push({
      id,
      text,
      ...(typeof r.note === 'string' && r.note.trim() ? { note: r.note.trim() } : {}),
      charName: String(r.charName ?? '').trim() || '未知角色',
      ...(typeof r.charAvatar === 'string' && r.charAvatar.trim() ? { charAvatar: r.charAvatar.trim() } : {}),
      ...(typeof r.groupId === 'string' && r.groupId.trim() ? { groupId: r.groupId.trim() } : {}),
      ...(typeof r.chatId === 'string' && r.chatId.trim() ? { chatId: r.chatId.trim() } : {}),
      floor: Number.isFinite(floorNum) && floorNum >= 0 ? Math.floor(floorNum) : 0,
      ...(r.isUser ? { isUser: true } : {}),
      ...(r.pinned ? { pinned: true } : {}),
      createdAt,
      updatedAt,
    });
  }

  return { memos, quotes };
}
