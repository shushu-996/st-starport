import { characterByAvatar, characterIndex } from '../st/characterIndex';
/**
 * 三栏外壳：左栏的「最近聊天」。数据来自酒馆首页用的同一个接口 /api/chats/recent，
 * 置顶状态和酒馆首页共用 accountStorage 里的 pinnedChats，键和值的写法和酒馆的 PinnedChatsManager 一样。
 * 酒馆首页在页面加载时把它缓存一次，所以在这里改了置顶、不刷新就去酒馆首页再改，会盖掉这里的改动。
 */
import { shellActive } from '../ui/views';
import { signal } from '@preact/signals';
import { canSwitchChat, confirmText, ctx, currentCharacter, openGroup, stModule, toast, watchChatTasks, type Any, type ChatTask } from '../st/st';
import { currentChatOwnerTarget, getChatAlias } from '../tools/chatNotes';

export interface RecentChat {
  key: string;
  avatar: string;
  group: string;
  fileName: string;
  /** chat id = file name without .jsonl */
  chatId: string;
  name: string;
  thumb: string;
  preview: string;
  time: number;
  pinned: boolean;
  messages: number;
}

export const recentChats = signal<RecentChat[]>([]);
export const recentLoading = signal(false);
const tasks = signal<readonly ChatTask[]>([]);

export function recentTask(r: RecentChat): ChatTask | undefined {
  if (r.group) return;
  return tasks.value.find(t => t.avatar === r.avatar && t.chatId === r.chatId);
}

function pinnedState(): Record<string, Any> {
  try {
    const raw = ctx().accountStorage?.getItem('pinnedChats');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function pinKey(c: { group?: string; avatar?: string; file_name: string }): string {
  return `${c.group ? `group_${c.group}` : ''}${c.avatar ? `char_${c.avatar}` : ''}_${c.file_name}`;
}

/** 置顶 / 取消置顶，和酒馆首页的图钉按钮写同一份数据。改完就地重排，不用重新下载列表。 */
export function togglePinnedChat(r: RecentChat): void {
  const c = { group: r.group || undefined, avatar: r.avatar || undefined, file_name: r.fileName };
  const state = { ...pinnedState() };
  if (r.pinned) delete state[pinKey(c)];
  else state[pinKey(c)] = c;
  ctx().accountStorage.setItem('pinnedChats', JSON.stringify(state));
  const out = recentChats.value.map((x) => (x.key === r.key ? { ...x, pinned: !r.pinned } : x));
  out.sort(byPinThenTime);
  recentChats.value = out;
}

const byPinThenTime = (a: RecentChat, b: RecentChat) => Number(b.pinned) - Number(a.pinned) || b.time - a.time;

/** Strip markup so the preview is the actual last line of story text. */
export function cleanPreview(text: string): string {
  const t = String(text ?? '')
    .replace(/<(thinking|think|reasoning|status_[a-z_]*|UpdateVariable|StatusPlaceHolderImpl)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]{1,200}>/g, ' ')
    .replace(/^:::.*$/gm, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_#>`~|]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return t.length > 120 ? `${t.slice(0, 120)}…` : t;
}

export function parseTime(v: unknown): number {
  if (typeof v === 'number') return v;
  const s = String(v ?? '');
  const n = Date.parse(s);
  if (!Number.isNaN(n)) return n;
  // ST's humanized format: "2025-12-8 @23h 24m 28s 574ms"
  const m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})\s*@\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] ?? 0)).getTime();
  return 0;
}

let lastRawRecentItems: Any[] | null = null;
let pendingCatalogHydration = false;
let pendingCatalogTimer: ReturnType<typeof setInterval> | undefined;
let pendingCatalogDeadline = 0;

export interface BuildRecentChatsDeps {
  characters?: Any[];
  groups?: Any[];
  pins?: Record<string, Any>;
  getThumbnailUrl?: (type: string, file: string) => string;
}

