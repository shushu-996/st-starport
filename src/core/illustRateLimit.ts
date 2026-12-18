/**
 * 生图多并发闸门 + 相邻请求最小间隔节流 + HTTP 429 / 5xx 限流自愈重试调度器（参考柏宝绘策略并升级原子预约错峰）：
 *
 * 1. **按接入点独立分闸（gateKey）**：不同后端 / 不同中转站互不阻塞；同一接入点支持 1~4 路并发同时等待出图；
 * 2. **原子预约发包间隔（reservedLaunchAt，默认 1500ms）**：即便开启 3 路并发在同一毫秒同时取槽，第 1/2/3 张也会严格按 0ms / 1500ms / 3000ms 错峰发出，彻底避免撞上中转站「同一账号/IP 每 1 秒只能请求一次」的瞬时限流；
 * 3. **智能识别 Retry-After 与中文报错秒数**：自动解析响应头 `Retry-After` 以及正文中的「请 1 秒后重试 / 每 1 秒只能请求一次 / retry after Xs」，对 408 / 429 / 5xx（除 501）与瞬时网络抖动最多自动退避重试 3 次，而 400 / 401 / 402 / 403 / 404 配置错误立即返回不浪费额度。
 */

export const ILLUST_MAX_ATTEMPTS = 4;
export const ILLUST_DEFAULT_MIN_INTERVAL_MS = 1500;
export const ILLUST_DEFAULT_429_COOLDOWN_MS = 4500;
export const ILLUST_MAX_WAIT_MS = 60_000;
export const ILLUST_CONCURRENCY_MAX = 4;

export class IllustHttpError extends Error {
  readonly status: number;
  readonly retryAfterMs: number | null;

  constructor(message: string, status: number, retryAfterMs: number | null = null) {
    super(message);
    this.name = 'IllustHttpError';
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}

export function normalizeConcurrency(raw?: unknown): number {
  const n = typeof raw === 'number' && Number.isFinite(raw) ? Math.round(raw) : Number(raw);
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(ILLUST_CONCURRENCY_MAX, Math.round(n)));
}

export function isAbortError(error: unknown): boolean {
  return (error as { name?: unknown } | null | undefined)?.name === 'AbortError';
}

export function isRetryableHttpStatus(status: number | undefined): boolean {
  if (status === undefined) return false;
  if (status === 408 || status === 429) return true;
  return status >= 500 && status !== 501;
}

export function shouldRetryIllustError(error: unknown): boolean {
  if (isAbortError(error)) return false;
  const status = (error as { status?: unknown } | null | undefined)?.status;
  if (typeof status === 'number') return isRetryableHttpStatus(status);
  return error instanceof TypeError;
}

/**
 * 从响应头 `Retry-After` 或网关返回 JSON/文本（如「每 1 秒只能请求一次，请 1 秒后重试」「retry after 3s」）提取建议等待毫秒数。
 */
export function parseRetryHintMs(
  retryAfterHeader?: string | null,
  bodyText?: string,
  now: number = Date.now(),
): number | null {
  const header = String(retryAfterHeader ?? '').trim();
  if (header) {
    if (/^\d+(?:\.\d+)?$/.test(header)) {
      const ms = Math.ceil(Number(header) * 1000);
      if (Number.isFinite(ms)) return Math.min(Math.max(1000, ms + 300), ILLUST_MAX_WAIT_MS);
    }
    const at = Date.parse(header);
    if (!Number.isNaN(at)) {
      return Math.min(Math.max(1000, at - now + 300), ILLUST_MAX_WAIT_MS);
    }
  }

  const body = String(bodyText ?? '');
  if (body) {
    const zhOrEnWait = body.match(/(?:请|等待|wait|retry\s+after|try\s+again\s+in)\s*(\d+(?:\.\d+)?)\s*(?:秒|s|sec|seconds?)/i);
    if (zhOrEnWait) {
      const sec = Number(zhOrEnWait[1]);
      if (Number.isFinite(sec) && sec >= 0) {
        return Math.min(Math.max(1200, Math.ceil(sec * 1000) + 350), ILLUST_MAX_WAIT_MS);
      }
    }
    const perSecRule = body.match(/每\s*(\d+(?:\.\d+)?)\s*秒只能请求/);
    if (perSecRule) {
      const sec = Number(perSecRule[1]);
      if (Number.isFinite(sec) && sec > 0) {
        return Math.min(Math.max(1200, Math.ceil(sec * 1000) + 350), ILLUST_MAX_WAIT_MS);
      }
    }
  }

  return null;
}

