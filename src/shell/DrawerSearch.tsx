import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { batch, signal } from '@preact/signals';
import { BookTitles, createMatcher, entries, labels, mergeScores, readBooks, rowKey, timeSlice, type Hit, type Kind, type RowTarget } from '../core/drawerSearch';
import { FEATURE_SHORTCUTS } from '../core/globalSearch';
import { ctx, loaded, settings, toast, type Any } from '../st/st';
import { allCharacters, archiveVersion, currentPresetName, globalRegexScripts, installedExtensions, presetNames, switchPreset, worldNames, readPresetBodies } from '../tools/cards/cards';
import { currentGroups, thInstalled, thTick } from '../tools/scripts/th';
import { regexHubTick } from '../tools/studio/regexHub';
import { chatNotesTick, getChatAlias } from '../tools/chatNotes';
import { showSeg } from '../ui/pages/scope';
import { GLOBAL_TAB_LABELS, GLOBAL_TABS, openDetail, openGlobal, openStarPortPreset, openStarPortWorldbook, requestedDrawerRow, requestedRegex } from '../ui/views';
import { recentChats, openRecentChat, prettyChatName, refreshRecentSoon } from './recent';
import { charsTick } from './characters';

const icons: Record<Kind, string> = {
  card:'fa-user', chat:'fa-comment-dots', preset:'fa-sliders', prompt:'fa-list', world:'fa-book-atlas',
  entry:'fa-bookmark', regex:'fa-code', scripts:'fa-scroll', plugins:'fa-puzzle-piece', feature:'fa-compass',
};

function readNames(): Hit[] {
  const out: Hit[] = [];
  for (const c of allCharacters()) {
    const id = String(c.avatar), title = String(c.name || id);
    out.push({ kind: 'card', id, title, alias: id, note: id.replace(/\.png$/i, '') });
  }
  const notes = settings().chatNotes;
  for (const chat of recentChats.value) {
    const alias = getChatAlias(chat, notes);
    const name = prettyChatName(chat.chatId, chat.name);
    out.push({ kind: 'chat', id: chat.key, chat, title: alias || name || chat.name,
      alias: [chat.name, name, chat.preview, chat.chatId].join('\n'), note: [chat.name, chat.preview].filter(Boolean).join(' · ') });
  }
  for (const name of presetNames()) out.push({ kind: 'preset', id: name, title: name });
  for (const name of worldNames()) out.push({ kind: 'world', id: name, title: name });
  for (const p of installedExtensions()) out.push({ kind: 'plugins', id: p.id, title: p.name, alias: p.id, note: p.id,
    row: { tab: 'plugins', scope: 'global', owner: '', label: p.name, id: p.id } });
  for (const tab of GLOBAL_TABS) out.push({ kind: 'feature', title: GLOBAL_TAB_LABELS[tab], id: tab, tab });
  for (const s of FEATURE_SHORTCUTS) out.push({ kind: 'feature', title: s.title, id: s.id, note: s.parent, alias: s.keywords, shortcut: s.id });
  return out;
}

