/**
 * 全局工具箱 › 角色：一张表看完每张卡「换到这张卡时」会换成什么，能直接解绑。
 *
 * 数据都是现成的：推荐预设 / 模型 / 美化 / 全局世界书 / 全局正则在 settings().profiles 里（工具箱自己记的），
 * 人设是酒馆自己的「连接」（power_user.persona_descriptions[id].connections）。
 *
 * 一张表，每项一个小块，点 ✕ 解绑，8 秒内可以撤销。预设、模型、人设、美化空着时点「＋ 选…」直接设。行末 ⋯：打开角色档案 / 改回全局。
 * 表格自己滚动、高度不超过窗口，横向滚动条一直在窗口底部；「角色」列和 ⋯ 列固定不动。
 * 点头像和名字也打开行末 ⋯ 的菜单。手机也是这张表（不用一张张点进去改）：「角色」列收窄，没有 ⋯ 列，左右滑看其他列。
 * 名字、各项的值放得下就一行，放不下最多两行，再长加「…」（全名：电脑鼠标移上去；手机名字看菜单顶上，值看选择框）。
 *
 * 「—」= 不换（保持换卡前的）。例外直接写出来：模型用预设专用模型、人设用酒馆的默认人设、美化用全局美化。
 */
import { memo } from 'preact/compat';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { rowAnchorShift, rowOffsets, tableWindow } from '../../core/tableWindow';
import { matchSearch } from '../../core/text';
import { allCharacters, apiLabel, archiveVersion, presetApi, presetNames, setCardTheme, thumbnailUrl, zhCompare } from '../../tools/cards/cards';
import { globalValue, presetModel, profileOf, regexName, revertCard, setCardItem } from '../../tools/env/setup';
import { loadThemes, LOOKS, stThemes, themesLoading } from '../../look/look';
import { cardLookTick, globalLookLabel, isBuiltInLookTag, lookLabel, STN_LOOK } from '../../look/cardLook';
import { getCompatStorage } from '../../core/legacyCompat';
import { envReport } from '../../tools/env/env';
import { currentModel, modelLabel, modelsApply, stModelList, type ModelChoice } from '../../tools/model';
import { APP_NAME, ctx, currentCharacter, loaded, settings, toast, type Any, type EnvProfile } from '../../st/st';
import { undoable } from '../undo';
import { openImport } from '../quickImport';
import { personaIds, personaLabel, personaName, personaThumb, personaTitle, switchUserAvatarSafely } from '../../st/personas';
import { LOOK_NAME } from '../copy';
import { Empty, Tag } from '../common';
import { MoreMenu } from '../Menu';
import { GLOBAL_TAB_LABELS, openCharFolderManager, openDetail } from '../views';
import { charFoldersTick, foldersOfCard, listCharFolders } from '../../tools/cards/charFolders';
import { bindPersona, boundPersonas, personaTick, unbindPersona, watchPersonas } from './parts';
import { MenuHead, ModelForm, Popup, type Opt } from './setupParts';
import { IconPicker } from '../../shell/Home';

const COL = { preset: '预设', model: '模型', persona: '用户人设', theme: '美化', worlds: '全局世界书', regex: '全局正则' } as const;
const SHOW = 3;

interface Row {
  avatar: string;
  name: string;
  isCurrent: boolean;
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
    return {
      avatar,
      name: String(ch.name ?? ''),
      isCurrent: avatar === cur,
      profile: p,
      presetMissing: !!rec && rec.api === api && !presets.has(rec.name),
      presetOtherApi: !!rec && rec.api !== api,
      themeMissing: !!p?.theme && !isBuiltInLookTag(p.theme) && themes.size > 0 && !themes.has(p.theme),
      inherited: !p?.model && rec ? getPresetModelCached(rec.name) : undefined,
      personas,
      has: !!p || personas.length > 0,
      lastChat: Number(ch.date_last_chat) || 0,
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
    ...LOOKS.map((l) => ({ key: `${STN_LOOK}${l.id}`, title: `${LOOK_NAME} · ${l.label}`, sub: l.desc, onPick: () => pick(`${STN_LOOK}${l.id}`, `${LOOK_NAME} · ${l.label}`) })),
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
      <button type="button" class="stn-ct-add" aria-expanded={open} aria-haspopup="listbox" onClick={() => setOpen(!open)}>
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
        {onRemove && <button type="button" class="stn-ct-x" title={`取消专用「${text}」`} aria-label={`取消专用「${text}」`} onClick={onRemove}><i class="fa-solid fa-xmark" /></button>}
      </span>
      {sub && <small class={`stn-ct-sub ${tone ? `tone-${tone}` : ''}`}>{sub}</small>}
    </span>
  );
}

