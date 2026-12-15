import { signal } from '@preact/signals';
import { countChatLines, readChatFloors, type ScanCard, type ChatCounts } from '../../core/cardChatStats';
import { parseTime, recentChats } from '../../shell/recent';
import { ctx, currentCharacter } from '../../st/st';

const KEY = 'stn-card-floors-v1';
type Saved = { total: number; lastChat: number; chatSize?: number; dirty?: boolean };
type Store = Pick<Storage, 'getItem' | 'setItem'>;
type Chat = { id: string; floors: number; time: number; counts?: ChatCounts };

async function post(path: string, body: object, signal?: AbortSignal): Promise<unknown> {
  const ac = new AbortController();
  const abort = () => ac.abort();
  if (signal?.aborted) throw Error('已关闭');
  signal?.addEventListener('abort', abort);
  const timer = setTimeout(abort, 90000);
  try {
    const res = await fetch(path, {
      method: 'POST', headers: ctx().getRequestHeaders(), cache: 'no-cache',
      body: JSON.stringify(body), signal: ac.signal,
    });
    if (!res.ok) throw Error(String(res.status));
    return await res.json();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

async function readLines(card: ScanCard, id: string, signal?: AbortSignal) {
  const raw = await post('/api/chats/get', {
    avatar_url: card.avatar, ch_name: card.name, file_name: id, allow_not_found: true,
  }, signal);
  return countChatLines(raw, parseTime);
}

export async function loadCardChats(card: ScanCard): Promise<Chat[]> {
  const raw = await post('/api/characters/chats', { avatar_url: card.avatar, ch_name: card.name });
  const chats: Chat[] = [];
  for (const { id, floors, last } of readChatFloors(raw, card)) {
    // 只有宿主没给 chat_items 才读该存档，不能把未知楼数记成零。
    const counts = floors === null ? await readLines(card, id) : undefined;
    chats.push({ id, floors: floors ?? counts!.total, time: parseTime(last), counts });
  }
  return chats.sort((a, b) => b.time - a.time);
}

/** 只为正在查看的卡逐档核算，读完一档立即丢弃正文。 */
export async function readConversationCounts(card: ScanCard, chats: Chat[], signal: AbortSignal, progress: (done: number) => void) {
  const result: ChatCounts = { sent: 0, replies: 0, total: 0, first: null };
  for (const [i, chat] of chats.entries()) {
    if (signal.aborted) throw Error('已关闭');
    if (chat.floors) {
      const part = chat.counts ?? await readLines(card, chat.id, signal);
      if (part.total !== chat.floors) throw Error('存档已变化');
      result.sent += part.sent;
      result.replies += part.replies;
      result.total += part.total;
      if (part.first && (!result.first || part.first < result.first)) result.first = part.first;
    }
    progress(i + 1);
  }
  return result;
}

/** 总榜和明细共用同一份结果。离开总表后任务仍可继续，最多两张卡并行。 */
export class CardScan {
  readonly revision = signal(0);
  readonly failed = new Set<string>();
  private saved = new Map<string, Saved>();
  private inflight = new Map<string, Promise<Chat[]>>();
  private queue: ScanCard[] = [];
  private changedDuringRead = new Set<string>();
  private full = false;
  private timer?: ReturnType<typeof setTimeout>;
  private saveTimer?: ReturnType<typeof setTimeout>;
  private workers = 0;
  running = false;
  done = 0;
  size = 0;

  constructor(private store?: Store, private valid = () => true, private load = loadCardChats) {
    try {
      const saved = JSON.parse(store?.getItem(KEY) || '[]');
      if (Array.isArray(saved)) for (const row of saved) {
        if (typeof row?.[0] === 'string' && Number.isSafeInteger(row[1]?.total) && row[1].total >= 0) this.saved.set(row[0], row[1]);
      }
    } catch { /* 缓存不可用时仍可扫描 */ }
  }

  get paused() { return !this.running && this.queue.length > 0; }

  previous(avatar: string) { return this.saved.get(avatar)?.total; }

  /** 同一张卡连续收发消息只标一次。扫描过程中又变动时，旧请求不能清除更新标记。 */
  markChanged(avatar: string) {
    if (this.inflight.has(avatar)) this.changedDuringRead.add(avatar);
    const old = this.saved.get(avatar);
    if (!old || old.dirty) return;
    old.dirty = true;
    this.publish();
    this.saveTimer ??= setTimeout(() => this.save(), 1000);
  }

  total(card: ScanCard) {
    const old = this.saved.get(card.avatar);
    if (old && !old.dirty && old.lastChat === card.lastChat && old.chatSize === card.chatSize) return old.total;
    return undefined;
  }

  private publish(immediate = false) {
    if (immediate) {
      clearTimeout(this.timer);
      this.timer = undefined;
      this.revision.value++;
    } else {
      this.timer ??= setTimeout(() => this.publish(true), 200);
    }
  }

  private save() {
    clearTimeout(this.saveTimer);
    this.saveTimer = undefined;
    if (!this.valid()) return;
    try { this.store?.setItem(KEY, JSON.stringify([...this.saved])); } catch { /* 本次会话保留 */ }
  }

  inspect(card: ScanCard) {
    const { avatar, lastChat, chatSize } = card;
    const pending = this.inflight.get(avatar);
    if (pending) return pending;
    const request = this.load(card).then(chats => {
      if (!this.valid()) throw Error('账号已变化');
      const total = chats.reduce((sum, chat) => sum + chat.floors, 0);
      const dirty = this.changedDuringRead.has(avatar);
      this.saved.set(avatar, { total, lastChat, chatSize, dirty: dirty || undefined });
      this.failed.delete(avatar);
      return chats;
    }).catch(error => {
      this.failed.add(avatar);
      const old = this.saved.get(avatar);
      if (old) old.dirty = true;
      throw error;
    }).finally(() => {
      this.changedDuringRead.delete(avatar);
      this.inflight.delete(avatar);
      this.publish(!this.running);
      if (!this.running) this.save();
      else this.saveTimer ??= setTimeout(() => this.save(), 3000);
    });
    this.inflight.set(avatar, request);
    return request;
  }

  start(cards: ScanCard[], mode: 'quick' | 'full' = 'quick') {
    if (this.running || this.workers || this.paused || !this.valid()) return;
    this.full = mode === 'full';
    const pending = this.full ? cards : cards.filter(card => this.total(card) === undefined);
    this.queue = pending.map(({ avatar, name, chatSize, lastChat }) => ({ avatar, name, chatSize, lastChat })).reverse();
    this.done = 0;
    this.size = this.queue.length;
    this.resume();
  }

  pause() {
    this.running = false;
    this.publish(true);
    this.save();
  }

  resume() {
    if (!this.queue.length || this.running || !this.valid()) return;
    this.running = true;
    this.publish(true);
    while (this.workers < 2 && this.queue.length) void this.work();
  }

  private async work() {
    this.workers++;
    try {
      while (this.running && this.queue.length && this.valid()) {
        const card = this.queue.pop()!;
        // 排队期间点开了单卡明细，已经更新的卡不用再读。
        try { if (this.full || this.total(card) === undefined) await this.inspect(card); } catch { /* 单卡失败不影响其余角色 */ }
        this.done++;
        this.publish();
      }
    } finally {
      if (--this.workers === 0) this.pause();
    }
  }
}

let session: { store?: Store; handle?: string; scan: CardScan } | undefined;

export function currentCardScan() {
  const { accountStorage: store, currentUser } = ctx();
  const handle = currentUser?.handle;
  if (!session || session.store !== store || session.handle !== handle) {
    session?.scan.pause();
    const valid = () => ctx().accountStorage === store && ctx().currentUser?.handle === handle;
    session = { store, handle, scan: new CardScan(store, valid) };
  }
  return session.scan;
}

/** 即使排行榜未打开也能记录本轮变动。仅切换存档、翻页、打开群聊不触发。 */
export function installCardScanWatch() {
  const { eventSource, eventTypes: et } = ctx();
  const mark = (avatar?: string) => { if (avatar) currentCardScan().markChanged(avatar); };
  const active = () => mark(currentCharacter()?.avatar);
  for (const ev of new Set([et.MESSAGE_SENT, et.MESSAGE_RECEIVED, et.MESSAGE_DELETED, et.CHAT_CREATED, et.CHAT_IMPORTED])) {
    if (ev) eventSource.on(ev, active);
  }
  if (et.CHAT_DELETED) eventSource.on(et.CHAT_DELETED, (value: unknown) => {
    // 从「最近聊过」可以删除另一张卡的存档。原生事件只传文件名，先匹配删除前的列表。
    const id = typeof value === 'string' ? value.replace(/\.jsonl$/i, '') : '';
    const owners = id ? recentChats.peek().filter(r => !r.group && r.chatId === id) : [];
    if (owners.length) for (const owner of owners) mark(owner.avatar);
    else active();
  });
  if (et.CHARACTER_DELETED) eventSource.on(et.CHARACTER_DELETED, (data: { character?: { avatar?: string } }) => mark(data?.character?.avatar));
  if (et.CHARACTER_RENAMED) eventSource.on(et.CHARACTER_RENAMED, (from: string, to: string) => { mark(from); mark(to); });
}
