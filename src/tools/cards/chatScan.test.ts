import { afterEach, expect, it, vi } from 'vitest';
import { CardScan, currentCardScan, installCardScanWatch, loadCardChats, readConversationCounts } from './chatScan';

const host = vi.hoisted(() => ({
  active: null as { avatar: string } | null,
  events: new Map<string, (data?: unknown) => void>(),
  recent: [] as { avatar: string; chatId: string; group: string }[],
  store: { getItem: vi.fn(() => ''), setItem: vi.fn() },
}));
vi.mock('../../st/st', () => ({
  currentCharacter: () => host.active,
  ctx: () => ({
    getRequestHeaders: () => ({}), accountStorage: host.store,
    eventSource: { on: (ev: string, callback: () => void) => host.events.set(ev, callback) },
    eventTypes: { MESSAGE_SENT: 'sent', MESSAGE_RECEIVED: 'received', MESSAGE_DELETED: 'removed', CHAT_CREATED: 'created', CHAT_DELETED: 'deleted', CHAT_CHANGED: 'opened' },
  }),
}));
vi.mock('../../shell/recent', () => ({ parseTime: Number, recentChats: { peek: () => host.recent } }));
const cards = Array.from({ length: 87 }, (_, i) => ({ avatar: i + '.png', name: '同名', lastChat: i }));
const chat = (floors: number) => ({ id: 'a', floors, time: 1 });
afterEach(() => { vi.unstubAllGlobals(); });

it('单卡只有存档没有原生统计，159 楼直接回填，刷新后仍能排，存档变化则失效', async () => {
  let saved = '';
  const store = { getItem: () => saved, setItem: (_: string, value: string) => { saved = value; } };
  const fetch = vi.fn(async () => Response.json([{ file_name: '私人存档.jsonl', chat_items: 159, mes: '内容' }]));
  vi.stubGlobal('fetch', fetch);
  const scan = new CardScan(store);
  await Promise.all([scan.inspect(cards[0]), scan.inspect(cards[0])]);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledWith('/api/characters/chats', expect.anything());
  expect(scan.total(cards[0])).toBe(159);
  expect(new CardScan(store).total(cards[0])).toBe(159);
  expect(scan.total({ ...cards[0], lastChat: 50 })).toBeUndefined();
  expect(scan.total(cards[1])).toBeUndefined();
  expect(saved).not.toMatch(/私人存档|内容/);
});

it('跨分页扫描全部，最多并行两张，失败可单独重试，重扫可下调历史楼数', async () => {
  let busy = 0, max = 0, retry = false;
  const load = vi.fn(async ({ avatar }: { avatar: string }) => {
    max = Math.max(max, ++busy);
    await Promise.resolve();
    busy--;
    if (!retry && avatar === '2.png') throw Error('断线');
    return retry ? [chat(2)] : [chat(159), chat(99)];
  });
  const scan = new CardScan(undefined, undefined, load);
  scan.start(cards);
  scan.start(cards);
  scan.pause();
  await vi.waitFor(() => expect(scan.done).toBe(2));
  expect(scan.paused).toBe(true);
  scan.resume();
  await vi.waitFor(() => expect(scan.running).toBe(false));
  expect(scan.done).toBe(87);
  expect(load).toHaveBeenCalledTimes(87);
  expect(max).toBe(2);
  expect(scan.total(cards[86])).toBe(258);
  expect(scan.total(cards[2])).toBeUndefined();
  expect([...scan.failed]).toEqual(['2.png']);
  retry = true;
  scan.start(cards.filter(c => scan.failed.has(c.avatar)));
  await vi.waitFor(() => expect(scan.running).toBe(false));
  expect(scan.total(cards[2])).toBe(2);
  expect(scan.failed.size).toBe(0);
  await scan.inspect(cards[86]);
  expect(scan.total(cards[86])).toBe(2);
});

