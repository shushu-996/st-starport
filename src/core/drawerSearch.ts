import { searchKey } from './text';
import type { RecentChat } from '../shell/recent';
import type { GlobalTab } from '../ui/views';
import type { ShortcutActionId } from './globalSearch';

export const labels = {
  card: '角色', chat: '对话', preset: '预设', prompt: '预设条目', world: '世界书', entry: '世界书条目',
  scripts: '脚本', regex: '正则', plugins: '扩展', feature: '功能',
};
export type Kind = keyof typeof labels;
export interface RowTarget {
  tab: 'scripts' | 'regex' | 'plugins';
  scope: 'global' | 'preset' | 'card';
  owner: string;
  label: string;
  id: string;
}
export interface Hit {
  kind: Kind;
  title: string;
  id: string;
  note?: string;
  alias?: string;
  parent?: string;
  row?: RowTarget;
  chat?: RecentChat;
  // Only read when the user explicitly requests a body search.
  body?: () => string;
  shortcut?: ShortcutActionId;
  tab?: GlobalTab;
}

// Hits are immutable snapshots. Remember only normalized names/aliases, never body text.
const keys = new WeakMap<Hit, { title: string; alias: string }>();
export function createMatcher(query: string, bodies = false) {
  const q = searchKey(query);
  const scores: Hit[][] = [[], [], [], [], []];
  function add(item: Hit) {
    if (!q) return;
    let key = keys.get(item);
    if (!key) {
      key = { title: searchKey(item.title), alias: item.alias ? searchKey(item.alias) : '' };
      keys.set(item, key);
    }
    if (key.title === q) scores[0].push(item);
    else if (key.title.startsWith(q)) scores[1].push(item);
    else if (key.title.includes(q)) scores[2].push(item);
    else if (key.alias.includes(q)) scores[3].push(item);
    else if (bodies && item.body && (item.kind === 'entry' || item.kind === 'prompt')) {
      const text = item.body();
      if (searchKey(text).includes(q)) {
        const i = Math.max(0, text.toLowerCase().indexOf(query.trim().toLowerCase()) - 10);
        scores[4].push({ ...item, body: undefined, note: item.parent + ' · 正文：' + text.slice(i, i + 48).replace(/\s+/g, ' ') });
      }
    }
  }
  return { add, scores };
}

// Merge only hits, never rescan the previous batches when a new book arrives.
export function mergeScores(...sources: Hit[][][]): Hit[] {
  const hits: Hit[] = [], features: Hit[] = [];
  for (let i = 0; i < 5; i++) for (const source of sources) {
    for (const hit of source[i] ?? []) (hit.kind === 'feature' ? features : hits).push(hit);
  }
  return hits.length ? hits : features;
}

export function rankHits(list: readonly Hit[], query: string, bodies = false): Hit[] {
  const matcher = createMatcher(query, bodies);
  list.forEach(matcher.add);
  return mergeScores(matcher.scores);
}

export function rowKey(row: Pick<RowTarget, 'tab' | 'scope' | 'owner' | 'id'>): string {
  return JSON.stringify([row.tab, row.scope, row.owner, row.id]);
}

export function* entries(kind: 'prompt' | 'entry', parent: string, raw: unknown, bodies: boolean): Generator<Hit> {
  if (!raw || typeof raw !== 'object') return;
  for (const key in raw) {
    if (!Object.hasOwn(raw, key)) continue;
    const item = (raw as Record<string, any>)[key];
    if (!item || typeof item !== 'object') continue;
    const prompt = kind === 'prompt';
    if (prompt && (item.marker || !item.identifier)) continue;
    const id = String(prompt ? item.identifier : key);
    const title = String((prompt ? item.name : item.comment || item.key?.[0]) || ('条目 ' + id));
    const hit: Hit = { kind, title, id, parent, note: parent };
    if (bodies) hit.body = () => String(item.content ?? '');
    yield hit;
  }
}

export function entryHits(kind: 'prompt' | 'entry', parent: string, raw: unknown): Hit[] {
  return Array.from(entries(kind, parent, raw, true));
}

// Cached promises can complete in a single microtask chain. Yield to a real browser
// task even when no network I/O is required. One budget per two concurrent readers.
export function timeSlice(ms = 5) {
  let start = performance.now();
  let pause: Promise<void> | undefined;
  return () => {
    if (!pause && performance.now() - start >= ms) {
      pause = new Promise<void>(resolve => setTimeout(() => {
        start = performance.now();
        pause = undefined;
        resolve();
      }, 0));
    }
    return pause;
  };
}

/** Keep only names + stable targets between searches, never an entire book or closure. */
export class BookTitles {
  private cache = new Map<string, Hit[]>();
  get(name: string) { return this.cache.get(name); }
  invalidate(name?: string) { if (name) this.cache.delete(name); else this.cache.clear(); }
  prune(names: Set<string>) {
    for (const key of this.cache.keys()) if (!names.has(key)) this.cache.delete(key);
  }
  set(name: string, rows: Hit[]) { this.cache.set(name, rows); }
}

