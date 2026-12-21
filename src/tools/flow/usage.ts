import { shellActive } from '../../ui/views';
import { isBackgroundRequest } from './requestKind';
import { tuneThinking, thinkingResult, type ThinkingPlan } from '../../core/geminiThinking';
import { readingChat } from '../chatReading';
import { updateStatusText } from '../../look/paperMotion';
import { paperStats, paperProfile } from '../../look/paperLayout';
import { renderPaperFloor } from './paperFloor';
import { installPaperCompanion, pet } from '../../look/paperCompanion';
import { floorVisible, setFloorVisible, restoreFloorDisplay, installFloorDisplay, type FloorField } from './floorDisplay';
/**
 * 信息流 › 用量：记下每条回复的用量和用时，生成时显示星航状态栏和计时，写完在聊天里显示一行。
 *
 * 只是给人看的，不能拖慢酒馆：
 * - 用量从接口回复的副本里读（res.clone），不改请求和回复；只解析带 "usage" 的那几行。
 * - 写进消息是在 MESSAGE_RECEIVED 里（酒馆等它跑完才存档），所以不用为它多存一次聊天。
 * - 收到每一段字时只比一下长度；页面每秒改一次字，只在生成时。动效交由当前主题的 CSS 处理。
 */
import { effect, signal, untracked } from '@preact/signals';
import { lookShown } from '../../look/look';
import { getCompatStorage, readCompatUsage } from '../../core/legacyCompat';
import { estimateTokens } from '../../core/text';
import { floorStats, fmtDuration, fmtMoney, parseUsage, phaseOf, readSide, readTiming, readUsage, sideCost, splitClock, usageFrom, type FloorStat, type GenClock, type ReplyUsage } from '../../core/usage';
import { cacheBreak, type Price } from '../../core/costSplit';
import { captures, flowFocus, mainPromptAt } from './capture';
import { openView } from '../../ui/views';
import { completedCharCount, floorStatsValues, readingText } from '../../core/floorUsage';
import { USAGE_COPY as T } from '../../ui/copy';
import { ctx, loaded, saveSettings, settings, type Any } from '../../st/st';
import { slow } from '../../st/perf';

const GEN_URL = /\/api\/(backends\/chat-completions\/generate|plugins\/reply-keeper\/(generate|replay))/;
const SEEN_KEY = 'stn_usage_seen';
/** 收到新内容后多久没动静算「卡住」 */
const STALL_MS = 20_000;

/** 设置一改，信息流里的开关跟着重画 */
export const usageTick = signal(0);

// ---------------------------------------------------------------- 设置 ---

export const floorOn = () => floorVisible('number');
export const timestampsOn = () => floorVisible('timestamp');
export const timerOn = () => floorVisible('timer');
export const tokensOn = () => floorVisible('tokens');
export const costOn = (): boolean => settings().showCost !== false;

function setDisplay(key: FloorField, value: boolean) {
  setFloorVisible(key, value);
  if (paperStats.peek() || key === 'timer' || key === 'tokens') renderAll();
  usageTick.value++;
}

export function setFloorOn(v: boolean) { setDisplay('number', v); }
export function setTimestampsOn(v: boolean) { setDisplay('timestamp', v); }
export function setTimerOn(v: boolean) { setDisplay('timer', v); }
export function setTokensOn(v: boolean) { setDisplay('tokens', v); }
export function setCostOn(v: boolean): void { settings().showCost = v; saveSettings(); renderAll(); usageTick.value++; }
export const birdOn = (): boolean => settings().showBird !== false;
export function setBirdOn(v: boolean): void { settings().showBird = v; saveSettings(); paintRow(); usageTick.value++; }

// ------------------------------------------------------------ 正在生成 ---

interface Gen {
  clock: GenClock;
  gemini?: ThinkingPlan;
  headersMs?: number;
  /** 这一轮的正文请求已经认领了（后面的请求算插件在后台发的） */
  claimed: boolean;
  // 保留生成事件时间用于关联提示词，等待时间从正文请求发出起算。
  startedAt: number;
  preparing: boolean;
  requestFailed?: boolean;
  usage: Promise<ReplyUsage | null> | null;
  textLen: number;
  streamBody?: string;
  thinkLen: number;
  endAt: number | null;
  type: string;
  /** 开始时聊天有几楼：这之后出现的 AI 楼才是这一轮写的 */
  startLen: number;
  /** 玩家点了停止 */
  stopped: boolean;
  /** 发送那部分约多少钱（第一次估价时算；undefined = 还没算，null = 算不了） */
  send: number | null | undefined;
  /** 每个字大约几个 token */
  ratio: number;
  /** 上一条回复用的模型（不是 OpenRouter 时拿它查单价） */
  model: string;
  /** 结束后过了一会儿还没收到这一楼（出错了，或者别的插件让酒馆等很久）：星航状态栏那一行不再等它 */
  expired: boolean;
  /** 从什么时候起没看到酒馆的停止按钮（null = 看得到） */
  hiddenAt: number | null;
}
let cur: Gen | null = null;
let ticker: ReturnType<typeof setInterval> | null = null;

const seen = new Set<string>(loadSeen());
function loadSeen(): string[] {
  try { return JSON.parse(getCompatStorage(SEEN_KEY) || '[]'); } catch { return []; }
}
function remember(id: string): void {
  seen.add(id);
  try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen].slice(-400))); } catch { /* 无痕模式等 */ }
}

function lastAi(): number {
  const chat: Any[] = ctx().chat ?? [];
  for (let i = chat.length - 1; i >= 0; i--) if (!chat[i].is_user && !chat[i].is_system) return i;
  return -1;
}

