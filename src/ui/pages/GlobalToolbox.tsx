import { BgShadeRow } from './BgShadeRow';
/**
 * 全局工具箱：按酒馆自己的东西分标签——预设、世界书、正则、插件、美化，加一个备份。
 * 「对所有卡生效」不再是一个标签，而是每样东西身上的标记（全局开着 / 正在用）。
 *
 * 交互规则（整个工具箱一致）：
 * - 结尾有 › 的整行：在这里打开详情，顶部「‹ 返回」回来，不跳去别处；
 * - 结尾有 ↗ 的：去酒馆自己的面板或网页；
 * - 开关就是开关，按钮就是按钮；其余文字不可点，也不上色。
 */
import { signal } from '@preact/signals';
import { createPortal } from 'preact/compat';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  MAX_PINNED_GLOBAL_TABS,
  desktopGlobalTabOrder,
  pinGlobalTab,
  resolveOrderedGlobalTabs,
  setPinnedGlobalTabs,
  toggleGlobalTabVisible,
  unpinGlobalTab,
  type GlobalTabPrefs,
} from '../../core/tabPrefs';
import { APP_NAME, askText, confirmText, ctx, currentCharacter, loaded, saveSettings, settings, toast, type Any } from '../../st/st';
import { createPersona, currentPersona, deletePersona, lockChatPersona, personaCards, personaDesc, personaImage, personaLabel, personaName, personaThumb, personaTitle, pickAvatar, renamePersona, setPersonaAvatar, setPersonaDesc, setPersonaTitle, switchUserAvatarSafely, type PickedAvatar } from '../../st/personas';
import {
  allCharacters,
  archiveVersion,
  buildOverview,
  cardInfo,
  cardsMissingWorld,
  cardsWithRegexSummary,
  currentPresetName,
  globalRegexScripts,
  dropRecord,
  exportArchive,
  importAllMissingWorlds,
  importArchive,
  presetNames,
  presetPromptGroupCount,
  presetRegexCount,
  presetsWithRegexCounts,
  relink,
  setCardTheme,
  switchPreset,
  thumbnailUrl,
  worldNames,
  zhCompare,
  type CardInfo,
} from '../../tools/cards/cards';
import { envReport, refreshEnv } from '../../tools/env/env';
import { currentBookScopes } from '../../tools/flow/capture';
import { compareVersions, renameSeries, setSeries, sourceFor, sourcesTick, suggestSeries, updateSource, type SourceKind } from '../../tools/sources';
import { openDrawer } from '../../shell/drawers';
import { shortSaveName } from '../../shell/recent';
import { openBookInEditor } from '../../shell/worldNote';
import { Empty, NavRow, CheckRow, Tag, Toggle, useTokenCount } from '../common';
import { attachBook, detachBook, globalValue, heldByCard, keptForCard, modelHolder, presetModel, setCardItem, setGlobal, setGlobalModel, setPresetModel, trueGlobalWorlds } from '../../tools/env/setup';
import { currentModel, modelLabel, modelsApply, presetBindsConnection, presetConnection, sameModel, SOURCE_LABEL, stModelList, type ModelChoice } from '../../tools/model';
import type { ComponentChildren } from 'preact';
import { currentDetail, detailStack, GLOBAL_TAB_GROUPS, GLOBAL_TAB_ICONS, GLOBAL_TAB_LABELS, globalTab, goBack, openDetail, openStarPortPreset, openStarPortWorldbook, requestedPreset, requestedWardrobeTarget, requestedWorldBook, setGlobalTab, VIEW_LABELS, type GlobalTab } from '../views';
import { getBoundScriptsForTheme, listGlobalScriptOptions, themeBindTick, toggleThemeScriptBinding } from '../../tools/studio/themeBind';
import { thInstalled, thTick } from '../../tools/scripts/th';
import { ApiVaultSection } from './ApiVaultSection';
import { MvuApiConfigCard } from '../MvuApiConfigCard';
import { apiLiveTick } from '../../tools/studio/apiVault';
import { RegexHubSection } from './RegexHubSection';
import { BigAvatarStudioCard, CoversAndTextsPanel, FontsTypoPanel, MaterialLabPanel, PaletteRemapPanel } from './ThemeStudioView';
import { perfEngineOn, perfFloorWindowOn, setPerfEngineEnabled, setPerfFloorWindowEnabled } from '../../tools/perfEngine';
import { lockLatestOnDeleteOn, setLockLatestOnDeleteEnabled } from '../../tools/deleteScrollGuard';
import { openFloorCatalog, tapPureReadingOn, setTapPureReadingEnabled } from '../FloorCatalogDialog';
import { chatVisionOn, chatVisionQuickBtnOn, setChatVisionEnabled, setChatVisionQuickBtnEnabled } from '../../tools/chatVision';
import { DuplicatePluginScanner } from '../DuplicatePluginScanner';
import { installPlugin } from '../../tools/importer';
import { askUpdate, checkForUpdate, checkingUpdate, installedVersion, newVersion } from '../../tools/update';
import { DropHint, ImportButton, installWindowDrop, openImport, useDropImport, windowDrag } from '../quickImport';
import { getCompatStorage, STN_LOOK } from '../../core/legacyCompat';
import { CardPage } from './CardPage';
import { AddGlobalWorld, GlobalRegexList, GlobalWorldList, ItemRow, openRegexManager, PluginList, PresetPicker, SubItemList } from './GlobalPage';
import { trash, TRASH_LABEL, type TrashKind } from '../../tools/trash';
import { isBuiltinOnlyTheme } from '../../tools/nativeThemeTrash';
import { charsTick } from '../../shell/characters';
import { bindPersona, NotesSection, organizing, personaTick, Section, unbindPersona, useOrganize, watchPersonas } from './parts';
import { QUOTE_COLORS, type LookKind } from '../../core/quote';
import { personaStatus } from '../../shell/StatusBar';
import { CardsTablePage } from './CardsTable';
import { scopeSegment, ScopePage, ScopeRows, useScopeData } from './scope';
import { regexHubTick } from '../../tools/studio/regexHub';
import { LOOK_COPY, LOOK_NAME } from '../copy';
import {
  applyWardrobeSnapshot,
  ecosystemTick,
  openPersonaWardrobe,
  openPromptStitcher,
  stitcherAvailable,
  wardrobeAvailable,
  wardrobeMetaOf,
} from '../../tools/ecosystem';
import { CompanionTakeoverBanner, EmbeddedStitcherView, EmbeddedWardrobeView } from '../EmbeddedWorkbenches';
import { mesLayoutOn, setMesLayout } from '../../shell/mesActions';
import { compact, shellOn } from '../../shell/Shell';
import { PresetScriptsSection, ScriptsPage } from './ScriptsPage';
import { IllustGlobalPage } from './IllustGlobalPage';
import { VoiceStudioPage } from './VoiceStudioPage';
import { WishPoolPage } from './WishPoolPage';
import { NotebookView } from '../NotebookView';
import { AvatarRotationPage, AvatarRotationWorkspace } from './AvatarRotationPage';
import { MenuHead, MenuOpt, ModelForm, PickRow, Popup, type Opt } from './setupParts';
import { MoreMenu } from '../Menu';
import { applyStoredLookProfile, allLookProfiles, deleteLookProfile, importLookProfileJson, lookProfilesTick, saveCurrentAsLookProfile } from '../../tools/lookProfiles';
import { serializeLookProfile, type LookProfile } from '../../core/lookProfile';
import {
  ACCENTS, AUTO_ACCENT_ID, accentId, currentStTheme, derivedAccent, loadThemes, LOOKS, lookId, lookOn, quoteId, READ_WIDTHS, readWidth, setAccent, setQuoteColor, setReadWidth, setStChatWidth, stChatWidth, stThemes, themeHasCss, themesLoading,
  useBuiltInLook, useStTheme, type StTheme,
} from '../../look/look';

// ------------------------------------------------------------ shared ---

/** Names of every preset / worldbook / theme, for series and version lists. */

/** 全部卡的总览：几百张卡时一次要几十毫秒。卡、档案、来源都没变时，各页面重画直接用上次的 */
let ovCache: { key: string; val: ReturnType<typeof buildOverview> } | null = null;
function overview(): ReturnType<typeof buildOverview> {
  const key = `${archiveVersion.value}|${charsTick.value}|${sourcesTick.value}|${ctx().characters?.length ?? 0}`;
  if (ovCache?.key !== key) ovCache = { key, val: buildOverview() };
  return ovCache.val;
}

function namesOf(kind: SourceKind): string[] {
  if (kind === 'preset') return presetNames();
  if (kind === 'theme') return stThemes.value.map((t) => t.name);
  return worldNames();
}

function openItem(kind: SourceKind, name: string, back: string): void {
  if (kind === 'preset') openDetail({ kind: 'preset', name }, back);
  else if (kind === 'theme') openDetail({ kind: 'theme', name }, back);
  else openDetail({ kind: 'world', name }, back);
}

function cardsOf(list: CardInfo[] | undefined): string {
  if (!list?.length) return '';
  return list.length <= 2 ? list.map((c) => c.name).join('、') : `${list.slice(0, 2).map((c) => c.name).join('、')} 等 ${list.length} 张卡`;
}

function openWorldInST(name: string): void {
  openDrawer('worldinfo');
  setTimeout(() => openBookInEditor(name), 300);
}

/** Group names by series; items without one go to the end, one group each? No — together under 其他. */
function groupBySeries(kind: SourceKind, names: string[]): { series: string; names: string[] }[] {
  const by = new Map<string, string[]>();
  for (const n of names) {
    const s = sourceFor(kind, n).series;
    by.set(s, [...(by.get(s) ?? []), n]);
  }
  const groups = [...by.entries()].filter(([s]) => s).sort(([a], [b]) => zhCompare(a, b)).map(([series, ns]) => ({
    series,
    names: ns.sort((x, y) => compareVersions(sourceFor(kind, x).version, sourceFor(kind, y).version) || zhCompare(x, y)),
  }));
  const rest = by.get('') ?? [];
  if (rest.length) groups.push({ series: '', names: rest.sort((x, y) => zhCompare(x, y)) });
  return groups;
}

/**
 * 「名字相近」的提示：平时只占一行小字，点「看看」才展开。
 * 点「不用」记下来（存在设置里），以后打开也不再提这一组。
 */
function SeriesSuggestions({ kind, names }: { kind: SourceKind; names: string[] }) {
  void sourcesTick.value;
  const [open, setOpen] = useState(false);
  const [, bump] = useState(0);
  const no = settings().seriesNoSuggest?.[kind] ?? [];
  const list = suggestSeries(kind, names).filter((g) => !no.includes(g.series));
  if (!list.length) return null;
  const setNo = (next: string[]) => {
    const s = settings();
    s.seriesNoSuggest ??= {};
    s.seriesNoSuggest[kind] = next;
    saveSettings();
    bump((n) => n + 1);
  };
  const dismiss = (series: string) => setNo([...new Set([...no, series])]);
  // 收起时的「忽略」：这一次提醒的几组一起忽略，8 秒内可以撤销（之后没有地方能找回来）
  const dismissAll = () => {
    const before = no;
    setNo([...new Set([...no, ...list.map((g) => g.series)])]);
    toast('success', `已忽略 ${list.length} 组名字相近的提醒。点这里撤销。`, APP_NAME, { timeOut: 8000, onclick: () => setNo(before) });
  };
  if (!open) {
    return (
      <div class="stn-series-tip-row">
        <button type="button" class="stn-series-tip" onClick={() => setOpen(true)}>
          <i class="fa-solid fa-lightbulb" /> 有 {list.length} 组名字相近，可以各放进一个文件夹 <span class="stn-series-tip-go">查看 <i class="fa-solid fa-chevron-down" /></span>
        </button>
        <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" onClick={dismissAll}>忽略</button>
      </div>
    );
  }
  return (
    <div class="stn-series-suggest">
      {list.map((g) => (
        <div key={g.series} class="stn-hint stn-row-between">
          <span>{g.names.length} 个名字里都有「{g.series}」。</span>
          <span class="stn-row">
            <button type="button" class="stn-btn stn-btn-small" onClick={() => dismiss(g.series)}>忽略</button>
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => setSeries(kind, g.names, g.series)}>移入「{g.series}」文件夹</button>
          </span>
        </div>
      ))}
      <button type="button" class="stn-linkbtn stn-self-start" onClick={() => setOpen(false)}>收起</button>
    </div>
  );
}

/** 哪些文件夹收起来了：按种类记在浏览器里（只是看的方式，不用同步）。 */
const COLLAPSE_KEY = 'stn-series-collapsed';
function readCollapsed(): Record<string, string[]> {
  try { return JSON.parse(getCompatStorage(COLLAPSE_KEY) ?? '{}'); } catch { return {}; }
}

/** 一个文件夹：标题行点一下收起 / 展开，右边 ⋯ 里重命名、删除文件夹（里面的东西留着）。 */
function Folder({ kind, name, count, managing, children }: { kind: SourceKind & TrashKind; name: string; count: number; managing: boolean; children: preact.ComponentChildren }) {
  const [collapsed, setCollapsed] = useState(() => (readCollapsed()[kind] ?? []).includes(name));
  const toggle = () => {
    const all = readCollapsed();
    const set = new Set(all[kind] ?? []);
    if (collapsed) set.delete(name); else set.add(name);
    all[kind] = [...set];
    try { localStorage.setItem(COLLAPSE_KEY, JSON.stringify(all)); } catch { /* ignore */ }
    setCollapsed(!collapsed);
  };
  const rename = async () => {
    const to = await askText('重命名文件夹', name, '保存');
    if (to && to !== name) renameSeries(kind, name, to);
  };
  const remove = async () => {
    if (await confirmText(`删除文件夹「${name}」？`, `里面的 ${count} 个${TRASH_LABEL[kind]}会保留在库中，不会被删除。`, '删除文件夹')) renameSeries(kind, name, '');
  };
  return (
    <div class={`stn-folder ${collapsed ? 'collapsed' : ''}`}>
      <div class="stn-folder-head">
        <button type="button" class="stn-folder-toggle" aria-expanded={!collapsed} onClick={toggle}>
          <i class={`fa-solid ${collapsed ? 'fa-chevron-right' : 'fa-chevron-down'} fa-fw stn-folder-caret`} />
          <i class={`fa-solid ${collapsed ? 'fa-folder' : 'fa-folder-open'} fa-fw stn-folder-icon`} />
          <span class="stn-folder-name">{name}</span>
          <span class="stn-folder-count">{count}</span>
        </button>
        {!managing && <MoreMenu title={name} items={[
          { icon: 'fa-pen', text: '重命名', onClick: () => { void rename(); } },
          { icon: 'fa-trash-can', text: '删除文件夹', danger: true, onClick: () => { void remove(); } },
        ]} />}
      </div>
      {!collapsed && <div class="stn-folder-items">{children}</div>}
    </div>
  );
}

/**
 * 「X 库」：一张卡片，上面是文件夹，下面是没放进文件夹的。标题右边「新建文件夹」「管理」。
 * 管理：每行变成勾选框，底部一条「移到文件夹」「删除」，一次处理很多个；页面上只留这一块（useOrganize）。
 * 新建文件夹：起好名字后直接进管理，选好放进去的（文件夹存在每一项身上，空文件夹存不下来）。
 * 正在用的（`locked` 返回原因）可以选、可以移，只是不能删。
 */
/** 自动按【系列名】或 [系列名] 前缀把未归档散项收成虚拟折叠夹（≥2 项成夹，默认收起，避免预设/世界书列表一拉十屏）。 */
function AutoPrefixFolder({ prefix, count, defaultCollapsed, children }: { prefix: string; count: number; defaultCollapsed: boolean; children: preact.ComponentChildren }) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  return (
    <div class={`stn-folder ${collapsed ? 'collapsed' : ''}`}>
      <div class="stn-folder-head">
        <button type="button" class="stn-folder-toggle" aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
          <i class={`fa-solid ${collapsed ? 'fa-chevron-right' : 'fa-chevron-down'} fa-fw stn-folder-caret`} />
          <i class={`fa-solid ${collapsed ? 'fa-folder' : 'fa-folder-open'} fa-fw stn-folder-icon`} />
          <span class="stn-folder-name">{prefix}</span>
          <span class="stn-folder-count">{count}</span>
        </button>
      </div>
      {!collapsed && <div class="stn-folder-items">{children}</div>}
    </div>
  );
}

function extractAutoPrefix(name: string): string {
  const m = name.trim().match(/^[\[【「『]([^\]】」』]{2,18})[\]】」』]/);
  return m ? m[1].trim() : '';
}