export function computeRetryDelayMs(
  attempt: number,
  retryAfterMs: number | null,
  random: () => number = Math.random,
): number {
  if (retryAfterMs !== null && retryAfterMs > 0) {
    const jitter = Math.round(random() * 350);
    return Math.min(retryAfterMs + jitter, ILLUST_MAX_WAIT_MS);
  }
  const base = 1800 * 2 ** Math.max(0, attempt - 1);
  const jittered = Math.round(base * (0.65 + 0.35 * random()));
  return Math.min(jittered, ILLUST_MAX_WAIT_MS);
}

interface GateState {
  limit: number;
  running: number;
  waiting: Array<() => void>;
  cooldownUntil: number;
  reservedLaunchAt: number;
}

const gates = new Map<string, GateState>();

function gateOf(gateId: string): GateState {
  let g = gates.get(gateId);
  if (!g) {
    g = {
      limit: 1,
      running: 0,
      waiting: [],
      cooldownUntil: 0,
      reservedLaunchAt: Number.NEGATIVE_INFINITY,
    };
    gates.set(gateId, g);
  }
  return g;
}

function pumpGate(g: GateState): void {
  while (g.running < g.limit && g.waiting.length > 0) {
    const next = g.waiting.shift();
    if (!next) break;
    g.running++;
    next();
  }
}

export function noteIllustRateLimited(
  gateId: string,
  retryAfterMs: number | null,
  now: number = Date.now(),
): void {
  const g = gateOf(gateId);
  const wait = Math.min(Math.max(retryAfterMs ?? ILLUST_DEFAULT_429_COOLDOWN_MS, 1200), ILLUST_MAX_WAIT_MS);
  const until = now + wait;
  if (until > g.cooldownUntil) g.cooldownUntil = until;
  if (until > g.reservedLaunchAt) g.reservedLaunchAt = until;
}

// Read-only view; inspecting a candidate never creates a gate or reserves a paid request.
export function gateAvailability(id:string, limit:number, now=Date.now()) {
  const g=gates.get(id);
  if(!g)return {busy:false,reason:'',delay:0};
  const delay=Math.max(g.cooldownUntil,g.reservedLaunchAt)-now;
  if(delay>0)return {busy:true,reason:g.cooldownUntil>now?'主线路限流冷却':'主线路等待发包',delay};
  const busy=g.running>=limit || g.waiting.length>0;
  return {busy,reason:busy?'主线路排队':'',delay:0};
}

export function resetIllustGatesForTest(): void {
  for (const g of gates.values()) {
    const pending = g.waiting.splice(0, g.waiting.length);
    for (const fn of pending) fn();
  }
  gates.clear();
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeAbortError(): Error {
  if (typeof DOMException !== 'undefined') {
    return new DOMException('已手动停止生图', 'AbortError');
  }
  const err = new Error('已手动停止生图');
  err.name = 'AbortError';
  return err;
}

function sleepWithSignal(
  ms: number,
  sleepFn: (ms: number) => Promise<void>,
  signal?: AbortSignal,
): Promise<void> {
  if (!signal) return sleepFn(ms);
  if (signal.aborted) return Promise.reject(makeAbortError());
  return new Promise<void>((resolve, reject) => {
    let settled = false;
    const onAbort = () => {
      if (settled) return;
      settled = true;
      reject(makeAbortError());
    };
    signal.addEventListener('abort', onAbort, { once: true });
    sleepFn(ms).then(
      () => {
        signal.removeEventListener('abort', onAbort);
        if (!settled) {
          settled = true;
          resolve();
        }
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        if (!settled) {
          settled = true;
          reject(err);
        }
      },
    );
  });
}

export async function acquireIllustSlot(
  gateId: string,
  opts: {
    concurrency?: number;
    minIntervalMs?: number;
    signal?: AbortSignal;
    now?: () => number;
    sleep?: (ms: number) => Promise<void>;
  } = {},
): Promise<() => void> {
  if (opts.signal?.aborted) throw makeAbortError();
  const nowFn = opts.now ?? Date.now;
  const rawSleep = opts.sleep ?? defaultSleep;
  const sleepFn = (ms: number) => sleepWithSignal(ms, rawSleep, opts.signal);
  const minInterval = Math.max(0, opts.minIntervalMs ?? ILLUST_DEFAULT_MIN_INTERVAL_MS);
  const g = gateOf(gateId);
  g.limit = normalizeConcurrency(opts.concurrency ?? g.limit);

  if (g.running < g.limit) {
    g.running++;
  } else {
    await new Promise<void>((resolve, reject) => {
      const wake = () => {
        opts.signal?.removeEventListener('abort', onAbort);
        resolve();
      };
      const onAbort = () => {
        const idx = g.waiting.indexOf(wake);
        if (idx >= 0) g.waiting.splice(idx, 1);
        reject(makeAbortError());
      };
      if (opts.signal) {
        if (opts.signal.aborted) {
          reject(makeAbortError());
          return;
        }
        opts.signal.addEventListener('abort', onAbort, { once: true });
      }
      g.waiting.push(wake);
    });
  }

  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    g.running = Math.max(0, g.running - 1);
    pumpGate(g);
  };

  try {
    // 同步原子预约本次发包时刻，保证多路并发同时取槽时也严格错开 minInterval
    const enterNow = nowFn();
    const plannedLaunch = Math.max(enterNow, g.cooldownUntil, g.reservedLaunchAt);
    g.reservedLaunchAt = plannedLaunch + minInterval;

    let waitMs = plannedLaunch - enterNow;
    while (waitMs > 0) {
      await sleepFn(waitMs);
      const cur = nowFn();
      // 睡眠期间若其他并发槽触发了 429 全局冷却，醒来后继续等完冷却并重新错峰
      if (g.cooldownUntil > cur && g.cooldownUntil > plannedLaunch) {
        const nextLaunch = Math.max(g.cooldownUntil, g.reservedLaunchAt);
        g.reservedLaunchAt = nextLaunch + minInterval;
        waitMs = nextLaunch - cur;
      } else {
        break;
      }
    }
  } catch (e) {
    release();
    throw e;
  }

  return release;
}