const Dash = () => <span class="stn-ct-none">—</span>;
const Soft = ({ text, sub }: { text: string; sub: string }) => <span class="stn-ct-soft">{text}<small>{sub}</small></span>;

function ListCell({ r, k, expanded }: { r: Row; k: ListKey; expanded?: Set<string> }) {
  const key = JSON.stringify([r.avatar, k]);
  const [all, setAll] = useState(() => expanded?.has(key) ?? false);
  const toggle = () => {
    if (all) expanded?.delete(key);
    else expanded?.add(key);
    setAll(!all);
  };
  const list = listOf(r, k);
  if (!list.length) return <Dash />;
  const shown = all ? list : list.slice(0, SHOW);
  return (
    <span class="stn-ct-pills">
      {shown.map(([key, text]) => <Pill key={key} text={text} onRemove={() => unbindItem(r, k, key, text)} />)}
      {list.length > SHOW && <button type="button" class="stn-ct-more" onClick={toggle}>{all ? '收起' : `+${list.length - SHOW}`}</button>}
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
      ...(r.has ? [{ icon: 'fa-rotate-left', text: '清除专用设置', danger: true, onClick: () => { void unbindAll(r); } }] : []),
    ]}>{children}</MoreMenu>
  );
}

// ------------------------------------------------------------ 页面 ---

function useRows(): Row[] {
  // 改了推荐 / 记住的设置（archiveVersion）、人设绑定（personaTick）、换了聊天（envReport）都重新算
  void personaTick.value;
  void archiveVersion.value;
  void envReport.value;
  void stThemes.value;
  void cardLookTick.value;
  useEffect(watchPersonas, []);
  // 要知道记的美化还在不在
  useEffect(() => { if (!stThemes.value.length && !themesLoading.value) void loadThemes(); }, []);
  return buildRows();
}

type Sort = 'custom' | 'recent' | 'name';
const SORT_TEXT: Record<Sort, string> = { custom: '有专用设置的在前', recent: '最近聊过', name: '名称' };
const SORT_KEY = 'stn-ct-sort';

/** 正在聊的卡一直排第一；其余按选的方式排。 */
function sortRows(rows: Row[], sort: Sort): Row[] {
  const name = (a: Row, b: Row) => zhCompare(a.name, b.name);
  const by = sort === 'name' ? name : sort === 'recent' ? (a: Row, b: Row) => b.lastChat - a.lastChat || name(a, b) : (a: Row, b: Row) => Number(b.has) - Number(a.has) || name(a, b);
  return [...rows].sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent) || by(a, b));
}

function Toolbar({ q, setQ, sort, setSort, count }: { q: string; setQ: (v: string) => void; sort: Sort; setSort: (v: Sort) => void; count: number }) {
  return (
    <div class="stn-ct-bar">
      <input class="text_pole stn-ct-search" type="search" placeholder="搜索角色" value={q} onInput={(e) => setQ((e.currentTarget as HTMLInputElement).value)} />
      <IconPicker icon="fa-arrow-down-wide-short" name="排序" label={`排序：${SORT_TEXT[sort]}`} title="排序方式" value={sort} onChange={(v) => setSort(v as Sort)}
        options={(Object.keys(SORT_TEXT) as Sort[]).map((k) => ({ value: k, text: SORT_TEXT[k] }))} />
      <small class="stn-muted stn-ct-count">{count} 张卡</small>
    </div>
  );
}