function useDesktopLibrarySplit(hostRef: { current: HTMLElement | null }): boolean {
  const [wide, setWide] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 900px)').matches
      : false,
  );
  const [inDock, setInDock] = useState(false);

  useEffect(() => {
    setInDock(Boolean(hostRef.current?.closest('.stn-dock')));
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 900px)');
    const onChange = (ev: MediaQueryListEvent) => setWide(ev.matches);
    setWide(mq.matches);
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
    else mq.addListener?.(onChange);
    return () => {
      if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', onChange);
      else mq.removeListener?.(onChange);
    };
  }, [hostRef]);

  return wide && !inDock;
}

function FolderList({ kind, names: allNames, title, hint, back, sub, trail, filters, defaultFilter = 0, locked, deleteNote, embed, selectedName, onSelectItem }: {
  kind: SourceKind & TrashKind;
  names: string[];
  title: string;
  /** 放在另一张卡片里（美化库里的「其他美化」） */
  embed?: boolean;
  hint?: string;
  /** Optional quick filters shown as a segmented control (first one = all). */
  filters?: { label: string; test: (n: string) => boolean }[];
  /** Index of the filter selected when the list opens. */
  defaultFilter?: number;
  back: string;
  sub: (n: string) => string;
  trail?: (n: string) => preact.ComponentChildren;
  /** 不能删的（比如正在用的），返回原因。 */
  locked?: (n: string) => string | null;
  /** 删除确认框里额外要说的话（比如哪些卡在用这本世界书）。 */
  deleteNote?: (names: string[]) => string;
  /** 桌面双栏内联选中项名称（非空时高亮该行）。 */
  selectedName?: string | null;
  /** 桌面双栏点击行回调（传入时替代 route push）。 */
  onSelectItem?: (name: string) => void;
}) {
  void sourcesTick.value;
  const org = useOrganize(kind);
  const managing = org.on;
  const label = TRASH_LABEL[kind];
  const [picked, setPicked] = useState<string[]>([]);
  /** 刚新建、正在选要放进去的文件夹 */
  const [target, setTarget] = useState<string | null>(null);
  const [moving, setMoving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fi, setFi] = useState(defaultFilter);
  const [query, setQuery] = useState('');
  const [showAllLoose, setShowAllLoose] = useState(false);
  const q = query.trim().toLowerCase();
  const baseNames = filters ? allNames.filter(filters[fi]?.test ?? (() => true)) : allNames;
  const names = q ? baseNames.filter((n) => n.toLowerCase().includes(q) || sub(n).toLowerCase().includes(q)) : baseNames;
  const groups = groupBySeries(kind, names);
  const rawLoose = groups.find((g) => !g.series)?.names ?? [];

  // 对尚未手动分文件夹的散项，按【众生相】这类同名前缀自动聚合成可折叠虚拟组（搜索时不折叠以便直看结果）
  const { autoGroups, singleLoose } = useMemo(() => {
    if (q) return { autoGroups: [] as { prefix: string; items: string[] }[], singleLoose: rawLoose };
    const buckets = new Map<string, string[]>();
    for (const n of rawLoose) {
      const pfx = extractAutoPrefix(n);
      if (!pfx) continue;
      const arr = buckets.get(pfx) ?? [];
      arr.push(n);
      buckets.set(pfx, arr);
    }
    const ag: { prefix: string; items: string[] }[] = [];
    const groupedSet = new Set<string>();
    for (const [pfx, items] of buckets) {
      if (items.length >= 2) {
        ag.push({ prefix: pfx, items });
        items.forEach((x) => groupedSet.add(x));
      }
    }
    return {
      autoGroups: ag,
      singleLoose: rawLoose.filter((x) => !groupedSet.has(x)),
    };
  }, [rawLoose, q]);

  const deletable = picked.filter((n) => !locked?.(n));
  const toggle = (n: string) => setPicked((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]));
  const allOn = names.length > 0 && names.every((n) => picked.includes(n));
  const done = () => { org.stop(); setPicked([]); setTarget(null); };
  const moveTo = (folder: string) => { setSeries(kind, picked, folder); setPicked([]); setMoving(false); };
  const newFolder = async () => {
    const n = await askText('新建文件夹', '', '下一步');
    if (!n) return;
    setPicked([]);
    setTarget(n);
    if (!managing) org.start();
  };
  const moveToNew = async () => {
    setMoving(false);
    const n = await askText('新建文件夹', '', '移入');
    if (n) moveTo(n);
  };
  const del = async () => {
    if (!deletable.length) return;
    const shown = deletable.length <= 6 ? deletable.map((n) => `「${n}」`).join('') : `${deletable.slice(0, 6).map((n) => `「${n}」`).join('')} 等 ${deletable.length} 个`;
    const kept = picked.filter((n) => locked?.(n));
    const note = deleteNote?.(deletable);
    const ok = kind === 'theme' || await confirmText(`删除 ${deletable.length} 个${label}？`, `${shown}\n\n${kept.length ? `${kept.map((n) => `「${n}」`).join('')}${locked?.(kept[0])}，不会删除。\n\n` : ''}${note ? `${note}\n\n` : ''}删除前自动备份。删除后 15 秒内可撤销。`, '删除');
    if (!ok) return;
    setBusy(true);
    try {
      await trash(kind, deletable, (removed) => {
        for (const n of removed) updateSource(kind, n, { author: '', links: [], series: '', version: '', notes: '' });
        setPicked((names) => names.filter((n) => !removed.includes(n)));
      });
    } finally { setBusy(false); }
  };
  const row = (n: string) => {
    // 记了链接的，名字后面有个链接图标：一眼看出点进去有发布帖、教程
    if (!managing) return <NavRow key={n} selected={Boolean(onSelectItem && selectedName === n)} title={sourceFor(kind, n).links.length || /https?:\/\//.test(sourceFor(kind, n).notes) ? <>{n}<i class="fa-solid fa-link stn-navrow-link" role="img" aria-label="有链接" /></> : n} sub={sub(n) || undefined} trailing={trail?.(n)} onClick={() => onSelectItem ? onSelectItem(n) : openItem(kind, n, back)} />;
    const why = locked?.(n);
    return (
      <label key={n} class={`stn-pickrow ${picked.includes(n) ? 'on' : ''}`}>
        <input type="checkbox" checked={picked.includes(n)} onChange={() => toggle(n)} />
        <span class="stn-navrow-main"><span class="stn-navrow-title">{n}</span>{(why || sub(n)) && <span class="stn-navrow-sub">{why ?? sub(n)}</span>}</span>
      </label>
    );
  };
  const folderOptions: Opt[] = moving ? [
    { key: ' none', title: '移出文件夹', onPick: () => moveTo('') },
    ...groupBySeries(kind, allNames).filter((g) => g.series).map((g) => ({ key: g.series, title: g.series, onPick: () => moveTo(g.series) })),
    { key: ' new', title: '新建文件夹…', onPick: () => { void moveToNew(); } },
  ] : [];
  const LOOSE_CAP = 80;
  const capLoose = !q && !managing && !showAllLoose && singleLoose.length > LOOSE_CAP;
  const renderedLoose = capLoose ? singleLoose.slice(0, LOOSE_CAP) : singleLoose;
  return (
    <Section sub={embed} title={title} hint={managing ? undefined : hint} actions={managing ? (
      <>
        <button type="button" class="stn-linkbtn" disabled={!names.length} onClick={() => setPicked(allOn ? [] : names)}>{allOn ? '取消全选' : '全选'}</button>
        <button type="button" class={`stn-btn stn-btn-small ${target ? '' : 'stn-btn-primary'}`} onClick={done}>{target ? '取消' : '完成'}</button>
      </>
    ) : (
      <>
        <button type="button" class="stn-btn stn-btn-small" onClick={() => void openImport()}><i class="fa-solid fa-file-import" /> 导入</button>
        <button type="button" class="stn-btn stn-btn-small" onClick={() => { void newFolder(); }}><i class="fa-solid fa-folder-plus" /> 新建文件夹</button>
        <button type="button" class="stn-btn stn-btn-small" onClick={org.start}>管理</button>
      </>
    )}>
      {!managing && <SeriesSuggestions kind={kind} names={allNames} />}
      {allNames.length > 5 && (
        <input
          type="search"
          class="text_pole stn-input stm-folder-search"
          placeholder={`搜索 ${allNames.length} 个${label}名称或作者…`}
          value={query}
          onInput={(e) => setQuery((e.currentTarget as HTMLInputElement).value)}
        />
      )}
      {filters && (
        <div class="stn-vseg stn-list-filter" role="tablist">
          {filters.map((f, i) => <button key={f.label} type="button" class={fi === i ? 'active' : ''} onClick={() => setFi(i)}>{f.label} {allNames.filter(f.test).length}</button>)}
        </div>
      )}
      <div ref={org.ref} class="stn-folder-list stm-capped-folder-list">
        {groups.filter((g) => g.series).map((g) => (
          <Folder key={g.series} kind={kind} name={g.series} count={g.names.length} managing={managing}>{g.names.map(row)}</Folder>
        ))}
        {autoGroups.map((ag) => (
          <AutoPrefixFolder key={`auto:${ag.prefix}`} prefix={`【${ag.prefix}】系列`} count={ag.items.length} defaultCollapsed={!managing}>
            {ag.items.map(row)}
          </AutoPrefixFolder>
        ))}
        {renderedLoose.map(row)}
        {capLoose && (
          <button type="button" class="stn-btn stn-btn-small" style={{ alignSelf: 'center', marginTop: '6px' }} onClick={() => setShowAllLoose(true)}>
            展开其余 {singleLoose.length - LOOSE_CAP} 个{label}
          </button>
        )}
        {!names.length && <small class="stn-muted">{q ? `没有匹配「${query}」的${label}。` : `暂无${label}。`}</small>}
      </div>
      {managing && (
        <div class="stn-selbar" role="toolbar" aria-label={`对选中的${label}`}>
          <span class="stn-org-count">{target ? `选择要移入「${target}」的${label}` : `已选 ${picked.length} 个`}</span>
          {target ? (
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary stn-push" disabled={!picked.length} onClick={() => { setSeries(kind, picked, target); done(); }}>移入{picked.length ? ` ${picked.length} 个` : ''}</button>
          ) : (
            <>
              <Popup title="移到文件夹" open={moving} onClose={() => setMoving(false)} options={folderOptions} cls="stn-move stn-push">
                <button type="button" class="stn-btn stn-btn-small" disabled={!picked.length} aria-haspopup="listbox" aria-expanded={moving} onClick={() => setMoving(!moving)}>移到文件夹…</button>
              </Popup>
              <button type="button" class="stn-btn stn-btn-small stn-btn-danger" disabled={!deletable.length || busy} onClick={del}>{busy ? '正在删除…' : `删除${deletable.length ? ` ${deletable.length} 个` : ''}`}</button>
            </>
          )}
        </div>
      )}
    </Section>
  );
}

function DeleteOne({ kind, name, locked, note, onDeleted }: { kind: TrashKind; name: string; locked?: string | null; note?: string; onDeleted?: () => void }) {
  const [busy, setBusy] = useState(false);
  const label = TRASH_LABEL[kind];
  if (locked) return null;
  return (
    <div class="stm-danger-foot">
      {kind === 'theme' && note && <small class="stn-muted">{note}</small>}
      <button type="button" class="stn-btn stn-btn-small stn-btn-danger" disabled={busy} onClick={async () => {
        const ok = kind === 'theme' || await confirmText(`删除${label}「${name}」？`, `${note ? `${note}\n\n` : ''}删除前自动备份。删除后 15 秒内可撤销。`, '删除');
        if (!ok) return;
        setBusy(true);
        try { if (await trash(kind, [name])) { if (kind !== 'regex') updateSource(kind as SourceKind, name, { author: '', links: [], series: '', version: '', notes: '' }); if (onDeleted) onDeleted(); else goBack(); } } finally { setBusy(false); }
      }}>{busy ? '正在删除…' : `删除此${label}`}</button>
    </div>
  );
}

/** 详情工作台顶卡：标题、状态徽标与操作按钮收纳在同一张现代横幅卡内，告别裸标题 + 空灰盒堆叠。 */
function DetailHead({ title, tags, note, actions, children }: { title: string; tags?: preact.ComponentChildren; note?: preact.ComponentChildren; actions?: preact.ComponentChildren; children?: preact.ComponentChildren }) {
  return (
    <section class="stm-detail-hero-card">
      <div class="stm-detail-hero-row">
        <div class="stm-detail-hero-title">
          <h2>{title}</h2>
          {tags}
        </div>
        {actions && <div class="stm-detail-hero-acts">{actions}</div>}
      </div>
      {note && <div class="stm-detail-hero-note">{note}</div>}
      {children}
    </section>
  );
}

/**
 * 关联/专属角色卡：没有绑定角色时收成一行紧凑操作条，绝不占一大块空灰框；有角色时展开列表。
 */