/** 写进消息，也写进现在这个回复版本（换版本时跟着走）。 */
function setExtra(message: Any, key: string, value: unknown): void {
  message.extra ??= {};
  const sw = message.swipe_info?.[message.swipe_id ?? 0];
  if (sw) sw.extra ??= {};
  for (const target of [message.extra, sw?.extra]) {
    if (!target) continue;
    if (value === undefined) delete target[key];
    else target[key] = value;
  }
}

let usageActive = () => true;
let saveQueued: ReturnType<typeof setTimeout> | null = null;
function saveSoon(): void {
  if (saveQueued) return;
  const source = ctx().chat;
  saveQueued = setTimeout(() => {
    saveQueued = null;
    if (usageActive() && source === ctx().chat) void ctx().saveChat?.();
  }, 2000);
}

const blankUsage = (): ReplyUsage => ({ model: '', input: 0, cached: null, output: 0, reasoning: null, cost: null });

/**
 * 插件在后台发的请求：按插件记，算在最近一条回复上。改在原来那份记录上（信息流里「这一轮」拿的是同一份）。
 * plugin：插件文件夹（'' = 认不出）；ms：这次请求等了多久。
 */
function addSide(u: ReplyUsage, plugin: string, ms: number): void {
  const i = lastAi();
  if (i < 0) return;
  const m = ctx().chat[i];
  let own = readCompatUsage<ReplyUsage>(m.extra);
  if (!own) { own = readUsage(m.extra) ?? blankUsage(); setExtra(m, 'stn_usage', own); }
  const side = readSide(own.side);
  const s = side[plugin] ?? { count: 0, cost: null, input: 0, output: 0, ms: 0, model: '' };
  side[plugin] = {
    count: s.count + 1,
    cost: u.cost != null ? (s.cost ?? 0) + u.cost : s.cost,
    input: s.input + u.input,
    output: s.output + u.output,
    ms: s.ms + ms,
    model: u.model || s.model,
  };
  own.side = side;
  // 刷新后 extra 和这个回复版本里是两份：两份都换成这一份
  setExtra(m, 'stn_usage', own);
  renderOne(i);
  usageTick.value++;
  saveSoon();
}

