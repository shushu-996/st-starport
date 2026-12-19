import { watchCompactViewport } from '../../core/paperViewport';
import { CardMessageCount, useCardRanking, type RankCell } from './CardChatStats';
import { SearchField } from '../SearchField';
import { createPortal, memo } from 'preact/compat';
import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { cardAddedAt, orderCardRows, type CardTableSort as Sort } from '../../core/cardTableOrder';
import { unnamedRegex } from '../../core/setup';
import { charsTick, listCharacters, deleteCharacters, exportCharacters } from '../../shell/characters';
import { openNativeDrawerFromSheet } from '../../shell/drawers';
import { personaStatus } from '../../shell/StatusBar';
import { searchKey } from '../../core/text';
import { apiLabel, archiveVersion, presetApi, presetNames, setCardTheme, thumbnailUrl, worldNames, zhCompare } from '../../tools/cards/cards';
import { globalRegex, globalValue, presetModel, profileOf, regexName, revertCard, setCardItem, setGlobal, setGlobalModel } from '../../tools/env/setup';
import { currentStTheme, loadThemes, builtInLooks, lookId, lookOn, stThemes, themesLoading, useBuiltInLook, useStTheme } from '../../look/look';
import { cardLookTick, globalLookLabel, isBuiltInLookTag, lookLabel, STN_LOOK } from '../../look/cardLook';
import { getCompatStorage } from '../../core/legacyCompat';
import { envReport } from '../../tools/env/env';
import { currentModel, modelLabel, modelsApply, sameModel, stModelList, type ModelChoice } from '../../tools/model';
import { askText, APP_NAME, ctx, currentCharacter, toast, type Any, type EnvProfile } from '../../st/st';
import { undoable } from '../undo';
import { importIntoFolder, openImport } from '../quickImport';
import { personaDesc, personaIds, personaLabel, personaName, personaThumb, personaTitle, switchUserAvatarSafely } from '../../st/personas';
import { LOOK_NAME } from '../copy';
import { Empty, Tag } from '../common';
import { isPhone, MoreMenu } from '../Menu';
import { PickerBack, usePickerListKeyboard, usePickerViewport } from '../PickerSheet';
import { GLOBAL_TAB_LABELS, openCharFolderManager, openDetail, openStarWriter, setGlobalTab } from '../views';
import { setCardsFolderMembership, charFoldersTick, foldersOfCard, listCharFolders } from '../../tools/cards/charFolders';
import { bindPersona, personaTick, unbindPersona, watchPersonas } from './parts';
import { MenuHead, ModelForm, Popup, type Opt } from './setupParts';
import { IconPicker } from '../../shell/Home';

const COL = { preset: '预设', model: '模型', persona: '用户人设', theme: '美化', worlds: '全局世界书', regex: '全局正则' } as const;
const SHOW = 3;

interface Row {
  avatar: string;
  name: string;
  isCurrent: boolean;
  folders: string[];
  searchTerms: string[];
  worldCount: number;
  regexCount: number;
  profile?: EnvProfile;
  presetMissing: boolean;
  presetOtherApi: boolean;
  /** 记的美化已经删掉了 */
  themeMissing: boolean;
  /** 没设专用模型、选了专用预设时，从这个预设继承的模型（预设专用模型） */
  inherited?: ModelChoice;
  personas: { id: string; name: string }[];
  has: boolean;
  /** 上次聊天的时间（排序「最近聊过」用） */
  lastChat: number;
  addedAt: number;
  chatSize?: number;
  stats?: RankCell;
}

function buildPersonasByCardMap(): Map<string, { id: string; name: string }[]> {
  const map = new Map<string, { id: string; name: string }[]>();
  const pu = ctx().powerUserSettings ?? {};
  const descs = pu.persona_descriptions ?? {};
  for (const id of personaIds()) {
    const conns: { type: string; id: string }[] = descs[id]?.connections ?? [];
    if (!conns.length) continue;
    const entry = { id, name: personaLabel(id) };
    for (const conn of conns) {
      if (conn.type !== 'character' || !conn.id) continue;
      const arr = map.get(conn.id);
      if (arr) arr.push(entry);
      else map.set(conn.id, [entry]);
    }
  }
  return map;
}

function buildRows(): Row[] {
  const presets = new Set(presetNames());
  const api = presetApi();
  const cur = currentCharacter()?.avatar;
  const themes = new Set(stThemes.value.map((t) => t.name));
  const personasByCard = buildPersonasByCardMap();
  const presetModelCache = new Map<string, ModelChoice | undefined>();
  const getPresetModelCached = (name: string) => {
    if (presetModelCache.has(name)) return presetModelCache.get(name);
    const m = presetModel(name) ?? undefined;
    presetModelCache.set(name, m);
    return m;
  };
  return (ctx().characters ?? []).map((ch: Any) => {
    const avatar = String(ch.avatar);
    const p = profileOf(avatar);
    const personas = personasByCard.get(avatar) ?? [];
    const rec = p?.preset;
    const name = String(ch.name ?? '');
    const folders = foldersOfCard(avatar);
    return {
      avatar,
      name,
      folders,
      searchTerms: [name, ...folders].map(searchKey),
      worldCount: Object.keys(p?.worlds ?? {}).length,
      regexCount: Object.keys(p?.regex ?? {}).length,
      isCurrent: avatar === cur,
      profile: p,
      presetMissing: !!rec && rec.api === api && !presets.has(rec.name),
      presetOtherApi: !!rec && rec.api !== api,
      themeMissing: !!p?.theme && !isBuiltInLookTag(p.theme) && themes.size > 0 && !themes.has(p.theme),
      inherited: !p?.model && rec ? getPresetModelCached(rec.name) : undefined,
      personas,
      has: !!p || personas.length > 0,
      lastChat: Number(ch.date_last_chat) || 0,
      chatSize: typeof ch.chat_size === 'number' ? ch.chat_size : undefined,
      addedAt: cardAddedAt(ch),
    };
  });
}

// ------------------------------------------------------------ 解绑 + 撤销 ---


function unbindPreset(r: Row): void {
  const was = r.profile?.preset?.name;
  if (!was) return;
  void setCardItem(r.avatar, r.name, 'preset', null);
  undoable(was, () => { void setCardItem(r.avatar, r.name, 'preset', was); });
}

function unbindModel(r: Row): void {
  const was = r.profile?.model;
  if (!was) return;
  void setCardItem(r.avatar, r.name, 'model', null);
  undoable(modelLabel(was), () => { void setCardItem(r.avatar, r.name, 'model', was); });
}