export function buildRecentChatsFromRaw(raw: Any[], deps?: BuildRecentChatsDeps): RecentChat[] {
  const c = deps ? null : ctx();
  const characters = deps?.characters ?? c?.characters ?? [];
  const groups = deps?.groups ?? c?.groups ?? [];
  const pins = deps?.pins ?? pinnedState();
  const getThumb = deps?.getThumbnailUrl ?? ((type: string, file: string) => c?.getThumbnailUrl?.(type, file) ?? '');

  const out: RecentChat[] = [];
  if (!Array.isArray(raw) || !raw.length) return out;
  const byGroup = new Map<string, Any>(groups.map((g: Any) => [g.id, g]));
  const source = c ?? { characters };
  const byAvatar = new Map<string, Any | undefined>();
  for (const r of Array.isArray(raw) ? raw : []) {
    if (r.avatar && !byAvatar.has(r.avatar)) byAvatar.set(r.avatar, characterByAvatar(source, r.avatar, false));
    const character = r.avatar ? byAvatar.get(r.avatar) : null;
    const group = r.group ? byGroup.get(r.group) : null;
    if (!character && !group) continue;
    const fileName = String(r.file_name ?? '');
    out.push({
      key: pinKey(r),
      avatar: r.avatar ?? '',
      group: r.group ?? '',
      fileName,
      chatId: fileName.replace(/\.jsonl$/, ''),
      name: character?.name ?? group?.name ?? '',
      thumb: character ? getThumb('avatar', character.avatar) : 'img/five.png',
      preview: cleanPreview(r.mes ?? ''),
      time: parseTime(r.last_mes),
      pinned: pinKey(r) in pins,
      messages: Number(r.chat_items ?? 0),
    });
  }
  out.sort(byPinThenTime);
  return out;
}

function stopPendingCatalogPoll(): void {
  if (pendingCatalogTimer !== undefined) {
    clearInterval(pendingCatalogTimer);
    pendingCatalogTimer = undefined;
  }
}

function startPendingCatalogPoll(): void {
  if (pendingCatalogTimer !== undefined) return;
  pendingCatalogDeadline = Date.now() + 8000;
  pendingCatalogTimer = setInterval(() => {
    const c = ctx();
    const catalogCount = (c.characters?.length ?? 0) + (c.groups?.length ?? 0);
    if (catalogCount > 0) {
      rehydrateRecentChatsIfReady();
      return;
    }
    if (Date.now() >= pendingCatalogDeadline) {
      pendingCatalogHydration = false;
      stopPendingCatalogPoll();
      recentLoading.value = false;
    }
  }, 220);
}

/**
 * 刚进酒馆时 `/api/chats/recent` 往往比 `ctx().characters` 更早返回；
 * 若角色表尚未到齐，先保留原始响应并维持「读取中…」，待角色表就绪后零请求瞬间回填。
 */
export function rehydrateRecentChatsIfReady(): boolean {
  const c = ctx();
  const catalogCount = (c.characters?.length ?? 0) + (c.groups?.length ?? 0);
  if (catalogCount <= 0) return false;
  if (lastRawRecentItems && (pendingCatalogHydration || recentChats.value.length === 0)) {
    pendingCatalogHydration = false;
    stopPendingCatalogPoll();
    recentChats.value = buildRecentChatsFromRaw(lastRawRecentItems);
    recentLoading.value = false;
    return recentChats.value.length > 0;
  }
  return false;
}

let recentVisible = false;
let dirty = true;
let revision = 0;
export function setRecentVisible(show: boolean) {
  recentVisible = show;
  if (!show) { clearTimeout(timer); return; }
  if (dirty || (!recentChats.peek().length && !recentLoading.peek())) refreshRecentSoon(0);
}