const TABLE_PAGE = 80;

export function CardsTablePage() {
  void charFoldersTick.value;
  const rows = useRows();
  const folderInfo = listCharFolders();
  return <CardsTableBody rows={rows} folderInfo={folderInfo} />;
}

// Search state stays here so each character typed doesn't rebuild the roster
// and reread saved card settings from the host.
function CardsTableBody({ rows, folderInfo }: { rows: Row[]; folderInfo: ReturnType<typeof listCharFolders> }) {
  const [q, setQ] = useState('');
  const [folderFilter, setFolderFilter] = useState<string>('ALL');
  const [extra, setExtra] = useState(0);
  const [phone, setPhone] = useState(() => typeof matchMedia === 'function' && matchMedia('(max-width: 1000px)').matches);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const mq = matchMedia('(max-width: 1000px)');
    const change = () => { setPhone(mq.matches); setExtra(0); };
    mq.addEventListener?.('change', change);
    return () => mq.removeEventListener?.('change', change);
  }, []);
  const page = phone ? 32 : TABLE_PAGE;
  const virtual = phone && typeof ResizeObserver === 'function';
  const expanded = useRef(new Set<string>());
  const [sort, setSortState] = useState<Sort>(() => {
    const v = getCompatStorage(SORT_KEY) as Sort;
    return v && v in SORT_TEXT ? v : 'custom';
  });
  const setSort = (v: Sort) => { setSortState(v); setExtra(0); try { localStorage.setItem(SORT_KEY, v); } catch { /* ignore */ } };
  const shown = useMemo(() => sortRows(rows.filter((r) => {
    const fs = foldersOfCard(r.avatar);
    if (folderFilter === '__UNCAT__' && fs.length > 0) return false;
    if (folderFilter !== 'ALL' && folderFilter !== '__UNCAT__' && !fs.includes(folderFilter)) return false;
    return matchSearch(q, r.name, ...fs);
  }), sort), [rows, q, sort, folderFilter, charFoldersTick.value]);
  const visible = virtual || (!phone && q.trim()) ? shown : shown.slice(0, page + extra);
  const rest = shown.length - visible.length;
  return (
    <div class="stn-page stn-ct">
      <div class="stm-ct-folder-bar">
        <div class="stm-folder-pills">
          <button type="button" class={`stm-pill ${folderFilter === 'ALL' ? 'active' : ''}`} onClick={() => { setFolderFilter('ALL'); setExtra(0); }}>
            全部角色 ({rows.length})
          </button>
          {folderInfo.folders.map((f) => (
            <button key={f.name} type="button" class={`stm-pill ${folderFilter === f.name ? 'active' : ''}`} onClick={() => { setFolderFilter(f.name); setExtra(0); }}>
              <i class="fa-solid fa-folder" aria-hidden="true" /> {f.name} ({f.count})
            </button>
          ))}
          {folderInfo.folders.length > 0 && folderInfo.uncategorizedCount > 0 && (
            <button type="button" class={`stm-pill ${folderFilter === '__UNCAT__' ? 'active' : ''}`} onClick={() => { setFolderFilter('__UNCAT__'); setExtra(0); }}>
              未归类 ({folderInfo.uncategorizedCount})
            </button>
          )}
        </div>
        <div class="stm-table-head-acts">
          <button type="button" class="stm-ghost-pill" title="打开星航台导入窗口" onClick={() => { void openImport(); }}>
            <i class="fa-solid fa-file-import" aria-hidden="true" /> 导入
          </button>
          <button type="button" class="stm-ghost-pill primary" onClick={() => openCharFolderManager(folderFilter !== 'ALL' && folderFilter !== '__UNCAT__' ? folderFilter : undefined)}>
            <i class="fa-solid fa-folder-tree" aria-hidden="true" /> 分类整理
          </button>
        </div>
      </div>
      <Toolbar q={q} setQ={(v) => { setQ(v); setExtra(0); }} sort={sort} setSort={setSort} count={shown.length} />
      {!shown.length && <Empty>没有符合的角色。</Empty>}
      {visible.length > 0 && <Table rows={visible} virtual={virtual} expanded={virtual ? expanded.current : undefined} filterKey={JSON.stringify([q, folderFilter, sort])} />}
      {rest > 0 && (
        <button type="button" class="stn-btn stn-recent-showmore" onClick={() => setExtra((n) => n + (phone ? page : page * 2))}>
          显示更多角色（还有 {rest} 张）
        </button>
      )}
    </div>
  );
}

