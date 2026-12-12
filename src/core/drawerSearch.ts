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

export function rankHits(list: readonly Hit[], query: string, bodies = false): Hit[] {
  const q = searchKey(query);
  if (!q) return [];
  const scores: Hit[][] = [[], [], [], [], []];
  for (const item of list) {
    const title = searchKey(item.title);
    if (title === q) scores[0].push(item);
    else if (title.startsWith(q)) scores[1].push(item);
    else if (title.includes(q)) scores[2].push(item);
    else if (item.alias && searchKey(item.alias).includes(q)) scores[3].push(item);
    else if (bodies && item.body && (item.kind === 'entry' || item.kind === 'prompt')) {
      const text = item.body();
      if (searchKey(text).includes(q)) {
        const i = Math.max(0, text.toLowerCase().indexOf(query.trim().toLowerCase()) - 10);
        scores[4].push({ ...item, note: item.parent + ' · 正文：' + text.slice(i, i + 48).replace(/\s+/g, ' ') });
      }
    }
  }
  const hits = scores.flat();
  const objects = hits.filter(item => item.kind !== 'feature');
  return objects.length ? objects : hits;
}

export function rowKey(row: Pick<RowTarget, 'tab' | 'scope' | 'owner' | 'id'>): string {
  return JSON.stringify([row.tab, row.scope, row.owner, row.id]);
}

export function entryHits(kind: 'prompt' | 'entry', parent: string, raw: unknown): Hit[] {
  if (!raw || typeof raw !== 'object') return [];
  const out: Hit[] = [];
  for (const [key, item] of Object.entries(raw)) {
    if (!item || typeof item !== 'object') continue;
    const prompt = kind === 'prompt';
    if (prompt && (item.marker || !item.identifier)) continue;
    const id = String(prompt ? item.identifier : key);
    const title = String((prompt ? item.name : item.comment || item.key?.[0]) || ('条目 ' + id));
    out.push({ kind, title, id, parent, note: parent, body: () => String(item.content ?? '') });
  }
  return out;
}

/** Read at most two books concurrently; don't keep loading a closed drawer. */
export async function readBooks(names: string[], read: (name: string) => Promise<unknown>,
  alive: () => boolean, publish: (entries: Hit[], missing: number) => void): Promise<void> {
  let next = 0;
  const worker = async () => {
    while (next < names.length && alive()) {
      const name = names[next++];
      let entries: Hit[] = [], missing = 0;
      try {
        const data = await read(name) as { entries?: unknown } | undefined;
        if (data?.entries) entries = entryHits('entry', name, data.entries);
        else missing = 1;
      } catch { missing = 1; }
      if (alive()) publish(entries, missing);
    }
  };
  await Promise.all([worker(), worker()]);
}