export async function loadRecentChats(): Promise<void> {
  const request = ++revision;
  dirty = false;
  const c = ctx();
  recentLoading.value = true;
  let deferredToCatalog = false;
  try {
    const pins = pinnedState();
    const res = await fetch('/api/chats/recent', {
      method: 'POST',
      headers: c.getRequestHeaders(),
      body: JSON.stringify({ max: 200, pinned: Object.values(pins) }),
      cache: 'no-cache',
    });
    if (!res.ok) throw new Error(String(res.status));
    const data: Any[] = await res.json();
    if (request !== revision || !shellActive.peek()) return;
    lastRawRecentItems = Array.isArray(data) ? data : [];
    const catalogCount = (c.characters?.length ?? 0) + (c.groups?.length ?? 0);
    const out = buildRecentChatsFromRaw(lastRawRecentItems, {
      characters: c.characters ?? [],
      groups: c.groups ?? [],
      pins,
      getThumbnailUrl: (type, file) => c.getThumbnailUrl(type, file),
    });
    if (lastRawRecentItems.length > 0 && out.length === 0 && catalogCount === 0) {
      pendingCatalogHydration = true;
      deferredToCatalog = true;
      startPendingCatalogPoll();
      return;
    }
    pendingCatalogHydration = false;
    stopPendingCatalogPoll();
    recentChats.value = out;
  } catch (e) {
    console.warn('[StarMap] loading recent chats failed', e);
  } finally {
    if (request === revision && !deferredToCatalog) recentLoading.value = false;
  }
}

/** Which chat is open: chat id + whose it is. Read once per list render. */
export function currentChatKey(): { id: string; group: string; avatar: string } {
  const c = ctx();
  return { id: String(c.getCurrentChatId?.() ?? ''), group: String(c.groupId ?? ''), avatar: String(currentCharacter()?.avatar ?? '') };
}

export function isCurrentChat(r: RecentChat, cur = currentChatKey()): boolean {
  if (!cur.id || cur.id !== r.chatId) return false;
  if (r.group) return cur.group === r.group;
  return cur.avatar === r.avatar;
}

/**
 * 发消息 / 收到回复 / 删消息后，只改当前聊天这一行（预览、时间、条数），挪到最上面；
 * 不再每条消息都把整个列表从服务器拉一遍。列表里没有这个聊天（刚建的）才重新拉。
 */
function patchCurrentRow(): void {
  const cur = currentChatKey();
  const list = recentChats.value;
  const i = list.findIndex((r) => isCurrentChat(r, cur));
  if (i < 0) { refreshRecentSoon(1500); return; }
  const chat: Any[] = ctx().chat ?? [];
  let last: Any;
  for (let n = chat.length - 1; n >= 0; n--) {
    if (chat[n] && !chat[n].is_system) { last = chat[n]; break; }
  }
  const row: RecentChat = { ...list[i], preview: cleanPreview(last?.mes ?? ''), time: Date.now(), messages: chat.length };
  const rest = list.filter((_, j) => j !== i);
  const out = [row, ...rest];
  out.sort(byPinThenTime);
  recentChats.value = out;
}

export async function openRecentChat(r: RecentChat): Promise<void> {
  const c = ctx();
  try {
    if (r.group) {
      await openGroup(r.group, r.chatId);
      return;
    }
    const idx = characterIndex(c, r.avatar);
    if (idx < 0) throw new Error('角色不存在');
    if (!canSwitchChat('single')) return;
    const task = recentTask(r);
    if (isCurrentChat(r) && task && task.state !== 'failed' && !c.streamingProcessor && !c.chat.some((m: Any) => m.extra?.astraGeneration === task.id)) {
      await c.reloadCurrentChat();
      return;
    }
    // Astra 可直接打开目标存档，避免短暂打开同一角色的其他未读回复。
    if (c.groupId || String(c.characterId) !== String(idx)) await c.selectCharacterById(idx, { astraChatId: r.chatId });
    // 酒馆没换到这张卡（正在存档等）：不能接着开这段聊天，不然会在原来那张卡下面新建一个同名的空存档
    if (String(ctx().characterId) !== String(idx)) return;
    if (String(ctx().getCurrentChatId?.() ?? '') !== r.chatId) await ctx().openCharacterChat(r.chatId);
  } catch (e) {
    console.error('[StarMap] open chat failed', e);
    toast('error', `没能打开「${r.name}」的这段聊天。请刷新页面再试一次。`);
  }
}