// Script trees and preset contents need not delay the first local hits.
function* readDetails(): Generator<Hit> {
  const out: Hit[] = [];
  const groups = thInstalled() ? currentGroups() : [];
  function addRules(scope: RowTarget['scope'], owner: string, label: string, regex: Any, scripts: Any) {
    const source = scope === 'global' ? '全局' : (scope === 'preset' ? '预设' : '角色卡') + ' / ' + label;
    const add = (tab: 'regex' | 'scripts', id: string, title: string, folder = '') => {
      if (!id || !title) return;
      out.push({ kind: tab, id, title, row: { tab, scope, owner, label, id }, note: source + (folder ? ' / ' + folder : '') });
    };
    if (Array.isArray(regex)) regex.forEach((r, i) => {
      if (r) add('regex', String(r.id ?? ((scope === 'card' ? 'character' : scope) + '_' + i)), String(r.script_name ?? r.scriptName ?? ''));
    });
    if (!groups.length) return;
    const nodes = groups.find(g => g.kind === (scope === 'card' ? 'character' : scope) && g.key === owner)?.nodes ?? scripts;
    if (Array.isArray(nodes)) for (const node of nodes) {
      const folder = node?.type === 'folder';
      const children = folder ? node.scripts : [node];
      if (Array.isArray(children)) for (const script of children)
        if (script?.id && script.name) add('scripts', String(script.id), String(script.name), folder ? node.name : '');
    }
  }

  for (const c of allCharacters()) {
    const id = String(c.avatar), title = String(c.name || id);
    const ext = c.data?.extensions ?? {};
    let helper = ext.tavern_helper;
    if (Array.isArray(helper)) { try { helper = Object.fromEntries(helper); } catch { helper = null; } }
    addRules('card', id, title, ext.regex_scripts, helper?.scripts ?? ext.TavernHelper_scripts);
    yield* out;
    out.length = 0;
  }
  addRules('global', '', '全局', globalRegexScripts(), []);
  yield* out;
  out.length = 0;
  for (const [name, preset] of readPresetBodies()) {
    yield* entries('prompt', name, preset?.prompts, true);
    addRules('preset', name, name, preset?.extensions?.regex_scripts, preset?.extensions?.tavern_helper?.scripts);
    yield* out;
    out.length = 0;
  }
}

async function jump(hit: Hit, valid: () => boolean): Promise<boolean> {
  if (hit.row) {
    const row = hit.row;
    batch(() => {
      if (row.tab !== 'plugins') showSeg(row.tab, row.scope === 'global' ? 'now' : row.scope === 'preset' ? 'presets' : 'cards');
      requestedRegex.value = null;
      openGlobal(row.tab, { asSheet: true });
      requestedDrawerRow.value = row;
    });
  } else if (hit.chat) await openRecentChat(hit.chat);
  else if (hit.kind === 'card') openDetail({ kind: 'card', avatar: hit.id }, '搜索结果');
  else if (hit.kind === 'feature') {
    if (hit.shortcut) {
      const { executeShortcutAction } = await import('./SheetBody');
      if (!valid()) return false;
      openGlobal();
      executeShortcutAction(hit.shortcut);
    } else if (hit.tab) openGlobal(hit.tab);
  } else {
    const preset = hit.kind === 'preset' || hit.kind === 'prompt';
    const name = hit.parent ?? hit.id;
    const domain = preset ? 'preset' : 'worldbook';
    const m = await import('../bundled/stitcher');
    if (!valid()) return false;
    const pending = m.pendingInlineStitcherTarget(domain);
    if (pending !== null && pending !== name) {
      toast('warning', '工作台还有未保存的内容，请先保存或取消后再跳转。');
      return false;
    }
    const names = preset ? presetNames() : worldNames();
    if (!names.includes(name)) { toast('warning', '目标已删除或改名，请重新搜索。'); return false; }
    const options = { asSheet: true, entryId: hit.parent ? hit.id : undefined };
    if (preset) {
      if (name !== currentPresetName() && !await switchPreset(name)) return false;
      if (!valid() || currentPresetName() !== name) return false;
      openStarPortPreset(name, options);
    } else openStarPortWorldbook(name, options);
  }
  return true;
}

function Mark({ text, query }: { text: string; query: string }) {
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  return i === -1 ? <>{text}</> : <>{text.slice(0, i)}<mark>{text.slice(i, i + query.length)}</mark>{text.slice(i + query.length)}</>;
}

// The host's cached loadWorldInfo can still clone the whole document. Retain only
// lightweight titles in this page, scoped to its event bus. Never persist user data.
const indexes = new WeakMap<object, { titles: BookTitles; tick: ReturnType<typeof signal<number>> }>();
function bookIndex() {
  const c = ctx(), owner = c.eventSource ?? c.accountStorage ?? loaded.worldInfo ?? loaded;
  const existing = indexes.get(owner);
  if (existing) return existing;
  const titles = new BookTitles(), tick = signal(0);
  const index = { titles, tick };
  indexes.set(owner, index);
  c.eventSource?.on?.(c.eventTypes?.WORLDINFO_UPDATED ?? 'worldinfo_updated', (name: unknown) => {
    titles.invalidate(typeof name === 'string' ? name.trim() : undefined);
    tick.value++;
  });
  return index;
}

