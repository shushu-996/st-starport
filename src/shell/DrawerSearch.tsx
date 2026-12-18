import { ModuleArt } from '../ui/ModuleArt';
import { searchModule } from '../core/searchModule';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { batch, signal } from '@preact/signals';
import { BookTitles, createMatcher, entries, labels, mergeScores, readBooks, rowKey, detailIndex, type DetailResult, type Hit, type Kind, type RowTarget } from '../core/drawerSearch';
import { FEATURE_SHORTCUTS } from '../core/globalSearch';
import { ctx, loaded, settings, toast, type Any } from '../st/st';
import { allCharacters, archiveVersion, currentPresetName, globalRegexScripts, installedExtensions, presetNames, switchPreset, worldNames, readPresetBodies } from '../tools/cards/cards';
import { thTick } from '../tools/scripts/th';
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

// Yield metadata first. Explicit deep searches resolve the body lazily in
// createMatcher; a normal search never reads prompt text or script code.
function* readDetails(fail: () => void): Generator<Hit | undefined> {
  const presets: [string, Any][] = [];
  try {
    for (const [name, preset] of readPresetBodies()) {
      presets.push([name, preset]);
      try { yield* entries('prompt', name, preset?.prompts, true); }
      catch { fail(); }
      yield undefined; // budget checkpoint even for a preset without prompts
    }
  } catch { fail(); }

  // Resolve current script titles against TavernHelper's live trees. Keep
  // the same owner keys as currentGroups(), without parsing script bodies.
  const groups = new Map<string, Any[]>();
  const helper = (window as Any).TavernHelper;
  const installed = !!helper?.getScriptTrees;
  if (installed) {
    const live = (scope: RowTarget['scope'], owner: string, type: string) => {
      try {
        const tree = helper.getScriptTrees({ type });
        if (Array.isArray(tree)) groups.set(scope + ':' + owner, tree);
      } catch { fail(); }
    };
    live('global', '', 'global');
    yield undefined;
    try {
      const c = ctx();
      const preset = c.getPresetManager?.('openai')?.getSelectedPresetName?.();
      if (preset) live('preset', String(preset), 'preset');
      const id = c.characterId;
      const ch = !c.groupId && id != null && id !== '' && c.characters?.[Number(id)];
      if (ch) live('card', String(ch.avatar), 'character');
    } catch { fail(); }
  }

  function* rules(scope: RowTarget['scope'], owner: string, label: string, regex: Any, scripts: Any): Generator<Hit> {
    const source = scope === 'global' ? '全局' : (scope === 'preset' ? '预设' : '角色卡') + ' / ' + label;
    if (Array.isArray(regex)) for (let i = 0; i < regex.length; i++) {
      const r = regex[i];
      if (!r) continue;
      const id = String(r.id ?? ((scope === 'card' ? 'character' : scope) + '_' + i));
      const title = String(r.script_name ?? r.scriptName ?? '');
      if (id && title) yield { kind: 'regex', id, title, row: { tab: 'regex', scope, owner, label, id }, note: source };
    }
    if (!installed) return;
    const nodes = groups.get(scope + ':' + owner) ?? scripts;
    if (Array.isArray(nodes)) for (const node of nodes) {
      const folder = node?.type === 'folder';
      const children = folder ? node.scripts : [node];
      if (Array.isArray(children)) for (const script of children) {
        if (!script?.id || !script.name) continue;
        const id = String(script.id);
        yield { kind: 'scripts', id, title: String(script.name), row: { tab: 'scripts', scope, owner, label, id },
          note: source + (folder && node.name ? ' / ' + node.name : '') };
      }
    }
  }

  try { yield* rules('global', '', '全局', globalRegexScripts(), []); }
  catch { fail(); }
  for (const [name, preset] of presets) {
    try { yield* rules('preset', name, name, preset?.extensions?.regex_scripts, preset?.extensions?.tavern_helper?.scripts); }
    catch { fail(); }
    yield undefined;
  }
  for (const c of allCharacters()) {
    try {
      const id = String(c.avatar), title = String(c.name || id);
      const ext = c.data?.extensions ?? {};
      let stored = ext.tavern_helper;
      if (Array.isArray(stored)) { try { stored = Object.fromEntries(stored); } catch { stored = null; } }
      yield* rules('card', id, title, ext.regex_scripts, stored?.scripts ?? ext.TavernHelper_scripts);
    } catch { fail(); }
    yield undefined;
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
  const task = useMemo(() => ({ query, bodies }), [query, bodies]);
  const [state, setState] = useState<{ task: typeof task; result: DetailResult }>();
  const index = useMemo(() => detailIndex<typeof task>(readDetails,
    (task, result) => setState({ task, result })), []);
  const revision = [archiveVersion.value, charsTick.value, thTick.value, regexHubTick.value].join(':');
  const last = useRef(revision);
  useLayoutEffect(() => () => index.stop(), [index]);
  useLayoutEffect(() => { index.search(task); }, [task, index]);
  useLayoutEffect(() => {
    if (revision !== last.current) {
      last.current = revision;
      index.invalidate();
    }
  }, [revision, index]);
  return state?.task === task ? state.result : undefined;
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
  const results = useMemo(() => mergeScores(direct, details?.scores ?? [], books.scores), [direct, details, books.scores]);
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
    {kinds.length > 0 && <div data-stn-part="segments" class="stm-dsearch-filters" role="group" aria-label="筛选匹配结果">
      {(['', ...kinds] as (Kind | '')[]).map(kind => <button type="button" key={kind}
        aria-pressed={kind === filter} onClick={() => { setFilter(kind); setLimit(35); }}>
        {kind ? labels[kind] : '全部 ' + results.length}
      </button>)}
    </div>}
    <div class="stm-dsearch-body" data-stn-results="" ref={list}>
      {filtered.slice(0, limit).map(hit => <button key={hit.row ? rowKey(hit.row) : JSON.stringify([hit.kind,hit.parent,hit.id])}
        class="stm-dsearch-hit" type="button" data-stn-part="option" data-module={searchModule(hit.kind,hit.tab,hit.shortcut)} disabled={busy} onClick={() => void select(hit)}>
        <ModuleArt fallback={icons[hit.kind]}/>
        <span><strong data-stn-part="option-label"><Mark text={hit.title} query={query} /></strong>
          <small>{labels[hit.kind]}{hit.note ? ' · ' + hit.note : ''}</small>
        </span>
        <em>{hit.row ? '定位' : hit.kind === 'preset' || hit.kind === 'prompt'
          ? ((hit.parent ?? hit.id) === selectedPreset ? '编辑' : '切换后编辑') : '打开'}</em>
        <i class="fa-solid fa-chevron-right" aria-hidden="true" />
      </button>)}
      {filtered.length > limit && <button type="button" class="stn-recent-showmore" onClick={() => setLimit(limit + 35)}>显示更多（还有 {filtered.length - limit} 项）</button>}
      {!results.length && details && !details.pending && !details.failed && !books.pending && !books.failed && <div class="stn-recent-empty">没有匹配结果</div>}
      {bodyQuery !== query && <button type="button" data-stn-part="list-row" class="stm-dsearch-deep" onClick={() => { setFilter(''); setBodyQuery(query); }}>
        <i class="fa-solid fa-magnifying-glass" /> 在预设和世界书正文里找 <i class="fa-solid fa-chevron-right" />
      </button>}
      {(!details || details.pending || books.pending) && <small role="status">{deep ? '正在查找正文…' : !details || details.pending ? '正在查找预设条目和脚本等…' : '正在查找世界书条目…'}</small>}
      {details?.failed && <small role="status">部分条目暂时未能读取</small>}
      {books.failed > 0 && <small role="status">{books.failed} 本世界书暂时未能读取</small>}
    </div>
  </div>;
}