function unbindTheme(r: Row): void {
  const was = r.profile?.theme;
  if (!was) return;
  setCardTheme(r.avatar, r.name, null);
  undoable(was, () => setCardTheme(r.avatar, r.name, was));
}

/** 美化的灰字：删掉了就不会换。 */
function themeNote(r: Row): string | undefined {
  return r.themeMissing ? '美化不可用，保留当前美化。' : undefined;
}

function unbindPersonaUndo(r: Row, id: string, name: string): void {
  unbindPersona(id, r.avatar);
  undoable(name, () => bindPersona(id, r.avatar));
}

type ListKey = 'worlds' | 'regex';
/** 这张卡专用的全局世界书 / 全局正则开关：[键, 显示的字]。 */
function listOf(r: Row, k: ListKey): [string, string][] {
  const m = r.profile?.[k] ?? {};
  return Object.entries(m).map(([key, on]) => [key, `${on ? '启用' : '停用'} ${k === 'regex' ? regexName(key) : key}`]);
}

function unbindItem(r: Row, k: ListKey, key: string, text: string): void {
  const was = r.profile?.[k]?.[key];
  if (was === undefined) return;
  const item = `${k === 'worlds' ? 'w' : 'r'}:${key}`;
  void setCardItem(r.avatar, r.name, item, null);
  undoable(text, () => { void setCardItem(r.avatar, r.name, item, was); });
}

async function unbindAll(r: Row): Promise<void> {
  const personas = r.personas.map((p) => p.id);
  const undo = await revertCard(r.avatar);
  for (const id of personas) unbindPersona(id, r.avatar);
  toast('success', `已清除「${r.name}」的专用设置（含人设关联）。点这里撤销。`, APP_NAME, {
    timeOut: 8000,
    onclick: async () => { await undo(); for (const id of personas) bindPersona(id, r.avatar); },
  });
}

// ------------------------------------------------------------ 直接设专用预设 / 模型 ---

type PickKey = 'preset' | 'model' | 'persona' | 'theme';
const PICK_LABEL: Record<PickKey, string> = { preset: '选预设', model: '选模型', persona: '选人设', theme: '选美化' };

/** 设好了说一声：不在聊的卡只是记下来，下次进这张卡才换。 */
async function bindItem(r: Row, k: PickKey, value: string | ModelChoice, label: string): Promise<void> {
  let now = r.isCurrent;
  if (k === 'persona') {
    bindPersona(String(value), r.avatar);
    // 正在聊的卡马上换上；这段聊天锁定了别的人设就不换（和角色档案一样），且不触发酒馆自动锁死本存档
    if (now && !ctx().chatMetadata?.persona) await switchUserAvatarSafely(String(value));
    else now = false;
  } else if (k === 'theme') setCardTheme(r.avatar, r.name, String(value));
  else await setCardItem(r.avatar, r.name, k, value);
  const what = k === 'persona' ? COL.persona : `专用${COL[k]}`;
  toast('success', `已把「${r.name}」的${what}设为「${label}」。${now ? '现在已经换上。' : '下次进这张卡时换上。'}`, APP_NAME);
}

function pickOptions(k: PickKey, source: string, pick: (v: string | ModelChoice, label: string) => void): Opt[] {
  if (k === 'preset') return presetNames().map((n) => ({ key: n, title: n, onPick: () => pick(n, n) }));
  if (k === 'model') return stModelList(source).map((o) => ({ key: o.id, title: o.label, onPick: () => pick({ source, model: o.id }, o.id) }));
  if (k === 'persona') return personaIds().map((id) => ({ key: id, title: personaName(id), sub: personaTitle(id) || undefined, lead: personaThumb(id), onPick: () => pick(id, personaName(id)) }));
  return [
    ...builtInLooks().map((l) => ({ key: `${STN_LOOK}${l.id}`, title: `${LOOK_NAME} · ${l.label}`, sub: l.desc, onPick: () => pick(`${STN_LOOK}${l.id}`, `${LOOK_NAME} · ${l.label}`) })),
    ...stThemes.value.map((t) => ({ key: t.name, title: t.name, onPick: () => pick(t.name, t.name) })),
  ];
}

/** 空着的格子里的「＋ 选预设」「＋ 选模型」「＋ 选人设」「＋ 选美化」：点了弹出选择框（电脑贴着按钮，手机从底部弹出）。 */
function AddPick({ r, k }: { r: Row; k: PickKey }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const pick = (value: string | ModelChoice, label: string) => { close(); void bindItem(r, k, value, label); };
  const source = currentModel()?.source ?? String(ctx().chatCompletionSettings?.chat_completion_source ?? '');
  return (
    <Popup title={`「${r.name}」的${k === 'persona' ? COL.persona : `专用${COL[k]}`}`} open={open} onClose={close} options={open ? pickOptions(k, source, pick) : []} fixed cls="stn-ct-addpick"
      bottom={k === 'model' ? <><MenuHead>列表里没有，手动填写</MenuHead><ModelForm initial={{ source, model: '' }} onUse={(m) => pick(m, m.model)} /></> : undefined}>
      <button type="button" data-stn-action="tool" class="stn-ct-add" aria-expanded={open} aria-haspopup="listbox" onClick={() => setOpen(!open)}>
        <i class="fa-solid fa-plus" aria-hidden="true" /> {PICK_LABEL[k]}
      </button>
    </Popup>
  );
}

// ------------------------------------------------------------ 小块 ---

function Pill({ text, onRemove, tone, sub, full }: { text: string; onRemove?: () => void; tone?: 'warn'; sub?: string; full?: string }) {
  return (
    <span class="stn-ct-cellitem">
      <span class={`stn-ct-pill ${tone ? `tone-${tone}` : ''}`}>
        <span class="stn-ct-pill-text" title={full ?? text}>{text}</span>
        {onRemove && <button data-stn-intent="remove" data-stn-part="icon" type="button" class="stn-ct-x" title={`取消专用「${text}」`} aria-label={`取消专用「${text}」`} onClick={(e) => { e.stopPropagation(); onRemove(); }}><i class="fa-solid fa-xmark" /></button>}
      </span>
      {sub && <small class={`stn-ct-sub ${tone ? `tone-${tone}` : ''}`}>{sub}</small>}
    </span>
  );
}

const Dash = () => <span class="stn-ct-none">—</span>;
const Soft = ({ text, sub }: { text: string; sub: string }) => <span class="stn-ct-soft">{text}<small>{sub}</small></span>;