it('缺 chat_items 仅补读该档，明细复用计数；对话中途变化不冒充精确发言数', async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(Response.json([{file_name:'单独.jsonl'}, {file_name:'正常.jsonl',chat_items:1}]))
    .mockResolvedValueOnce(Response.json([{chat_metadata:{}},{is_user:true,mes:'x',send_date:300}]))
    .mockResolvedValueOnce(Response.json([{is_user:false,mes:'y'}]));
  vi.stubGlobal('fetch', fetch);
  const list = await loadCardChats(cards[0]);
  expect(list.map(c => c.floors)).toEqual([1, 1]);
  expect(fetch).toHaveBeenCalledTimes(2);
  const signal = new AbortController().signal;
  expect(await readConversationCounts(cards[0], list, signal, () => {})).toEqual({total:2,sent:1,replies:1,first:300});
  expect(fetch).toHaveBeenCalledTimes(3);
  fetch.mockResolvedValueOnce(Response.json([{mes:'y'}]));
  await expect(readConversationCounts(cards[0], [chat(8)], signal, () => {})).rejects.toThrow();
});

it('沿用 243 的两千张卡缓存，未变时零读取，新增、元数据和消息变更只重读五张', async () => {
  const all = Array.from({ length: 2000 }, (_, i) => ({ avatar: i + '.png', name: '同名', lastChat: i, chatSize: i * 2 }));
  let saved = JSON.stringify(all.slice(0, -1).map(c => [c.avatar, { lastChat: c.lastChat, chatSize: c.chatSize, total: 0 }]));
  const store = { getItem: () => saved, setItem: (_: string, v: string) => { saved = v; } };
  const load = vi.fn(async () => [chat(1)]);
  const scan = new CardScan(store, undefined, load);
  scan.start(all.slice(0, -1));
  expect(load).not.toHaveBeenCalled();
  all[1].chatSize++;
  all[2].lastChat++;
  scan.markChanged(all[3].avatar);
  scan.markChanged(all[3].avatar);
  scan.markChanged(all[4].avatar);
  scan.start(all);
  await vi.waitFor(() => expect(scan.running).toBe(false));
  expect(scan.size).toBe(5);
  expect(load).toHaveBeenCalledTimes(5);
  const reopened = new CardScan(store, undefined, load);
  reopened.start(all);
  expect(load).toHaveBeenCalledTimes(5);
  reopened.start(all, 'full');
  await vi.waitFor(() => expect(reopened.running).toBe(false));
  expect(load).toHaveBeenCalledTimes(2005);
});

it('在途请求不能吞掉新消息，失败保留旧值并允许下一次快速更新', async () => {
  const load = vi.fn(async () => [chat(159)]);
  const scan = new CardScan(undefined, undefined, load);
  const pending = scan.inspect(cards[0]);
  scan.markChanged(cards[0].avatar);
  await pending;
  expect(scan.previous(cards[0].avatar)).toBe(159);
  expect(scan.total(cards[0])).toBeUndefined();
  load.mockRejectedValueOnce(Error('断线'));
  scan.start(cards.slice(0, 1));
  await vi.waitFor(() => expect(scan.running).toBe(false));
  expect(scan.previous(cards[0].avatar)).toBe(159);
  expect(scan.total(cards[0])).toBeUndefined();
  load.mockResolvedValueOnce([chat(160)]);
  scan.start(cards.slice(0, 1));
  await vi.waitFor(() => expect(scan.running).toBe(false));
  expect(scan.total(cards[0])).toBe(160);
});

it('监听收发删楼、新建和跨卡删档，仅作标记，切换聊天和群聊消息不触发扫描', async () => {
  const fetch = vi.fn(async () => Response.json([{ file_name: '存档.jsonl', chat_items: 7 }]));
  vi.stubGlobal('fetch', fetch);
  installCardScanWatch();
  const scan = currentCardScan();
  const roster = cards.slice(0, 6);
  scan.start(roster);
  await vi.waitFor(() => expect(scan.running).toBe(false));
  fetch.mockClear();
  expect(host.events.has('opened')).toBe(false);
  host.active = null;
  host.events.get('sent')!();
  for (const [i, event] of ['sent', 'received', 'removed', 'created'].entries()) {
    host.active = cards[i];
    host.events.get(event)!();
    expect(scan.total(cards[i])).toBeUndefined();
  }
  host.active = cards[5];
  host.recent = [{ avatar: cards[4].avatar, chatId: '另一张', group: '' }];
  host.events.get('deleted')!('另一张.jsonl');
  expect(scan.total(cards[4])).toBeUndefined();
  expect(scan.total(cards[5])).toBe(7);
  expect(fetch).not.toHaveBeenCalled();
  scan.start(roster);
  await vi.waitFor(() => expect(scan.running).toBe(false));
  expect(fetch).toHaveBeenCalledTimes(5);
});