function useBookResults(query: string, bodies: boolean, names: string[]) {
  const index = useMemo(bookIndex, []);
  // SETTINGS_UPDATED can fire for unrelated changes. Only restart for an actual
  // change of book list/content, a committed query, or explicit body search.
  const catalog = useMemo(() => JSON.stringify(names), [names]);
  const task = useMemo(() => ({ names, query, bodies }), [catalog, index.tick.value, query, bodies]);
  const [state, setState] = useState<{ task: typeof task; scores: Hit[][]; pending: boolean; failed: number }>();
  useLayoutEffect(() => {
    let alive = true, refresh = 0, failed = 0, timer = 0;
    const matcher = createMatcher(query, bodies);
    const { titles } = index;
    const version = index.tick.peek();
    const all = new Set(task.names);
    titles.prune(all);
    const cached: string[] = [], missing: string[] = [];
    for (const name of all) (!bodies && titles.get(name) ? cached : missing).push(name);
    const update = (pending: boolean) => {
      clearTimeout(refresh);
      refresh = 0;
      if (alive) setState({ task, scores: matcher.scores.map(group => group.slice()), pending, failed });
    };
    const read = (list: string[]) => {
      const host = loaded.worldInfo;
      const loader = host?.loadWorldInfo ?? ctx().loadWorldInfo;
      // Luker exposes a read-only peek; never mutate or retain host entries.
      // On other hosts and cache misses use the regular document loader.
      const readBook = async (name: string) => host?.worldInfoCache?.peek?.(name) ?? loader(name);
      return readBooks(list, readBook, () => alive && version === index.tick.peek(), (_, lost) => {
        failed += lost;
        if (!refresh) refresh = window.setTimeout(() => update(true), 120);
      }, { titles, bodies, match: matcher.add });
    };
    const run = async () => {
      if (cached.length) await read(cached);
      if (!alive) return;
      if (cached.length || !missing.length) update(!!missing.length);
      if (missing.length) {
        // Reset the quiet window on edits. Explicit deep search needs no delay.
        timer = window.setTimeout(async () => {
          await read(missing);
          if (alive) update(false);
        }, bodies ? 0 : 220);
      }
    };
    // Warm title-only matches can settle before paint. Large indexes yield in readBooks.
    void run();
    return () => { alive = false; clearTimeout(timer); clearTimeout(refresh); };
  }, [task]);
  return state?.task === task ? state : { scores: [], pending: !!names.length, failed: 0 };
}

function useDetails(query: string, bodies: boolean) {
  const snapshot = useMemo<{ rows?: Hit[] }>(() => ({}), [archiveVersion.value, charsTick.value, thTick.value, regexHubTick.value]);
  const task = useMemo(() => ({ query, bodies, snapshot }), [query, bodies, snapshot]);
  const [state, setState] = useState<{ task: typeof task; scores: Hit[][] }>();
  useLayoutEffect(() => {
    let alive = true;
    const run = async () => {
      const matcher = createMatcher(query, bodies), pause = timeSlice();
      const rows: Hit[] = [];
      for (const hit of snapshot.rows ?? readDetails()) {
        const wait = pause();
        if (wait) await wait;
        if (!alive) return;
        if (!snapshot.rows) rows.push(hit);
        matcher.add(hit);
      }
      snapshot.rows ??= rows;
      setState({ task, scores: matcher.scores });
    };
    let timer = 0;
    if (snapshot.rows && !bodies) void run();
    else timer = window.setTimeout(run, 0);
    return () => { alive = false; clearTimeout(timer); };
  }, [task]);
  return state?.task === task ? state.scores : null;
}

