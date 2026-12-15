import { extractClassicSummaryText, type RawClassicFloorInput } from '../../core/starmem';

type Message = { mes?: string; is_user?: boolean };
type Page = { startIndex: number; totalCount: number; messages: Message[]; hasMoreBefore: boolean };
type ChatApi = {
  windowInfo(): Promise<{ windowStartIndex: number; windowLength: number; totalCount: number }>;
  handle(): { history: {
    tail(opts: { limit: number }): Promise<Page>;
    before(page: Page, opts: { limit: number }): Promise<Page>;
  } };
};

/** 老版 TRT 可能只提供尾窗。只补齐未加载的前缀，绝不把磁盘副本写回聊天或覆盖当前 Swipe。 */
export async function readClassicHistory(chat: Message[], api?: ChatApi): Promise<Message[]> {
  if (!api?.windowInfo || !chat.length) return chat;
  const info = await api.windowInfo();
  const offset = info.windowStartIndex;
  const first = chat.findIndex(m => Boolean(m?.mes?.trim()));
  // 完整历史一般直接可用。也兼容前面整片为空占位、楼号仍是绝对索引的情况。
  if (offset === 0 && first >= 0 && first < 2 && info.totalCount === chat.length) return chat;
  if (!Number.isSafeInteger(offset) || offset < 0 || info.windowLength !== chat.length ||
      info.totalCount !== chat.length + offset || first < 0) throw new Error('历史窗口已变化');
  const missing = offset || first;
  const history = api.handle().history;
  const opts = { limit: 128 };
  let page = await history.tail(opts);
  let end = info.totalCount;
  const prefix: Message[] = [];
  const anchor = chat[first]!;
  while (true) {
    if (page.totalCount !== info.totalCount || !Number.isSafeInteger(page.startIndex) ||
        page.startIndex < 0 || !page.messages.length || page.startIndex + page.messages.length !== end) {
      throw new Error('聊天分页不连续');
    }
    const match = page.messages[offset + first - page.startIndex];
    if (offset + first >= page.startIndex && offset + first < end &&
        (!match || match.mes !== anchor.mes || Boolean(match.is_user) !== Boolean(anchor.is_user))) {
      throw new Error('聊天内容已变化');
    }
    for (let i = 0; i < page.messages.length && page.startIndex + i < missing; i++) {
      prefix[page.startIndex + i] = page.messages[i]!;
    }
    end = page.startIndex;
    if (!end) break;
    if (!page.hasMoreBefore) throw new Error('历史前段不完整');
    page = await history.before(page, opts);
  }
  return prefix.concat(offset ? chat : chat.slice(missing));
}

export function classicCoverage(floors: readonly RawClassicFloorInput[], tag: string) {
  let count = 0;
  let first: number | undefined;
  let last: number | undefined;
  const missing: number[] = [];
  const empty: number[] = [];
  const skipped: number[] = [];
  for (const f of floors) {
    if (f.isUser) continue;
    if (!f.rawMes.trim()) { empty.push(f.floor); continue; }
    if (f.isSystem || f.omitted) { skipped.push(f.floor); continue; }
    if (!extractClassicSummaryText(f.rawMes, tag)) { missing.push(f.floor); continue; }
    first ??= f.floor;
    last = f.floor;
    count++;
  }
  return { count, first, last, missing, empty, skipped };
}