function ListCell({ r, k }: { r: Row; k: ListKey }) {
  const [all, setAll] = useState(false);
  const list = listOf(r, k);
  if (!list.length) return <Dash />;
  const shown = all ? list : list.slice(0, SHOW);
  return (
    <span class="stn-ct-pills">
      {shown.map(([key, text]) => <Pill key={key} text={text} onRemove={() => unbindItem(r, k, key, text)} />)}
      {list.length > SHOW && <button type="button" class="stn-ct-more" onClick={() => setAll(!all)}>{all ? '收起' : `+${list.length - SHOW}`}</button>}
    </span>
  );
}

function PresetCell({ r }: { r: Row }) {
  const p = r.profile?.preset;
  if (!p) return <AddPick r={r} k="preset" />;
  if (r.presetMissing) return <Pill text={p.name} tone="warn" sub="预设不可用，保留当前预设。" onRemove={() => unbindPreset(r)} />;
  if (r.presetOtherApi) return <Pill text={p.name} sub={`预设适用于「${apiLabel(p.api)}」，当前接口不匹配。`} onRemove={() => unbindPreset(r)} />;
  return <Pill text={p.name} onRemove={() => unbindPreset(r)} />;
}

function ModelCell({ r }: { r: Row }) {
  // 表里只写模型名（API 名太长），鼠标移上去看全称
  if (r.profile?.model) return <Pill text={r.profile.model.model} full={modelLabel(r.profile.model)} onRemove={() => unbindModel(r)} />;
  const add = modelsApply() ? <AddPick r={r} k="model" /> : null;
  // 继承来的模型在上，「＋ 选模型」固定在下一行（并排时有的放得下、有的被挤下去，参差不齐）
  if (r.inherited) return <span class="stn-ct-stack"><Soft text={r.inherited.model} sub="预设专用模型" />{add}</span>;
  return add ?? <Dash />;
}

function PersonaCell({ r }: { r: Row }) {
  if (r.personas.length) return <span class="stn-ct-pills">{r.personas.map((p) => <Pill key={p.id} text={p.name} onRemove={() => unbindPersonaUndo(r, p.id, p.name)} />)}</span>;
  // 全局人设写在表头，这里不每行重复
  return <AddPick r={r} k="persona" />;
}

function ThemeCell({ r }: { r: Row }) {
  const t = r.profile?.theme;
  // 全局美化写在表头，这里不每行重复
  if (!t) return <AddPick r={r} k="theme" />;
  return <Pill text={lookLabel(t)} tone={r.themeMissing ? 'warn' : undefined} sub={themeNote(r)} onRemove={() => unbindTheme(r)} />;
}

/** 这一行的菜单：行末的 ⋯ 打开；点「角色」列的头像和名字（children）也打开同一个。手机上底部菜单顶上是头像和全名。 */
function RowMenu({ r, children }: { r: Row; children?: preact.ComponentChildren }) {
  return (
    <MoreMenu title={r.name} img={thumbnailUrl(r.avatar)} items={[
      { icon: 'fa-id-card', text: '打开角色档案', onClick: () => openDetail({ kind: 'card', avatar: r.avatar }, GLOBAL_TAB_LABELS.cards) },
      { icon: 'fa-feather-pointed', text: '在星撰中编辑', onClick: () => openStarWriter(r.avatar) },
      { icon: 'fa-book-open', text: '角色世界书', onClick: () => openDetail({ kind: 'card', avatar: r.avatar }, GLOBAL_TAB_LABELS.cards, '世界书') },
      ...(r.has ? [{ icon: 'fa-rotate-left', text: '清除专用设置', danger: true, onClick: () => { void unbindAll(r); } }] : []),
    ]}>{children}</MoreMenu>
  );
}

// ------------------------------------------------------------ 页面 ---

function useRows(): Row[] {
  useEffect(watchPersonas, []);
  // 要知道记的美化还在不在
  useEffect(() => { if (!stThemes.value.length && !themesLoading.value) void loadThemes(); }, []);
  return useMemo(buildRows, [personaTick.value, archiveVersion.value, envReport.value, stThemes.value, cardLookTick.value, charsTick.value]);
}

const SORT_TEXT: Record<Sort, string> = { custom: '有专用设置的在前', recent: '最近聊过', most: '聊得最多', newest: '最新添加', oldest: '最早添加', name: '名称' };
const SORT_KEY = 'stn-ct-sort';

function Toolbar({ q, setQ, sort, setSort, count }: { q: string; setQ: (v: string) => void; sort: Sort; setSort: (v: Sort) => void; count: number }) {
  return (
    <div class="stn-ct-bar">
      <SearchField class="text_pole stn-ct-search" type="search" placeholder="搜索角色" value={q} onSearch={setQ} />
      <IconPicker icon="fa-arrow-down-wide-short" name="排序" label={`排序：${SORT_TEXT[sort]}`} title="排序方式" value={sort} onChange={(v) => setSort(v as Sort)}
        options={(Object.keys(SORT_TEXT) as Sort[]).map((k) => ({ value: k, text: SORT_TEXT[k] }))} />
      <small class="stn-muted stn-ct-count">{count} 张卡</small>
    </div>
  );
}

const TABLE_PAGE = 80;
const MOBILE_PAGE = 30;
type FolderFilter = string | null;
type FolderInfo = ReturnType<typeof listCharFolders>;
type CardDrawerTarget = { kind: 'global' } | { kind: 'card'; avatar: string };

export function CardsTablePage() {
  const rows = useRows();
  const folderInfo = useMemo(listCharFolders, [charFoldersTick.value, archiveVersion.value, charsTick.value]);
  const [phone, setPhone] = useState(isPhone);
  useEffect(() => {
    return watchCompactViewport(() => setPhone(isPhone()));
  }, []);
  // 手机列表与桌面表格切换时重建各自的分页、弹层，但保留用户正在查找的角色与分类。
  const [q, setQ] = useState('');
  const [selectedFolder, setFolder] = useState<FolderFilter>(null);
  return <CardsTableBody key={String(phone)} rows={rows} folderInfo={folderInfo} defaults={phone ? globals() : undefined}
    q={q} setQ={setQ} selectedFolder={selectedFolder} setFolder={setFolder} />;
}