export async function readBooks(names: string[], read: (name: string) => Promise<unknown>,
  alive: () => boolean, publish: (entries: Hit[], missing: number) => void,
  options?: { titles: BookTitles; bodies: boolean; match: (hit: Hit) => void }) {
  let next = 0;
  const pause = timeSlice();
  const worker = async () => {
    while (next < names.length && alive()) {
      const wait = pause();
      if (wait) await wait;
      if (!alive() || next >= names.length) return;
      const name = names[next++];
      try {
        const cached = !options?.bodies && options?.titles.get(name);
        const data = cached ? null : await read(name) as { entries?: unknown } | undefined;
        if (!alive()) return;
        if (!cached && !data?.entries) { publish([], 1); continue; }
        const rows: Hit[] = cached || [];
        const source = cached || entries('entry', name, data?.entries, options?.bodies ?? true);
        for (const hit of source) {
          const yieldNow = pause();
          if (yieldNow) await yieldNow;
          if (!alive()) return;
          options?.match(hit);
          if (!cached) {
            if (options?.bodies) delete hit.body;
            rows.push(hit);
          }
        }
        if (!alive()) return;
        if (!cached) options?.titles.set(name, rows);
        publish(rows, 0);
      } catch { if (alive()) publish([], 1); }
    }
  };
  await Promise.all([worker(), worker()]);
}

// One index per mounted drawer. Building an index and matching a word are
// separate jobs: a new word reuses the prefix instead of restarting at item 0.
export interface DetailResult {
  scores: Hit[][];
  pending: boolean;
  failed: boolean;
}

export function detailIndex<T extends { query: string; bodies: boolean }>(
  source: (fail: () => void) => Iterable<Hit | undefined>,
  publish: (task: T, result: DetailResult) => void,
) {
  let rows: Hit[] = [], ready = false, failed = false;
  let stopped = false, building = false, dirty = false;
  let quiet: ReturnType<typeof setTimeout> | undefined;
  let deadline: ReturnType<typeof setTimeout> | undefined;
  let initial: ReturnType<typeof setTimeout> | undefined;
  let request: T;
  function reader(task: T, replacing = false) {
    return { task, replacing, matcher: createMatcher(task.query, task.bodies), cursor: 0, busy: false, sent: 0, last: 0 };
  }
  let current: ReturnType<typeof reader>;

  async function match() {
    const job = current;
    if (stopped || job.busy) return;
    job.busy = true;
    const pause = timeSlice();
    const update = (done: boolean) => {
      const scores = job.matcher.scores;
      const count = scores.reduce((total, hits) => total + hits.length, 0);
      if (!done && (job.replacing || count === job.sent || (job.sent && performance.now() - job.last < 80))) return;
      job.sent = count;
      job.last = performance.now();
      publish(job.task, { scores: done ? scores : scores.map(hits => hits.slice()), pending: !done, failed });
    };
    while (job.cursor < rows.length) {
      try { job.matcher.add(rows[job.cursor]); } catch { failed = true; }
      job.cursor++;
      const wait = pause();
      if (wait) {
        update(false);
        await wait;
        if (stopped || current !== job) return;
      }
    }
    job.busy = false;
    update(ready);
  }

  async function build() {
    if (stopped || building) return;
    clearTimeout(quiet);
    clearTimeout(deadline);
    deadline = undefined;
    building = true;
    dirty = false;
    const refresh = ready;
    const next: Hit[] = refresh ? [] : rows;
    let lost = false;
    const pause = timeSlice();
    try {
      for (const hit of source(() => { lost = true; })) {
        if (hit) next.push(hit);
        const wait = pause();
        if (wait) {
          if (!refresh) void match();
          await wait;
          if (stopped) return;
        }
      }
    } catch { lost = true; }
    // Refresh in the background. Keep the last usable results visible until
    // the replacement is ready, even if settings events keep arriving.
    rows = next;
    failed = lost || (!refresh && failed);
    ready = true;
    building = false;
    if (refresh) current = reader(request, true);
    void match();
    if (dirty) invalidate();
  }

  function invalidate() {
    if (stopped) return;
    dirty = true;
    if (building || !ready) return;
    clearTimeout(quiet);
    quiet = setTimeout(build, 350);
    // A continuous stream of unrelated events must not hide a real edit forever.
    deadline ??= setTimeout(build, 2500);
  }

  return {
    search(task: T) {
      request = task;
      current = reader(task);
      if (!ready && !building && initial === undefined) initial = setTimeout(build, 0);
      if (ready || rows.length) void match();
    },
    invalidate,
    stop() {
      stopped = true;
      clearTimeout(initial);
      clearTimeout(quiet);
      clearTimeout(deadline);
    },
  };
}