/** 这次请求是哪个插件发的：看调用栈里的插件文件夹（/scripts/extensions/third-party/xxx/ 或酒馆自带的 /scripts/extensions/xxx/）。 */
function callerPlugin(): string {
  const stack = new Error().stack ?? '';
  for (const m of stack.matchAll(/\/scripts\/extensions\/(third-party\/[^/]+|[^/]+)\//g)) {
    // 跳过工具箱自己（包 fetch 的就是它）
    if (!/starmap/i.test(m[1])) return decodeURIComponent(m[1]);
  }
  return '';
}

/** 插件在界面上的名字（插件 manifest 的 display_name）。 */
export function pluginName(key: string): string {
  if (!key) return '';
  const short = key.replace('third-party/', '');
  try { return loaded.extensions?.getExtensionManifest?.(key)?.display_name || short; } catch { return short; }
}

/** 模型在 OpenRouter 的价格（每个 token 多少美元）。只有主接口是 OpenRouter、酒馆读过模型列表时才有。 */
export function priceFor(model: string): Price | null {
  if (!model) return null;
  const list: Any[] = loaded.openai?.model_list ?? [];
  const p = list.find((x) => x?.id === model)?.pricing;
  const n = (v: unknown) => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
  const prompt = n(p?.prompt), completion = n(p?.completion);
  if (prompt == null || completion == null) return null;
  return { prompt, completion, cacheRead: n(p?.input_cache_read) };
}

function readFrom(res: Response): Promise<ReplyUsage | null> {
  if (!res.ok || !res.body) return Promise.resolve(null);
  return res.clone().text().then((text) => {
    const found = parseUsage(text);
    if (!found) return null;
    if (found.id) {
      if (seen.has(found.id)) return null;
      remember(found.id);
    }
    return usageFrom(found);
  }).catch(() => null);
}

function beginReply(g: Gen, at: number): void {
  if (!g.preparing) return;
  g.preparing = false;
  g.clock.start = g.clock.lastAt = at;
  g.hiddenAt = null;
  // 召回期间宿主可能暂时隐藏停止按钮，正式发出时恢复计时。
  if (g.endAt != null) {
    g.endAt = null;
    g.expired = false;
    pet?.start(g);
    stopTicker();
    ticker = setInterval(paintRow, 1000);
  }
  paintRow();
}

function wrapFetch(active: () => boolean): void {
  const native = window.fetch;
  window.fetch = function (this: unknown, input: RequestInfo | URL, init?: RequestInit) {
    const p = native.call(this, input, init);
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input?.url ?? '';
    if (!GEN_URL.test(url) || !active()) return p;
    // 龙血数据库的召回与正文共用生成端点，内部标记只在本地 RequestInit 上。
    const internal = init && Reflect.get(init, Symbol.for('acu.internal-generation-fetch')) === true;
    const t0 = Date.now();
    const main = cur && !cur.stopped && !cur.claimed && mainPromptAt >= cur.startedAt
      && !internal && !isBackgroundRequest(init?.body) ? cur : null;
    if (main) {
      main.claimed = true;
      beginReply(main, t0);
      if (main.gemini) void p.then(() => { main.headersMs = Date.now() - t0; }, () => { main.requestFailed = true; });
      if (pet) void p.then(r => { main.requestFailed = !r.ok; }, error => {
        const signal = init?.signal ?? (input instanceof Request ? input.signal : null);
        main.requestFailed = !signal?.aborted && error?.name !== 'AbortError';
      });
    }
    const plugin = main ? '' : internal ? 'third-party/shujuku' : callerPlugin();
    const source = ctx().chat;
    const usage = p.then(r => active() && source === ctx().chat ? readFrom(r) : null, () => null);
    if (main) main.usage = usage;
    else void usage.then((u) => { if (u && active() && source === ctx().chat) addSide(u, plugin, Date.now() - t0); });
    return p;
  } as typeof fetch;
}

function onStart(type: string, params: Any, dryRun: boolean): void {
  if (dryRun || params?.quiet_prompt || type === 'quiet' || type === 'impersonate') return;
  const now = Date.now();
  cur = { startedAt: now, preparing: ctx().mainApi === 'openai', clock: { start: now, thinkAt: null, writeAt: null, lastAt: now }, claimed: false, usage: null, textLen: 0, thinkLen: 0, endAt: null, type, startLen: ctx().chat?.length ?? 0, stopped: false, expired: false, hiddenAt: null, send: undefined, ...lastReply() };
  pet?.start(cur);
  if (ticker) clearInterval(ticker);
  ticker = setInterval(paintRow, 1000);
  paintRow();
  // 重新生成 / 继续：这一楼下面还挂着上一版的数字，先藏起来（renderOne 认得正在写的楼）
  const i = genIndex(cur);
  if (i >= 0) renderOne(i);
}

/** 这一轮正在写的那一楼。还没出现（酒馆还没加上）= -1，不能把上一楼当成它。 */
function genIndex(g: Gen): number {
  const chat: Any[] = ctx().chat ?? [];
  const i = chat.length - 1;
  const m = chat[i];
  if (!m || m.is_user || m.is_system) return -1;
  return i >= g.startLen || ['swipe', 'regenerate', 'continue'].includes(g.type) ? i : -1;
}

/** 开头的 <think>…</think> 是思考，不算正文（酒馆会把它挪进思考块） */
const THINK_HEAD = /^\s*<(think|thinking|reasoning)>[\s\S]*?(<\/\1>|$)/i;

function onToken(text: unknown): void {
  const g = cur;
  if (!g || g.endAt) return;
  const now = Date.now();
  if (g.preparing) {
    // 部分宿主通过原生桥接发送，无法观察 fetch。只在正文提示词就绪后回退。
    if (mainPromptAt < g.startedAt) return;
    beginReply(g, mainPromptAt);
  }
  const raw = typeof text === 'string' ? text : '';
  const body = raw.replace(THINK_HEAD, '').trim();
  g.streamBody = body;
  const len = body.length;
  const i = genIndex(g);
  const m = i >= 0 ? ctx().chat[i] : null;
  const reasoning = typeof m?.extra?.reasoning === 'string' ? m.extra.reasoning.length : 0;
  const think = Math.max(reasoning, raw.trim().length - len);
  const before = phaseOf(g.clock);
  if (len > g.textLen) { g.textLen = len; g.clock.lastAt = now; if (g.clock.writeAt == null) g.clock.writeAt = now; }
  if (think > g.thinkLen) { g.thinkLen = think; g.clock.lastAt = now; if (g.clock.thinkAt == null && g.clock.writeAt == null) g.clock.thinkAt = now; }
  if (phaseOf(g.clock) !== before) paintRow();
}

function stopTicker(): void {
  if (ticker) { clearInterval(ticker); ticker = null; }
}

/** 酒馆点停止时先发「生成结束」再发「停止」：所以这里不看是不是已经结束了 */
function onStop(): void {
  pet?.cancel();
  if (cur) cur.stopped = true;
  onEnd();
}

function onEnd(): void {
  if (!cur || cur.endAt) return;
  const g = cur;
  g.endAt = Date.now();
  stopTicker();
  const i = genIndex(g);
  if (!g.stopped && pet) {
    // A completed stream may already be on screen before MESSAGE_RECEIVED.
    // Don't treat the old text of a swipe or continue as a new result.
    const fresh = i >= g.startLen ? String(ctx().chat?.[i]?.mes ?? '').trim() : '';
    const answered = !!fresh && fresh !== '...' && fresh !== '…';
    pet.end(g, !!g.requestFailed, answered || (!g.requestFailed && g.textLen > 0));
  }
  if (i >= 0) renderOne(i);
  paintRow();
  // 过一会儿还没收到这一楼（出错了，或者别的插件让酒馆等很久）：星航状态栏那一行不再等它。
  // 这一轮不丢：晚到的 MESSAGE_RECEIVED 照样记，下一轮开始时才换掉
  setTimeout(() => { if (cur === g && g.endAt != null && !g.expired) { g.expired = true; paintRow(); } }, 5000);
}

async function onReceived(id: unknown, type: unknown): Promise<void> {
  const g = cur;
  if (!g || type === 'first_message' || type === 'impersonate') return;
  const i = Number(id);
  const m = ctx().chat?.[i];
  // 只认这一轮写的那一楼（新加的，或者重新生成 / 继续的那一楼）
  if (!m || m.is_user || !(i >= g.startLen || ['swipe', 'regenerate', 'continue'].includes(g.type))) return;
  if (!g.stopped && pet) {
    if (!m.is_system && String(m.mes ?? '').trim()) pet.received(g);
    else pet.end(g, !!g.requestFailed);
  }
  cur = null;
  stopTicker();
  const end = g.endAt ?? Date.now();
  const promptAt = mainPromptAt;
  // 用量通常已经读好了；最多等 1 秒，别让酒馆存档等太久。没等到的稍后补上再存
  const timeout = new Promise<'late'>((r) => setTimeout(() => r('late'), 1000));
  const got = g.usage ? await Promise.race([g.usage, timeout]) : null;
  if (!usageActive() || ctx().chat?.[i] !== m) return;
  const split = g.preparing && promptAt < g.startedAt ? {} :
    splitClock(g.preparing ? { ...g.clock, start: promptAt } : g.clock, end);
  // 这一轮抓到的提示词（信息流「这一轮」）：用量也挂到它上面，花费明细要用
  const cap = captures.value.find((c) => c.targetFloor === i && c.genType !== 'preview' && c.time.getTime() >= g.startedAt - 2000);
  const gemini = g.gemini && {
    ...thinkingResult(g.gemini, g.streamBody || String(m.mes ?? '')),
    headersMs:g.headersMs, firstTextMs:g.clock.writeAt == null ? undefined : g.clock.writeAt - g.clock.start,
  };
  const write = (u: ReplyUsage | null, side?: ReplyUsage['side']) => {
    // 重新生成时酒馆会把上一版的附加信息带过来：插件在后台花的从零记（用量晚到时留着这期间记下的）
    const rec: ReplyUsage = { ...(u ?? blankUsage()), ...split, ...(g.stopped ? { stopped: true } : {}), ...(side ? { side } : {}) };
    if (gemini) rec.gemini = gemini;
    if (!rec.output) {
      const syncTok = Number(m.extra?.token_count) || 0;
      if (syncTok > 0) rec.output = syncTok;
    }
    setExtra(m, 'stn_usage', rec);
    // The Toolbox fold may have rendered before the measured phases were saved.
    document.getElementById('chat')?.dispatchEvent(new CustomEvent('stn-thought-timing', { detail: i }));
    if (cap) {
      if (g.claimed) cap.time = new Date(g.clock.start);
      cap.usage = rec;
      captures.value = [...captures.value];
    }
    return rec;
  };
  const backfillTokenCountIfMissing = () => {
    const curRec = readCompatUsage<ReplyUsage>(m.extra);
    if (curRec?.output) return;
    const fullGenerated = [String(m.extra?.reasoning ?? '').trim(), String(m.mes ?? '').trim()]
      .filter(Boolean)
      .join('\n');
    if (!fullGenerated) return;
    const countFn = ctx().getTokenCountAsync;
    if (typeof countFn !== 'function') return;
    void Promise.resolve(countFn.call(ctx(), fullGenerated))
      .then((counted: unknown) => {
        if (!usageActive() || ctx().chat?.[i] !== m) return;
        const n = Number(counted);
        if (!Number.isFinite(n) || n <= 0) return;
        const latest = readCompatUsage<ReplyUsage>(m.extra);
        if (!latest || latest.output > 0) return;
        latest.output = Math.round(n);
        setExtra(m, 'stn_usage', latest);
        if (cap) { cap.usage = latest; captures.value = [...captures.value]; }
        renderOne(i);
        saveSoon();
      })
      .catch(() => { /* ignore */ });
  };
  if (got === 'late') {
    write(null);
    void g.usage!.then((u) => {
      if (!usageActive() || ctx().chat?.[i] !== m) return;
      if (u) {
        write(u, readCompatUsage<ReplyUsage>(m.extra)?.side);
        renderOne(i);
        saveSoon();
      } else {
        backfillTokenCountIfMissing();
      }
    });
  } else {
    const written = write(got);
    if (!written.output) backfillTokenCountIfMissing();
  }
  renderOne(i);
}

// ------------------------------------------------------------ 边写边估价 ---

/** 上一条有记录的回复：用的哪个模型，每个字大约几个 token（估写出来的那部分用，没有就按 1）。 */
function lastReply(): { model: string; ratio: number } {
  const chat: Any[] = ctx().chat ?? [];
  for (let i = chat.length - 1; i >= 0; i--) {
    const m = chat[i];
    const u = m.is_user ? null : readUsage(m.extra);
    const chars = String(m.mes ?? '').length + String(m.extra?.reasoning ?? '').length;
    if (u?.output && chars) return { model: u.model, ratio: Math.min(3, Math.max(0.2, u.output / chars)) };
  }
  return { model: '', ratio: 0.75 };
}

/**
 * 正在生成的这一轮大约花了多少钱（查得到单价时）。
 * 发送的部分按抓到的提示词算；上一条回复用上了缓存，就把和上一轮一样的开头按缓存价算。写出来的按字数估。
 */
function liveCost(g: Gen): number | null {
  if (!costOn()) return null;
  // 单价：主接口是 OpenRouter 就看现在选的模型，不是就看上一条回复实际用的模型（OpenRouter 兼容的中转也查得到）
  const s = ctx().chatCompletionSettings;
  const price = priceFor(s?.chat_completion_source === 'openrouter' ? String(s.openrouter_model ?? '') : g.model);
  if (!price) return null;
  if (g.send === undefined) {
    const list = captures.value;
    const cap = list.find((c) => c.genType !== 'quiet' && c.genType !== 'preview' && c.time.getTime() >= g.startedAt - 2000);
    if (!cap) return null;
    const input = cap.result.messages.reduce((n, m) => n + m.tokens, 0);
    const prev = list.slice(list.indexOf(cap) + 1).find((c) => c.chatId === cap.chatId && c.genType !== 'quiet' && c.genType !== 'preview');
    const usedCache = (prev?.usage?.cached ?? 0) > 0;
    const cached = usedCache && prev && price.cacheRead != null ? Math.min(input, cacheBreak(prev.result.messages, cap.result.messages).same) : 0;
    g.send = (input - cached) * price.prompt + cached * (price.cacheRead ?? price.prompt);
  }
  return (g.send ?? 0) + (g.thinkLen + g.textLen) * g.ratio * price.completion;
}

// --------------------------------------------------------- 星航状态栏那一行 ---

const LIVE = 'stn-gen';
let recallLabel = '';
let bottomFloor: number | null = null;

/** 移除最新楼层的重复统计，并给刚变成历史楼层的回复补回头部。 */
function setBottomFloor(id: number | null): void {
  if (bottomFloor === id) return;
  const previous = bottomFloor;
  bottomFloor = id;
  if (previous != null) renderFloor(previous);
  if (id != null) renderFloor(id);
}

/** 酒馆的停止按钮还在 = 还在生成。 */
function generating(): boolean {
  const stop = document.getElementById('mes_stop');
  return !!stop && getComputedStyle(stop).display !== 'none';
}

/** 一条回复的花费：总数，有插件就在括号里写插件那部分。没有金额 = ''。 */
function moneyOf(u: ReplyUsage): { full: string; short: string } | null {
  const sc = sideCost(u.side);
  if (u.cost == null && !sc) return null;
  const total = fmtMoney((u.cost ?? 0) + (sc ?? 0));
  return { full: sc ? `${total}${T.sideCost(fmtMoney(sc))}` : total, short: total };
}

const completedCounts = new WeakMap<object, { text: string; tokens: number }>();

function positiveTokenCount(value: unknown): number | null {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/** 沿用上游 3.2.4 的写完统计格式；打开旧聊天时不对每楼都发分词请求。 */
function completedTokens(m: Any, usage: ReplyUsage | null, tokens: number | null, refine: boolean): string {
  const reported = positiveTokenCount(usage?.output);
  if (reported) return T.liveTokens(reported);
  if (tokens == null) return '';
  const body = String(m.mes ?? '').replace(THINK_HEAD, '').trim();
  const cached = completedCounts.get(m);
  if (cached?.text === body) return T.liveAbout(T.liveTokens(cached.tokens));
  if (refine && body && !positiveTokenCount(m.extra?.token_count)) {
    const entry = { text: body, tokens };
    completedCounts.set(m, entry);
    const c = ctx();
    // 分词精确化只用于显示，不回写用量或费用。
    void Promise.resolve().then(() => c.getTokenCountAsync?.(body)).then((n) => {
      const exact = positiveTokenCount(n);
      if (!exact || exact === entry.tokens || completedCounts.get(m) !== entry) return;
      entry.tokens = exact;
      const i = ctx().chat?.indexOf(m) ?? -1;
      if (i >= 0) renderOne(i);
    }).catch(() => {});
  }
  return T.liveAbout(T.liveTokens(tokens));
}

function completedStats(m: Any, timeOn: boolean, countOn: boolean, refine = false) {
  const usage = readUsage(m.extra);
  const { duration, tokens } = floorStatsValues(m, countOn);
  const chars = countOn ? completedCharCount(m) : 0;
  const time = timeOn && duration != null ? fmtDuration(duration) : '';
  const cost = costOn() && usage ? moneyOf(usage)?.full ?? '' : '';
  const tokenLabel = countOn ? completedTokens(m, usage, tokens, refine) : '';
  return {
    parts: [time, chars ? T.liveChars(chars) : '', tokenLabel, cost].filter(Boolean),
    extra: [time, cost].filter(Boolean).join(' · '),
    // Keep the estimate marker and grouping, but let each plate supply its own unit.
    count: tokenLabel.replace(/ tokens$/, ''),
  };
}

/** 星航底栏：沿用上游状态和统计顺序。 */
function doneText(m: Any): string {
  const usage = readUsage(m.extra);
  const parts = completedStats(m, true, true, true).parts;
  return usage || parts.length ? [usage?.stopped ? T.liveStopped : T.liveDone, ...parts].join(' · ') : '';
}

// 紧凑布局的键盘按钮可以调换顺序，罗盘始终跟随正文边距。
export function alignUsageRow(row: HTMLElement, lastMes?: Element): void {
  const bounds = row.getBoundingClientRect();
  let left: number | undefined;
  let right = '';
  if (document.documentElement.dataset.stnUsageAlign === 'text' && document.body.classList.contains('stn-compact')) {
    const text = lastMes?.querySelector<HTMLElement>(':scope > .mes_block > :is(.mes_text,.TH-streaming)');
    const rect = text?.getBoundingClientRect();
    if (text && rect?.width && rect.width > bounds.width / 2) {
      const css = getComputedStyle(text);
      left = rect.left + text.clientLeft + parseFloat(css.paddingLeft);
      right = Math.max(0, Math.round(bounds.right - rect.right + parseFloat(css.paddingRight))) + 'px';
    } else {
      left = bounds.left + 16;
      right = '16px';
    }
  } else {
    const first = [...document.querySelectorAll<HTMLElement>('#leftSendForm > *')].find(e => e.getClientRects().length);
    const rect = first?.getBoundingClientRect();
    left = rect ? rect.left + (rect.width - row.firstElementChild!.getBoundingClientRect().width) / 2
      : document.getElementById('send_form')?.getBoundingClientRect().left;
  }
  const pad = left == null ? '' : Math.max(0, Math.round(left - bounds.left)) + 'px';
  if (row.style.paddingLeft !== pad) row.style.paddingLeft = pad;
  if (row.style.paddingRight !== right) row.style.paddingRight = right;
}

/**
 * 星航状态栏那一行，只有一行，放在聊天最下面（最新一楼的消息外面）：
 * - 生成时：正在干什么 · 过了多久 · 写了多少字 · 约花了多少（每秒更新）
 * - 写完后：写这一楼的结果；插件后来花的钱也会加上
 * 不放进消息里面：消息里怎么排由美化决定，插进去会被排乱；正文和思考过程也不会被它挡住。
 */
function paintRow(): void {
  const t0 = performance.now();
  const g = cur;
  const now = Date.now();
  let text: string;
  let state: string;
  let owner: number | null = null;
  if (g && !g.endAt) {
    // 有的失败（比如没连上接口）不发「生成结束」：停止按钮不在了就当结束了。
    // 插件在回复前先找 AI 时，它一结束停止按钮会消失一下、再出来：连着两次没看到才算
    if (generating()) g.hiddenAt = null;
    else if (now - g.clock.start > 1500 && now - (g.hiddenAt ??= now) >= 1500) { onEnd(); return; }
  }
  if (!shellActive.peek()) return;
  if (!birdOn()) {
    document.querySelectorAll(`#chat .${LIVE}`).forEach((x) => x.remove());
    setBottomFloor(null);
    return;
  }
  if (g?.preparing && !g.endAt) {
    text = T.livePrepare;
    state = 'prepare';
  } else if (g && !g.endAt) {
    const phase = phaseOf(g.clock);
    const stalled = phase !== 'wait' && now - g.clock.lastAt >= STALL_MS;
    const label = phase === 'wait' ? T.liveWait : phase === 'think' ? T.liveThink : T.liveWrite;
    const chars = phase === 'think' ? g.thinkLen : phase === 'write' ? readingText(g.streamBody ?? '', true).length : 0;
    const totalStreamChars = g.thinkLen + g.textLen;
    const estTokens = !stalled && chars > 0 ? Math.max(1, Math.round(totalStreamChars * g.ratio)) : 0;
    const cost = stalled ? null : liveCost(g);
    text = [
      label,
      fmtDuration(now - g.clock.start),
      stalled ? T.liveStalled(fmtDuration(now - g.clock.lastAt)) : chars ? T.liveChars(chars) : '',
      estTokens ? T.liveEstTokens(estTokens) : '',
      cost != null ? T.liveAbout(fmtMoney(cost)) : '',
    ].filter(Boolean).join(' · ');
    state = stalled ? 'stall' : phase;
  } else {
    // 刚写完，等酒馆把这一楼存好（MESSAGE_RECEIVED，一般一秒内）：先不动
    if (g && !g.expired) return;
    const chat: Any[] = ctx().chat ?? [];
    const i = chat.length - 1;
    const m = chat[i];
    text = m && !m.is_user && !m.is_system && document.querySelector(`#chat > .mes[mesid="${i}"]`) ? doneText(m) : '';
    if (text) owner = i;
    state = readUsage(m?.extra)?.stopped ? 'stopped' : 'done';
  }
  let row = document.querySelector<HTMLElement>(`#chat .${LIVE}`);
  if (!text) { row?.remove(); setBottomFloor(null); slow('星航状态栏那一行', t0); return; }
  if (!row) {
    row = document.createElement('div');
    row.className = LIVE;
    row.setAttribute('role', 'status');
    row.innerHTML = '<i class="stn-gen-bird fa-solid fa-compass" aria-hidden="true"></i><span></span>';
  }
  // 酒馆随后才把玩家刚发的消息、AI 这一楼加进来，所以每次都确认小鸟紧跟在最后一条消息后面。
  // 不抢「最后一个」：别的插件也会往聊天最后放东西（贴底用的空元素、输入中提示），抢的话每秒互相挤一次
  const chat = document.getElementById('chat');
  let lastMes = chat?.lastElementChild ?? undefined;
  while (lastMes && !lastMes.classList.contains('mes')) lastMes = lastMes.previousElementSibling ?? undefined;
  if (chat && (lastMes ? row.previousElementSibling !== lastMes : row.parentElement !== chat)) {
    // 本来就看着最底下的话，挪完也滚到底，不然它在输入框下面看不到
    const atBottom = !readingChat() && chat.scrollHeight - chat.scrollTop - chat.clientHeight < 160;
    if (lastMes) lastMes.after(row); else chat.append(row);
    if (atBottom) chat.scrollTop = chat.scrollHeight;
  }
  alignUsageRow(row, lastMes);
  if (row.dataset.s !== state) row.dataset.s = state;
  updateStatusText(row.querySelector(':scope > span')!, text);
  const link = row.querySelector<HTMLButtonElement>('.stn-recall-link');
  if (owner !== null && recallLabel) {
    const button = link ?? document.createElement('button');
    if (!link) {
      button.type = 'button';
      button.className = 'stn-recall-link';
      button.title = '查看星忆最近一轮召回明细';
      row.append(button);
    }
    if (button.textContent !== recallLabel) button.textContent = recallLabel;
  } else link?.remove();
  setBottomFloor(owner);
  slow('星航状态栏那一行', t0);
}

// ------------------------------------------------------- 聊天里的一行 ---

const LINE = 'stn-mes-usage';

/** 每楼的统计跟着消息走，不依赖可能被主题移动或隐藏的原生计时节点。 */
export function lineParts(m: Any): string[] {
  return completedStats(m, timerOn(), tokensOn()).parts;
}

function renderOne(id: number, el?: Element): void {
  if (!shellActive.peek()) return;
  if (id === (ctx().chat?.length ?? 0) - 1) paintRow();
  renderFloor(id, el);
}

function renderFloor(id: number, el = document.querySelector(`#chat > .mes[mesid="${id}"]`)): void {
  const m = ctx().chat?.[id];
  if (!el || !m) return;
  const old = el.querySelector<HTMLButtonElement>(`.${LINE}`);
  const busy = !!cur && !cur.endAt && genIndex(cur) === id;
  // /hide 会设置 is_system，但这些仍是正文楼层；只跳过真正的系统小字条。
  const system = el.classList.contains('smallSysMes') || !!el.getAttribute('type');
  // The last reply may have a bottom status bar instead of a usage button.
  // Publish the value before that branch, also when the native counter is disabled.
  const builtIn = lookShown();
  if (paperStats.peek() && !system) {
    el.removeAttribute('data-stm-count');
    if (old && !old.hasAttribute('data-paper-field')) old.remove();
    renderPaperFloor(el, id, m, busy, paperProfile.peek().replyFooter);
    return;
  }
  el.querySelector(':scope > .mes_block > .stn-reply-stats')?.remove();
  const paper = el.querySelector('.ch_name .stn-mes-meta[data-paper-fields]');
  if (paper) {
    paper.querySelectorAll(':scope > [data-paper-field]').forEach(n => n.remove());
    paper.removeAttribute('data-paper-fields');
  }
  const stats = !busy && !system && builtIn ? completedStats(m, timerOn(), tokensOn()) : null;
  if (builtIn) {
    const count = stats?.count ?? '';
    if (el.getAttribute('data-stm-count') !== count) el.setAttribute('data-stm-count', count);
  } else el.removeAttribute('data-stm-count');
  const parts = id === bottomFloor ? [] : stats?.parts ?? [];
  const block = el.querySelector(':scope > .mes_block');
  const header = block?.querySelector(':scope > .ch_name');
  const name = header?.querySelector('.alignItemsBaseline');
  if (!parts.length || !block) { old?.remove(); return; }
  const line = old && !old.hasAttribute('data-paper-field') ? old : document.createElement('button');
  line.type = 'button';
  line.className = LINE;
  if (name) {
    if (line.parentElement !== name) name.append(line);
  } else if (header) {
    if (line.previousElementSibling !== header) header.after(line);
  } else if (block.firstElementChild !== line) block.prepend(line);
  const label = parts.join(' · ');
  if (line.textContent !== label) line.textContent = label;
  const extra = stats?.extra ?? '';
  if (line.dataset.extra !== extra) line.dataset.extra = extra;
  line.title = label + ' · 查看本楼用量明细';
}

export function renderAll(): void {
  if (!shellActive.peek()) return;
  const t0 = performance.now();
  for (const el of document.querySelectorAll('#chat > .mes[mesid]')) renderFloor(Number(el.getAttribute('mesid')), el);
  paintRow();
  slow('聊天里的用量', t0);
}

// ---------------------------------------------------------- 整段聊天 ---

/**
 * 这段聊天记到的花费：所有回复版本和插件在后台花的都算上（一楼一根柱子加起来就是这个总数）。
 * replies：有金额的回复版本数；used：有用量的回复版本数；tokens：这些回复加插件一共用的（接口没给金额时只能看这个）。
 */
export function chatCost(): { total: number; replies: number; tokens: number; used: number; since: string | null } {
  const floors = floorStats(ctx().chat ?? []);
  const sum = (f: (s: FloorStat) => number) => floors.reduce((n, s) => n + f(s), 0);
  return {
    total: sum((s) => s.cost ?? 0), replies: sum((s) => s.priced), tokens: sum((s) => s.tokens), used: sum((s) => s.used),
    since: floors.find((s) => s.cost != null || s.used)?.sendDate || null,
  };
}

/** OpenRouter 余额（主接口是 OpenRouter 时才查）。 */
export async function openRouterBalance(): Promise<{ remaining: number; total: number; used: number } | null> {
  if (ctx().chatCompletionSettings?.chat_completion_source !== 'openrouter') return null;
  try {
    const res = await fetch('/api/openrouter/credits', { method: 'POST', headers: ctx().getRequestHeaders(), body: '{}' });
    if (!res.ok) return null;
    const d = await res.json();
    const n = (v: unknown) => (typeof v === 'number' ? v : Number(v));
    if (!Number.isFinite(n(d.remaining))) return null;
    return { remaining: n(d.remaining), total: n(d.total_credits), used: n(d.total_usage) };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- 装上 ---

// Both the live host and the offline UI need to restore the native fields
// on theme changes, including a desktop switch with no viewport resize.
export function watchUsageLayout() {
  // 换了美化（星航适配美化 ↔ 别人做的）：每楼那一行和星航状态栏换位置
  let previousLayout = '';
  return effect(() => {
    const layout = !shellActive.value ? 'native' : paperStats.value ? (paperProfile.value.replyFooter ? 'footer' : 'paper') : lookShown() ? 'builtin' : 'external';
    if (layout === previousLayout) return;
    previousLayout = layout;
    untracked(() => {
      restoreFloorDisplay();
      if (shellActive.peek()) {
        renderAll();
      } else {
        document.querySelectorAll('#chat .stn-mes-usage, #chat .stn-gen, #chat .stn-reply-stats').forEach(n => n.remove());
        document.querySelectorAll('#chat > .mes[data-stm-count]').forEach(n => n.removeAttribute('data-stm-count'));
        bottomFloor = null;
      }
      usageTick.value = usageTick.peek() + 1;
    });
  });
}

export function installUsage(active = () => true, recallKeys: () => readonly string[] | null | undefined = () => null): void {
  usageActive = active;
  installPaperCompanion();
  wrapFetch(active);
  const c = ctx();
  const es = c.eventSource;
  const et = c.eventTypes;
  // CHAT_CHANGED and the host's DOM changes often describe the same switch.
  let rowFrame = 0;
  const queueRow = () => {
    if (!shellActive.peek() || rowFrame) return;
    rowFrame = requestAnimationFrame(() => {
      rowFrame = 0;
      if (shellActive.peek()) paintRow();
    });
  };
  const syncRecall = () => {
    const keys = shellActive.value ? recallKeys() : null;
    const label = keys === null ? '' : keys ? `召回 ${new Set(keys).size} 条` : '召回';
    if (label === recallLabel) return;
    recallLabel = label;
    untracked(queueRow);
  };
  effect(syncRecall);
  shellActive.subscribe(on => {
    document.body.classList.toggle('stn-usage', on);
    if (!on && !active()) { cur = null; stopTicker(); }
  });
  installFloorDisplay(() => { renderAll(); usageTick.value++; }, () => shellActive.peek());
  es.on(et.CHAT_CHANGED, () => {
    cur = null;
    stopTicker();
    syncRecall();
    queueRow();
  });
  es.on(et.GENERATION_STARTED, (type: string, params: Any, dry: boolean) => {
    if (active()) onStart(type, params, dry);
    else { cur = null; stopTicker(); }
  });
  // 宿主在组装参数时会过滤数组，但保留消息对象。只处理经过主聊天组装的同一份提示词。
  // 原生界面关闭用量记录后仍能调档，不启动计时、读响应或分析整段历史。
  if (et.GENERATE_AFTER_DATA && et.CHAT_COMPLETION_SETTINGS_READY) {
    const prompts = new WeakSet<object>();
    es.on(et.GENERATE_AFTER_DATA, (data:Any, dry:boolean) => {
      const cfg = settings().geminiThinking;
      const first = data.prompt?.[0];
      if (!dry && cfg && cfg.mode !== 'off' && first && typeof first === 'object') prompts.add(first);
    });
    es.on(et.CHAT_COMPLETION_SETTINGS_READY, (data:Any) => {
      if (!prompts.delete(data.messages?.[0])) return;
      const cfg = settings().geminiThinking;
      if (!cfg) return;
      const plan = tuneThinking(data, cfg);
      if (cur && plan && !cur.stopped && !cur.claimed && mainPromptAt >= cur.startedAt) {
        cur.gemini = plan;
      }
    });
  }
  es.on(et.STREAM_TOKEN_RECEIVED, onToken);
  // 插件在回复前先找 AI（后台生成），它结束时酒馆也发「生成结束」。这一轮的请求还没发出去，就不是这一轮结束了
  es.on(et.GENERATION_ENDED, () => { if (cur?.claimed) onEnd(); });
  es.on(et.GENERATION_STOPPED, onStop);
  es.on(et.MESSAGE_RECEIVED, (id: unknown, type: unknown) => {
    if (active()) return onReceived(id, type);
    cur = null;
    stopTicker();
  });
  // 玩家的消息在生成开始后才加进聊天：马上把小鸟挪回最下面
  for (const ev of [et.USER_MESSAGE_RENDERED, et.MESSAGE_SENT]) if (ev) es.on(ev, () => setTimeout(paintRow, 0));
  for (const ev of [et.CHARACTER_MESSAGE_RENDERED, et.USER_MESSAGE_RENDERED, et.MESSAGE_SWIPED, et.MESSAGE_UPDATED, et.MESSAGE_EDITED]) {
    if (ev) es.on(ev, (id: unknown) => setTimeout(() => renderOne(Number(id)), 0));
  }
  if (et.MESSAGE_DELETED) es.on(et.MESSAGE_DELETED, () => setTimeout(renderAll, 50));
  // 输入框出现、变宽变窄（打开页面时输入框比聊天晚显示、窗口大小、手机电脑布局、换美化）：星航状态栏重新对齐 ☰
  const form = document.getElementById('send_form');
  if (form && typeof ResizeObserver === 'function') {
    let lastWidth = -1;
    new ResizeObserver(([entry]) => {
      if (!entry) return;
      // The row is aligned horizontally; height-only composer changes do
      // not warrant re-measuring the buttons or doing chat layout work.
      const width = entry.contentRect.width;
      if (width === lastWidth) return;
      lastWidth = width;
      if (document.querySelector(`#chat > .${LIVE}`)) paintRow();
    }).observe(form);
  }
  // 消息放进聊天时画上那一行：换聊天、「显示更多」，还有别的插件或 TT 把滚出去的楼层拿掉又放回来（不发事件）
  const chatEl = document.getElementById('chat');
  if (chatEl) {
    const messages = new MutationObserver(list => {
      const isMessage = (n: Node): n is Element => n instanceof Element && n.matches('.mes[mesid]');
      let needsRow = list.some(r => Array.from(r.removedNodes).some(isMessage));
      const last = (ctx().chat?.length ?? 0) - 1;
      for (const r of list) for (const n of r.addedNodes) {
        if (!isMessage(n) || n.parentElement !== chatEl) continue;
        const id = Number(n.getAttribute('mesid'));
        renderFloor(id, n);
        if (id === last) needsRow = true;
      }
      // Measure the bottom row once, after the host and extension observers finish writing.
      if (needsRow) queueRow();
    });
    shellActive.subscribe(on => {
      if (on) messages.observe(chatEl, { childList: true });
      else {
        messages.disconnect();
        if (rowFrame) cancelAnimationFrame(rowFrame);
        rowFrame = 0;
      }
    });
  }
  // 在酒馆「用户设置」里调整楼层信息时同步刷新。
  window.jQuery?.(document).on('input', '#mesIDDisplayEnabled, #messageTimestampsEnabled, #messageTimerEnabled, #messageTokensEnabled', () => setTimeout(() => { renderAll(); usageTick.value++; }, 0));
  setTimeout(renderAll, 500);
  watchUsageLayout();
  // 点每一楼的用量那一行、或者星航状态栏那一行：打开聊天工具箱的「花费明细」，看这一楼那一轮
  document.getElementById('chat')?.addEventListener('click', (e) => {
    if ((e.target as Element)?.closest?.('.stn-gen > .stn-recall-link')) {
      void import('../../ui/views').then(({ openStarMemory, requestedRecall }) => {
        requestedRecall.value = true;
        openStarMemory('archive');
      });
      return;
    }
    const hit = (e.target as Element | null)?.closest?.(`.${LINE}, .${LIVE}, .stn-reply-stats`);
    const metric = e.composedPath().some(n => n instanceof Element && n.matches('[data-stm-metric]'));
    const target = hit ?? (metric ? (e.target as Element)?.closest?.('.stm-portrait') : null);
    if (!target) return;
    const mes = target.closest('.mes[mesid]');
    flowFocus.value = mes ? Number(mes.getAttribute('mesid')) : null;
    openView('flow');
  });
}