function CardsTableBody({ rows, folderInfo, defaults, q, setQ, selectedFolder, setFolder }: {
  rows: Row[]; folderInfo: FolderInfo; defaults?: ReturnType<typeof globals>;
  q: string; setQ: (query: string) => void; selectedFolder: FolderFilter; setFolder: (folder: FolderFilter) => void;
}) {
  const phone = Boolean(defaults);
  const [limit, setLimit] = useState(phone ? MOBILE_PAGE : TABLE_PAGE);
  const [sort, setSortState] = useState<Sort>(() => {
    const value = getCompatStorage(SORT_KEY);
    return value && Object.hasOwn(SORT_TEXT, value) ? value as Sort : 'custom';
  });
  const list = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const currentFolder = folderInfo.folders.find((f) => f.name === selectedFolder);
  const folderFilter = currentFolder?.name ?? (selectedFolder === '' ? '' : null);
  const { stats, notice } = useCardRanking(sort === 'most', rows);
  const sorted = useMemo(() => {
    if (!stats) return orderCardRows(rows, sort, zhCompare);
    const ranked = rows.map(row => ({ ...row, stats: stats.get(row.avatar) }));
    return orderCardRows(ranked, sort, zhCompare);
  }, [rows, sort, stats]);
  const shown = useMemo(() => {
    const key = searchKey(q);
    if (!key && folderFilter === null) return sorted;
    return sorted.filter((r) => {
      if (folderFilter === '' && r.folders.length) return false;
      if (currentFolder && !currentFolder.avatars.has(r.avatar)) return false;
      return !key || r.searchTerms.some((term) => term.includes(key));
    });
  }, [sorted, q, folderFilter, currentFolder]);

  const [popup, setPopup] = useState<'folders' | 'sort' | null>(null);
  const [drawer, setDrawer] = useState<CardDrawerTarget | null>(null);
  const closeDrawer = useCallback(() => setDrawer(null), []);
  const openCard = useCallback((avatar: string) => setDrawer({ kind: 'card', avatar }), []);
  const activeCard = drawer?.kind === 'card' ? rows.find((r) => r.avatar === drawer.avatar) : undefined;
  const drawerOpen = drawer?.kind === 'global' || Boolean(activeCard);

  const scrollToTop = () => {
    list.current?.scrollTo({ top: 0 });
    setLimit(phone ? MOBILE_PAGE : TABLE_PAGE);
  };
  const selectFolder = (value: FolderFilter) => { setFolder(value); setPopup(null); scrollToTop(); };
  const search = (value: string) => { setQ(value); setLimit(phone ? MOBILE_PAGE : TABLE_PAGE); };
  const setSort = (value: Sort) => {
    setSortState(value);
    setPopup(null);
    scrollToTop();
    try { localStorage.setItem(SORT_KEY, value); } catch { /* storage is optional */ }
  };
  const manageFolders = () => {
    setPopup(null);
    openCharFolderManager(phone ? undefined : currentFolder?.name);
  };

  const visible = !phone && q.trim() ? shown : shown.slice(0, limit);
  const remaining = shown.length - visible.length;
  useEffect(() => {
    const marker = sentinel.current;
    if (!phone || !remaining || !marker || !list.current || typeof IntersectionObserver !== 'function') return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        setLimit((count) => count + MOBILE_PAGE);
      }
    }, { root: list.current, rootMargin: '0px 0px 96px' });
    observer.observe(marker);
    return () => observer.disconnect();
  }, [phone, remaining, shown, limit]);

  useEffect(() => {
    if (!popup) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing) return;
      e.preventDefault();
      e.stopPropagation();
      setPopup(null);
    };
    window.addEventListener('keydown', escape, true);
    return () => window.removeEventListener('keydown', escape, true);
  }, [popup]);

  const [picking,setPicking] = useState(false);
  const [picked,setPicked] = useState(new Set<string>());
  const [busy,setBusy] = useState(false);
  const selected = shown.filter(r => picked.has(r.avatar));
  const runBatch = async (remove:boolean, targets=selected) => {
    if (busy || !targets.length) return;
    const keys = new Set(targets.map(r=>'c:'+r.avatar));
    const cards = listCharacters().filter(c=>c.kind==='character' && keys.has(c.key) && ctx().characters?.[Number(c.ref)]?.avatar === c.key.slice(2));
    if (cards.length !== targets.length) { toast('warning','角色列表有变化，请刷新后重选。'); return; }
    setBusy(true);
    try {
      if (!remove) await exportCharacters(cards,'png',true);
      else if (await deleteCharacters(cards)) setPicked(new Set());
    } finally { setBusy(false); }
  };
  const toggle = <button type="button" class={phone?'stn-ct-trigger':'stm-ghost-pill'} disabled={busy}
    onClick={()=>{setPicking(!picking);setPicked(new Set());}}>{picking?'完成':'多选'}</button>;
  const folderActions=currentFolder && !picking && <div class="stn-ct-batch">
    <b>{currentFolder.name}</b>
    <button data-stn-intent="import" type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={()=>importIntoFolder('character',currentFolder.name)}>导入到本组</button>
    <button data-stn-intent="export" type="button" class="stn-btn stn-btn-small" disabled={busy || !currentFolder.count} onClick={()=>void runBatch(false,rows.filter(r=>currentFolder.avatars.has(r.avatar)))}>导出本组</button>
  </div>;
  const batchBar = picking && <div class="stn-ct-batch">
    <span>已选 {selected.length} / {shown.length}</span>
    <button class="stn-btn stn-btn-small" disabled={busy} onClick={()=>setPicked(new Set(selected.length===shown.length ? [] : shown.map(r=>r.avatar)))}>
      {selected.length===shown.length?'取消全选':'全选'}</button>
    <button class="stn-btn stn-btn-small" disabled={busy || !selected.length} onClick={async()=>{
      const folder=await askText('输入已有或新建分类名称','','加入分类');
      if(folder)setCardsFolderMembership(selected.map(r=>r.avatar),folder,true);
    }}>加入分类</button>
    <button data-stn-intent="export" class="stn-btn stn-btn-small" disabled={busy || !selected.length} onClick={()=>void runBatch(false)}>导出</button>
    <button data-stn-intent="delete" class="stn-btn stn-btn-small stn-btn-danger" disabled={busy || !selected.length} onClick={()=>void runBatch(true)}>删除</button>
  </div>;
  const choices = picking && visible.map(r=><label key={r.avatar} class="stn-ct-choice">
    <input data-stn-part="check" type="checkbox" checked={picked.has(r.avatar)} disabled={busy} onChange={e=>{
      const next = new Set(picked);
      if (e.currentTarget.checked) next.add(r.avatar); else next.delete(r.avatar);
      setPicked(next);
    }}/>
    <CardAvatar row={r}/><b>{r.name}</b><small>{r.avatar}</small>
  </label>);
  if (defaults) {
    return (
      <div class="stn-page stn-ct stn-ct-mobile">
        <div class="stn-ct-mobile-content" inert={drawerOpen}>
          {popup && <div data-stn-part="overlay" class="stn-ct-pop-scrim" onClick={() => setPopup(null)} />}
          <div class="stn-ct-mobile-tools" data-stn-frame="head" data-stn-bookmark="current">
            <div class="stn-ct-mobile-toolbar">
              <button data-stn-part="filter" type="button" class="stn-ct-trigger stn-ct-folder-trigger" aria-expanded={popup === 'folders'} onClick={() => setPopup(popup === 'folders' ? null : 'folders')}>
                <i class="fa-solid fa-folder" aria-hidden="true" />
                <span>{currentFolder?.name ?? (folderFilter === '' ? '未归类' : '全部角色')} ({currentFolder?.count ?? (folderFilter === '' ? folderInfo.uncategorizedCount : rows.length)})</span>
                <i class="fa-solid fa-angle-down" aria-hidden="true" />
              </button>
              <button data-stn-intent="import" type="button" class="stn-ct-trigger" onClick={() => { void openImport(); }}>导入</button>
              <button data-stn-intent="organize" type="button" class="stn-ct-trigger" onClick={manageFolders}>分类整理</button>
              <button type="button" class="stn-ct-trigger" onClick={() => openNativeDrawerFromSheet('characters')}>原生 ↗</button>
            </div>
            <div class="stn-ct-mobile-toolbar">
              <SearchBox label="搜索角色" value={q} onInput={search} />
              {toggle}
              <button data-stn-part="filter" type="button" class="stn-ct-trigger stn-ct-sort-trigger" aria-expanded={popup === 'sort'} onClick={() => setPopup(popup === 'sort' ? null : 'sort')}>
                <i class="fa-solid fa-arrow-down-wide-short" aria-hidden="true" /> {SHORT_SORT[sort]} <i class="fa-solid fa-angle-down" aria-hidden="true" />
              </button>
            </div>
            {popup === 'folders' && <FolderPicker info={folderInfo} selected={folderFilter} onPick={selectFolder} onManage={manageFolders} />}
            {popup === 'sort' && <div data-stn-part="menu" class="stn-ct-pop stn-ct-sort-pop" style={{ maxHeight: 'calc(var(--stn-full-vh, 100svh) - 152px)', overflowY: 'auto' }}>
              {(Object.keys(SORT_TEXT) as Sort[]).map((key) => (
                <button type="button" key={key} data-stn-part="option" class="stn-ct-option" aria-pressed={key === sort} onClick={() => setSort(key)}>
                  <span>{SORT_TEXT[key]}</span>{key === sort && <span aria-hidden="true">✓</span>}
                </button>
              ))}
            </div>}
          </div>
          <button type="button" data-stn-frame="body" class="stn-ct-defaults" aria-haspopup="dialog" onClick={() => setDrawer({ kind: 'global' })}>
            <b>全局默认</b>
            <span class="stn-ct-default-values">{[defaults.preset, defaults.model, defaults.persona, defaults.theme].filter(Boolean).join(' · ')}</span>
            <small>{shown.length} 张卡</small>
            <span class="stn-ct-settings">设置 ›</span>
          </button>
          {notice}
          {folderActions}{batchBar}
          <div class="stn-ct-list" data-stn-frame="card" ref={list}>
            {!visible.length && <Empty>没有符合的角色。</Empty>}
            {picking ? choices : visible.map((r) => <MobileCard key={r.avatar} row={r} onOpen={openCard} />)}
            {remaining > 0 && <div class="stn-ct-more-cards" ref={sentinel}>
              <button type="button" class="stn-ct-trigger" onClick={() => setLimit((count) => count + MOBILE_PAGE)}>显示更多角色（还有 {remaining} 张）</button>
            </div>}
          </div>
        </div>
        {drawerOpen && <CardsDrawer row={activeCard} defaults={defaults} onClose={closeDrawer} />}
      </div>
    );
  }

  return (
    <div class="stn-page stn-ct">
      <div class="stm-ct-folder-bar">
        <div class="stm-folder-pills">
          <button type="button" class={`stm-pill ${folderFilter === null ? 'active' : ''}`} onClick={() => selectFolder(null)}>
            全部角色 ({rows.length})
          </button>
          {folderInfo.folders.map((f) => (
            <button key={f.name} type="button" class={`stm-pill ${folderFilter === f.name ? 'active' : ''}`} onClick={() => selectFolder(f.name)}>
              <i class="fa-solid fa-folder" aria-hidden="true" /> {f.name} ({f.count})
            </button>
          ))}
          {folderInfo.folders.length > 0 && folderInfo.uncategorizedCount > 0 && (
            <button type="button" class={`stm-pill ${folderFilter === '' ? 'active' : ''}`} onClick={() => selectFolder('')}>
              未归类 ({folderInfo.uncategorizedCount})
            </button>
          )}
        </div>
        <div class="stm-table-head-acts">
          {toggle}
          <button data-stn-intent="import" type="button" class="stm-ghost-pill" title="打开星航台导入窗口" onClick={() => { void openImport(); }}>
            <i class="fa-solid fa-file-import" aria-hidden="true" /> 导入
          </button>
          <button data-stn-intent="organize" type="button" class="stm-ghost-pill primary" onClick={manageFolders}>
            <i class="fa-solid fa-folder-tree" aria-hidden="true" /> 分类整理
          </button>
          <button type="button" class="stm-rsp-link-btn" onClick={() => openNativeDrawerFromSheet('characters')}>
            原生角色 ↗
          </button>
        </div>
      </div>
      <Toolbar q={q} setQ={search} sort={sort} setSort={setSort} count={shown.length} />
      {notice}
      {!shown.length && <Empty>没有符合的角色。</Empty>}
      {folderActions}{batchBar}
      {picking ? choices : visible.length > 0 && <Table key={sort} rows={visible} />}
      {remaining > 0 && (
        <button type="button" class="stn-btn stn-recent-showmore" onClick={() => setLimit((count) => count + TABLE_PAGE * 2)}>
          显示更多角色（还有 {remaining} 张）
        </button>
      )}
    </div>
  );
}