/** 头像和名字：点了打开这一行的菜单。名字最多两行；「正在聊」放不下时换到名字下面一行。 */
function Who({ r }: { r: Row }) {
  const fs = foldersOfCard(r.avatar);
  return (
    <RowMenu r={r}>
      <span class="stn-ct-who">
        <img class="stn-ct-avatar" src={thumbnailUrl(r.avatar)} alt="" loading="lazy" />
        <span class="stn-ct-who-t">
          <span class="stn-ct-name">{r.name}</span>
          {r.isCurrent && <Tag tone="accent">正在聊</Tag>}
          {fs.map((f) => <Tag key={f}>{f}</Tag>)}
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

const MOBILE_COLS = [108, 166, 166, 154, 154, 150, 150] as const;
const ESTIMATED_ROW_HEIGHT = 58;

function useMobileCardWindow(ref: preact.RefObject<HTMLDivElement>, rows: Row[], enabled: boolean, filterKey: string) {
  const header = useRef<HTMLTableSectionElement>(null);
  const measured = useRef(new Map<string, number>());
  const nodes = useRef(new Map<HTMLElement, string>());
  const observer = useRef<ResizeObserver>();
  const frame = useRef(0);
  const pendingShift = useRef(0);
  const lastColLeft = useRef(0);
  const offsetsRef = useRef<number[]>([0]);
  const [revision, bump] = useState(0);
  const [view, setView] = useState({ top: 0, height: 420 });
  const keys = useMemo(() => enabled ? rows.map(r => r.avatar) : [], [rows, enabled]);
  const offsets = useMemo(() => rowOffsets(keys, measured.current, ESTIMATED_ROW_HEIGHT), [keys, revision]);
  offsetsRef.current = offsets;

  function readSize(el: HTMLDivElement) {
    const height = Math.max(0, el.clientHeight - (header.current?.offsetHeight ?? 0));
    setView(prev => prev.height === height ? prev : { ...prev, height });
  }
  const observe = useCallback((key: string, node: HTMLElement | null, previous: HTMLElement | null) => {
    if (previous) {
      observer.current?.unobserve(previous);
      nodes.current.delete(previous);
    }
    if (node) {
      nodes.current.set(node, key);
      observer.current?.observe(node);
    }
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    el.scrollTop = 0;
    pendingShift.current = 0;
    setView(prev => prev.top === 0 ? prev : { ...prev, top: 0 });
    // Intentionally keep horizontal position while editing the search/filter.
  }, [enabled, filterKey, ref]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!enabled || !el || !pendingShift.current) return;
    el.scrollTop += pendingShift.current;
    pendingShift.current = 0;
    const top = el.scrollTop;
    setView(prev => prev.top === top ? prev : { ...prev, top });
  }, [enabled, offsets, ref]);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const sizes = new ResizeObserver(() => readSize(el));
    sizes.observe(el);
    if (header.current) sizes.observe(header.current);
    readSize(el);
    return () => sizes.disconnect();
  }, [enabled, ref]);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const ro = new ResizeObserver((entries) => {
      let changed = false;
      const previous = offsetsRef.current;
      for (const entry of entries) {
        const key = nodes.current.get(entry.target as HTMLElement);
        const height = Math.round(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height);
        if (key !== undefined && height > 0 && measured.current.get(key) !== height) {
          measured.current.set(key, height);
          changed = true;
        }
      }
      if (!changed) return;
      const next = rowOffsets(keys, measured.current, ESTIMATED_ROW_HEIGHT);
      pendingShift.current += rowAnchorShift(previous, next, el.scrollTop);
      offsetsRef.current = next;
      bump(n => n + 1);
    });
    observer.current = ro;
    for (const node of nodes.current.keys()) ro.observe(node);
    return () => {
      observer.current = undefined;
      ro.disconnect();
    };
  }, [enabled, keys, ref]);

  useEffect(() => () => { if (frame.current) cancelAnimationFrame(frame.current); frame.current = 0; }, [enabled]);

  const scrolled = (measureEdge: () => void) => {
    if (!enabled) { measureEdge(); return; }
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = ref.current;
      if (!el) return;
      const top = el.scrollTop;
      const left = el.scrollLeft;
      if (left !== lastColLeft.current) {
        lastColLeft.current = left;
        measureEdge();
      }
      setView(prev => {
        if (prev.top === top) return prev;
        const layout = offsetsRef.current;
        const oldWindow = tableWindow(layout, prev.top, prev.height);
        const nextWindow = tableWindow(layout, top, prev.height);
        return oldWindow.start === nextWindow.start && oldWindow.end === nextWindow.end
          ? prev
          : { ...prev, top };
      });
    });
  };
  return { ...tableWindow(offsets, view.top, view.height), header, observe, scrolled };
}