function BoundCards({ title, hint, cards, back, onAdd, onRemove, removeText = '取消专用', fixed, note }: {
  title: string; hint?: string; cards: { avatar: string; name: string }[]; back: string; empty?: string;
  onAdd: (c: { avatar: string; name: string }) => unknown; onRemove: (c: { avatar: string; name: string }) => unknown;
  removeText?: string; fixed?: (avatar: string) => string | null; note?: string;
}) {
  const [open, setOpen] = useState(false);
  const have = new Set(cards.map((c) => c.avatar));
  const options: Opt[] = open ? allCharacters().filter((c) => !have.has(c.avatar)).map((c) => ({
    key: c.avatar, title: c.name, lead: thumbnailUrl(c.avatar), onPick: () => { setOpen(false); void onAdd({ avatar: c.avatar, name: c.name }); },
  })) : [];
  const addBtn = (
    <Popup title="添加角色卡" placeholder="搜角色卡" open={open} onClose={() => setOpen(false)} options={options} cls="stn-move">
      <button type="button" class="stm-ghost-pill" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        <i class="fa-solid fa-plus" aria-hidden="true" /> 指定专属角色
      </button>
    </Popup>
  );
  if (!cards.length) {
    return (
      <div class="stm-slim-action-row">
        <span class="stm-slim-label"><i class="fa-solid fa-id-card-clip" aria-hidden="true" /> {title} <small>未绑定专属角色</small></span>
        {addBtn}
      </div>
    );
  }
  return (
    <Section title={`${title} (${cards.length})`} hint={hint} actions={addBtn}>
      <div class="stn-cardrows">
        {cards.map((c) => {
          const why = fixed?.(c.avatar);
          return (
            <div key={c.avatar} class="stn-cardrow">
              <img class="stn-navrow-img" src={thumbnailUrl(c.avatar)} alt="" loading="lazy" />
              <span class="stn-navrow-main"><span class="stn-navrow-title">{c.name}</span>{(why ?? note) && <span class="stn-navrow-sub">{why ?? note}</span>}</span>
              <button type="button" class="stm-ghost-pill" onClick={() => openDetail({ kind: 'card', avatar: c.avatar }, back)}>{VIEW_LABELS.card} <i class="fa-solid fa-chevron-right" aria-hidden="true" /></button>
              {!why && <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" onClick={() => { void onRemove(c); }}>{removeText}</button>}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

/**
 * 点了没在用的预设的「编辑预设」「编辑正则」：酒馆只能编辑正在用的预设，问一句要不要先换到它；换好就直接打开编辑面板。
 */
async function editOtherPreset(name: string, what: 'preset' | 'regex'): Promise<void> {
  const [title, text, ok] = what === 'preset' ? POP_PRESET : POP_REGEX;
  if (!(await confirmText(title, text, ok))) return;
  if (!(await switchPreset(name))) return;
  if (what === 'preset') openDrawer('preset');
  else openRegexManager('preset');
}
const POP_PRESET = ['换到这个预设再编辑？', '酒馆只能编辑正在用的预设。', '换好就编辑'];
const POP_REGEX = ['换到这个预设再编辑正则？', '酒馆只能编辑正在用的预设里的正则。', '换好就编辑'];

/**
 * 预设自带的正则。正在用的预设：「允许运行」和每一条都能开关（和全局工具箱 › 预设里的一样）。
 * 别的预设：只列出来（开着绿点、关着灰点），写清为什么不能开关——酒馆只能改正在用的预设里的正则。
 */
function PresetRegexSection({ name, isCurrent }: { name: string; isCurrent: boolean }) {
  const report = envReport.value;
  let list: { scriptName?: string; disabled?: boolean }[] = [];
  try { list = ctx().getPresetManager()?.getCompletionPresetByName?.(name)?.extensions?.regex_scripts ?? []; } catch { /* 读不到就当没有 */ }
  if (!list.length) return null;
  const on = list.filter((r) => !r.disabled).length;
  const live = isCurrent ? report?.items.find((i) => i.id === 'rx:p') : undefined;
  // 不是正在用的预设：按钮是灰的，但点得动，点了说明为什么不能编辑
  const edit = <button type="button" class="stn-btn stn-btn-small" aria-disabled={!isCurrent} onClick={() => isCurrent ? openRegexManager('preset')
    : void editOtherPreset(name, 'regex')}>编辑正则 <i class="fa-solid fa-arrow-up-right-from-square" /></button>;
  return (
    <Section title="预设自带正则" hint={isCurrent ? `使用此预设时应用 · 已启用 ${on} / ${list.length} 条` : '这个预设没在用。酒馆只能开关、编辑正在用的预设里的正则。'} actions={edit}>
      {live?.toggle && (
        <div class="stn-switch-row stn-script-allow">
          <div class="stn-switch-text"><span>允许运行</span><small>{live.enabled ? '关闭后，下面的正则都不运行。' : '现在关着，下面的正则都不运行。'}</small></div>
          <Toggle checked={live.enabled} onChange={(v) => { void Promise.resolve(live.toggle?.(v)).then(() => refreshEnv()); }} title="允许 / 不允许这个预设的正则运行" />
        </div>
      )}
      {live?.subItems ? <SubItemList items={live.subItems} groupOff={!live.enabled} /> : (
        <div class="stn-rx-list">
          {list.map((r, i) => (
            <div key={i} class={`stn-rx-line ${r.disabled ? 'off' : ''}`}>
              <i class="fa-solid fa-circle stn-rx-dot" aria-hidden="true" />
              <span>{r.scriptName || '(未命名正则)'}</span>
              {r.disabled && <small>已停用</small>}
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

/** Up to three overlapping card avatars, then +N. */
function AvatarStack({ cards }: { cards: { avatar: string; name: string }[] }) {
  if (!cards.length) return null;
  return (
    <span class="stn-avstack" title={cards.map((c) => c.name).join('、')}>
      {cards.slice(0, 3).map((c) => <img key={c.avatar} src={thumbnailUrl(c.avatar)} alt="" loading="lazy" />)}
      {cards.length > 3 && <span class="stn-avstack-more">+{cards.length - 3}</span>}
    </span>
  );
}

// ----------------------------------------------------------- presets ---

let stitcherTargetSeq = 0;

function PresetsPage() {
  void archiveVersion.value;
  void sourcesTick.value;
  const pageRef = useRef<HTMLDivElement>(null);
  const desktopLibSplit = useDesktopLibrarySplit(pageRef);
  const presetRequest = requestedPreset.value;
  const [tabMode, setTabMode] = useState<'manage' | 'stitch' | 'library'>('manage');
  const [focusReq, setFocusReq] = useState<{ name: string; seq: number } | null>(() =>
    presetRequest ? { name: presetRequest, seq: ++stitcherTargetSeq } : null,
  );
  useEffect(() => {
    if (presetRequest === null) return;
    if (presetRequest) setFocusReq({ name: presetRequest, seq: ++stitcherTargetSeq });
    setTabMode('manage');
    requestedPreset.value = null;
  }, [presetRequest]);
  const report = envReport.value;
  useEffect(() => { if (tabMode === 'library') refreshEnv(); }, [tabMode]);
  const names = presetNames();
  const cur = currentPresetName();
  const [selectedPreset, setSelectedPreset] = useState<string | null>(() => cur || names[0] || null);
  const activePreset = selectedPreset && names.includes(selectedPreset)
    ? selectedPreset
    : (names.includes(cur) ? cur : names[0] ?? null);
  const ov = tabMode === 'library' ? overview() : null;
  const presetRx = (report?.items ?? []).filter((i) => i.scope === 'preset' && i.kind !== 'preset');
  const global = String(globalValue('preset') ?? cur);
  const back = GLOBAL_TAB_LABELS.presets;
  const org = organizing.value === 'preset';
  const presetFolderList = (onPick?: (name: string) => void) => (
    <FolderList
      kind="preset"
      names={names}
      title="预设库（按系列自动折叠）"
      back={back}
      selectedName={onPick ? activePreset : null}
      onSelectItem={onPick}
      sub={(n) => {
        const v = sourceFor('preset', n);
        const rec = ov?.byPreset.get(n);
        const rx = presetRegexCount(n);
        const grp = presetPromptGroupCount(n);
        const m = modelsApply() ? presetModel(n) : null;
        return [v.author && `作者 ${v.author}`, v.version && `版本 ${v.version}`, m && `模型 ${m.model}`, rec?.length && `${rec.length} 张卡专用`, grp && `${grp} 个条目组`, rx && `${rx} 条正则`].filter(Boolean).join(' · ');
      }}
      trail={(n) => (n === cur ? <Tag tone="accent">正在用</Tag> : n === global ? <Tag>全局</Tag> : null)}
      locked={(n) => (n === cur ? '正在用' : n === global ? '全局预设' : null)}
      deleteNote={(list) => { const used = list.filter((n) => ov?.byPreset.get(n)?.length); return used.length ? `这些预设有卡专用：${used.map((n) => `「${n}」`).join('')}。删除后这些卡改用全局的预设。` : ''; }}
    />
  );
  return (
    <div ref={pageRef} class={`stn-page${tabMode !== 'library' ? ' stm-resource-workbench-page' : ''}`}>
      <CompanionTakeoverBanner />
      <div class="stm-resource-tabs" role="group" aria-label="预设工作台">
        <button type="button" aria-pressed={tabMode === 'manage'} onClick={() => setTabMode('manage')}>排序管理</button>
        <button type="button" aria-pressed={tabMode === 'stitch'} onClick={() => setTabMode('stitch')}>预设缝合</button>
        <button type="button" aria-pressed={tabMode === 'library'} onClick={() => setTabMode('library')}>全局与预设库</button>
      </div>
      {tabMode === 'library' && (
        <div class="stm-resource-library-actions">
          <button type="button" class="stn-btn stn-btn-small" onClick={() => void openImport()}>
            <i class="fa-solid fa-file-import" aria-hidden="true" /> 导入
          </button>
        </div>
      )}
      {tabMode !== 'library' ? (
        <EmbeddedStitcherView domain="preset" view={tabMode} targetRequest={focusReq} />
      ) : desktopLibSplit && !org ? (
        <div class="stm-lib-split">
          <div class="stm-lib-left">
            <Section title="全局预设" hint="没设专用预设的卡都用它">
              <PresetPicker />
              {cur === global && presetRx.map((i) => <ItemRow key={i.id} item={i} />)}
              {cur === global && !presetRx.length && <small class="stn-muted">这个预设没有自带正则或脚本。</small>}
            </Section>
            {presetFolderList(setSelectedPreset)}
          </div>
          <div class="stm-lib-right">
            {activePreset ? (
              <PresetDetail key={activePreset} name={activePreset} onDeleted={() => setSelectedPreset(null)} />
            ) : (
              <div class="stm-lib-empty">在左侧选择任意预设即可查看详情、绑定角色卡与备注</div>
            )}
          </div>
        </div>
      ) : (
        <div class={`stn-page-cols ${org ? 'one' : ''}`}>
          {!org && (
            <div class="stn-page-group">
              <Section title="全局预设" hint="没设专用预设的卡都用它">
                <PresetPicker />
                {cur === global && presetRx.map((i) => <ItemRow key={i.id} item={i} />)}
                {cur === global && !presetRx.length && <small class="stn-muted">这个预设没有自带正则或脚本。</small>}
              </Section>
            </div>
          )}
          <div class="stn-page-group">
            {presetFolderList()}
          </div>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------ models ---

/**
 * 模型：和正则页一样分三段「全局 / 预设专用 N / 角色卡专用 N」，最上面一行写优先顺序。
 * 换卡时的顺序：角色卡专用模型 > 预设专用模型 > 全局模型（见 setup.ts modelFor）。点一行打开那张卡或那个预设。
 */
function ModelsPage() {
  void archiveVersion.value;
  if (!modelsApply()) {
    return (
      <div class="stn-page stm-studio-stack">
        <ApiVaultSection />
        <MvuApiConfigCard />
        <Empty>当前处于文本补全模式；切回聊天补全 (Chat Completion) 后可在下方设置预设与角色专属模型。</Empty>
      </div>
    );
  }
  const back = GLOBAL_TAB_LABELS.models;
  const profiles = settings().profiles;
  const cards: { avatar: string; name: string; model: ModelChoice }[] = (ctx().characters ?? []).filter((ch: Any) => profiles[ch.avatar]?.model).map((ch: Any) => ({ avatar: String(ch.avatar), name: String(ch.name), model: profiles[ch.avatar]!.model! }));
  const presets = presetNames().map((n) => ({ name: n, m: presetModel(n) })).filter((p) => p.m);
  return (
    <ScopePage id="models" lead="进卡时用哪个模型：角色卡专用模型 → 预设专用模型 → 全局模型，排在前面的优先。"
      labels={['全局与连接库', '预设专用', '角色卡专用']} presetCount={presets.length} cardCount={cards.length}
      now={<><GlobalModelSection /><ApiVaultSection /><MvuApiConfigCard /></>}
      presets={
        <Section title="预设专用模型" hint="换到这些预设时，换成这个模型。没设专用模型的卡也用它">
          {!presetBindsConnection() ? <small class="stn-muted">酒馆关着「将预设与 API 配置绑定」，换预设时不换模型。</small>
            : !presets.length ? <small class="stn-muted">没有预设设了专用模型。在预设详情里可以设。</small>
            : presets.map((p) => <NavRow key={p.name} title={p.name} sub={modelLabel(p.m!)} onClick={() => openDetail({ kind: 'preset', name: p.name }, back)} />)}
        </Section>
      }
      cards={
        <Section title="角色卡专用模型" hint="进这些卡时，换成卡自己的模型">
          {!cards.length ? <small class="stn-muted">没有角色卡设了专用模型。在角色档案或「角色」标签里可以设。</small>
            : cards.map((c) => <NavRow key={c.avatar} img={thumbnailUrl(c.avatar)} title={c.name} sub={modelLabel(c.model)} onClick={() => openDetail({ kind: 'card', avatar: c.avatar }, back)} />)}
        </Section>
      } />
  );
}

// ----------------------------------------------------------- personas ---

/**
 * 全局人设 = 酒馆的默认人设：没设专用人设（没绑定、存档没锁定）的卡都用它。
 * 正在聊的卡用自己的人设时，换全局不动现在的人设，离开这张卡后生效。
 * 下面是全部人设：头像、名字、描述，点进去改（PersonaDetail），不用先换成正在用的。
 */
function openWardrobeAvatarRotation(id: string): void {
  openDetail({ kind: 'persona-avatar-rotation', id }, GLOBAL_TAB_LABELS.personas);
}

function PersonasPage() {
  const target = requestedWardrobeTarget.value;
  return (
    <div class="stn-page">
      <EmbeddedWardrobeView openRequest={target} initialAvatarId={target?.avatarId} openAvatarRotation={openWardrobeAvatarRotation} />
    </div>
  );
}

/** 设成全局人设。正在聊的卡用的就是全局人设时，马上换上。 */
async function setGlobalPersona(id: string): Promise<void> {
  const c = ctx();
  const now = personaStatus();
  const held = !!currentCharacter() && (now.source === 'chat' || now.source === 'character' || now.source === 'group');
  c.powerUserSettings.default_persona = id;
  c.saveSettingsDebounced();
  if (currentCharacter() && !held && now.avatar !== id) await switchUserAvatarSafely(id);
  personaTick.value++;
}

/** 一个人设自己的页面：头像、名字、描述，改完自动保存；下面是专用它的卡。 */
/** 正在用的人设是从哪来的（和酒馆选人设的顺序一样：存档锁定 > 卡 / 群专用 > 全局人设 > 手动换上）。 */
function personaWhy(source: string): string {
  if (source === 'chat') return '当前人设来源：存档锁定';
  if (source === 'character') return `当前人设来源：角色卡「${currentCharacter()?.name ?? ''}」专用`;
  if (source === 'group') return '当前人设来源：群聊专用';
  if (source === 'default') return '当前人设来源：全局人设';
  return '当前人设来源：手动选择';
}

function PersonaDetail({ id }: { id: string }) {
  void personaTick.value;
  void ecosystemTick.value;
  useEffect(watchPersonas, []);
  const pu = ctx().powerUserSettings ?? {};
  const [name, setName] = useState(personaName(id));
  const [desc, setDesc] = useState(personaDesc(id));
  const [title, setTitle] = useState(personaTitle(id));
  const [busy, setBusy] = useState(false);
  const tokens = useTokenCount(desc);
  if (pu.personas?.[id] === undefined) return <div class="stn-warn">找不到这个人设，可能被删除了。</div>;
  const cards = personaCards(id);
  const isDef = String(pu.default_persona ?? '') === id;
  const isNow = currentPersona() === id;
  const hasWardrobe = wardrobeAvailable();
  const wm = hasWardrobe ? wardrobeMetaOf(id) : null;
  const run = async (f: () => Promise<void>) => {
    setBusy(true);
    try { await f(); } catch (e) { toast('error', `没能保存人设「${personaName(id)}」。请再试一次。（${(e as Error).message}）`); } finally { setBusy(false); personaTick.value++; }
  };
  const copy = () => run(async () => {
    const to = `${personaName(id)} 副本`;
    const nid = await createPersona({ name: to, description: personaDesc(id), from: id });
    toast('success', `已复制成「${to}」。`);
    openDetail({ kind: 'persona', id: nid }, personaName(id));
  });
  // 不常用的设置（描述放在哪一段、人设世界书、改名后同步旧消息）留在酒馆的人设面板里。
  // 酒馆只能改正在用的人设：不是正在用的，先问要不要换过去
  const advanced = async () => {
    if (!isNow) {
      if (!(await confirmText('切换人设并打开高级设置？', `酒馆只能编辑当前人设。继续会切换到「${personaName(id)}」（不会改锁当前存档）。`, '切换并打开'))) return;
      await switchUserAvatarSafely(id);
      personaTick.value++;
    }
    openDrawer('persona');
  };
  return (
    <div class="stn-page stn-card-page">
      <DetailHead title={personaName(id)}
        tags={<>{personaTitle(id) && <span class="stn-muted">{personaTitle(id)}</span>}{isNow && <Tag tone="accent">正在用</Tag>}{isDef && <Tag>全局</Tag>}{wm?.durationText && <Tag>已游玩 {wm.durationText}</Tag>}</>}
        note={isNow ? personaWhy(personaStatus().source) : undefined}
        actions={<>
          {!isDef && <button type="button" class="stn-btn stn-btn-primary stn-btn-small" disabled={busy} onClick={() => void run(() => setGlobalPersona(id))}>设为全局人设</button>}
          {hasWardrobe && <button type="button" class="stn-btn stn-btn-small" onClick={() => void openPersonaWardrobe()}><i class="fa-solid fa-shirt" aria-hidden="true" /> 在衣柜打开 ↗</button>}
          <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={() => void copy()}><i class="fa-solid fa-copy" aria-hidden="true" /> 复制一份</button>
          <button type="button" class="stn-btn stn-btn-small" onClick={() => void advanced()}>高级设置 <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" /></button>
        </>} />
      {wm && (wm.presets.length > 0 || wm.groups.length > 0 || wm.note) && (
        <Section title="衣柜分组与状态快照" hint="同步读取自「User 人设衣柜」，点击快照即可一键换上对应时期的描述与附加世界书">
          {wm.groups.length > 0 && (
            <div class="stn-row"><small class="stn-muted">所属分组：</small>{wm.groups.map((g) => <Tag key={g}>{g}</Tag>)}</div>
          )}
          {wm.note && <small class="stn-muted">衣柜备注：{wm.note}</small>}
          {wm.presets.length > 0 && (
            <div class="stm-folder-pills">
              {wm.presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={busy}
                  class={`stm-pill ${wm.activePresetId === p.id ? 'active' : ''}`}
                  onClick={() => void run(async () => {
                    await applyWardrobeSnapshot(id, p.id, false, isNow);
                    setDesc(personaDesc(id));
                  })}
                >
                  <i class="fa-solid fa-camera-retro" aria-hidden="true" /> {p.name}{wm.activePresetId === p.id ? ' · 当前' : ''}
                </button>
              ))}
            </div>
          )}
        </Section>
      )}
      <Section title="头像和资料">
        <div class="stn-persona-av">
          <img src={personaImage(id)} alt="" />
          <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={async () => { const p = await pickAvatar(); if (p) await run(() => setPersonaAvatar(id, p)); }}>换头像</button>
          <button type="button" class="stn-btn stn-btn-small" onClick={() => openDetail({ kind: 'persona-avatar-rotation', id }, personaName(id))}>头像轮换 <i class="fa-solid fa-chevron-right" aria-hidden="true" /></button>
        </div>
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">名字</span><small class="stn-field-hint">发送给 AI，作为故事中的称呼。</small></span>
          <input class="text_pole" value={name} onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)}
            onKeyDown={(e) => { if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur(); }}
            onBlur={(e) => { const v = (e.currentTarget as HTMLInputElement).value.trim(); if (v) void run(() => renamePersona(id, v)); else setName(personaName(id)); }} />
        </label>
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">备注名</span><small class="stn-field-hint">不发送给 AI，用于区分同名人设。</small></span>
          <input class="text_pole" value={title} placeholder="选填" onInput={(e) => setTitle((e.currentTarget as HTMLInputElement).value)}
            onKeyDown={(e) => { if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur(); }}
            onBlur={(e) => { const v = (e.currentTarget as HTMLInputElement).value.trim(); setTitle(v); void run(() => setPersonaTitle(id, v)); }} />
        </label>
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">描述</span><small class="stn-field-hint">{tokens === null ? '发给 AI。' : `发给 AI · 约 ${tokens} Token`}</small></span>
          <textarea class="text_pole" rows={6} placeholder="简述人设的身份或背景。" value={desc} onInput={(e) => { const v = (e.currentTarget as HTMLTextAreaElement).value; setDesc(v); setPersonaDesc(id, v); }} />
        </label>
      </Section>
      <BoundCards title="专用角色卡" hint="与以下角色聊天时，自动切换至此人设。" cards={cards} back={personaName(id)} empty="暂无专用角色卡。"
        onAdd={(c) => { bindPersona(id, c.avatar); personaTick.value++; }} onRemove={(c) => { unbindPersona(id, c.avatar); personaTick.value++; }} />
      <button type="button" class="stn-btn stn-btn-small stn-btn-danger stn-delete-one" disabled={busy} onClick={async () => { if (await deletePersona(id, () => { personaTick.value++; })) { personaTick.value++; goBack(); } }}>删除人设</button>
    </div>
  );
}

/** 新建人设：头像、名字、描述。从某张卡点进来的（forCard），建好就给这张卡用；从某段聊天点进来的（forChat），建好就锁定在这段聊天上。 */
function PersonaNew({ forCard, forChat }: { forCard?: string; forChat?: string }) {
  const card = forCard ? (ctx().characters ?? []).find((x: { avatar: string }) => x.avatar === forCard) : null;
  const chatName = forChat ? shortSaveName(forChat, currentCharacter()?.name) : '';
  const [avatar, setAvatar] = useState<PickedAvatar | null>(null);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [busy, setBusy] = useState(false);
  const create = async () => {
    const n = name.trim();
    if (!n) return;
    setBusy(true);
    try {
      const id = await createPersona({ name: n, description: desc, avatar });
      // 还在那段聊天里才锁定（建的时候换了聊天，就只建不锁）
      if (forChat && ctx().getCurrentChatId?.() === forChat) {
        await lockChatPersona(id);
        toast('success', `已创建「${n}」，这段聊天现在用它。`);
      } else if (card) {
        bindPersona(id, card.avatar);
        if (currentCharacter()?.avatar === card.avatar && !ctx().chatMetadata?.persona) await switchUserAvatarSafely(id);
        toast('success', `已创建「${n}」，「${card.name}」现在用它。`);
      } else toast('success', `已创建「${n}」。`);
      personaTick.value++;
      goBack();
      openDetail({ kind: 'persona', id }, GLOBAL_TAB_LABELS.personas);
    } catch (e) {
      toast('error', `没能创建人设。请再试一次。（${(e as Error).message}）`);
    } finally { setBusy(false); }
  };
  return (
    <div class="stn-page">
      <div class="stn-detail-head"><h2>新建人设</h2></div>
      {forChat ? <small class="stn-muted">建好后只有这段聊天「{chatName}」用这个人设。</small>
        : card && <small class="stn-muted">建好后「{card.name}」就用这个人设。</small>}
      <div class="stn-page-cols">
        <div class="stn-page-group">
          <section class="stn-card-section">
            <div class="stn-persona-av">
              <img src={avatar?.url ?? 'img/user-default.png'} alt="" />
              <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={async () => { const p = await pickAvatar(); if (p) { if (avatar) URL.revokeObjectURL(avatar.url); setAvatar(p); } }}>选图片</button>
            </div>
            <label class="stn-field">
              <span class="stn-field-label">名字</span>
              <input class="text_pole" placeholder="比如：旅人" value={name} onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)} />
            </label>
            <label class="stn-field">
              <span class="stn-field-label">描述</span>
              <textarea class="text_pole" rows={6} placeholder="简述人设的身份或背景。" value={desc} onInput={(e) => setDesc((e.currentTarget as HTMLTextAreaElement).value)} />
              <small class="stn-muted">这段会发给 AI。可以先空着，以后再写。</small>
            </label>
            <div class="stn-form-row">
              <button type="button" class="stn-btn stn-btn-primary" disabled={busy || !name.trim()} onClick={() => void create()}>创建</button>
              <button type="button" class="stn-btn" disabled={busy} onClick={goBack}>取消</button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function PresetDetail({ name, onDeleted }: { name: string; onDeleted?: () => void }) {
  void archiveVersion.value;
  useEffect(() => { refreshEnv(); }, [name]);
  const cur = currentPresetName();
  const global = String(globalValue('preset') ?? cur);
  const ov = overview();
  const exists = presetNames().includes(name);
  const cards = ov.byPreset.get(name) ?? [];
  const hasStitcher = stitcherAvailable();
  const grpCount = exists ? presetPromptGroupCount(name) : 0;
  const [busy, setBusy] = useState(false);
  const toGlobal = name !== global && exists;
  return (
    <div class="stn-page stn-card-page">
      <DetailHead title={name}
        tags={<>{name === cur && <Tag tone="accent">正在用</Tag>}{name === global && <Tag>全局</Tag>}{grpCount > 0 && <Tag>{grpCount} 个条目组</Tag>}</>}
        note={exists && name !== cur ? '这个预设没在用。酒馆只能编辑正在用的预设。' : undefined}
        actions={exists ? <>
          <button type="button" class="stn-btn stn-btn-primary stn-btn-small" onClick={() => openStarPortPreset(name)}>
            <i class="fa-solid fa-pen-to-square" /> 在星港工作台编辑
          </button>
          {toGlobal && <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={async () => { setBusy(true); try { await setGlobal('preset', name); } finally { setBusy(false); } }}>设为全局预设</button>}
          {hasStitcher && <button type="button" class="stn-btn stn-btn-small" onClick={() => void openPromptStitcher('preset', name)}><i class="fa-solid fa-scissors" /> 弹窗双栏缝合 ↗</button>}
          <button type="button" class="stn-btn stn-btn-small" aria-disabled={name !== cur} onClick={() => name === cur ? openDrawer('preset')
            : void editOtherPreset(name, 'preset')}>酒馆原生面板 <i class="fa-solid fa-arrow-up-right-from-square" /></button>
        </> : undefined} />
      {!exists && <div class="stn-warn">找不到这个预设，可能被删除或改名了。</div>}
      <NotesSection kind="preset" id={name} />
      <PresetModelSection name={name} />
      <PresetRegexSection name={name} isCurrent={name === cur} />
      <PresetScriptsSection name={name} />
      <BoundCards title="专用角色卡" hint="与以下角色聊天时，自动切换至此预设。" cards={cards} back={name} empty="暂无专用角色卡。"
        onAdd={async (c) => { await setCardItem(c.avatar, c.name, 'preset', name); archiveVersion.value++; refreshEnv(); }} onRemove={async (c) => { await setCardItem(c.avatar, c.name, 'preset', null); archiveVersion.value++; refreshEnv(); }} />
      {exists && <DeleteOne kind="preset" name={name} onDeleted={onDeleted} locked={name === cur ? '正在用这个预设' : null} note={cards.length ? `有 ${cards.length} 张卡专用这个预设，删除后这些卡改用全局的预设。` : undefined} />}
    </div>
  );
}

// ------------------------------------------------------------ worlds ---

function openWorldInStarPortWorkbench(name: string): void {
  openStarPortWorldbook(name);
}

function WorldsPage() {
  void archiveVersion.value;
  void sourcesTick.value;
  const pageRef = useRef<HTMLDivElement>(null);
  const desktopLibSplit = useDesktopLibrarySplit(pageRef);
  const requestedBook = requestedWorldBook.value;
  const [tabMode, setTabMode] = useState<'manage' | 'stitch' | 'library'>('manage');
  const [focusReq, setFocusReq] = useState<{ name: string; seq: number } | null>(() =>
    requestedBook ? { name: requestedBook, seq: ++stitcherTargetSeq } : null,
  );
  useEffect(() => {
    if (requestedBook === null) return;
    if (requestedBook) setFocusReq({ name: requestedBook, seq: ++stitcherTargetSeq });
    setTabMode('manage');
    requestedWorldBook.value = null;
  }, [requestedBook]);
  const report = envReport.value;
  useEffect(() => { if (tabMode === 'library') refreshEnv(); }, [tabMode]);
  const [busy, setBusy] = useState(false);
  const [auto, setAuto] = useState(settings().autoImportWorld);
  const ov = tabMode === 'library' ? overview() : null;
  const missing = cardsMissingWorld();
  const personaOn = (report?.items ?? []).filter((i) => i.kind === 'worldbook' && i.scope === 'persona');
  const names = worldNames();
  const back = GLOBAL_TAB_LABELS.worlds;
  const scopes = currentBookScopes();
  const viaChat = [...scopes.character, ...scopes.chat].filter((n) => !scopes.global.has(n));
  const curChar = currentCharacter();
  const curCardWorld = curChar ? cardInfo(curChar).world : null;
  const activeCardBook =
    (curCardWorld?.state === 'ok' && curCardWorld.name) ||
    [...scopes.character][0] ||
    [...scopes.chat][0] ||
    '';
  const [selectedWorld, setSelectedWorld] = useState<string | null>(() => activeCardBook || names[0] || null);
  const activeWorld = selectedWorld && names.includes(selectedWorld)
    ? selectedWorld
    : (activeCardBook && names.includes(activeCardBook) ? activeCardBook : names[0] ?? null);
  const org = organizing.value === 'world';
  const worldFolderList = (onPick?: (name: string) => void) => (
    <FolderList
      kind="world"
      names={names}
      title="世界书库（按系列自动折叠）"
      back={back}
      selectedName={onPick ? activeWorld : null}
      onSelectItem={onPick}
      sub={(n) => { const v = sourceFor('world', n); const cs = cardsOf(ov?.byWorld.get(n)); return [v.author && `作者 ${v.author}`, cs ? `关联角色卡：${cs}` : '未关联角色卡', v.version && `版本 ${v.version}`].filter(Boolean).join(' · '); }}
      filters={[
        { label: '全部', test: () => true },
        { label: '已关联', test: (n) => !!ov?.byWorld.has(n) },
        { label: '未关联', test: (n) => !ov?.byWorld.has(n) },
      ]}
      defaultFilter={2}
      deleteNote={(list) => { const used = list.filter((n) => ov?.byWorld.has(n)); return used.length ? `这些世界书有关联角色卡：${used.map((n) => `「${n}」（${cardsOf(ov?.byWorld.get(n))}）`).join('、')}。删除后，这些角色的聊天将无法加载它们。` : ''; }}
      trail={(n) => (
        <>
          {scopes.global.has(n) && <Tag>全局</Tag>}
          <AvatarStack cards={ov?.byWorld.get(n) ?? []} />
        </>
      )}
    />
  );
  return (
    <div ref={pageRef} class={`stn-page${tabMode !== 'library' ? ' stm-resource-workbench-page' : ''}`}>
      <CompanionTakeoverBanner />
      {!org && missing.length > 0 && (
        <div class="stn-warn stn-row-between">
          <span>{missing.length} 张卡自带的世界书还没导入：{missing.map((m) => m.name).join('、')}</span>
          <button type="button" class="stn-btn stn-btn-primary stn-btn-small" disabled={busy} onClick={async () => { setBusy(true); try { await importAllMissingWorlds(); } finally { setBusy(false); } }}>全部导入</button>
        </div>
      )}
      <div class="stm-resource-tabs" role="group" aria-label="世界书工作台">
        <button type="button" aria-pressed={tabMode === 'manage'} onClick={() => setTabMode('manage')}>排序管理</button>
        <button type="button" aria-pressed={tabMode === 'stitch'} onClick={() => setTabMode('stitch')}>世界书缝合</button>
        <button type="button" aria-pressed={tabMode === 'library'} onClick={() => setTabMode('library')}>全局与书库</button>
      </div>
      {tabMode === 'library' && (
        <div class="stm-resource-library-actions">
          <button type="button" class="stn-btn stn-btn-small" onClick={() => void openImport()}>
            <i class="fa-solid fa-file-import" aria-hidden="true" /> 导入
          </button>
        </div>
      )}
      {tabMode !== 'library' ? (
        <EmbeddedStitcherView domain="worldbook" view={tabMode} targetRequest={focusReq} defaultTargetName={activeCardBook || undefined} />
      ) : desktopLibSplit && !org ? (
        <div class="stm-lib-split">
          <div class="stm-lib-left">
            <Section title="全局世界书" hint="所有角色的聊天均会加载全局世界书。只给某张卡用的，建议关联到那张卡。" actions={<>
              <AddGlobalWorld />
            </>}>
              <GlobalWorldList />
              {personaOn.map((i) => <ItemRow key={i.id} item={i} />)}
              {viaChat.length > 0 && <small class="stn-muted">当前聊天通过角色卡或存档加载的世界书：{viaChat.join('、')}</small>}
            </Section>
            <Section title="设置">
              <CheckRow label="自动导入卡里的世界书" detail="打开一张卡时，如果它自带的世界书还没导入，就自动导入并绑定。不会覆盖已有的同名世界书。" checked={auto} onChange={(x) => { settings().autoImportWorld = x; saveSettings(); setAuto(x); }} />
            </Section>
            {worldFolderList(setSelectedWorld)}
          </div>
          <div class="stm-lib-right">
            {activeWorld ? (
              <WorldDetail key={activeWorld} name={activeWorld} onDeleted={() => setSelectedWorld(null)} />
            ) : (
              <div class="stm-lib-empty">在左侧选择任意世界书即可查看详情、关联角色卡与备注</div>
            )}
          </div>
        </div>
      ) : (
        <div class={`stn-page-cols ${org ? 'one' : ''}`}>
          {!org && (
            <div class="stn-page-group">
              <Section title="全局世界书" hint="所有角色的聊天均会加载全局世界书。只给某张卡用的，建议关联到那张卡。" actions={<>
                <AddGlobalWorld />
              </>}>
                <GlobalWorldList />
                {personaOn.map((i) => <ItemRow key={i.id} item={i} />)}
                {viaChat.length > 0 && <small class="stn-muted">当前聊天通过角色卡或存档加载的世界书：{viaChat.join('、')}</small>}
              </Section>
              <Section title="设置">
                <CheckRow label="自动导入卡里的世界书" detail="打开一张卡时，如果它自带的世界书还没导入，就自动导入并绑定。不会覆盖已有的同名世界书。" checked={auto} onChange={(x) => { settings().autoImportWorld = x; saveSettings(); setAuto(x); }} />
              </Section>
            </div>
          )}
          <div class="stn-page-group">
            {worldFolderList()}
          </div>
        </div>
      )}
    </div>
  );
}

function WorldDetail({ name, onDeleted }: { name: string; onDeleted?: () => void }) {
  void archiveVersion.value;
  const ov = overview();
  const cards = ov.byWorld.get(name) ?? [];
  // 真正的全局：正在聊的卡单独停用的也算开着，改了离开这张卡后生效
  const on = trueGlobalWorlds().includes(name);
  const [busy, setBusy] = useState(false);
  const toggle = async (v: boolean) => {
    setBusy(true);
    try { await setGlobal(`w:${name}`, v); } finally { setBusy(false); refreshEnv(); }
  };
  return (
    <div class="stn-page stn-card-page">
      <DetailHead title={name} tags={on ? <Tag>全局</Tag> : undefined}
        actions={<>
          <button type="button" class="stn-btn stn-btn-primary stn-btn-small" onClick={() => openWorldInStarPortWorkbench(name)}>
            <i class="fa-solid fa-pen-to-square" /> 在星港工作台编辑
          </button>
          {on
            ? <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={() => void toggle(false)}>取消全局</button>
            : <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={() => void toggle(true)}>设为全局世界书</button>}
          <button type="button" class="stn-btn stn-btn-small" onClick={() => openWorldInST(name)}>酒馆原生面板 <i class="fa-solid fa-arrow-up-right-from-square" /></button>
        </>}
        note={on ? '全局世界书：所有角色的聊天均会加载它。' : undefined} />
      <NotesSection kind="world" id={name} />
      <BoundCards title="关联角色卡" hint="与以下角色聊天时，自动加载此世界书。" cards={cards} back={name} empty="还没有关联的角色卡。" removeText="解除关联" note="手动关联"
        fixed={(avatar) => (cards.find((c) => c.avatar === avatar)?.world.name === name ? '角色卡绑定 · 在角色档案中管理' : null)}
        onAdd={(c) => attachBook(c.avatar, name)} onRemove={(c) => detachBook(c.avatar, name)} />
      <DeleteOne kind="world" name={name} onDeleted={onDeleted} note={cards.length ? `关联角色卡：${cardsOf(cards)}。删除后，这些角色的聊天将无法加载它。` : undefined} />
    </div>
  );
}

// ------------------------------------------------------------- regex ---

function RegexPage() {
  const org = organizing.value === 'regex';
  const seg = org ? 'now' : scopeSegment('regex');
  const report = envReport.value;
  const curAvatar = currentCharacter()?.avatar as string | undefined;
  const cur = currentPresetName();
  const revision = JSON.stringify([archiveVersion.value, charsTick.value, regexHubTick.value, report?.presetApi, cur, curAvatar]);
  const cards = useScopeData(seg === 'cards', cardsWithRegexSummary, revision);
  const presets = useScopeData(seg === 'presets', presetsWithRegexCounts, revision);
  const cardRx = useMemo(() => cards?.slice().sort(
    (a, b) => Number(b.avatar === curAvatar) - Number(a.avatar === curAvatar) || b.total - a.total,
  ), [cards, curAvatar]);
  const presetRx = useMemo(() => presets?.slice().sort((a, b) => Number(b.p === cur) - Number(a.p === cur)), [presets, cur]);
  const back = GLOBAL_TAB_LABELS.regex;
  const [foldOpen, setFoldOpen] = useState(false);
  const globalCount = globalRegexScripts().length;
  return (
    <ScopePage id="regex" nowCount={globalCount} presetCount={presetRx?.length} cardCount={cardRx?.length} focus={org}
      now={
        <>
          {!org && <RegexHubSection />}
          <details
            class="stm-fold"
            open={org || foldOpen}
            style={org ? { border: 'none', background: 'transparent', padding: 0 } : undefined}
            onToggle={(e) => {
              if (!org) setFoldOpen(e.currentTarget.open);
            }}
          >
            <summary style={org ? { display: 'none' } : undefined}>
              <span class="stm-fold-lead">
                <i class="fa-solid fa-chevron-right stm-fold-chev" /> 批量迁移与删除全局正则 ({globalCount})
              </span>
              <span class="stm-fold-meta">点击展开批量管理或打开原生面板</span>
            </summary>
            {(foldOpen || org) && <div class="stm-fold-body" style={org ? { padding: 0, borderTop: 'none' } : undefined}>
              <GlobalRegexList footer={<div class="stn-row"><button type="button" class="stn-btn" onClick={() => openRegexManager()}>打开酒馆原生正则面板 <i class="fa-solid fa-arrow-up-right-from-square" /></button></div>} />
            </div>}
          </details>
        </>
      }
      presets={
        <Section title="含正则的预设" hint="使用这个预设时生效">
          <ScopeRows items={presetRx} empty="暂无含正则的预设。" render={({ p, n }) =>
            <NavRow key={p} title={p} sub={`${n} 条正则`} trailing={p === cur ? <Tag tone="accent">正在用</Tag> : undefined} onClick={() => openDetail({ kind: 'preset', name: p }, back, '预设自带正则')} />} />
        </Section>
      }
      cards={
        <Section title="含正则的角色卡" hint="和对应的角色聊天时生效">
          <ScopeRows items={cardRx} empty="暂无含正则的角色卡。" render={(c) =>
            <NavRow key={c.avatar} img={thumbnailUrl(c.avatar)} title={c.name} sub={`${c.total} 条正则`}
              trailing={!c.allowed ? <Tag tone="bad">未允许运行</Tag> : c.avatar === curAvatar ? <Tag tone="accent">正在聊</Tag> : undefined}
              onClick={() => openDetail({ kind: 'card', avatar: c.avatar }, back, '正则')} />} />
        </Section>
      }
    />
  );
}

// ----------------------------------------------------------- plugins ---

function PluginsPage() {
  const curVer = installedVersion();
  const latest = newVersion.value;
  const checking = checkingUpdate.value;
  return (
    <div class="stn-page">
      <Section
        title="星港版本与更新"
        hint={latest ? `发现 ${latest.version}（${latest.whatsNew}）` : `当前已装版本 v${curVer || '?'} · 支持私有仓库与公开仓库一键拉取更新`}
        actions={
          <>
            <button type="button" class="stm-ghost-pill" disabled={checking} onClick={() => void checkForUpdate(true)}>
              <i class={`fa-solid fa-arrows-rotate ${checking ? 'fa-spin' : ''}`} aria-hidden="true" /> {checking ? '检查中…' : '检查更新'}
            </button>
            {latest && (
              <button type="button" class="stm-ghost-pill primary" onClick={() => void askUpdate(latest)}>
                <i class="fa-solid fa-circle-arrow-up" aria-hidden="true" /> 立即更新
              </button>
            )}
          </>
        }
      >
        {latest && (
          <div class="stm-update-banner">
            <span class="stm-update-banner-dot" aria-hidden="true" />
            <span>已检测到 <b>{latest.version}</b>，点击右上角「立即更新」拉取最新代码后刷新页面即可生效。</span>
          </div>
        )}
      </Section>
      <Section title="安装插件" hint="粘贴插件仓库链接，由酒馆安装。">
        <InstallPlugin />
      </Section>
      <DuplicatePluginScanner />
      <Section title="已安装">
        <PluginList />
      </Section>
    </div>
  );
}

// ------------------------------------------------------------ backup ---

function BackupPage() {
  void archiveVersion.value;
  const ov = overview();
  const s = settings();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'merge' | 'overwrite'>('merge');
  const backups = s.worldBackups.slice(-8).reverse();
  const pickFile = (m: 'merge' | 'overwrite') => { setMode(m); fileRef.current?.click(); };
  const onFile = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try { await importArchive(await file.text(), mode); } catch (err) { window.toastr?.error?.((err as Error).message, '导入失败'); }
  };
  return (
    <div class="stn-page">
      <div class="stn-page-cols">
        <div class="stn-page-group">
          <Section title="导出和导入">
            <small class="stn-muted">导出工具箱设置，用于备份或换电脑。文件包含角色卡来源、说明、专用设置，以及预设、世界书和插件的备注。</small>
            <div class="stn-row">
              <button type="button" class="stn-btn stn-btn-primary" onClick={() => exportArchive()}>导出</button>
              <button type="button" class="stn-btn" onClick={() => pickFile('merge')}>导入并合并</button>
              <button type="button" class="stn-btn" onClick={() => pickFile('overwrite')}>导入并覆盖</button>
              <input ref={fileRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={onFile} />
            </div>
            <small class="stn-muted">合并：同一条记录保留较新的版本。覆盖：全部换成文件里的内容。</small>
          </Section>
          {ov.orphans.length > 0 && (
            <Section title="未匹配角色卡的档案" hint="角色卡可能已删除，或重新导入后文件名变了。">
              {ov.orphans.map((o) => (
                <div key={o.avatar} class="stn-link-row">
                  <span>「{o.cardName}」</span>
                  {o.candidates.map((c) => <button key={c} type="button" class="stn-btn stn-btn-small" onClick={() => relink(o.avatar, c)}>关联至「{c}」</button>)}
                  <button type="button" class="stn-btn stn-btn-small stn-push" onClick={async () => { if (await confirmText(`删除「${o.cardName}」的档案？`, '这张卡的来源、说明和本卡专用的设置都会删除。', '删除')) dropRecord(o.avatar); }}>删除</button>
                </div>
              ))}
            </Section>
          )}
        </div>
        <div class="stn-page-group">
          <Section title="世界书备份" hint="替换世界书或更新角色卡前，都会自动备份原版本">
            {backups.map((b) => <div key={b.file} class="stn-link-row" title={`酒馆的 user/files 文件夹里：${b.file}`}><span>「{b.world}」</span><small class="stn-muted stn-push">{new Date(b.at).toLocaleString()}</small></div>)}
            {!backups.length && <small class="stn-muted">还没有备份。</small>}
          </Section>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------- looks ---
// 美化：工具箱自带的一套，加上装在酒馆里的界面主题（别人做的美化）。左边全局美化，右边全部。

/** 几个关键颜色的小色块：面板底色、正文、斜体、引号。 */
function Swatches({ t, big }: { t: StTheme; big?: boolean }) {
  const cols = [t.blur_tint_color, t.main_text_color, t.italics_text_color, t.quote_text_color].filter(Boolean) as string[];
  if (!cols.length) return null;
  return <span class={`stn-swatches ${big ? 'big' : ''}`} aria-hidden="true">{cols.map((c, i) => <i key={i} style={{ background: c }} />)}</span>;
}

function useThemes(): void {
  useEffect(() => { if (!stThemes.value.length && !themesLoading.value) void loadThemes(); }, []);
}

/** 星航适配美化的一套：小样（纸色、卡片、两行字、强调色点）+ 名字 + 一句话。点了就换上。 */
function LookCard({ l }: { l: (typeof LOOKS)[number] }) {
  const p = l.preview;
  const on = lookOn.value && lookId.value === l.id;
  return (
    <button type="button" class={`stn-lookcard ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => { void useBuiltInLook(l.id); }}>
      <span class="stn-lookcard-art" style={{ background: p.canvas }}>
        <span class="stn-lookcard-panel" style={{ background: p.panel }}>
          <i style={{ background: p.text }} />
          <i style={{ background: p.sub }} />
          <b style={{ background: 'var(--stnd-accent)' }} />
        </span>
      </span>
      <span class="stn-lookcard-name">{l.label}{on && <i class="fa-solid fa-check" aria-label="正在用" />}</span>
      <span class="stn-lookcard-desc">{l.desc}</span>
    </button>
  );
}

/** 别的美化的阅读宽度：就是酒馆「用户设置 › 聊天宽度」，两边改哪个都一样。 */
function ChatWidthRow() {
  const [v, setV] = useState(stChatWidth());
  return (
    <>
      <div class="stn-frow">
        <span class="stn-frow-k">阅读宽度</span>
        {/* 有的美化给滑条画填充色，长度看滑条身上写的 background-size（酒馆自己的滑条会写）：这里也写上，填充和圆点才对得上 */}
        <input type="range" min={25} max={100} step={1} value={v} aria-label="阅读宽度（屏幕宽度的百分比）" style={{ backgroundSize: `${((v - 25) / 75) * 100}% 100%` }}
          onInput={(e) => setV(Number((e.currentTarget as HTMLInputElement).value))}
          onChange={(e) => setStChatWidth(Number((e.currentTarget as HTMLInputElement).value))} />
        <span class="stn-frow-k">{v}%</span>
        <span />
      </div>
      <small class="stn-width-note">和酒馆「用户设置」里的「聊天宽度」是同一个设置。</small>
    </>
  );
}

/** 对白（引号里的话）的颜色：不上色，或者六种颜色之一。圆点画的是现在这套美化上的颜色，选中的名字写在标签里。 */
function QuoteColorRow() {
  const look = (lookId.value === 'light' || lookId.value === 'warm' ? lookId.value : 'dark') as LookKind;
  const cur = quoteId.value;
  return (
    <div class="stn-look-accents stn-quote-row">
      <small>对白颜色</small>
      <button type="button" class={`stn-accent-dot stn-quote-none ${cur ? '' : 'on'}`} title="不上色" aria-label="不上色" aria-pressed={!cur} onClick={() => setQuoteColor(null)} />
      {QUOTE_COLORS.map((q) => (
        <button key={q.id} type="button" class={`stn-accent-dot ${cur === q.id ? 'on' : ''}`} title={q.label} aria-label={q.label} aria-pressed={cur === q.id} style={{ '--c': q[look] }} onClick={() => setQuoteColor(q.id)} />
      ))}
    </div>
  );
}

function LooksPage() {
  useThemes();
  void sourcesTick.value;
  void archiveVersion.value;
  void themeBindTick.value;
  void lookProfilesTick.value;
  const [subMode, setSubMode] = useState<'lib' | 'fonts' | 'lab' | 'palette' | 'assets'>('lib');
  const [rollingTheme, setRollingTheme] = useState(false);
  const profileFileRef = useRef<HTMLInputElement>(null);
  const ov = overview();
  const list = stThemes.value;
  const savedProfiles = allLookProfiles();
  const cur = currentStTheme();
  const curTheme = list.find((t) => t.name === cur);
  const builtIn = lookOn.value;
  const back = GLOBAL_TAB_LABELS.looks;
  const [open, setOpen] = useState(false);
  const curLook = LOOKS.find((l) => l.id === lookId.value) ?? LOOKS[0];
  const org = organizing.value === 'theme';
  const options: Opt[] = [
    ...LOOKS.map((l) => ({ key: `${STN_LOOK}${l.id}`, title: l.label, sub: l.desc, group: `${LOOK_NAME}（推荐）`, selected: builtIn && lookId.value === l.id, onPick: () => { setOpen(false); void useBuiltInLook(l.id); } })),
    ...list.map((t) => ({ key: t.name, title: t.name, sub: themeHasCss(t) ? '含自定义样式' : '仅配色', group: '其他美化', trail: <Swatches t={t} />, selected: !builtIn && cur === t.name, onPick: () => { setOpen(false); void useStTheme(t.name); } })),
  ];

  const rollRandomTheme = async () => {
    if (list.length <= 1 || rollingTheme) return;
    const pool = list.filter((t) => builtIn || t.name !== cur);
    const winner = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length ? pool.length : list.length))];
    if (!winner) return;
    setRollingTheme(true);
    try {
      await useStTheme(winner.name);
      toast('success', `已随机切换至美化「${winner.name}」`);
    } finally {
      setRollingTheme(false);
    }
  };

  const saveNewLookProfile = async () => {
    const name = await askText('将当前美化设置保存为方案', '当前主题方案', '保存方案');
    if (!name) return;
    const saved = saveCurrentAsLookProfile(name);
    toast('success', `已保存美化方案「${saved.name}」`);
  };

  const exportLookProfile = (profile: LookProfile) => {
    const blob = new Blob([serializeLookProfile(profile)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.name}-星航美化方案.json`.replace(/[\\/:*?"<>|\x00-\x1f\x7f]+/g, '_');
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1200);
    setTimeout(() => URL.revokeObjectURL(url), 300_000);
    toast('success', `已导出美化方案「${profile.name}」`);
  };

  const importLookProfile = async (e: Event) => {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    (e.currentTarget as HTMLInputElement).value = '';
    if (!file) return;
    try {
      const saved = importLookProfileJson(await file.text());
      toast('success', `已导入美化方案「${saved.name}」`);
    } catch (err) {
      toast('error', `美化方案导入失败：${(err as Error).message}`);
    }
  };

  return (
    <div class="stn-page">
      <div class="stm-profile-bar stm-look-profile-bar">
        <span class="stm-profile-lead"><i class="fa-solid fa-palette" /> 美化方案：</span>
        <div class="stm-size-pills">
          {savedProfiles.length === 0 ? (
            <small class="stn-muted">可将当前主题、大头模式、字体排版、调色重映射与换图文案设置打包保存</small>
          ) : savedProfiles.map((profile) => {
            const isActive = settings().activeLookProfileId === profile.id;
            return (
              <span key={profile.id} class={`stm-profile-chip ${isActive ? 'active' : ''}`}>
                <button type="button" class="stm-profile-pick" onClick={() => { void applyStoredLookProfile(profile.id); }} title={`应用美化方案「${profile.name}」`}>
                  {profile.name}
                </button>
                {isActive && (
                  <button type="button" class="stm-profile-mini-btn" title="用当前改动更新此方案" onClick={() => { saveCurrentAsLookProfile(profile.name, profile.id); toast('success', `已更新美化方案「${profile.name}」`); }}>
                    <i class="fa-solid fa-arrows-rotate" />
                  </button>
                )}
                <button type="button" class="stm-profile-mini-btn" title="导出此美化方案" onClick={() => exportLookProfile(profile)}>
                  <i class="fa-solid fa-download" />
                </button>
                <button type="button" class="stm-profile-mini-btn danger" title={`删除方案「${profile.name}」`} onClick={async () => {
                  if (await confirmText(`删除美化方案「${profile.name}」`, '仅删除方案快捷记录，不会删除本地字体或主题改装内容。', '删除')) deleteLookProfile(profile.id);
                }}>
                  <i class="fa-solid fa-xmark" />
                </button>
              </span>
            );
          })}
          <button type="button" class="stn-btn stn-btn-small" onClick={() => { void saveNewLookProfile(); }}>
            <i class="fa-solid fa-plus" /> 存为新方案
          </button>
          <button type="button" class="stn-btn stn-btn-small" onClick={() => profileFileRef.current?.click()}>
            <i class="fa-solid fa-upload" /> 导入方案
          </button>
          <input ref={profileFileRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={(e) => { void importLookProfile(e); }} />
        </div>
      </div>
      {!org && (
        <div class="stm-studio-segbar" role="tablist" aria-label="美化工坊模式">
          <button type="button" role="tab" aria-selected={subMode === 'lib'} class={subMode === 'lib' ? 'active' : ''} onClick={() => setSubMode('lib')}>
            <i class="fa-solid fa-swatchbook" aria-hidden="true" /> 主题库
          </button>
          <button type="button" role="tab" aria-selected={subMode === 'fonts'} class={subMode === 'fonts' ? 'active' : ''} onClick={() => setSubMode('fonts')}>
            <i class="fa-solid fa-font" aria-hidden="true" /> 字体与排版
          </button>
          <button type="button" role="tab" aria-selected={subMode === 'lab'} class={subMode === 'lab' ? 'active' : ''} onClick={() => setSubMode('lab')}>
            <i class="fa-solid fa-gem" aria-hidden="true" /> 材质实验室
          </button>
          <button type="button" role="tab" aria-selected={subMode === 'palette'} class={subMode === 'palette' ? 'active' : ''} onClick={() => setSubMode('palette')}>
            <i class="fa-solid fa-droplet" aria-hidden="true" /> 调色重映射
          </button>
          <button type="button" role="tab" aria-selected={subMode === 'assets'} class={subMode === 'assets' ? 'active' : ''} onClick={() => setSubMode('assets')}>
            <i class="fa-solid fa-images" aria-hidden="true" /> 换图与文案
          </button>
        </div>
      )}

      {!org && subMode === 'fonts' && <FontsTypoPanel />}
      {!org && subMode === 'lab' && <MaterialLabPanel />}
      {!org && subMode === 'palette' && <PaletteRemapPanel />}
      {!org && subMode === 'assets' && <CoversAndTextsPanel />}

      {(org || subMode === 'lib') && (
      <div class={`stn-page-cols ${org ? 'one' : ''}`}>
        {!org && (
          <div class="stn-page-group">
            <Section
              title="全局美化"
              hint="没设专属美化的卡都使用这套主题"
              actions={list.length > 1 ? (
                <button type="button" class="stm-ghost-pill" disabled={rollingTheme} onClick={() => void rollRandomTheme()}>
                  <i class={`fa-solid fa-dice ${rollingTheme ? 'fa-spin' : ''}`} aria-hidden="true" /> 随机换美化
                </button>
              ) : undefined}
            >
              <PickRow k="美化" value={builtIn ? curLook.label : (cur || '酒馆默认')} sub={builtIn ? LOOK_NAME : '其他美化'}
                pill={!builtIn && curTheme ? <Swatches t={curTheme} /> : undefined}
                open={open} onToggle={() => setOpen(!open)} onClose={() => setOpen(false)} options={options} />
              {builtIn ? (
                <>
                  <div class="stn-look-accents">
                    <small>强调色</small>
                    {ACCENTS.map((a) => {
                      const isOn = accentId.value === AUTO_ACCENT_ID ? a.id === ACCENTS[0].id : accentId.value === a.id;
                      return (
                        <button key={a.id} type="button" class={`stn-accent-dot ${isOn ? 'on' : ''}`} title={a.label} aria-label={a.label} aria-pressed={isOn} style={{ '--c': a.color }} onClick={() => setAccent(a.id)} />
                      );
                    })}
                  </div>
                  <QuoteColorRow />
                  <BgShadeRow />
                  {/* 手机屏幕本来就窄，正文总是铺满，这一项只在电脑上有用 */}
                  {!compact.value && (
                    <div class="stn-frow stn-look-frow">
                      <span class="stn-frow-k">阅读宽度</span>
                      <select class="text_pole stn-select" value={readWidth.value} onChange={(e) => setReadWidth((e.currentTarget as HTMLSelectElement).value as 'normal' | 'wide' | 'full')}>
                        {READ_WIDTHS.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
                      </select>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div class="stn-look-accents">
                    <small>强调色</small>
                    <button
                      type="button"
                      class={`stn-accent-dot stn-accent-auto ${accentId.value === AUTO_ACCENT_ID ? 'on' : ''}`}
                      title="自动跟随当前主题色调"
                      aria-label="自动跟随当前主题色调"
                      aria-pressed={accentId.value === AUTO_ACCENT_ID}
                      style={{ '--c': derivedAccent.value ?? ACCENTS[0].color }}
                      onClick={() => setAccent(AUTO_ACCENT_ID)}
                    >
                      <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" />
                    </button>
                    {ACCENTS.map((a) => (
                      <button key={a.id} type="button" class={`stn-accent-dot ${accentId.value === a.id ? 'on' : ''}`} title={a.label} aria-label={a.label} aria-pressed={accentId.value === a.id} style={{ '--c': a.color }} onClick={() => setAccent(a.id)} />
                    ))}
                  </div>
                  {shellOn.value && !compact.value && <ChatWidthRow />}
                  <small class="stn-muted">星港面板已自动跟随「{cur || '当前主题'}」的底面对比度与主题色调（也可在上方手动指定强调色）。</small>
                </>
              )}
              {/* 手机沉浸阅读对所有美化都生效，算全局美化的一项 */}
              {shellOn.value && <CheckRow label={LOOK_COPY.mesLayoutLabel} detail={LOOK_COPY.mesLayoutDesc} checked={mesLayoutOn.value} onChange={setMesLayout} />}
              <CheckRow
                label="百楼防卡防烫与首楼美化守护"
                detail="长对话自动启用离屏休眠、手机流式限帧防烫，并在折叠历史楼层时把第 0 楼美化样式稳稳留在页面里"
                checked={perfEngineOn.value}
                onChange={setPerfEngineEnabled}
              />
              {perfEngineOn.value && (
                <CheckRow
                  label="长对话自动折叠早期楼层"
                  detail="手机保留最近 28 楼、电脑保留最近 64 楼；上滑点顶部横条或从「楼层剧情目录」跳楼时自动展开"
                  checked={perfFloorWindowOn.value}
                  onChange={setPerfFloorWindowEnabled}
                />
              )}
              <CheckRow
                label="轻触正文进入纯享全屏阅读"
                detail="在聊天正文空白或普通段落处轻点一下即可平滑收起顶栏与输入栏，再点或按 Esc 恢复"
                checked={tapPureReadingOn.value}
                onChange={setTapPureReadingEnabled}
              />
              <CheckRow
                label="删楼防跳回顶部（锁定最新楼层）"
                detail="删除单条或多条消息后自动稳在最新楼层底部，修复 TT iOS 等移动端删楼意外跳回第 1 楼的问题"
                checked={lockLatestOnDeleteOn.value}
                onChange={setLockLatestOnDeleteEnabled}
              />
              <CheckRow
                label="发图与表情包自动压图防 413 及识图守护"
                detail="粘贴截图或选图时自动瘦身防反代 413 报错、显示缩略图预览，并在多模态模型下自动帮开内联识图（纯文本模型自动防呆提示）"
                checked={chatVisionOn.value}
                onChange={setChatVisionEnabled}
              />
              {chatVisionOn.value && (
                <CheckRow
                  label="输入栏右侧显示快捷发图图标"
                  detail="关掉后仅隐藏输入框旁的图片小图标，粘贴截图与原生附加图片自动压图依然生效"
                  checked={chatVisionQuickBtnOn.value}
                  onChange={setChatVisionQuickBtnEnabled}
                />
              )}
              <div class="stn-btn-row" style={{ marginTop: '4px' }}>
                <button type="button" class="stn-gbtn compact" onClick={openFloorCatalog}>
                  <i class="fa-solid fa-book-bookmark" /> 打开当前对话楼层目录与书签
                </button>
              </div>
            </Section>
            <BigAvatarStudioCard />
          </div>
        )}
        {/* 美化库：一张卡片。最上面星航适配美化（推荐，三张预览图），下面其他美化（文件夹、管理）。管理时只留其他美化 */}
        <div class="stn-page-group">
          <Section title="美化库" lintSpacing="ok">
            {!org && (
              <Section sub title={LOOK_NAME} tag={<span class="stn-tag stn-tag-rec">推荐</span>} hint={LOOK_COPY.libPitch}>
                <div class="stn-lookcards">{LOOKS.map((l) => <LookCard key={l.id} l={l} />)}</div>
              </Section>
            )}
            {themesLoading.value && !list.length ? <Section sub title="其他美化"><small class="stn-muted">读取中…</small></Section> : (
            <FolderList
              embed
              kind="theme"
              names={list.map((t) => t.name)}
              title="其他美化"
              hint={LOOK_COPY.libOthers}
              back={back}
              sub={(n) => {
                const t = list.find((x) => x.name === n);
                const v = sourceFor('theme', n);
                const used = ov.byTheme.get(n)?.length;
                const bindCnt = getBoundScriptsForTheme(n).length;
                return [v.author && `作者 ${v.author}`, themeHasCss(t) ? '含自定义样式' : '仅配色', bindCnt > 0 && `已绑 ${bindCnt} 个脚本`, v.version && `版本 ${v.version}`, used && `${used} 张角色卡专用`].filter(Boolean).join(' · ');
              }}
              trail={(n) => {
                const t = list.find((x) => x.name === n);
                return <>{!builtIn && n === cur && <Tag tone="accent">正在用</Tag>}{t && <Swatches t={t} />}</>;
              }}
              locked={(n) => n === cur ? '正在用这套美化' : isBuiltinOnlyTheme(n) ? '酒馆内置美化' : null}
            />
            )}
          </Section>
        </div>
      </div>
      )}
    </div>
  );
}

/**
 * 美化的预览图：玩家自己上传的一张截图，存在酒馆的 user/files 里，路径记在这个美化的备注里。
 * 换一张时删掉旧的那张文件，移除时也删。
 */
function PreviewSection({ name }: { name: string }) {
  void sourcesTick.value;
  const cur = sourceFor('theme', name).preview;
  const [busy, setBusy] = useState(false);
  const drop = (path: string) => fetch('/api/files/delete', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ path }) }).catch(() => undefined);
  const upload = async () => {
    const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif' });
    const file = await new Promise<File | null>((resolve) => {
      input.addEventListener('change', () => resolve(input.files?.[0] ?? null), { once: true });
      input.addEventListener('cancel', () => resolve(null), { once: true });
      input.click();
    });
    if (!file) return;
    setBusy(true);
    try {
      const data = await new Promise<string>((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result).split(',')[1] ?? ''); r.onerror = () => reject(r.error); r.readAsDataURL(file); });
      const ext = (file.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
      const res = await fetch('/api/files/upload', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ name: `stn-look-preview-${Date.now().toString(36)}.${ext}`, data }) });
      if (!res.ok) throw new Error(`${res.status}`);
      const { path } = await res.json();
      if (cur) void drop(cur);
      updateSource('theme', name, { preview: String(path) });
    } catch (e) {
      toast('error', `没能上传「${name}」的预览图。请换一张图片再试。（${(e as Error).message}）`);
    } finally {
      setBusy(false);
    }
  };
  const remove = () => { void drop(cur); updateSource('theme', name, { preview: '' }); };
  if (!cur) {
    return (
      <div class="stm-slim-action-row">
        <span class="stm-slim-label"><i class="fa-solid fa-image" aria-hidden="true" /> 主题界面截图 <small>未上传</small></span>
        <button type="button" class="stm-ghost-pill" disabled={busy} onClick={() => void upload()}>
          <i class="fa-solid fa-upload" aria-hidden="true" /> {busy ? '上传中…' : '上传预览图'}
        </button>
      </div>
    );
  }
  return (
    <Section title="主题预览图" actions={<>
      <button type="button" class="stm-ghost-pill" disabled={busy} onClick={() => void upload()}>{busy ? '正在上传…' : '更换截图'}</button>
      <button type="button" class="stm-ghost-pill" disabled={busy} onClick={remove}>移除</button>
    </>}>
      <img class="stn-look-preview" src={cur} alt={`「${name}」的预览图`} onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
    </Section>
  );
}

function ThemeBindScriptsSection({ themeName }: { themeName: string }) {
  void themeBindTick.value;
  void thTick.value;
  const [open, setOpen] = useState(false);
  if (!thInstalled()) return null;
  const allScripts = listGlobalScriptOptions();
  const boundIds = new Set(getBoundScriptsForTheme(themeName));

  if (!open && boundIds.size === 0) {
    return (
      <div class="stm-slim-action-row">
        <span class="stm-slim-label"><i class="fa-solid fa-scroll" aria-hidden="true" /> 主题绑定脚本 <small>未绑定</small></span>
        <button type="button" class="stm-ghost-pill" disabled={!allScripts.length} onClick={() => setOpen(true)}>
          <i class="fa-solid fa-link" aria-hidden="true" /> {allScripts.length ? '关联配套脚本' : '无全局脚本'}
        </button>
      </div>
    );
  }

  return (
    <Section
      title={`主题绑定脚本${boundIds.size > 0 ? ` (${boundIds.size})` : ''}`}
      hint="切到此美化时自动开启勾选的全局脚本，切到其他美化时自动关闭（已删除的脚本会自动清理）。"
      actions={
        <button type="button" class="stm-ghost-pill" onClick={() => setOpen(!open)}>
          {open ? '收起列表' : '管理绑定'}
        </button>
      }
    >
      {!open ? (
        <div class="stm-folder-pills">
          {allScripts.filter((s) => boundIds.has(s.id)).map((s) => (
            <span key={s.id} class="stm-pill active">
              <i class="fa-solid fa-scroll" aria-hidden="true" /> {s.folderName ? `${s.folderName} / ${s.name}` : s.name}
            </span>
          ))}
        </div>
      ) : (
        <div class="stm-bind-script-list">
          {allScripts.map((s) => (
            <label key={s.id} class="stn-check-row">
              <input
                type="checkbox"
                class="stn-cb"
                checked={boundIds.has(s.id)}
                onChange={() => toggleThemeScriptBinding(themeName, s.id)}
              />
              <span class="stn-check-text">
                <span>{s.name}</span>
                {s.folderName && <small>文件夹：{s.folderName}</small>}
              </span>
            </label>
          ))}
        </div>
      )}
    </Section>
  );
}

function ThemeDetail({ name }: { name: string }) {
  useThemes();
  void archiveVersion.value;
  void themeBindTick.value;
  const users = overview().byTheme.get(name) ?? [];
  const t = stThemes.value.find((x) => x.name === name);
  const cur = currentStTheme();
  const inUse = !lookOn.value && name === cur;
  const [busy, setBusy] = useState(false);
  const css = t?.custom_css?.trim() ?? '';
  const colors: [string, string | undefined][] = t ? [
    ['面板', t.blur_tint_color], ['聊天', t.chat_tint_color], ['正文', t.main_text_color], ['动作/旁白', t.italics_text_color], ['对白', t.quote_text_color],
  ] : [];
  return (
    <div class="stn-page stm-detail-page">
      <DetailHead
        title={name}
        tags={<>{inUse && <Tag tone="accent">当前启用</Tag>}<Tag>{css ? '含自定义 CSS' : '纯色板'}</Tag></>}
        note={lookOn.value && t ? LOOK_COPY.willTurnOff : undefined}
        actions={t ? <>
          {!inUse && <button type="button" class="stm-ghost-pill primary" disabled={busy} onClick={async () => { setBusy(true); try { await useStTheme(name); } finally { setBusy(false); } }}>启用此主题</button>}
          <button type="button" class="stm-ghost-pill" title="在酒馆设置里微调颜色与自定义 CSS" onClick={() => openDrawer('settings')}>调色与 CSS ↗</button>
        </> : undefined}
      >
        {t && (
          <div class="stm-swatch-strip">
            {colors.filter(([, c]) => !!c).map(([label, c]) => (
              <span key={label} class="stm-swatch-chip" title={`${label}: ${c}`}>
                <i style={{ background: c }} />
                <span>{label}</span>
              </span>
            ))}
          </div>
        )}
      </DetailHead>
      {!t && !themesLoading.value && <div class="stn-warn">找不到这个主题，可能已被删除。</div>}
      <ThemeBindScriptsSection themeName={name} />
      <PreviewSection name={name} />
      <BoundCards title="专属角色卡" hint="与以下角色聊天时自动切换至此主题。" cards={users} back={name}
        onAdd={(c) => setCardTheme(c.avatar, c.name, name)} onRemove={(c) => setCardTheme(c.avatar, c.name, null)} />
      <NotesSection kind="theme" id={name} />
      {t && <DeleteOne kind="theme" name={name} locked={name === cur ? '正在用这套美化' : isBuiltinOnlyTheme(name) ? '酒馆内置美化' : null} note={users.length ? `有 ${users.length} 张卡用这个美化，删除后和它们聊天时会用全局美化。` : undefined} />}
    </div>
  );
}

// -------------------------------------------------------------- host ---

function DetailBody() {
  const e = currentDetail()!;
  // data-stn-detail：从别处点进来要滚到的那一块，只在这里面找（见 useFocusSection）
  return (
    <div class="stn-detail-body" data-stn-detail>
      <button type="button" class="stn-back" onClick={goBack}><i class="fa-solid fa-chevron-left" /> {e.back}</button>
      {e.d.kind === 'card' && <CardPage avatar={e.d.avatar} embedded />}
      {e.d.kind === 'preset' && <PresetDetail name={e.d.name} />}
      {e.d.kind === 'world' && <WorldDetail name={e.d.name} />}
      {e.d.kind === 'theme' && <ThemeDetail name={e.d.name} />}
      {e.d.kind === 'persona' && <PersonaDetail key={e.d.id} id={e.d.id} />}
      {e.d.kind === 'persona-avatar-rotation' && <AvatarRotationPage key={e.d.id} id={e.d.id} />}
      {e.d.kind === 'character-avatar-rotation' && <AvatarRotationWorkspace key={e.d.id}
        target={{ kind: 'character', id: e.d.id }} name={e.d.name} avatarUrl={`/characters/${encodeURIComponent(e.d.id)}`} />}
      {e.d.kind === 'persona-new' && <PersonaNew forCard={e.d.forCard} forChat={e.d.forChat} />}
    </div>
  );
}

/**
 * 全局工具箱导航：
 * - 电脑端宽屏面板左侧栏（vertical）：按四大模块分类纵排；
 * - 手机端与侧栏模式（horizontal）：前 6 格常驻顶栏（可轻滑，右侧渐隐遮罩）+ 右侧固定「全部 ⊞」搜索宫格与拖拽页签管理。
 */
const DEFAULT_PINNED_GLOBAL_TABS: GlobalTab[] = [
  'personas',
  'presets',
  'worlds',
  'models',
  'illust',
  'looks',
];

const HORIZONTAL_GLOBAL_TABS: GlobalTab[] = [
  'personas',
  'presets',
  'worlds',
  'models',
  'illust',
  'looks',
  'cards',
  'voice',
  'regex',
  'plugins',
  'scripts',
  'notebook',
  'backup',
  'wishes',
];

const DESKTOP_GLOBAL_TABS = GLOBAL_TAB_GROUPS.flatMap((group) => group.tabs);

const TAB_PREF_OPTIONS = {
  defaultPinned: DEFAULT_PINNED_GLOBAL_TABS,
  maxPinned: MAX_PINNED_GLOBAL_TABS,
} as const;

const GLOBAL_TAB_CATEGORY_LABEL: Record<GlobalTab, string> = (() => {
  const map = {} as Record<GlobalTab, string>;
  for (const g of GLOBAL_TAB_GROUPS) {
    for (const t of g.tabs) map[t] = g.label;
  }
  return map;
})();

const GLOBAL_TAB_SEARCH_ALIASES: Partial<Record<GlobalTab, string>> = {
  cards: '角色 卡片 书架 列表',
  personas: '人设 衣柜 user persona',
  illust: '星绘 生图 画图 插图 nai',
  voice: '星声 配音 语音 tts',
  presets: '预设 提示词 prompt',
  worlds: '世界书 设定 lorebook wi',
  models: '模型 api 接口 连接 配置',
  regex: '正则 替换 regex',
  looks: '主题 美化 外观 样式 css',
  plugins: '扩展 插件 extension',
  scripts: '脚本 酒馆助手 script',
  notebook: '手账 笔记 记录',
  backup: '备份 导出 恢复',
  wishes: '许愿池 抽卡 反馈',
};

const globalTabPrefsTick = signal(0);

function readGlobalTabPrefs(): GlobalTabPrefs<GlobalTab> | undefined {
  void globalTabPrefsTick.value;
  return settings().globalTabPrefs as GlobalTabPrefs<GlobalTab> | undefined;
}

function writeGlobalTabPrefs(next: GlobalTabPrefs<GlobalTab> | undefined): void {
  const s = settings();
  if (!next || (next.pinned === undefined && next.desktopOrder === undefined && !next.order?.length && !next.hidden?.length)) {
    delete s.globalTabPrefs;
  } else {
    s.globalTabPrefs = next;
  }
  saveSettings();
  globalTabPrefsTick.value++;
}

function withDesktopTabOrder(next: GlobalTabPrefs<GlobalTab> | undefined, prev?: GlobalTabPrefs<GlobalTab>): GlobalTabPrefs<GlobalTab> {
  return { ...next, desktopOrder: prev?.desktopOrder ?? prev?.order ?? [] };
}

function GridFourIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function DragGripIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="9" cy="6" r="1.6" />
      <circle cx="15" cy="6" r="1.6" />
      <circle cx="9" cy="12" r="1.6" />
      <circle cx="15" cy="12" r="1.6" />
      <circle cx="9" cy="18" r="1.6" />
      <circle cx="15" cy="18" r="1.6" />
    </svg>
  );
}

function EyeVisibilityIcon({ hidden }: { hidden: boolean }) {
  return hidden ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function GlobalTabsCustomizeModal({ onClose, desktop = false }: { onClose: () => void; desktop?: boolean }) {
  void globalTabPrefsTick.value;
  const prefs = readGlobalTabPrefs();
  const resolved = resolveOrderedGlobalTabs(HORIZONTAL_GLOBAL_TABS, prefs, undefined, TAB_PREF_OPTIONS);
  const desktopTabs = desktopGlobalTabOrder(DESKTOP_GLOBAL_TABS, prefs);
  const customDesktop = desktopTabs.some((tab, i) => tab !== DESKTOP_GLOBAL_TABS[i]);
  const pinnedListRef = useRef<HTMLDivElement>(null);
  const [draggingTab, setDraggingTab] = useState<GlobalTab | null>(null);
  const dragStateRef = useRef<{ tab: GlobalTab; pointerId: number } | null>(null);
  const pinnedRef = useRef<GlobalTab[]>(resolved.pinnedTabs);
  const prefsRef = useRef(prefs);
  pinnedRef.current = desktop ? desktopTabs : resolved.pinnedTabs;
  prefsRef.current = prefs;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  useEffect(() => {
    if (!draggingTab) return;
    const onPointerMove = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds || e.pointerId !== ds.pointerId) return;
      const listEl = pinnedListRef.current;
      if (!listEl) return;
      const currentPinned = pinnedRef.current;
      const curIdx = currentPinned.indexOf(ds.tab);
      if (curIdx < 0) return;

      const rows = Array.from(listEl.querySelectorAll<HTMLElement>('.stm-gtab-cust-row[data-pinned-tab]'));
      for (let i = 0; i < rows.length; i += 1) {
        if (i === curIdx) continue;
        const rect = rows[i].getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if ((i < curIdx && e.clientY < midY - 4) || (i > curIdx && e.clientY > midY + 4)) {
          const nextPinned = [...currentPinned];
          const [moved] = nextPinned.splice(curIdx, 1);
          nextPinned.splice(i, 0, moved);
          pinnedRef.current = nextPinned;
          const nextPrefs = desktop
            ? { ...prefsRef.current, desktopOrder: nextPinned }
            : withDesktopTabOrder(setPinnedGlobalTabs(HORIZONTAL_GLOBAL_TABS, prefsRef.current, nextPinned, TAB_PREF_OPTIONS), prefsRef.current);
          prefsRef.current = nextPrefs;
          writeGlobalTabPrefs(nextPrefs);
          break;
        }
      }
    };
    const endDrag = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds || e.pointerId !== ds.pointerId) return;
      dragStateRef.current = null;
      setDraggingTab(null);
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, [draggingTab, desktop]);

  const handleDragStart = (tab: GlobalTab, e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    dragStateRef.current = { tab, pointerId: e.pointerId };
    setDraggingTab(tab);
    try {
      (e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
    } catch { /* ignore */ }
  };

  const handleUnpin = (tab: GlobalTab) => {
    const next = unpinGlobalTab(HORIZONTAL_GLOBAL_TABS, prefs, tab, TAB_PREF_OPTIONS);
    writeGlobalTabPrefs(withDesktopTabOrder(next, prefs));
    toast('info', `已将「${GLOBAL_TAB_LABELS[tab]}」移至全部宫格`);
  };

  const handlePin = (tab: GlobalTab) => {
    const res = pinGlobalTab(HORIZONTAL_GLOBAL_TABS, prefs, tab, TAB_PREF_OPTIONS);
    if (res.full) {
      toast('info', `顶栏最多放 ${MAX_PINNED_GLOBAL_TABS} 个，请先点上方 − 移出一个`);
      return;
    }
    writeGlobalTabPrefs(withDesktopTabOrder(res.prefs, prefs));
    toast('success', `已将「${GLOBAL_TAB_LABELS[tab]}」置顶到第 ${res.slot} 格`);
  };

  const handleToggleVisible = (tab: GlobalTab, wantVisible: boolean) => {
    const res = toggleGlobalTabVisible(HORIZONTAL_GLOBAL_TABS, prefs, tab, wantVisible, TAB_PREF_OPTIONS);
    if (res.blockedLast) {
      toast('info', '至少需要保留 1 个可见页签');
      return;
    }
    writeGlobalTabPrefs(withDesktopTabOrder(res.prefs, prefs));
    if (!wantVisible && globalTab.value === tab) {
      const nextResolved = resolveOrderedGlobalTabs(HORIZONTAL_GLOBAL_TABS, res.prefs, undefined, TAB_PREF_OPTIONS);
      const fallback = nextResolved.pinnedTabs[0] ?? nextResolved.visibleTabs[0];
      if (fallback) setGlobalTab(fallback);
    }
  };

  const handleReset = () => {
    if (desktop) {
      writeGlobalTabPrefs({ ...prefs, desktopOrder: [] });
      toast('success', '已恢复电脑侧栏的默认分组');
      return;
    }
    writeGlobalTabPrefs(withDesktopTabOrder(undefined, prefs));
    toast('success', '已恢复默认前 6 格常驻与全部显示');
  };

  if (typeof document === 'undefined') return null;

  const isFull = resolved.pinnedTabs.length >= MAX_PINNED_GLOBAL_TABS;
  const remainingSlots = MAX_PINNED_GLOBAL_TABS - resolved.pinnedTabs.length;

  return createPortal(
    <div class="stn-scope stm-gtab-cust-backdrop" onClick={onClose}>
      <div
        class="stm-gtab-cust-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="自定义星航台页签"
        onClick={(e) => e.stopPropagation()}
      >
        <div class="stm-gtab-cust-head">
          <div>
            <strong>自定义星航台页签</strong>
            <p>{desktop ? '拖动排序，或用箭头调整电脑侧栏。手机常驻顺序不变。' : <>按住 ⋮⋮ 上下拖动排前 {MAX_PINNED_GLOBAL_TABS} 格常驻顶栏；其余收进「全部 ⊞」，隐藏页签不会关闭后台功能。</>}</p>
          </div>
          <button type="button" class="stn-iconbtn" aria-label="关闭" onClick={onClose}>
            <i class="fa-solid fa-xmark" />
          </button>
        </div>

        <div class="stm-gtab-cust-body">
          {desktop ? (
            <div ref={pinnedListRef}>
              {desktopTabs.map((tab, i) => {
                const visible = resolved.visibleTabs.includes(tab);
                const move = (delta: number) => {
                  const order = [...desktopTabs];
                  [order[i], order[i + delta]] = [order[i + delta], order[i]];
                  writeGlobalTabPrefs({ ...prefs, desktopOrder: order });
                };
                return (
                  <div key={tab} data-pinned-tab={tab} class={`stm-gtab-cust-row ${visible ? '' : 'is-hidden'} ${draggingTab === tab ? 'is-dragging' : ''}`}>
                    <div class="stm-gtab-cust-left">
                      <span class="stm-gtab-drag-handle" aria-hidden="true" onPointerDown={(e) => handleDragStart(tab, e)}><DragGripIcon /></span>
                      <span class="stm-gtab-cust-meta">
                        <span class="stm-gtab-mod-name">{GLOBAL_TAB_LABELS[tab]}</span>
                      </span>
                    </div>
                    <div class="stm-gtab-cust-acts">
                      <button type="button" class="stm-gtab-eye-btn" disabled={i === 0} aria-label={`上移 ${GLOBAL_TAB_LABELS[tab]}`} onClick={() => move(-1)}>↑</button>
                      <button type="button" class="stm-gtab-eye-btn" disabled={i === desktopTabs.length - 1} aria-label={`下移 ${GLOBAL_TAB_LABELS[tab]}`} onClick={() => move(1)}>↓</button>
                      <button type="button" class={`stm-gtab-eye-btn ${visible ? '' : 'is-off'}`} aria-label={`${visible ? '隐藏' : '恢复显示'} ${GLOBAL_TAB_LABELS[tab]}`} onClick={() => handleToggleVisible(tab, !visible)}><EyeVisibilityIcon hidden={!visible} /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <>
          <div class="stm-gtab-sec-head">
            <span class="stm-gtab-sec-title-wrap">
              <span class="stm-gtab-sec-title">顶栏常驻（前 {MAX_PINNED_GLOBAL_TABS} 格）</span>
              <span class="stm-gtab-sec-badge">{resolved.pinnedTabs.length} / {MAX_PINNED_GLOBAL_TABS}</span>
            </span>
            <span class="stm-gtab-sec-hint">按住 ⋮⋮ 上下拖动排序</span>
          </div>

          <div ref={pinnedListRef} class="stm-gtab-pinned-list">
            {resolved.pinnedTabs.map((tab, idx) => (
              <div
                key={tab}
                data-pinned-tab={tab}
                class={`stm-gtab-cust-row ${draggingTab === tab ? 'is-dragging' : ''}`}
              >
                <div class="stm-gtab-cust-left">
                  <span
                    class="stm-gtab-drag-handle"
                    title="按住上下拖动排序"
                    aria-label={`拖动排序 ${GLOBAL_TAB_LABELS[tab]}`}
                    onPointerDown={(e) => handleDragStart(tab, e)}
                  >
                    <DragGripIcon />
                  </span>
                  <span class="stm-gtab-slot-num">{idx + 1}</span>
                  <div class="stm-gtab-cust-meta">
                    <span class="stm-gtab-mod-name">{GLOBAL_TAB_LABELS[tab]}</span>
                    <span class="stm-gtab-mod-cat">{GLOBAL_TAB_CATEGORY_LABEL[tab] ?? ''}</span>
                  </div>
                </div>
                <div class="stm-gtab-cust-acts">
                  <button
                    type="button"
                    class="stm-gtab-unpin-btn"
                    title="移出顶栏"
                    aria-label={`移出顶栏 ${GLOBAL_TAB_LABELS[tab]}`}
                    onClick={() => handleUnpin(tab)}
                  >
                    −
                  </button>
                </div>
              </div>
            ))}
            {remainingSlots > 0 && (
              <div class="stm-gtab-empty-slot">
                还可添加 {remainingSlots} 个常驻页签，点下方「+ 置顶」放入
              </div>
            )}
          </div>

          <div class="stm-gtab-sec-head is-divider">
            <span class="stm-gtab-sec-title-wrap">
              <span class="stm-gtab-sec-title">收进「全部 ⊞」</span>
              <span class="stm-gtab-sec-badge is-neutral">{resolved.overflowEntries.length}</span>
            </span>
            <span class="stm-gtab-sec-hint">可置顶或隐藏</span>
          </div>

          <div class="stm-gtab-overflow-list">
            {resolved.overflowEntries.map(({ tab, visible }) => (
              <div key={tab} class={`stm-gtab-cust-row ${visible ? '' : 'is-hidden'}`}>
                <div class="stm-gtab-cust-left is-plain">
                  <div class="stm-gtab-cust-meta">
                    <span class="stm-gtab-mod-name">
                      {GLOBAL_TAB_LABELS[tab]}
                      {!visible && <span class="stm-gtab-hidden-tag"> · 已隐藏</span>}
                    </span>
                    <span class="stm-gtab-mod-cat">{GLOBAL_TAB_CATEGORY_LABEL[tab] ?? ''}</span>
                  </div>
                </div>
                <div class="stm-gtab-cust-acts">
                  <button
                    type="button"
                    class={`stm-gtab-pin-btn ${isFull ? 'is-full' : ''}`}
                    onClick={() => handlePin(tab)}
                  >
                    {isFull ? '顶栏已满' : '+ 置顶'}
                  </button>
                  <button
                    type="button"
                    class={`stm-gtab-eye-btn ${visible ? '' : 'is-off'}`}
                    title={visible ? `隐藏「${GLOBAL_TAB_LABELS[tab]}」` : `恢复显示「${GLOBAL_TAB_LABELS[tab]}」`}
                    aria-label={visible ? `隐藏 ${GLOBAL_TAB_LABELS[tab]}` : `恢复显示 ${GLOBAL_TAB_LABELS[tab]}`}
                    onClick={() => handleToggleVisible(tab, !visible)}
                  >
                    <EyeVisibilityIcon hidden={!visible} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          </>}
        </div>

        <div class="stm-gtab-cust-foot">
          <button
            type="button"
            class="stn-btn stn-btn-small"
            disabled={desktop ? !customDesktop : !resolved.isCustomOrder && !resolved.hasHidden}
            onClick={handleReset}
          >
            <i class="fa-solid fa-rotate-left" /> 恢复默认
          </button>
          <button
            type="button"
            class="stn-btn stn-btn-small stn-btn-primary"
            onClick={() => {
              onClose();
              if (!desktop) toast('success', `已保存：前 ${resolved.pinnedTabs.length} 格常驻顶栏`);
            }}
          >
            完成
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function GlobalTabsAllDrawer({
  anchorEl,
  cur,
  pinnedCount,
  hiddenSet,
  hiddenCount,
  onPick,
  onOpenManage,
  onClose,
}: {
  anchorEl: HTMLElement | null;
  cur: GlobalTab;
  pinnedCount: number;
  hiddenSet: ReadonlySet<GlobalTab>;
  hiddenCount: number;
  onPick: (tab: GlobalTab) => void;
  onOpenManage: () => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const [box, setBox] = useState<{ top: number; left: number; width: number; scrimTop: number } | null>(null);

  useEffect(() => {
    const syncPos = () => {
      if (!anchorEl || !anchorEl.isConnected) {
        onClose();
        return;
      }
      const r = anchorEl.getBoundingClientRect();
      const vw = window.innerWidth || 390;
      const width = Math.min(Math.max(280, Math.round(r.width)), vw - 16);
      const left = Math.max(8, Math.min(Math.round(r.left), vw - width - 8));
      const scrimTop = Math.max(0, Math.round(r.bottom));
      const next = { top: scrimTop + 6, left, width, scrimTop };
      setBox((prev) =>
        prev &&
        prev.top === next.top &&
        prev.left === next.left &&
        prev.width === next.width &&
        prev.scrimTop === next.scrimTop
          ? prev
          : next,
      );
    };
    syncPos();
    window.addEventListener('resize', syncPos);
    window.addEventListener('scroll', syncPos, true);
    return () => {
      window.removeEventListener('resize', syncPos);
      window.removeEventListener('scroll', syncPos, true);
    };
  }, [anchorEl, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOBAL_TAB_GROUPS.map((g) => ({
      id: g.id,
      label: g.label,
      tabs: g.tabs.filter((t) => {
        if (hiddenSet.has(t) && (q || t !== cur)) return false;
        if (!q) return true;
        const label = GLOBAL_TAB_LABELS[t].toLowerCase();
        const cat = g.label.toLowerCase();
        const aliases = (GLOBAL_TAB_SEARCH_ALIASES[t] ?? '').toLowerCase();
        return label.includes(q) || cat.includes(q) || aliases.includes(q);
      }),
    })).filter((g) => g.tabs.length > 0);
  }, [query, hiddenSet, cur]);

  if (typeof document === 'undefined' || !box) return null;

  return createPortal(
    <div class="stn-scope stm-gtab-drawer-layer" onClick={onClose}>
      <div class="stm-gtab-drawer-scrim" style={{ top: `${box.scrimTop}px` }} />
      <div
        class="stm-gtab-drawer"
        role="dialog"
        aria-label="全部模块"
        style={{
          top: `${box.top}px`,
          left: `${box.left}px`,
          width: `${box.width}px`,
          maxHeight: `calc(100dvh - ${box.top + 12}px)`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div class="stm-gtab-drawer-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder="搜索模块（如 正则 / 备份 / API）"
            autocomplete="off"
            value={query}
            onInput={(e) => setQuery((e.currentTarget as HTMLInputElement).value)}
          />
          {query && (
            <button
              type="button"
              class="stm-gtab-search-clear"
              aria-label="清空搜索"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
            >
              ×
            </button>
          )}
        </div>

        <div class="stm-gtab-drawer-scroll">
          {filteredGroups.length > 0 ? (
            filteredGroups.map((g) => (
              <div key={g.id} class="stm-gtab-cat-block">
                <div class="stm-gtab-cat-title">{g.label}</div>
                <div class="stm-gtab-cat-grid">
                  {g.tabs.map((t) => (
                    <button
                      key={t}
                      type="button"
                      class={`stm-gtab-mod-chip ${cur === t ? 'active' : ''}`}
                      onClick={() => onPick(t)}
                    >
                      {GLOBAL_TAB_LABELS[t]}
                    </button>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div class="stm-gtab-drawer-empty">没有找到匹配的模块</div>
          )}
        </div>

        <div class="stm-gtab-drawer-foot">
          <span>
            {hiddenCount > 0
              ? `常驻 ${pinnedCount} 格 · 已隐藏 ${hiddenCount} 项`
              : `前 ${pinnedCount} 格常驻 · 支持搜索定位`}
          </span>
          <button type="button" class="stm-gtab-manage-link" onClick={onOpenManage}>
            <i class="fa-solid fa-gear" aria-hidden="true" />
            <span>页签管理</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function GlobalTabs({ vertical, trailing }: { vertical?: boolean; trailing?: ComponentChildren } = {}) {
  const cur = globalTab.value;
  const barRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [custOpen, setCustOpen] = useState(false);
  const prefs = readGlobalTabPrefs();
  const resolved = resolveOrderedGlobalTabs(HORIZONTAL_GLOBAL_TABS, prefs, cur, TAB_PREF_OPTIONS);
  const displaySet = new Set<GlobalTab>(resolved.displayTabs);
  const hiddenSet = useMemo(
    () => new Set<GlobalTab>(resolved.allOrdered.filter((x) => !x.visible).map((x) => x.tab)),
    [resolved.allOrdered],
  );
  const hiddenCount = HORIZONTAL_GLOBAL_TABS.length - resolved.visibleTabs.length;
  const isPinnedActive = resolved.pinnedTabs.includes(cur);

  useEffect(() => {
    if (vertical) return;
    const activeEl = trackRef.current?.querySelector<HTMLElement>('.stm-gtab-item.active');
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    }
  }, [cur, vertical, resolved.pinnedTabs]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [cur, vertical]);

  if (vertical) {
    const desktopTabs = desktopGlobalTabOrder(DESKTOP_GLOBAL_TABS, prefs);
    const groups = desktopTabs.some((t, i) => t !== DESKTOP_GLOBAL_TABS[i])
      ? [{ id: 'custom', label: '自定义导航', tabs: desktopTabs }]
      : GLOBAL_TAB_GROUPS;
    return (
      <>
        <nav class="stn-sheet-rail stm-atlas-rail" aria-label="全局管理分区">
          {groups.map((g) => {
            const shown = g.tabs.filter((t) => displaySet.has(t));
            if (!shown.length) return null;
            return (
              <div key={g.id} class="stm-rail-group">
                <div class="stm-rail-group-title">{g.label}</div>
                {shown.map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={cur === t}
                    class={cur === t ? 'active' : ''}
                    onClick={() => setGlobalTab(t)}
                  >
                    <i class={`fa-solid ${GLOBAL_TAB_ICONS[t]} fa-fw`} aria-hidden="true" />
                    <span>{GLOBAL_TAB_LABELS[t]}</span>
                  </button>
                ))}
              </div>
            );
          })}
          <div class="stm-rail-foot">
            <button
              type="button"
              class="stm-rail-cust-btn"
              title="自定义星航台页签显示与排序"
              onClick={() => setCustOpen(true)}
            >
              <i class="fa-solid fa-sliders fa-fw" aria-hidden="true" />
              <span>页签管理{hiddenCount > 0 ? ` (${hiddenCount}隐藏)` : ''}</span>
            </button>
          </div>
        </nav>
        {custOpen && <GlobalTabsCustomizeModal desktop onClose={() => setCustOpen(false)} />}
      </>
    );
  }

  return (
    <>
      <div ref={barRef} class="stm-gtabs-bar">
        <div class="stm-gtabs-scroll-wrap">
          <div ref={trackRef} class="stm-gtabs-track" role="tablist" aria-label="全局管理常驻分区">
            {resolved.pinnedTabs.map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={cur === t}
                class={`stm-gtab-item ${cur === t ? 'active' : ''}`}
                onClick={() => {
                  setDrawerOpen(false);
                  setGlobalTab(t);
                }}
              >
                {GLOBAL_TAB_LABELS[t]}
              </button>
            ))}
          </div>
        </div>
        <div class="stm-gtabs-trail">
          <button
            type="button"
            class={`stm-gtab-all-btn ${drawerOpen || !isPinnedActive ? 'is-open' : ''}`}
            aria-expanded={drawerOpen}
            aria-haspopup="dialog"
            title="查看全部模块、搜索或自定义顶栏页签"
            onClick={() => setDrawerOpen((v) => !v)}
          >
            <GridFourIcon />
            <span>{!isPinnedActive ? GLOBAL_TAB_LABELS[cur] : '全部'}</span>
          </button>
          {trailing}
        </div>
      </div>
      {drawerOpen && (
        <GlobalTabsAllDrawer
          anchorEl={barRef.current}
          cur={cur}
          pinnedCount={resolved.pinnedTabs.length}
          hiddenSet={hiddenSet}
          hiddenCount={hiddenCount}
          onPick={(t) => {
            setDrawerOpen(false);
            setGlobalTab(t);
          }}
          onOpenManage={() => {
            setDrawerOpen(false);
            setCustOpen(true);
          }}
          onClose={() => setDrawerOpen(false)}
        />
      )}
      {custOpen && <GlobalTabsCustomizeModal onClose={() => setCustOpen(false)} />}
    </>
  );
}

/** The body of 全局工具箱 (tabs are drawn by the host: the overlay header, or the dock). */
export function GlobalToolbox() {
  void detailStack.value;
  const t: GlobalTab = globalTab.value;
  if (currentDetail()) return <DetailBody />;
  if (t === 'cards') return <CardsTablePage />;
  if (t === 'presets') return <PresetsPage />;
  if (t === 'models') return <ModelsPage />;
  if (t === 'personas') return <PersonasPage />;
  if (t === 'illust') return <IllustGlobalPage />;
  if (t === 'voice') return <VoiceStudioPage />;
  if (t === 'worlds') return <WorldsPage />;
  if (t === 'regex') return <RegexPage />;
  if (t === 'scripts') return <ScriptsPage />;
  if (t === 'plugins') return <PluginsPage />;
  if (t === 'looks') return <LooksPage />;
  if (t === 'notebook') return <NotebookView mode="global" />;
  if (t === 'backup') return <BackupPage />;
  if (t === 'wishes') return <WishPoolPage />;
  return <Empty>没有这个标签。</Empty>;
}

export { DropHint, ImportButton, installWindowDrop, useDropImport, windowDrag };

/** 插件 tab: install from a Git link. */
function InstallPlugin() {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const ok = /^https?:\/\/\S+$/i.test(url.trim());
  const go = async () => {
    if (!ok) return;
    setBusy(true);
    try { if (await installPlugin(url)) setUrl(''); } finally { setBusy(false); }
  };
  return (
    <div class="stn-form-row">
      <input class="text_pole stn-input" placeholder="插件的 Git 链接，比如 https://github.com/作者/插件名" value={url} onInput={(e) => setUrl((e.currentTarget as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') void go(); }} />
      <button type="button" class="stn-btn stn-btn-primary" disabled={!ok || busy} onClick={go}>{busy ? '正在安装…' : '安装'}</button>
    </div>
  );
}

/**
 * 全局模型 = API 面板里的模型（和全局预设一样，不另外存）。
 * 正在聊的卡用自己的模型时，换了先不生效，离开这张卡后换上。
 */
function GlobalModelSection() {
  void archiveVersion.value;
  void sourcesTick.value;
  void envReport.value; // 在酒馆里换了模型时重画
  void apiLiveTick.value;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!modelsApply()) return null;
  const value = globalValue('model') as ModelChoice | null;
  const cur = currentModel();
  const held = heldByCard('model');
  const kept = keptForCard('model');
  // 列表按全局模型的 API 列（正在聊的卡可能用着别的 API）
  const src = value?.source ?? cur?.source;
  const set = async (m: ModelChoice) => { setOpen(false); setBusy(true); try { await setGlobalModel(m); } finally { setBusy(false); } };
  return (
    <Section title="全局模型" hint="就是「API 设置」里选的模型，没设专用模型时用它">
      <PickRow k="模型" value={value?.model || '没选模型'} sub={value?.model ? SOURCE_LABEL[value.source] ?? value.source : undefined}
        disabled={busy} busy={busy} open={open} onToggle={() => setOpen(!open)} onClose={() => setOpen(false)}
        head={src ? `${SOURCE_LABEL[src] ?? src} 的模型` : undefined}
        options={src ? stModelList(src).map((o) => ({ key: o.id, title: o.label, selected: !!value && value.source === src && value.model === o.id, onPick: () => { void set({ source: src, model: o.id }); } })) : []}
        bottom={<><MenuHead>列表里没有，手动填写</MenuHead><ModelForm initial={value ?? cur ?? undefined} onUse={(m) => { void set(m); }} /></>} />
      {held !== null && cur && <small class="stn-muted">{modelHolder() === 'card' ? `「${held}」用自己的「${cur.model}」。` : `「${held}」用预设专用模型「${cur.model}」。`}在这里换的全局模型，离开这张卡后生效。</small>}
      {kept !== null && cur && value && !sameModel(cur, value) && <small class="stn-muted">「API 设置」里现在是「{cur.model}」，是上次聊「{kept}」时换上的。打开别的角色卡时，换回上面这个模型。</small>}
    </Section>
  );
}

/**
 * 预设专用模型：预设文件里存的 API 和模型（酒馆保存预设时也会存进去）。在这里改直接写进预设文件，只改这两项。
 * 选择框和角色档案里选模型一样：列出现在连着的 API 的模型，列表里没有的手动填写。
 */
function PresetModelSection({ name }: { name: string }) {
  void archiveVersion.value;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!modelsApply()) return null;
  const saved = presetConnection(name);
  const value = saved?.model ? saved : null;
  const cur = currentModel();
  const set = async (m: ModelChoice | null) => { setOpen(false); setBusy(true); try { await setPresetModel(name, m); } finally { setBusy(false); } };
  return (
    <Section title="预设专用模型" hint="换到这个预设时换成这个模型。没设专用模型的卡也用它">
      <PickRow k="模型" value={value ? value.model : '不指定'} sub={value ? SOURCE_LABEL[value.source] ?? value.source : undefined}
        disabled={busy} busy={busy} open={open} onToggle={() => setOpen(!open)} onClose={() => setOpen(false)}
        top={<MenuOpt title="不指定" sub="换到这个预设时不换模型" selected={!value} onPick={() => { void set(null); }} />}
        head={cur ? `${SOURCE_LABEL[cur.source] ?? cur.source} 的模型` : undefined}
        options={cur ? stModelList(cur.source).map((o) => ({ key: o.id, title: o.label, selected: !!value && value.source === cur.source && value.model === o.id, onPick: () => { void set({ source: cur.source, model: o.id }); } })) : []}
        bottom={<><MenuHead>列表里没有，手动填写</MenuHead><ModelForm initial={value ?? cur ?? undefined} onUse={(m) => { void set(m); }} /></>} />
      {!presetBindsConnection() && <small class="stn-muted">酒馆关着「将预设与 API 配置绑定」，换预设时不换模型，这里的模型不生效。</small>}
      <small class="stn-muted">在酒馆里保存这个预设时，会换成当时用的模型。</small>
    </Section>
  );
}
