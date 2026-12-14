import { signal, type Signal } from '@preact/signals';
import { ctx } from '../st/st';
import { currentAccount, directory } from '../tools/lukerThemeBatch';
import type { StTheme } from './look';

export const stThemes = signal<StTheme[]>([]);
export const themesLoading = signal(false);
const compare = new Intl.Collator('zh').compare;
type Source = 'user' | 'builtin';
type Entry = { name: string; source?: Source };
type Catalogue = { entries: Entry[]; named: boolean };
const key = (t: Entry | StTheme) => (t.source ?? '') + ':' + t.name;
const select = () => typeof document === 'undefined' ? null : document.querySelector<HTMLSelectElement>('#themes');

function nativeCatalogue(): Catalogue | undefined {
  try {
    const rows = ctx().themes?.list?.();
    if (Array.isArray(rows) && rows.length && rows.every(t => typeof t?.name === 'string' && (t.source === 'user' || t.source === 'builtin'))) {
      return { entries: rows.map(({ name, source }) => ({ name, source })), named: true };
    }
  } catch { /* Some hosts expose the select before their theme manager. */ }
  const picker = select();
  if (!picker) return;
  const entries: Entry[] = [];
  for (const option of Array.from(picker.options)) {
    const name = option.dataset.themeName || option.value;
    const source = option.dataset.themeSource;
    if (!name || option.disabled && !source) continue;
    entries.push(source === 'builtin' || source === 'user' ? { name, source } : { name });
  }
  return { entries, named: entries.length > 0 && entries.every(e => e.source) };
}

let request = 0;
let pending: Promise<void> | undefined;
let signature: string | undefined;
let owner: unknown;
let handle: Promise<string> | undefined;
let watched: HTMLSelectElement | null = null;
let observer: MutationObserver | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;

function account() {
  return handle ??= currentAccount().catch(e => { handle = undefined; throw e; });
}

// Only observe the native option list, not the chat DOM. Luker rebuilds all
// options in one turn; ST appends an option even after a long import dialog.
export function watchThemeCatalogue() {
  const picker = select();
  if (picker === watched || typeof MutationObserver === 'undefined') return;
  observer?.disconnect();
  watched = picker;
  if (!picker) return;
  observer = new MutationObserver(() => {
    clearTimeout(timer);
    // Classic ST imports files in succession. Wait for the last option before
    // downloading settings again. Luker only needs a local list comparison.
    const named = typeof ctx().themes?.list === 'function' || picker.options[0]?.dataset.themeSource;
    timer = setTimeout(() => { if (signature != null || stThemes.peek().length) void syncThemeCatalogue(); }, named ? 100 : 450);
  });
  observer.observe(picker, { childList: true, subtree: true, attributes: true, attributeFilter: ['value','data-theme-name','data-theme-source'] });
}

function publish(entries: Entry[], fresh: boolean) {
  const previous = new Map(stThemes.peek().map(t => [key(t), t]));
  const seen = new Set<string>();
  const list: StTheme[] = [];
  for (const row of entries) {
    const id = key(row);
    if (seen.has(id)) continue;
    seen.add(id);
    const old = previous.get(id);
    list.push(!fresh && old ? old : { ...row, _summary: true });
  }
  list.sort((a, b) => compare(a.name, b.name));
  const original = stThemes.peek();
  if (original.length !== list.length || list.some((t,i) => original[i] !== t)) stThemes.value = list;
}

// Reopening or importing compares names only. A manual refresh also rechecks
// the server, including restores made without rebuilding the native select.
export function syncThemeCatalogue(): Promise<void> {
  watchThemeCatalogue();
  const catalog = nativeCatalogue();
  if (!catalog) return stThemes.peek().length ? Promise.resolve() : loadThemes();
  const next = JSON.stringify(catalog.entries.map(key));
  if (signature === next && owner === ctx().accountStorage && (stThemes.peek().length || !catalog.entries.length)) {
    return pending ?? Promise.resolve();
  }
  return loadThemes(false, catalog);
}