const SHORT_SORT: Record<Sort, string> = { custom: '专用在前', recent: '最近聊过', most: '聊得最多', newest: '最新添加', oldest: '最早添加', name: '按名称' };

function SearchBox({ label, value, onInput, placeholder, icon = true }: {
  label: string; value: string; onInput: (value: string) => void; placeholder?: string; icon?: boolean;
}) {
  return <label data-stn-part="search-box" class="stn-ct-quick-search">
    {icon && <i class="fa-solid fa-magnifying-glass" aria-hidden="true" />}
    <SearchField type="search" aria-label={label} placeholder={placeholder ?? `${label}…`} value={value} onSearch={onInput} />
  </label>;
}

function FolderPicker({ info, selected, onPick, onManage }: { info: FolderInfo; selected: FolderFilter; onPick: (value: FolderFilter) => void; onManage: () => void }) {
  const [query, setQuery] = useState('');
  const key = searchKey(query);
  const options = [
    { name: '全部角色', value: null, count: info.totalChars },
    { name: '未归类', value: '', count: info.uncategorizedCount },
    ...info.folders.map((f) => ({ name: f.name, value: f.name, count: f.count })),
  ].filter((f) => searchKey(f.name).includes(key));
  return <div data-stn-part="menu" class="stn-ct-pop stn-ct-folder-pop">
    <SearchBox label="搜索分类" value={query} onInput={setQuery} />
    <div class="stn-ct-pop-list">
      {options.map((f) => <button type="button" key={JSON.stringify(f.value)} data-stn-part="option" class="stn-ct-option" aria-pressed={f.value === selected} onClick={() => onPick(f.value)}>
        <span>{f.name}</span><small>{f.count}</small>
      </button>)}
      {!options.length && <Empty>没有符合的分类。</Empty>}
    </div>
    <button type="button" data-stn-part="option" class="stn-ct-option stn-ct-settings" onClick={onManage}>
      <span><i class="fa-solid fa-gear" aria-hidden="true" /> 打开分类整理</span><span aria-hidden="true">›</span>
    </button>
  </div>;
}