export default function DrawerSearch({ query, onDone }: { query: string; onDone: () => void }) {
  const [filter, setFilter] = useState<Kind | ''>('');
  const [bodyQuery, setBodyQuery] = useState('');
  const [limit, setLimit] = useState(35);
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  const list = useRef<HTMLDivElement>(null);
  const revision = archiveVersion.value;
  const base = useMemo(readNames, [revision, recentChats.value, chatNotesTick.value, charsTick.value]);
  const selectedPreset = useMemo(currentPresetName, [revision]);
  const direct = useMemo(() => {
    const matcher = createMatcher(query);
    base.forEach(matcher.add);
    return matcher.scores;
  }, [base, query]);
  const deep = bodyQuery === query;
  const bookNames = useMemo(() => base.filter(hit => hit.kind === 'world').map(hit => hit.id), [base]);
  const books = useBookResults(query, deep, bookNames);
  const details = useDetails(query, deep);
  useEffect(() => {
    active.current = true;
    if (!recentChats.peek().length) refreshRecentSoon(100);
    return () => { active.current = false; };
  }, []);
  useLayoutEffect(() => { setFilter(''); setBodyQuery(''); setLimit(35); }, [query]);
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [query, filter]);
  const results = useMemo(() => mergeScores(direct, details ?? [], books.scores), [direct, details, books.scores]);
  const kinds = [...new Set(results.map(r => r.kind))];
  const filtered = filter && kinds.includes(filter) ? results.filter(r => r.kind === filter) : results;
  const select = async (item: Hit) => {
    if (busy) return;
    setBusy(true);
    try { if (await jump(item, () => active.current) && active.current) onDone(); }
    catch { toast('warning', '未能打开这个结果，请刷新后重试。'); }
    finally { if (active.current) setBusy(false); }
  };
  return <div class="stm-dsearch">
    {kinds.length > 0 && <div class="stm-dsearch-filters" role="group" aria-label="筛选匹配结果">
      {(['', ...kinds] as (Kind | '')[]).map(kind => <button type="button" key={kind}
        aria-pressed={kind === filter} onClick={() => { setFilter(kind); setLimit(35); }}>
        {kind ? labels[kind] : '全部 ' + results.length}
      </button>)}
    </div>}
    <div class="stm-dsearch-body" ref={list}>
      {filtered.slice(0, limit).map(hit => <button key={hit.row ? rowKey(hit.row) : JSON.stringify([hit.kind,hit.parent,hit.id])}
        class="stm-dsearch-hit" type="button" disabled={busy} onClick={() => void select(hit)}>
        <i class={'fa-solid fa-fw ' + icons[hit.kind]} aria-hidden="true" />
        <span><strong><Mark text={hit.title} query={query} /></strong>
          <small>{labels[hit.kind]}{hit.note ? ' · ' + hit.note : ''}</small>
        </span>
        <em>{hit.row ? '定位' : hit.kind === 'preset' || hit.kind === 'prompt'
          ? ((hit.parent ?? hit.id) === selectedPreset ? '编辑' : '切换后编辑') : '打开'}</em>
        <i class="fa-solid fa-chevron-right" aria-hidden="true" />
      </button>)}
      {filtered.length > limit && <button type="button" class="stn-recent-showmore" onClick={() => setLimit(limit + 35)}>显示更多（还有 {filtered.length - limit} 项）</button>}
      {!results.length && details && !books.pending && !books.failed && <div class="stn-recent-empty">没有匹配结果</div>}
      {bodyQuery !== query && <button type="button" class="stm-dsearch-deep" onClick={() => { setFilter(''); setBodyQuery(query); }}>
        <i class="fa-solid fa-magnifying-glass" /> 在预设和世界书正文里找 <i class="fa-solid fa-chevron-right" />
      </button>}
      {(!details || books.pending) && <small role="status">{deep ? '正在查找正文…' : !details ? '正在查找预设条目和脚本等…' : '正在查找世界书条目…'}</small>}
      {books.failed > 0 && <small role="status">{books.failed} 本世界书暂时未能读取</small>}
    </div>
  </div>;
}