type MeasureRow = (key: string, node: HTMLElement | null, previous: HTMLElement | null) => void;
const CardTableRow = memo(function CardTableRow({ r, index, observe, expanded }: {
  r: Row; index?: number; observe?: MeasureRow; expanded?: Set<string>;
}) {
  const oldNode = useRef<HTMLTableRowElement | null>(null);
  const attach = useCallback((el: HTMLTableRowElement | null) => {
    observe?.(r.avatar, el, oldNode.current);
    oldNode.current = el;
  }, [observe, r.avatar]);
  return (
    <tr ref={observe ? attach : undefined} class={r.isCurrent ? 'current' : ''} aria-rowindex={index}>
      <td><Who r={r} /></td>
      <td><PresetCell r={r} /></td>
      <td><ModelCell r={r} /></td>
      <td><PersonaCell r={r} /></td>
      <td><ThemeCell r={r} /></td>
      <td><ListCell r={r} k="worlds" expanded={expanded} /></td>
      <td><ListCell r={r} k="regex" expanded={expanded} /></td>
      <td><RowMenu r={r} /></td>
    </tr>
  );
});

function Table({ rows, virtual, filterKey, expanded }: { rows: Row[]; virtual: boolean; filterKey: string; expanded?: Set<string> }) {
  const [ref, edge, measure] = useEdges();
  const windowed = useMobileCardWindow(ref, rows, virtual, filterKey);
  const g = globals();
  const visible = virtual ? rows.slice(windowed.start, windowed.end) : rows;
  const spacer = (h: number) => h > 0 && <tr class="stn-ct-spacer" aria-hidden="true"><td colSpan={7} style={{ height: h }} /></tr>;
  return (
    <div ref={ref} class={`stn-ct-scroll${virtual ? ' stn-ct-viewport' : ''}${edge}`} onScroll={() => windowed.scrolled(measure)}>
      <table class={`stn-ct-table${virtual ? ' stn-ct-virtual' : ''}`} aria-rowcount={virtual ? rows.length + 1 : undefined}>
        {virtual && <colgroup>{MOBILE_COLS.map((width, i) => <col key={i} style={{ width }} />)}</colgroup>}
        <thead ref={virtual ? windowed.header : undefined}>
          <tr aria-rowindex={virtual ? 1 : undefined}><th>角色</th><Head k="preset" g={g.preset} /><Head k="model" g={g.model} /><Head k="persona" g={g.persona} /><Head k="theme" g={g.theme} /><th>{COL.worlds}</th><th>{COL.regex}</th><th /></tr>
        </thead>
        <tbody>
          {virtual && spacer(windowed.top)}
          {visible.map((r, i) => <CardTableRow key={r.avatar} r={r} index={virtual ? windowed.start + i + 2 : undefined} observe={virtual ? windowed.observe : undefined} expanded={expanded} />)}
          {virtual && spacer(windowed.bottom)}
        </tbody>
      </table>
    </div>
  );
}
