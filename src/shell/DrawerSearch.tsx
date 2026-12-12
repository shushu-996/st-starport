import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { batch } from '@preact/signals';
import { entryHits, labels, rankHits, readBooks, rowKey, type Hit, type Kind, type RowTarget } from '../core/drawerSearch';
import { FEATURE_SHORTCUTS } from '../core/globalSearch';
import { ctx, loaded, toast, type Any } from '../st/st';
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

function readObjects(): Hit[] {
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
    out.push({ kind: 'card', id, title, alias: id, note: id.replace(/\.png$/i, '') });
    const ext = c.data?.extensions ?? {};
    let helper = ext.tavern_helper;
    if (Array.isArray(helper)) { try { helper = Object.fromEntries(helper); } catch { helper = null; } }
    addRules('card', id, title, ext.regex_scripts, helper?.scripts ?? ext.TavernHelper_scripts);
  }
  for (const chat of recentChats.value) {
    const alias = getChatAlias(chat);
    const name = prettyChatName(chat.chatId, chat.name);
    out.push({ kind: 'chat', id: chat.key, chat, title: alias || name || chat.name,
      alias: [chat.name, name, chat.preview, chat.chatId].join('\n'), note: [chat.name, chat.preview].filter(Boolean).join(' · ') });
  }
  addRules('global', '', '全局', globalRegexScripts(), []);
  for (const [name, preset] of readPresetBodies()) {
    out.push({ kind: 'preset', id: name, title: name });
    out.push(...entryHits('prompt', name, preset?.prompts));
    addRules('preset', name, name, preset?.extensions?.regex_scripts, preset?.extensions?.tavern_helper?.scripts);
  }
  for (const name of worldNames()) out.push({ kind: 'world', id: name, title: name });
  for (const p of installedExtensions()) out.push({ kind: 'plugins', id: p.id, title: p.name, alias: p.id, note: p.id,
    row: { tab: 'plugins', scope: 'global', owner: '', label: p.name, id: p.id } });
  for (const tab of GLOBAL_TABS) out.push({ kind: 'feature', title: GLOBAL_TAB_LABELS[tab], id: tab, tab });
  for (const s of FEATURE_SHORTCUTS) out.push({ kind: 'feature', title: s.title, id: s.id, note: s.parent, alias: s.keywords, shortcut: s.id });
  return out;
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

export default function DrawerSearch({ query, onDone }: { query: string; onDone: () => void }) {
  const [filter, setFilter] = useState<Kind | ''>('');
  const [bodyQuery, setBodyQuery] = useState('');
  const [limit, setLimit] = useState(35);
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  const [books, setBooks] = useState<{ rows: Hit[]; pending: boolean; failed: number }>({ rows: [], pending: true, failed: 0 });
  const revision = archiveVersion.value;
  const base = useMemo(readObjects, [revision, recentChats.value, chatNotesTick.value, charsTick.value, thTick.value, regexHubTick.value]);
  useEffect(() => {
    active.current = true;
    if (!recentChats.peek().length) refreshRecentSoon(100);
    return () => { active.current = false; };
  }, []);
  useEffect(() => {
    let alive = true;
    const names = worldNames().slice();
    const rows: Hit[] = [];
    let failed = 0, refresh = 0;
    setBooks({ rows, pending: !!names.length, failed });
    const run = window.setTimeout(() => {
      const loader = loaded.worldInfo?.loadWorldInfo ?? ctx().loadWorldInfo;
      void readBooks(names, name => loader(name), () => alive, (entries, lost) => {
        rows.push(...entries);
        failed += lost;
        if (!refresh) refresh = window.setTimeout(() => {
          refresh = 0;
          if (alive) setBooks({ rows: rows.slice(), pending: true, failed });
        }, 220);
      }).then(() => {
        clearTimeout(refresh);
        if (alive) setBooks({ rows: rows.slice(), pending: false, failed });
      });
    }, 350);
    return () => { alive = false; clearTimeout(run); clearTimeout(refresh); };
  }, [revision]);
  useEffect(() => { setFilter(''); setBodyQuery(''); setLimit(35); }, [query]);
  const results = useMemo(() => rankHits([...base, ...books.rows], query, bodyQuery === query), [base, books.rows, query, bodyQuery]);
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
    <div class="stm-dsearch-body" key={query + ':' + filter}>
      {filtered.slice(0, limit).map(hit => <button key={hit.row ? rowKey(hit.row) : JSON.stringify([hit.kind,hit.parent,hit.id])}
        class="stm-dsearch-hit" type="button" disabled={busy} onClick={() => void select(hit)}>
        <i class={'fa-solid fa-fw ' + icons[hit.kind]} aria-hidden="true" />
        <span><strong><Mark text={hit.title} query={query} /></strong>
          <small>{labels[hit.kind]}{hit.note ? ' · ' + hit.note : ''}</small>
        </span>
        <em>{hit.row ? '定位' : hit.kind === 'preset' || hit.kind === 'prompt'
          ? ((hit.parent ?? hit.id) === currentPresetName() ? '编辑' : '切换后编辑') : '打开'}</em>
        <i class="fa-solid fa-chevron-right" aria-hidden="true" />
      </button>)}
      {filtered.length > limit && <button type="button" class="stn-recent-showmore" onClick={() => setLimit(limit + 35)}>显示更多（还有 {filtered.length - limit} 项）</button>}
      {!results.length && !books.pending && <div class="stn-recent-empty">没有匹配结果</div>}
      {bodyQuery !== query && <button type="button" class="stm-dsearch-deep" onClick={() => { setFilter(''); setBodyQuery(query); }}>
        <i class="fa-solid fa-magnifying-glass" /> 在预设和世界书正文里找 <i class="fa-solid fa-chevron-right" />
      </button>}
      {books.pending && <small role="status">正在查找世界书条目…</small>}
      {books.failed > 0 && <small role="status">{books.failed} 本世界书暂时未能读取</small>}
    </div>
  </div>;
}