export function loadThemes(force = false, catalogue?: Catalogue): Promise<void> {
  if (!force && pending && !catalogue) return pending;
  const catalog = catalogue ?? nativeCatalogue();
  const store = ctx().accountStorage;
  const changed = owner !== store;
  if (changed || force) handle = undefined;
  owner = store;
  const ticket = ++request;
  signature = catalog ? JSON.stringify(catalog.entries.map(key)) : undefined;
  if (changed || (!force && (catalog?.entries.length || catalogue))) publish(catalog?.entries ?? [], changed);
  const named = catalog?.named;
  if (named && !force) {
    themesLoading.value = false;
    pending = undefined;
    return Promise.resolve();
  }
  themesLoading.value = true;
  const current = () => ticket === request && store === ctx().accountStorage;
  pending = (async () => {
    try {
      if (named) {
        const dir = await directory(await account());
        if (current()) publish([
          ...Array.from(dir.user, name => ({name, source:'user' as const})),
          ...Array.from(dir.builtin, name => ({name, source:'builtin' as const})),
        ], true);
        return;
      }
      // Classic ST and TRT have no per-theme read API. Make names searchable
      // immediately, then fill their documents with a single shared read.
      const res = await fetch('/api/settings/get', {method:'POST', headers:ctx().getRequestHeaders(), body:'{}', cache:'no-store'});
      if (!res.ok) throw Error();
      const data = await res.json();
      if (!current()) return;
      if (!Array.isArray(data?.themes)) throw Error();
      const list: StTheme[] = data.themes.filter((t: StTheme) => typeof t?.name === 'string' && t.name);
      const got = new Set(list.map(t => t.name));
      // Native import may have updated the dropdown before settings caught up.
      if (!force && catalog) {
        for (const t of stThemes.peek()) if (!got.has(t.name)) list.push(t);
      }
      stThemes.value = list.sort((a,b) => compare(a.name,b.name));
    } catch {
      // Keep live names searchable. The next visit can retry a failed read.
      if (current() && !named) signature = undefined;
    }
  })().finally(() => {
    if (ticket === request) { themesLoading.value = false; pending = undefined; }
  });
  return pending;
}

// Detail signals are per entry: a thumbnail completing must not rebuild the
// entire library, rerun the search or reapply the current character's CSS.
type Detail = { doc: Signal<StTheme | undefined>; pending?: Promise<StTheme | undefined> };
const details = new WeakMap<StTheme, Detail>();
function detail(row: StTheme) {
  let state = details.get(row);
  if (!state) {
    state = { doc: signal<StTheme | undefined>(undefined) };
    details.set(row, state);
  }
  return state;
}

export function themeDocument(row?: StTheme): StTheme | undefined {
  return row?._summary ? detail(row).doc.value : row;
}

let active = 0;
const waiting: Array<() => void> = [];
async function readDocument(row: StTheme, store: unknown): Promise<StTheme | undefined> {
  if (row.source !== 'user' && row.source !== 'builtin') {
    await pending;
    const full = stThemes.peek().find(t => t.name === row.name && !t._summary);
    return store === ctx().accountStorage ? full : undefined;
  }
  if (active >= 4) await new Promise<void>(resolve => waiting.push(resolve));
  active++;
  try {
    if (store !== ctx().accountStorage || !stThemes.peek().includes(row)) return;
    const query = new URLSearchParams({name:row.name, source:row.source, account:await account()});
    const res = await fetch('/api/themes/get?' + query, {credentials:'same-origin', cache:'no-store', redirect:'error', signal:AbortSignal.timeout(15000)});
    if (!res.ok) return;
    const raw = await res.json();
    if (raw?.name !== row.name || raw._summary || (raw.source && raw.source !== row.source) ||
        (row.source === 'user' && raw.builtin) || store !== ctx().accountStorage || !stThemes.peek().includes(row)) return;
    // Preview keys include the source. Preserve the same identity as the
    // corresponding entry from the host's settings response.
    return { ...raw, source: row.source, builtin: row.source === 'builtin' };
  } finally {
    active--;
    waiting.shift()?.();
  }
}

export function loadThemeDocument(row?: StTheme): Promise<StTheme | undefined> {
  if (!row?._summary) return Promise.resolve(row);
  if (owner !== ctx().accountStorage) return Promise.resolve(undefined);
  const state = detail(row);
  if (state.doc.peek()) return Promise.resolve(state.doc.peek());
  return state.pending ??= readDocument(row, ctx().accountStorage).then(doc => {
    if (doc) state.doc.value = doc;
    return doc;
  }).catch(() => undefined).finally(() => { state.pending = undefined; });
}