/**
 * 从「最近聊过」里删掉一个存档（聊天记录文件）。用酒馆自己的删除方法；删的是正在聊的这个时，
 * 酒馆会换到这张卡最近的另一个存档。先确认，删了不能恢复（和酒馆存档页里删除一样）。
 */
export async function deleteRecentChat(r: RecentChat): Promise<void> {
  const save = prettyChatName(r.chatId, r.name);
  const ok = await confirmText(`删除「${r.name}」的存档「${save}」？`, '这个存档里的聊天记录会被删掉，不能恢复。', '删除');
  if (!ok) return;
  const c = ctx();
  const wasCurrent = isCurrentChat(r);
  try {
    // 删正在聊的这个：先把酒馆还没到点的自动保存做掉（也就取消了它）。不然删除途中它到点了，
    // 会把这个存档的内容写进酒馆刚换上的另一个存档，那个存档原来的内容就没了
    if (wasCurrent) await c.saveChat?.();
    if (r.group) {
      const gc = await stModule('/scripts/group-chats.js');
      await gc?.deleteGroupChatByName?.(r.group, r.chatId);
    } else {
      const idx = characterIndex(c, r.avatar);
      const script = await stModule('/script.js');
      if (idx < 0 || !script?.deleteCharacterChatByName) throw new Error('找不到这张卡');
      await script.deleteCharacterChatByName(idx, r.chatId);
    }
    // 删的是正在聊的这个：载入酒馆换好的那个存档（不然屏幕上还是旧内容，下次自动保存会写进别的存档）
    if (wasCurrent) await ctx().reloadCurrentChat?.();
    recentChats.value = recentChats.value.filter((x) => x.key !== r.key);
    refreshRecentSoon(600);
    toast('success', `已删除存档「${save}」。`);
  } catch (e) {
    toast('error', `没能删除存档「${save}」。请刷新页面再试一次。（${String((e as Error)?.message ?? e)}）`);
  }
}

/** Group label for the list: 置顶 / 今天 / 昨天 / 7 天内 / 30 天内 / 更早 */
export function timeGroup(r: RecentChat, now = Date.now()): string {
  if (r.pinned) return '置顶';
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const t0 = startOfToday.getTime();
  if (r.time >= t0) return '今天';
  if (r.time >= t0 - 86400000) return '昨天';
  if (r.time >= t0 - 6 * 86400000) return '7 天内';
  if (r.time >= t0 - 29 * 86400000) return '30 天内';
  return '更早';
}

export function shortTime(t: number, now = Date.now()): string {
  if (!t) return '';
  const d = new Date(t);
  const today = new Date(now);
  const p = (n: number) => String(n).padStart(2, '0');
  if (d.toDateString() === today.toDateString()) return `${p(d.getHours())}:${p(d.getMinutes())}`;
  if (d.getFullYear() === today.getFullYear()) return `${d.getMonth() + 1}/${d.getDate()}`;
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

/** Human-friendly save name: drop a leading "角色名 - " and tidy ST's timestamp format. */
export function prettyChatName(chatId: string, charName?: string): string {
  let s = chatId;
  if (charName && s.startsWith(`${charName} - `)) s = s.slice(charName.length + 3);
  const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})\s*@\s*(\d{1,2})h\s*(\d{1,2})m/);
  if (m) {
    const p = (n: string) => n.padStart(2, '0');
    return `${m[1]}-${p(m[2])}-${p(m[3])} ${p(m[4])}:${p(m[5])}`;
  }
  return s;
}