function CardAvatar({ row }: { row: Row }) {
  const initial = row.name.match(/[\p{L}\p{N}]/u)?.[0]?.toUpperCase() ?? '?';
  return <span class="stn-ct-list-avatar" aria-hidden="true">
    {initial}
    <img src={thumbnailUrl(row.avatar)} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.hidden = true; }} />
  </span>;
}

const MobileCard = memo(function MobileCard({ row: r, onOpen }: { row: Row; onOpen: (avatar: string) => void }) {
  const chips = [
    r.profile?.preset && { label: '预设', value: r.profile.preset.name },
    r.profile?.model && { label: '模型', value: r.profile.model.model },
    r.personas.length > 0 && { label: '人设', value: r.personas.map((p) => p.name).join(' / ') },
    r.profile?.theme && { label: '美化', value: lookLabel(r.profile.theme) },
    r.worldCount > 0 && { label: '世界书', value: `${r.worldCount}项` },
    r.regexCount > 0 && { label: '正则', value: `${r.regexCount}项` },
  ].filter((chip) => !!chip);
  const card = <button type="button" data-stn-part="list-row" class={`stn-ct-card-row ${r.isCurrent ? 'current' : ''}`} aria-haspopup="dialog" onClick={() => onOpen(r.avatar)}>
    <CardAvatar row={r} />
    <span class="stn-ct-card-text">
      <span class="stn-ct-card-title">
        <b title={r.name}>{r.name}</b>
        {r.isCurrent && <span class="stn-ct-card-tag current">正在聊</span>}
        {r.folders.slice(0, 2).map((folder) => <span class="stn-ct-card-tag" key={folder}>{folder}</span>)}
      </span>
      {chips.length > 0 ? <span class="stn-ct-card-chips">
        {chips.map(({ label, value }) => <span key={label} class="stn-ct-card-chip" title={`${label} ${value}`}><b>{label}</b> {value}</span>)}
      </span> : <span class="stn-ct-card-fallback">跟随全局默认</span>}
    </span>
    {r.stats === undefined && <span class={chips.length ? 'stn-ct-settings' : 'stn-ct-card-fallback'}>{chips.length ? `${chips.length}项 ›` : '配置 ›'}</span>}
  </button>;
  return r.stats === undefined ? card : <div class="stn-ct-ranked">
    {card}
    <CardMessageCount name={r.name} stats={r.stats} />
  </div>;
});

/** 头像和名字：点了打开这一行的菜单。名字最多两行；「正在聊」放不下时换到名字下面一行。 */
function Who({ r }: { r: Row }) {
  return (
    <RowMenu r={r}>
      <span class="stn-ct-who">
        <img class="stn-ct-avatar" src={thumbnailUrl(r.avatar)} alt="" loading="lazy" />
        <span class="stn-ct-who-t">
          <span class="stn-ct-name">{r.name}</span>
          {r.isCurrent && <Tag tone="accent">正在聊</Tag>}
          {r.folders.map((f) => <Tag key={f}>{f}</Tag>)}
        </span>
      </span>
    </RowMenu>
  );
}

/** 表格左右还有没露出来的列：那一边固定的列加一道阴影，提示能横着滚。 */
function useEdges(): [preact.RefObject<HTMLDivElement>, string, () => void] {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState('');
  const measure = () => {
    const el = ref.current;
    if (!el) return;
    const left = el.scrollLeft > 2, right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setEdge(`${left ? ' more-left' : ''}${right ? ' more-right' : ''}`);
  };
  // 只量宽度。筛选、打字或收键盘改高度时不必量横向滚动边缘。
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver !== 'function') return;
    const widths = new WeakMap<Element, number>();
    const ro = new ResizeObserver((entries) => {
      let widthChanged = false;
      for (const entry of entries) {
        const width = entry.contentRect.width;
        if (widths.get(entry.target) !== width) {
          widths.set(entry.target, width);
          widthChanged = true;
        }
      }
      if (widthChanged) measure();
    });
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);
  return [ref, edge, measure];
}

/** 表头：列名，下面一行小字写全局用的是什么（没设专用的卡就用它），不在每一行重复。 */
function Head({ k, g }: { k: PickKey; g: string }) {
  return <th>{COL[k]}{g && <small class="stn-ct-th-g" title={`全局：${g}`}>全局：{g}</small>}</th>;
}

function globals(): Record<PickKey, string> {
  const def = String(ctx().powerUserSettings?.default_persona ?? '');
  const model = globalValue('model') as ModelChoice | null;
  return {
    preset: String(globalValue('preset') ?? ''),
    model: model?.model ?? '',
    persona: def && ctx().powerUserSettings?.personas?.[def] ? personaLabel(def) : '',
    theme: globalLookLabel(),
  };
}

const CardTableRow = memo(function CardTableRow({ r }: { r: Row }) {
  return (
    <tr class={r.isCurrent ? 'current' : ''}>
      <td><Who r={r} /></td>
      <td><PresetCell r={r} /></td>
      <td><ModelCell r={r} /></td>
      <td><PersonaCell r={r} /></td>
      <td><ThemeCell r={r} /></td>
      <td><ListCell r={r} k="worlds" /></td>
      <td><ListCell r={r} k="regex" /></td>
      <td>{r.stats === undefined ? <RowMenu r={r} /> : <div class="stn-ct-message-cell">
        <CardMessageCount name={r.name} stats={r.stats} />
        <RowMenu r={r} />
      </div>}</td>
    </tr>
  );
});