export interface IllustRetryNotice {
  attempt: number;
  maxRetries: number;
  waitMs: number;
  status?: number;
}

/**
 * 在指定接入点闸门上带并发控制、错峰间隔与 429/5xx 自动退避重试执行一次生图请求。
 */
export async function runWithIllustRateLimit<T>(
  gateId: string,
  task: () => Promise<T>,
  opts: {
    concurrency?: number;
    minIntervalMs?: number;
    maxAttempts?: number;
    /** 已提交的计费请求遇到断线、超时或 5xx 时可能已扣费。 */
    retryOnlyRateLimit?: boolean;
    signal?: AbortSignal;
    onRetry?: (info: IllustRetryNotice) => void;
    now?: () => number;
    sleep?: (ms: number) => Promise<void>;
    random?: () => number;
  } = {},
): Promise<T> {
  const maxAttempts = Math.max(1, opts.maxAttempts ?? ILLUST_MAX_ATTEMPTS);
  const maxRetries = maxAttempts - 1;
  const rawSleep = opts.sleep ?? defaultSleep;
  const sleepFn = (ms: number) => sleepWithSignal(ms, rawSleep, opts.signal);
  const nowFn = opts.now ?? Date.now;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (opts.signal?.aborted) throw makeAbortError();
    const release = await acquireIllustSlot(gateId, {
      concurrency: opts.concurrency,
      minIntervalMs: opts.minIntervalMs,
      signal: opts.signal,
      now: nowFn,
      sleep: rawSleep,
    });
    try {
      if (opts.signal?.aborted) throw makeAbortError();
      return await task();
    } catch (err) {
      if (opts.signal?.aborted || isAbortError(err)) {
        throw isAbortError(err) ? err : makeAbortError();
      }
      const status = (err as { status?: unknown } | null | undefined)?.status;
      const retryAfterMs = (err as { retryAfterMs?: unknown } | null | undefined)?.retryAfterMs;
      const normalizedHint = typeof retryAfterMs === 'number' ? retryAfterMs : null;

      if (status === 429) {
        noteIllustRateLimited(gateId, normalizedHint, nowFn());
      }

      if (attempt >= maxAttempts || (opts.retryOnlyRateLimit && status !== 429) || !shouldRetryIllustError(err)) {
        throw err;
      }

      const waitMs = computeRetryDelayMs(attempt, normalizedHint, opts.random);
      opts.onRetry?.({
        attempt,
        maxRetries,
        waitMs,
        status: typeof status === 'number' ? status : undefined,
      });
      // 先释放并发槽再退避等待，避免占着槽位空睡阻塞队列，醒来后重新走闸门错峰发包
      release();
      await sleepFn(waitMs);
      continue;
    } finally {
      release();
    }
  }

  throw new Error('生图重试次数已耗尽');
}