/** 顶栏里用的短名字：优先展示玩家设置的中文备注别名；未设置备注时今年的存档不写年份（「11-06 02:45」）。 */
export function shortSaveName(
  chatId: string,
  charName?: string,
  opts?: { avatar?: string; group?: string; includeAlias?: boolean },
): string {
  if (opts?.includeAlias !== false) {
    const target = opts?.avatar || opts?.group
      ? { avatar: opts.avatar, group: opts.group, chatId }
      : currentChatOwnerTarget(chatId);
    const alias = getChatAlias(target);
    if (alias) return alias;
  }
  const s = prettyChatName(chatId, charName);
  const y = `${new Date().getFullYear()}-`;
  return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(s) && s.startsWith(y) ? s.slice(y.length) : s;
}

let timer: ReturnType<typeof setTimeout> | undefined;
export function refreshRecentSoon(delay = 1200): void {
  clearTimeout(timer);
  dirty = true;
  if (!shellActive.peek() || !recentVisible) return;
  timer = setTimeout(() => { void loadRecentChats(); }, delay);
}

export function installRecentWatch(): void {
  const c = ctx();
  const es = c.eventSource;
  const et = c.eventTypes;
  void watchChatTasks(next => {
    const previous = tasks.value;
    tasks.value = next;
    // 其他设备和关页后的保存都没有本页的 MESSAGE_RECEIVED。
    if (next.some(t => !previous.some(old => old.id === t.id && old.state === t.state)) ||
        previous.some(t => t.state === 'running' && !next.some(item => item.id === t.id))) {
      refreshRecentSoon(100);
    }
  });
  // 角色列表在插件挂载后才异步拉完；之前先到的 /api/chats/recent 原件缓存在 lastRawRecentItems 里，角色一到立刻原地回填
  let lastStartup = { at: 0, chars: -1 };
  const startupLoad = () => {
    if (!shellActive.peek()) return;
    if (rehydrateRecentChatsIfReady()) return;
    const chars = (ctx().characters?.length ?? 0) + (ctx().groups?.length ?? 0);
    if (Date.now() - lastStartup.at < 5000 && chars === lastStartup.chars && recentChats.value.length > 0) return;
    lastStartup = { at: Date.now(), chars };
    refreshRecentSoon(300);
  };
  for (const ev of [et.APP_READY, et.CHARACTER_PAGE_LOADED, et.GROUP_UPDATED]) {
    if (ev) es.on(ev, startupLoad);
  }
  let patchTimer: ReturnType<typeof setTimeout> | undefined;
  if (et.CHAT_CHANGED) {
    es.on(et.CHAT_CHANGED, () => {
      clearTimeout(patchTimer);
      if (!shellActive.peek()) return;
      if (rehydrateRecentChatsIfReady()) return;
      if (!recentChats.value.length && !recentLoading.value) refreshRecentSoon(250);
    });
  }
  // 打开一个聊天不会改变列表内容（当前高亮由界面自己算），所以列表已有内容时换聊天不再重新下载；新建、删除、改名才拉
  for (const ev of [et.CHAT_CREATED, et.CHAT_RENAMED, et.CHAT_DELETED, et.GROUP_CHAT_DELETED, et.CHARACTER_RENAMED, et.CHARACTER_DELETED]) {
    if (ev) es.on(ev, () => refreshRecentSoon(300));
  }
  shellActive.subscribe(on => {
    if (on) refreshRecentSoon(250);
    else {
      ++revision;
      dirty = true;
      recentLoading.value = false;
      pendingCatalogHydration = false;
      lastRawRecentItems = null;
      clearTimeout(timer);
      clearTimeout(patchTimer);
      stopPendingCatalogPoll();
    }
  });
  for (const ev of [et.MESSAGE_RECEIVED, et.MESSAGE_SENT, et.MESSAGE_DELETED, et.MESSAGE_SWIPED, et.MESSAGE_EDITED]) {
    if (ev) es.on(ev, () => {
      if (!shellActive.peek()) return;
      clearTimeout(patchTimer);
      if (!recentChats.peek().length && !recentVisible) { dirty = true; return; }
      const { id, avatar, group } = currentChatKey();
      patchTimer = setTimeout(() => {
        const now = currentChatKey();
        if (id === now.id && avatar === now.avatar && group === now.group) patchCurrentRow();
      }, 300);
    });
  }
}