function Table({ rows }: { rows: Row[] }) {
  const [ref, edge, measure] = useEdges();
  const g = globals();
  return (
    <div ref={ref} class={`stn-ct-scroll${edge}`} onScroll={measure}>
      <table class="stn-ct-table">
        <thead>
          <tr><th>角色</th><Head k="preset" g={g.preset} /><Head k="model" g={g.model} /><Head k="persona" g={g.persona} /><Head k="theme" g={g.theme} /><th>{COL.worlds}</th><th>{COL.regex}</th>
            {rows[0]?.stats !== undefined ? <th class="stn-ct-message-title">总楼数</th> : <th />}</tr>
        </thead>
        <tbody>{rows.map((r) => <CardTableRow key={r.avatar} r={r} />)}</tbody>
      </table>
    </div>
  );
}

const CARD_FIELDS = { preset: '专用预设', model: '专用模型', persona: '用户人设', theme: '专属美化', worlds: '全局世界书', regex: '全局正则' };
const GLOBAL_FIELDS = { preset: '全局预设', model: '全局模型', persona: '默认人设', theme: '全局美化' };
type ConfigKey = keyof typeof CARD_FIELDS;

async function setDefaultPersona(id: string): Promise<void> {
  const c = ctx();
  const current = personaStatus();
  const followsDefault = currentCharacter() && !['chat', 'character', 'group'].includes(current.source);
  c.powerUserSettings.default_persona = id;
  c.saveSettingsDebounced();
  personaTick.value++;
  if (followsDefault && current.avatar !== id) await switchUserAvatarSafely(id);
}

function CardsDrawer({ row: r, defaults, onClose }: { row?: Row; defaults: ReturnType<typeof globals>; onClose: () => void }) {
  const [field, setField] = useState<ConfigKey | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const back = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const lastField = useRef<ConfigKey | null>(null);
  const returnButton = useRef<HTMLButtonElement>(null);
  const title = r ? r.name : '全局默认设置';
  const fields: Partial<Record<ConfigKey, string>> = r ? CARD_FIELDS : GLOBAL_FIELDS;

  useEffect(() => {
    const previous = document.activeElement;
    close.current?.focus({ preventScroll: true });
    return () => { if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  useEffect(() => {
    if (field) back.current?.focus({ preventScroll: true });
    else returnButton.current?.focus({ preventScroll: true });
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing || e.keyCode === 229 || e.defaultPrevented) return;
      e.preventDefault();
      e.stopPropagation();
      if (field) setField(null);
      else onClose();
    };
    window.addEventListener('keydown', escape, true);
    return () => window.removeEventListener('keydown', escape, true);
  }, [field, onClose]);

  async function save(action: () => void | Promise<void>) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      await action();
      setField(null);
    } catch (error) {
      toast('error', `保存失败：${error instanceof Error ? error.message : String(error)}`, APP_NAME);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const fieldsWithValues = r ? {
    preset: r.profile?.preset && <PresetCell r={r} />,
    model: r.profile?.model && <ModelCell r={r} />,
    persona: r.personas.length > 0 && <PersonaCell r={r} />,
    theme: r.profile?.theme && <ThemeCell r={r} />,
    worlds: r.worldCount > 0 && <ListCell r={r} k="worlds" />,
    regex: r.regexCount > 0 && <ListCell r={r} k="regex" />,
  } : null;

  function pick(key: PickKey, value: string | ModelChoice, label: string) {
    void save(() => {
      if (r) return bindItem(r, key, value, label);
      if (key === 'preset') return setGlobal('preset', value);
      if (key === 'model') return setGlobalModel(value as ModelChoice);
      if (key === 'persona') return setDefaultPersona(String(value));
      const name = String(value);
      return isBuiltInLookTag(name) ? useBuiltInLook(name.slice(STN_LOOK.length)) : useStTheme(name);
    });
  }

  if (field) {
    const source = field === 'model' ? currentModel()?.source ?? String(ctx().chatCompletionSettings?.chat_completion_source ?? '') : '';
    return createPortal(
      <ConfigPicker key={field} row={r} field={field} source={source} busy={busy} back={back} onBack={() => setField(null)} onClose={onClose} onPick={pick}
        onToggle={(key, value) => { if (r) void save(() => setCardItem(r.avatar, r.name, key, value)); }} />,
      document.body,
    );
  }

  return <>
    <div data-stn-part="overlay" class="stn-ct-drawer-scrim" onClick={onClose} />
    <section data-stn-frame="card" data-stn-part="drawer" class="stn-ct-drawer" role="dialog" aria-modal="true" aria-label={title}>
      <header class="stn-ct-drawer-head">
        {r && <CardAvatar row={r} />}
        <b>{title}</b>
        {r && <button type="button" class="stn-ct-link" onClick={() => openDetail({ kind: 'card', avatar: r.avatar }, GLOBAL_TAB_LABELS.cards)}>档案 ›</button>}
        <button data-stn-part="icon" ref={close} type="button" class="stn-ct-link" aria-label="关闭" onClick={onClose}>×</button>
      </header>
      <div class="stn-ct-drawer-body">
        {r && <div class="stn-ct-config">
          <div class="stn-ct-config-head"><b>角色世界书</b><small>主世界书与附加世界书</small></div>
          <button type="button" class="stn-ct-config-pick" aria-label="管理角色世界书" disabled={busy} onClick={() => {
            onClose();
            openDetail({ kind: 'card', avatar: r.avatar }, GLOBAL_TAB_LABELS.cards, '世界书');
          }}><span aria-hidden="true">›</span></button>
        </div>}
        {(Object.keys(fields) as ConfigKey[]).map((key) => {
          const bindings = fieldsWithValues?.[key];
          const defaultValue = key === 'worlds' || key === 'regex' ? '跟随酒馆全局开关' : defaults[key] || '—';
          const hint = key === 'model' && r?.inherited ? `${r.inherited.model}（预设专用）` : defaultValue;
          const canPick = key !== 'model' || modelsApply() || !r;
          return <div class="stn-ct-config" key={key}>
            <div class="stn-ct-config-head">
              <b>{fields[key]}</b>
              {r && <small>默认：{hint}</small>}
            </div>
            {bindings || (!r && <span class="stn-ct-card-chip">{defaultValue}</span>)}
            {canPick && <button ref={lastField.current === key ? returnButton : undefined} type="button" class="stn-ct-config-pick"
              aria-label={`选择${fields[key]}`} disabled={busy} onClick={() => { lastField.current = key; setField(key); }}>
              <span aria-hidden="true">›</span>
            </button>}
          </div>;
        })}
      </div>
      <footer class="stn-ct-drawer-foot">
        {r?.has && <button type="button" class="stn-ct-link" disabled={busy} onClick={() => void save(() => unbindAll(r))}>↺ 清除全部专用</button>}
        <button type="button" class="stn-ct-trigger stn-ct-done" onClick={onClose}>完成</button>
      </footer>
    </section>
  </>;
}

type ConfigOption = Opt & { persona?: { title: string; description: string } };
const PICKER_PAGE = 40;
const pickerLabel = (field: ConfigKey) => field === 'worlds' ? '世界书' : field === 'regex' ? '正则' : field === 'persona' ? '人设' : COL[field];

function ConfigPicker({ row, field, source, busy, back, onBack, onClose, onPick, onToggle }: {
  row?: Row;
  field: ConfigKey;
  source: string;
  busy: boolean;
  back: preact.RefObject<HTMLButtonElement>;
  onBack: () => void;
  onClose: () => void;
  onPick: (key: PickKey, value: string | ModelChoice, label: string) => void;
  onToggle: (key: string, on: boolean) => void;
}) {
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(PICKER_PAGE);
  const sheet = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  usePickerViewport(sheet);
  usePickerListKeyboard(list);
  const options = useMemo<ConfigOption[]>(() => {
    if (field === 'worlds' || field === 'regex') {
      const items = field === 'worlds' ? worldNames().map((name) => ({ id: name, name }))
        : globalRegex().filter((r) => r.id != null).map((r) => ({ id: String(r.id), name: unnamedRegex(r.scriptName) }));
      const prefix = field === 'worlds' ? 'w' : 'r';
      return items.flatMap(({ id, name }) => [true, false].map((on) => ({
        key: JSON.stringify([id, on]),
        title: `${on ? '启用' : '停用'} ${name}`,
        selected: row?.profile?.[field]?.[id] === on,
        onPick: () => onToggle(`${prefix}:${id}`, on),
      } satisfies Opt)));
    }
    if (field === 'persona') {
      const selected = new Set(row ? row.personas.map((p) => p.id) : [ctx().powerUserSettings?.default_persona]);
      return personaIds().map((id) => {
        const name = personaName(id);
        return {
          key: id, title: name, lead: personaThumb(id), selected: selected.has(id),
          persona: { title: personaTitle(id), description: personaDesc(id) },
          onPick: () => onPick(field, id, name),
        };
      });
    }

    const theme = field === 'theme' ? row ? row.profile?.theme : lookOn.value ? `${STN_LOOK}${lookId.value}` : currentStTheme() : undefined;
    const model = field === 'model' ? row ? row.profile?.model : globalValue('model') as ModelChoice | null : undefined;
    const preset = field === 'preset' ? row ? (!row.presetOtherApi && row.profile?.preset?.name) : globalValue('preset') : undefined;
    return pickOptions(field, source, (value, label) => onPick(field, value, label)).map((option) => {
      const selected = field === 'model' ? sameModel(model, { source, model: option.key })
        : option.key === (field === 'preset' ? preset : theme);
      return { ...option, selected };
    });
  }, [field, source, row, onPick, onToggle]);
  const indexed = useMemo(() => options.map((option) => ({
    option,
    terms: [option.title, option.key, option.sub ?? '', option.persona?.title ?? '', option.persona?.description ?? ''].map(searchKey),
  })), [options]);
  const key = searchKey(q);
  const filtered = useMemo(() => key ? indexed.filter(({ terms }) => terms.some((term) => term.includes(key))) : indexed, [indexed, key]);
  const title = `选择${pickerLabel(field)}`;
  return <section data-stn-frame="card" data-stn-part="drawer" ref={sheet} data-stn-dialog="picker" class="stn-ct-drawer stn-ct-picker stm-modal-card stn-scope stn-picker-full"
    role="dialog" aria-modal="true" aria-label={title}>
    <header class="stn-ct-drawer-head stn-ct-picker-head">
      <PickerBack buttonRef={back} label="返回配置" onClick={onBack} disabled={busy} />
      <b>{title} <small class="stn-picker-count">({filtered.length})</small></b>
      <button data-stn-part="icon" type="button" class="stn-ct-link" aria-label="关闭" onClick={onClose}>×</button>
    </header>
    {field === 'model' && <div class="stn-ct-picker-source">
      <small>当前接口：{source ? apiLabel(source) : '—'}</small>
      <button type="button" class="stn-ct-link" onClick={() => { onClose(); setGlobalTab('models'); }}>去「模型与API」换站点 ›</button>
    </div>}
    <div class="stn-ct-picker-search">
      <SearchBox label={`搜索${pickerLabel(field)}`} value={q} icon={false} placeholder={field === 'persona' ? '搜索名称、备注或简介…' : undefined}
        onInput={(value) => { setQ(value); setLimit(PICKER_PAGE); }} />
    </div>
    <div ref={list} class="stn-ct-drawer-body">
      {filtered.slice(0, limit).map(({ option }) => <button type="button" key={option.key}
        data-stn-part="option" class={`stn-ct-option${option.persona ? ' stn-ct-persona-option' : ''}`}
        disabled={busy} aria-pressed={!!option.selected} onClick={option.onPick}>
        {option.persona ? <>
          <span class="stn-ct-list-avatar" aria-hidden="true">
            {option.title.match(/[\p{L}\p{N}]/u)?.[0]?.toUpperCase() ?? '?'}
            <img src={option.lead} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.hidden = true; }} />
          </span>
          <span class="stn-ct-persona-text">
            <span class="stn-ct-persona-name"><b>{option.title}</b>{option.persona.title && <span class="stn-ct-card-tag">{option.persona.title}</span>}</span>
            {option.persona.description && <small class="stn-ct-persona-bio">{option.persona.description.trim().split(/\r?\n/, 1)[0]}</small>}
          </span>
        </> : <>
          {option.lead && <img class="stn-ct-option-img" src={option.lead} alt="" loading="lazy" />}
          <span>{option.title}{option.sub && <small>{option.sub}</small>}</span>
        </>}
        {option.selected && <span class="stn-ct-option-check" aria-hidden="true">✓</span>}
      </button>)}
      {!filtered.length && <Empty>没有符合的选项。</Empty>}
      {filtered.length > limit && <div class="stn-ct-more-cards">
        <button type="button" class="stn-ct-trigger" onClick={() => setLimit((n) => n + PICKER_PAGE)}>显示更多（还有 {filtered.length - limit} 项）</button>
      </div>}
    </div>
    {field === 'model' && <footer class="stn-ct-model-form">
      <small>手动填写模型</small>
      <ModelForm initial={{ source, model: '' }} onUse={(model) => onPick('model', model, model.model)} />
    </footer>}
  </section>;
}
