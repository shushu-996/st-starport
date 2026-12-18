import { AppearanceFold } from './AppearanceFold';
import { SearchField } from '../SearchField';
import { themeGroupState, toggleThemeGroup } from '../../core/themeGroupPick';
import './ThemeGroupPick.css';
/**
 * 星港共享库工作台基础设施：
 * - ImeSearchInput：全站统一的 IME 安全搜索栏（拼音组词不打断、不自动聚焦、不触发移动端面板回缩）
 * - BottomSheetDrawer / FullScreenPicker：手机端底部抽屉与全屏选择器（锁死静止视口高度防键盘挤压）
 * - LazyFolderList：默认全折叠 + 折叠零计算（仅展开时挂载子项）+ 单按钮展开/收起 + 满宽整理模式（拖拽手柄 + ⤒/↑/↓ + 新建分组）
 * - SymmetricDetailHead：对称详情顶栏 + 右对齐 ⋯ 溢出菜单
 * - FullScreenCharacterPicker / FullScreenGlobalWorldPicker / FullScreenPresetModelPicker
 * - ChatBackgroundSection + FullScreenBgGallery（直连 src/look/chatBg.ts 与 BgShadeRow）
 */
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { APP_NAME, askText, confirmText, ctx, currentCharacter, saveSettings, settings, toast } from '../../st/st';
import { allCharacters, archiveVersion, thumbnailUrl, worldNames, zhCompare } from '../../tools/cards/cards';
import { setGlobal, trueGlobalWorlds } from '../../tools/env/setup';
import { refreshEnv } from '../../tools/env/env';
import { currentBookScopes } from '../../tools/flow/capture';
import { compareVersions, renameSeries, setSeries, setSeriesBatch, sourceFor, sourcesTick, suggestSeries, updateSource, type SourceKind } from '../../tools/sources';
import { trash, trashOrganizedThemes, TRASH_LABEL, type TrashKind } from '../../tools/trash';
import { importIntoFolder, openImport } from '../quickImport';
import { NavRow, Tag } from '../common';
import { MoreMenu } from '../Menu';
import { useOrganize } from './parts';
import {
  apiModelHistory,
  apiVaultEntries,
  apiVaultLoaded,
  ensureApiVaultLoaded,
  findApiVaultEntry,
  probeChatConfiguration,
  type ApiVaultEntry,
} from '../../tools/studio/apiVault';
import { currentModel, SOURCE_LABEL, stModelList, type ModelChoice } from '../../tools/model';
import {
  AVATAR_BG,
  bgFiles,
  bgTick,
  chatUploads,
  currentChatBg,
  loadBgFiles,
  lockedFile,
  setChatBg,
  uploadChatBg,
} from '../../look/chatBg';
import { readThemeOrder, sortThemeGroup, THEME_ORDERS, THEME_ORDER_KEY, themeImportTime, type ThemeOrder } from '../../core/themeOrder';
import { BgShadeRow } from './BgShadeRow';

// -------------------------------------------------------- inline SVGs ---

const SEARCH_SVG = (
  <svg class="stm-search-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const CLEAR_SVG = (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const BACK_SVG = (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const GRIP_SVG = (
  <svg width="12" height="16" viewBox="0 0 10 14" fill="currentColor" aria-hidden="true">
    <circle cx="3" cy="3" r="1.15" />
    <circle cx="7" cy="3" r="1.15" />
    <circle cx="3" cy="7" r="1.15" />
    <circle cx="7" cy="7" r="1.15" />
    <circle cx="3" cy="11" r="1.15" />
    <circle cx="7" cy="11" r="1.15" />
  </svg>
);

const DOTS_SVG = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="5" cy="12" r="1.9" />
    <circle cx="12" cy="12" r="1.9" />
    <circle cx="19" cy="12" r="1.9" />
  </svg>
);

const CHEV_SVG = (
  <svg class="stm-acc-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const FOLDER_SVG = (
  <svg class="stm-folder-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
  </svg>
);

// --------------------------------------------------- IME-safe search ---

/**
 * 统一 IME 安全搜索框：
 * - 中文拼音组词期间（compositionstart ~ compositionend）绝不触发列表过滤重渲染，不吞字不失焦；
 * - 永远不自动聚焦；
 * - 使用 .stm-lib-search 类名，由 mobileViewportGuard 豁免 .stn-kb-editing，键盘弹出不缩面板。
 */
export function ImeSearchInput({
  value,
  onSearch,
  placeholder,
  className = '',
  ariaLabel,
}: {
  value: string;
  onSearch: (next: string) => void;
  placeholder: string;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <div data-stn-part="search-box" class={`stm-ime-search-wrap ${className}`.trim()}>
      {SEARCH_SVG}
      <SearchField type="search" class="text_pole stn-input stm-folder-search stm-lib-search"
        placeholder={placeholder} aria-label={ariaLabel ?? placeholder} value={value} onSearch={onSearch} />
      {value && (
        <button type="button" class="stm-ime-search-clear" aria-label="清空搜索" onClick={() => onSearch('')}>
          {CLEAR_SVG}
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------- BottomSheet / Picker ---

function MoveDestinations({ folders, move }: { folders: string[]; move: (folder: string) => void }) {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(40);
  const key = query.trim().toLowerCase();
  const matches = key ? folders.filter(folder => folder.toLowerCase().includes(key)) : folders;
  return <>
    {folders.length >= 6 && <ImeSearchInput value={query} placeholder="搜索目标分组…"
      onSearch={text => { setQuery(text); setLimit(40); }} />}
    {matches.slice(0, limit).map(folder => (
      <button key={folder} type="button" data-stn-part="option" class="stm-move-sheet-row" onClick={() => move(folder)}>
        <span>{folder}</span>
      </button>
    ))}
    {key && !matches.length && <div class="stm-lib-empty-inline">未找到该分组</div>}
    {matches.length > limit && <button type="button" data-stn-part="option" class="stm-move-sheet-row" onClick={() => setLimit(n => n + 40)}>
      加载更多（{limit} / {matches.length}）
    </button>}
  </>;
}

export function BottomSheetDrawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ComponentChildren;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.isComposing && !document.querySelector('dialog[data-stn-theme-preview][open]')) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div data-stn-part="overlay"
      class="stn-scope stm-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div data-stn-part="drawer" class="stm-drawer-sheet">
        <div class="stm-drawer-grab" aria-hidden="true" />
        <div class="stm-drawer-head">
          <strong class="stm-drawer-title">{title}</strong>
          <button data-stn-part="icon" type="button" class="stm-icon-32" aria-label="关闭" onClick={onClose}>
            {CLEAR_SVG}
          </button>
        </div>
        <div class="stm-drawer-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function FullScreenPicker({
  open,
  title,
  onClose,
  rightAction,
  subHeader,
  footer,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  rightAction?: ComponentChildren;
  subHeader?: ComponentChildren;
  footer?: ComponentChildren;
  children: ComponentChildren;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.isComposing && !document.querySelector('dialog[data-stn-theme-preview][open]')) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div data-stn-part="overlay"
      class="stn-scope stm-fsp-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div data-stn-part="drawer" class="stm-fsp-overlay">
        <div class="stm-fsp-header">
          <button type="button" data-stn-action="tool" class="stm-fsp-back" aria-label="返回" onClick={onClose}>
            {BACK_SVG}
          </button>
          <h3 class="stm-fsp-title">{title}</h3>
          {rightAction && <div class="stm-fsp-right">{rightAction}</div>}
        </div>
        {subHeader && <div class="stm-fsp-subhead">{subHeader}</div>}
        <div class="stm-fsp-body">{children}</div>
        {footer && <div class="stm-fsp-footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

// ---------------------------------------- Collapsible Accordion Card ---

export function CollapsibleSectionCard({
  title,
  summary,
  defaultOpen = false,
  trailing,
  children,
}: {
  title: string;
  summary?: ComponentChildren;
  defaultOpen?: boolean;
  trailing?: ComponentChildren;
  children: () => ComponentChildren;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section data-stn-part="card" class={`stm-flat-card stm-acc-card ${open ? 'is-open' : ''}`}>
      <div class="stm-acc-head">
        <button
          type="button"
          data-stn-part="fold-trigger" class="stm-acc-toggle"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {CHEV_SVG}
          <span class="stm-acc-texts">
            <span class="stm-acc-title">{title}</span>
            {summary && <small class="stm-acc-sub">{summary}</small>}
          </span>
        </button>
        {trailing && <div class="stm-acc-trail">{trailing}</div>}
      </div>
      {open && <div class="stm-acc-body">{children()}</div>}
    </section>
  );
}

// ----------------------------------------- Symmetric Detail Header ---

export interface DetailOverflowItem {
  intent?: import('../Menu').CommandIntent;
  key: string;
  label: string;
  danger?: boolean;
  disabled?: boolean;
  note?: string;
  onClick: () => void;
}

export function SymmetricDetailHead({
  title,
  tags,
  note,
  primaryAction,
  secondaryAction,
  overflowItems,
  children,
}: {
  title: string;
  tags?: ComponentChildren;
  note?: ComponentChildren;
  primaryAction?: ComponentChildren;
  secondaryAction?: ComponentChildren;
  overflowItems?: DetailOverflowItem[];
  children?: ComponentChildren;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent | PointerEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onDown, true);
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [menuOpen]);

  const hasActions = Boolean(primaryAction || secondaryAction || (overflowItems && overflowItems.length > 0));

  return (
    <section data-stn-part="card" class="stm-flat-card stm-detail-sym-card">
      <div class="stm-detail-sym-top">
        <h2 class="stm-detail-sym-title">{title}</h2>
        {tags && <div class="stm-detail-sym-tags">{tags}</div>}
        {note && <div class="stm-detail-sym-note">{note}</div>}
      </div>
      {children}
      {hasActions && (
        <div class="stm-detail-sym-bar">
          <div class="stm-detail-sym-left">
            {primaryAction}
            {secondaryAction}
          </div>
          {overflowItems && overflowItems.length > 0 && (
            <div ref={menuWrapRef} class="stm-overflow-wrap">
              <button data-stn-part="icon"
                type="button"
                class="stm-icon-32 stm-overflow-btn"
                aria-label="更多操作"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                {DOTS_SVG}
              </button>
              {menuOpen && (
                <div data-stn-part="menu" class="stm-overflow-menu" role="menu">
                  {overflowItems.map((it) => (
                    <button data-stn-part="menu-item" data-stn-intent={it.intent} data-stn-action={it.danger ? 'danger' : undefined}
                      key={it.key}
                      type="button"
                      role="menuitem"
                      disabled={it.disabled}
                      class={`stm-overflow-item ${it.danger ? 'is-danger' : ''}`}
                      onClick={() => {
                        setMenuOpen(false);
                        it.onClick();
                      }}
                    >
                      <span>{it.label}</span>
                      {it.note && <small>{it.note}</small>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ------------------------------ Persistent Library Order & Folders ---

interface KindOrderState {
  folders: string[];
  emptyFolders: string[];
  items: Record<string, string[]>;
}

const ORDER_KEY = 'stm-lib-order-v1';
const EXPANDED_KEY = 'stn-series-expanded-v2';
const LOOSE_OPEN_KEY = 'stm-lib-loose-open-v1';

function readLooseOpenPref(kind: SourceKind): boolean | null {
  try {
    const raw = JSON.parse(localStorage.getItem(LOOSE_OPEN_KEY) ?? '{}');
    if (typeof raw?.[kind] === 'boolean') return raw[kind];
  } catch { /* ignore */ }
  return null;
}

function writeLooseOpenPref(kind: SourceKind, open: boolean): void {
  try {
    const raw = JSON.parse(localStorage.getItem(LOOSE_OPEN_KEY) ?? '{}');
    raw[kind] = open;
    localStorage.setItem(LOOSE_OPEN_KEY, JSON.stringify(raw));
  } catch { /* ignore */ }
}

function readKindOrder(kind: SourceKind): KindOrderState {
  try {
    const raw = JSON.parse(localStorage.getItem(ORDER_KEY) ?? '{}');
    const cur = raw?.[kind];
    if (cur && typeof cur === 'object') {
      return {
        folders: Array.isArray(cur.folders) ? cur.folders.filter((x: unknown) => typeof x === 'string') : [],
        emptyFolders: Array.isArray(cur.emptyFolders) ? cur.emptyFolders.filter((x: unknown) => typeof x === 'string') : [],
        items: cur.items && typeof cur.items === 'object' ? cur.items : {},
      };
    }
  } catch { /* ignore */ }
  return { folders: [], emptyFolders: [], items: {} };
}

function writeKindOrder(kind: SourceKind, next: KindOrderState): void {
  try {
    const raw = JSON.parse(localStorage.getItem(ORDER_KEY) ?? '{}');
    raw[kind] = next;
    localStorage.setItem(ORDER_KEY, JSON.stringify(raw));
  } catch { /* ignore */ }
}

function readExpandedFolders(kind: SourceKind): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(EXPANDED_KEY) ?? '{}');
    return new Set(Array.isArray(raw?.[kind]) ? raw[kind] : []);
  } catch {
    return new Set();
  }
}

function writeExpandedFolders(kind: SourceKind, keys: Set<string>): void {
  try {
    const raw = JSON.parse(localStorage.getItem(EXPANDED_KEY) ?? '{}');
    raw[kind] = [...keys];
    localStorage.setItem(EXPANDED_KEY, JSON.stringify(raw));
  } catch { /* ignore */ }
}

function applyCustomOrder(list: string[], order: string[] | undefined): string[] {
  if (!order?.length) return list;
  const rank = new Map(order.map((k, i) => [k, i]));
  return [...list].sort((a, b) => {
    const ra = rank.has(a) ? rank.get(a)! : Number.MAX_SAFE_INTEGER;
    const rb = rank.has(b) ? rank.get(b)! : Number.MAX_SAFE_INTEGER;
    if (ra !== rb) return ra - rb;
    return 0;
  });
}

function extractAutoPrefix(name: string): string {
  const m = name.trim().match(/^[\[【「『]([^\]】」』]{2,18})[\]】」』]/);
  return m ? m[1].trim() : '';
}

function moveInArray<T>(arr: T[], index: number, targetIndex: number): T[] {
  if (index < 0 || index >= arr.length) return arr;
  const clamped = Math.max(0, Math.min(arr.length - 1, targetIndex));
  if (index === clamped) return arr;
  const next = [...arr];
  const [item] = next.splice(index, 1);
  next.splice(clamped, 0, item);
  return next;
}

function ThemeOrderMenu({ order, choose, unknown }: {
  order: ThemeOrder; choose: (next: ThemeOrder) => void; unknown: number;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    };
    document.addEventListener('pointerdown', away, true);
    window.addEventListener('keydown', escape, true);
    return () => {
      document.removeEventListener('pointerdown', away, true);
      window.removeEventListener('keydown', escape, true);
    };
  }, [open]);
  const selected = THEME_ORDERS.find(([id]) => id === order)!;
  return (
    <div class="stm-overflow-wrap stm-theme-sort" ref={ref} onFocusOut={(e) => {
      if (e.relatedTarget && !ref.current?.contains(e.relatedTarget as Node)) setOpen(false);
    }}>
      <button data-stn-part="filter" type="button" class="stn-btn stn-btn-small stm-theme-sort-trigger" ref={trigger}
        aria-label={`主题排序：${selected[2]}`} aria-expanded={open}
        onClick={() => setOpen(!open)}>
        <i class="fa-solid fa-arrow-down-short-wide" aria-hidden="true" />
        {selected[1]}<i class={`fa-solid fa-chevron-${open ? 'up' : 'down'}`} aria-hidden="true" />
      </button>
      {open && (
        <div data-stn-part="menu" class="stm-overflow-menu stm-theme-sort-list" role="group" aria-label="主题排序">
          {THEME_ORDERS.map(([id, , title]) => (
            <button data-stn-part="option" type="button" class="stm-overflow-item" key={id} aria-pressed={order === id}
              onClick={() => {
                choose(id);
                setOpen(false);
                trigger.current?.focus({ preventScroll: true });
              }}>
              {title}{order === id && <i class="fa-solid fa-check" aria-hidden="true" />}
            </button>
          ))}
          <small>仅排组内及未分组主题，不改变文件夹顺序。{unknown > 0 && `有 ${unknown} 套无导入时间，按时间排序时保留原顺序排在末尾。`}</small>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------- LazyFolderList ---

export interface LazyFolderListProps {
  kind: SourceKind & TrashKind;
  names: string[];
  title: string;
  unit?: string;
  back: string;
  sub: (n: string) => ComponentChildren;
  trail?: (n: string) => ComponentChildren;
  filters?: { label: string; test: (n: string) => boolean }[];
  defaultFilter?: number;
  locked?: (n: string) => string | null;
  deleteNote?: (names: string[]) => string;
  selectedName?: string | null;
  onSelectItem?: (name: string) => void;
  /** 由外层页面持有 useOrganize(kind)，避免进入整理态切换布局分支时卸载触发 cleanup 立刻退出整理 */
  organize?: ReturnType<typeof useOrganize>;
  /** 是否在顶部 ⋯ 菜单里收纳智能系列归类建议（世界书库 / 主题库启用） */
  showOverflowMenu?: boolean;
  extraOverflowItems?: DetailOverflowItem[];
  onPreviewSelected?: (names: string[]) => void;
  onExportSelected?: (names: string[]) => Promise<void>;
  exportOnly?: boolean;
  /** 是否显示未分组搜索标签等额外提示 */
  searchPlaceholder?: string;
}

interface FolderDragState {
  type: 'folder' | 'item';
  id: string;
  fromFolder: string;
  pointerId: number;
  ghostEl: HTMLDivElement;
  dropTargetType: 'folder' | 'item' | 'into-folder' | null;
  dropTargetId: string | null;
  dropPos: 'before' | 'after';
}

export function LazyFolderList({
  kind,
  names: allNames,
  title,
  unit = '项',
  back,
  sub,
  trail,
  filters,
  defaultFilter = 0,
  locked,
  deleteNote,
  selectedName,
  onSelectItem,
  organize,
  showOverflowMenu = false,
  extraOverflowItems,
  onPreviewSelected,
  onExportSelected,
  exportOnly = false,
  searchPlaceholder,
}: LazyFolderListProps) {
  const sourceVersion = sourcesTick.value;
  const [themeOrder, setThemeOrder] = useState<ThemeOrder>(() => kind === 'theme' ? readThemeOrder() : 'custom');
  const viewOrder = kind === 'theme' ? themeOrder : 'custom';
  const chooseThemeOrder = (next: ThemeOrder) => {
    setThemeOrder(next);
    try { localStorage.setItem(THEME_ORDER_KEY, next); } catch { /* keep this session's view */ }
  };
  const themeTimes = useMemo(() => {
    if (kind !== 'theme') return null;
    const records = settings().themeInfo;
    const times = new Map<string, number>();
    for (const n of allNames) {
      const t = themeImportTime(records?.[n]?.importedAt);
      if (t) times.set(n, t);
    }
    return times;
  }, [kind, allNames, sourceVersion]);
  const fallbackOrg = useOrganize(organize ? `__unused_${kind}` : kind);
  const org = organize ?? fallbackOrg;
  const managing = org.on;
  const label = TRASH_LABEL[kind];

  const [orderState, setOrderState] = useState<KindOrderState>(() => readKindOrder(kind));
  // 默认全折叠：仅记录显式展开的文件夹 key
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(() => readExpandedFolders(kind));
  const [picked, setPicked] = useState<string[]>([]);
  const [moveSheetOpen, setMoveSheetOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [fi, setFi] = useState(defaultFilter);
  const [query, setQuery] = useState('');
  const [showAllLoose, setShowAllLoose] = useState(false);
  const [looseOpenPref, setLooseOpenPref] = useState<boolean | null>(() => readLooseOpenPref(kind));
  const [overflowOpen, setOverflowOpen] = useState(false);
  const [suggestSheetOpen, setSuggestSheetOpen] = useState(false);
  const [noSuggestTick, bumpNoSuggest] = useState(0);
  const overflowRef = useRef<HTMLDivElement>(null);
  const listHostRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<FolderDragState | null>(null);
  const themeRow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = themeRow.current;
    if (!row || !row.closest('.stm-lib-mobile-stack')) return;
    const input = row.querySelector('input');
    const card = row.closest<HTMLElement>('.stm-lib-card');
    const body = row.closest<HTMLElement>('.stn-sheet-body');
    if (!input || !card || !body) return;

    // 搜索不缩放整张面板。键盘遮挡时仅移动内层滚区，尽量露出首条结果。
    const viewport = window.visualViewport;
    let frame = 0;
    const reveal = () => {
      if (document.activeElement !== input) return;
      const bounds = body.getBoundingClientRect();
      const field = row.getBoundingClientRect();
      const top = Math.max(bounds.top, viewport?.offsetTop ?? 0);
      const bottom = Math.min(bounds.bottom, viewport ? viewport.offsetTop + viewport.height : window.innerHeight);
      const delta = field.bottom > bottom - 8
        ? Math.min(field.top - top - 8, field.bottom + 64 - bottom)
        : 0;
      if (body.scrollTop + delta <= 0) return;
      // 筛到零条也要保留当前滚动距离；失焦时立刻撤掉会让浏览器把位置夹回页首。
      const room = bounds.bottom - card.getBoundingClientRect().top + delta;
      card.style.minHeight = Math.ceil(room) + 'px';
      if (delta > 0) body.scrollTop += delta;
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(reveal);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener('resize', schedule);
      viewport?.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
    const start = () => {
      viewport?.addEventListener('resize', schedule);
      viewport?.addEventListener('scroll', schedule);
      window.addEventListener('resize', schedule);
      schedule();
    };
    input.addEventListener('focus', start);
    input.addEventListener('blur', stop);
    if (document.activeElement === input) start();
    return () => {
      stop();
      input.removeEventListener('focus', start);
      input.removeEventListener('blur', stop);
      card.style.removeProperty('min-height');
    };
  }, [kind, managing, allNames.length > 0]);

  const persistOrder = (next: KindOrderState) => {
    setOrderState(next);
    writeKindOrder(kind, next);
  };

  const persistExpanded = (next: Set<string>) => {
    setExpandedKeys(next);
    writeExpandedFolders(kind, next);
  };

  // Keep every theme action reachable above the floating bottom navigation.
  useLayoutEffect(() => {
    const anchor = overflowRef.current;
    const menu = anchor?.querySelector<HTMLElement>('.stm-overflow-menu');
    if (!overflowOpen || !onExportSelected || !anchor || !menu) return;
    const sheet = anchor.closest('.stn-sheet');
    const bounds = anchor.closest('.stn-sheet-body, .stn-body')?.getBoundingClientRect();
    const dock = sheet?.querySelector('.stm-sheet-dock-host > .stm-resource-tabs')?.getBoundingClientRect();
    const rect = anchor.getBoundingClientRect();
    const below = Math.min(innerHeight, bounds?.bottom ?? Infinity, dock?.height ? dock.top : Infinity) - rect.bottom - 12;
    const above = rect.top - Math.max(0, bounds?.top ?? 0) - 12;
    const up = below < menu.scrollHeight && above > below;
    menu.style.top = up ? 'auto' : '';
    menu.style.bottom = up ? 'calc(100% + 6px)' : '';
    menu.style.maxHeight = Math.max(72, up ? above : below) + 'px';
    menu.style.overflowY = 'auto';
  }, [overflowOpen, onExportSelected]);

  useEffect(() => {
    if (!overflowOpen) return;
    const onDown = (e: MouseEvent | PointerEvent) => {
      if (overflowRef.current && !overflowRef.current.contains(e.target as Node)) setOverflowOpen(false);
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [overflowOpen]);

  // 全量返回去重后的建议分组（不再 3 组一截断），并响应忽略列表变更
  const suggestions = useMemo(() => {
    if (!showOverflowMenu) return [];
    const no = settings().seriesNoSuggest?.[kind] ?? [];
    return suggestSeries(kind, allNames, no);
  }, [showOverflowMenu, kind, allNames, sourcesTick.value, noSuggestTick]);

  const dismissSuggestion = (series: string) => {
    const s = settings();
    s.seriesNoSuggest ??= {};
    s.seriesNoSuggest[kind] = [...new Set([...(s.seriesNoSuggest[kind] ?? []), series])];
    saveSettings();
    bumpNoSuggest((n) => n + 1);
  };

  const applyAllSuggestions = () => {
    if (!suggestions.length) return;
    const count = suggestions.length;
    setSeriesBatch(kind, suggestions);
    setSuggestSheetOpen(false);
    toast('success', `已一键将 ${count} 组同名${label}分别归入对应分组`);
  };

  const dismissAllSuggestions = () => {
    if (!suggestions.length) return;
    const s = settings();
    const before = [...(s.seriesNoSuggest?.[kind] ?? [])];
    s.seriesNoSuggest ??= {};
    s.seriesNoSuggest[kind] = [...new Set([...before, ...suggestions.map((g) => g.series)])];
    saveSettings();
    bumpNoSuggest((n) => n + 1);
    setSuggestSheetOpen(false);
    toast('success', `已忽略全部 ${suggestions.length} 组建议。点这里撤销。`, APP_NAME, {
      timeOut: 8000,
      onclick: () => {
        const cur = settings();
        cur.seriesNoSuggest ??= {};
        cur.seriesNoSuggest[kind] = before;
        saveSettings();
        bumpNoSuggest((n) => n + 1);
      },
    });
  };

  const q = query.trim().toLowerCase();
  const baseNames = useMemo(
    () => (filters ? allNames.filter(filters[fi]?.test ?? (() => true)) : allNames),
    [allNames, filters, fi],
  );
  // 第三方主题、预设、世界书等共用。名称或来源变更才重建搜索字段。
  const index = useMemo(() => new Map(allNames.map(name => {
    const { author, series, notes, version } = sourceFor(kind, name);
    return [name, { series, version, fields: [name, author, series, notes].map(v => (v || '').toLowerCase()) }] as const;
  })), [kind, allNames, sourceVersion]);
  const names = useMemo(() => q
    ? baseNames.filter(name => index.get(name)?.fields.some(field => field.includes(q)))
    : baseNames, [baseNames, q, index]);

  // 按系列分组 + 应用自定义文件夹/组内顺序 + 空文件夹占位（整理态也可见）
  const { manualFolders, autoGroups, singleLoose } = useMemo(() => {
    // Keep manual/folder order and auto-group discovery independent of the display sort.
    const sortItems = (list: string[]) => sortThemeGroup(
      list, managing ? 'custom' : viewOrder, zhCompare,
      (n) => themeTimes?.get(n),
    );
    const by = new Map<string, string[]>();
    for (const n of names) {
      const s = index.get(n)?.series ?? '';
      const arr = by.get(s);
      if (arr) arr.push(n);
      else by.set(s, [n]);
    }
    const existingSeriesNames = new Set<string>([...by.keys()].filter(Boolean));
    for (const ef of orderState.emptyFolders) {
      if (!q) existingSeriesNames.add(ef);
    }
    const sortedSeries = applyCustomOrder(
      [...existingSeriesNames].sort((a, b) => zhCompare(a, b)),
      orderState.folders,
    );
    const mf = sortedSeries.map((series) => {
      const rawItems = (by.get(series) ?? []).sort(
        (x, y) => compareVersions(index.get(x)?.version ?? '', index.get(y)?.version ?? '') || zhCompare(x, y),
      );
      return {
        series,
        items: sortItems(applyCustomOrder(rawItems, orderState.items[series])),
      };
    });

    const rawLoose = applyCustomOrder(
      (by.get('') ?? []).sort((x, y) => zhCompare(x, y)),
      orderState.items[''],
    );
    if (q || managing) {
      return { manualFolders: mf, autoGroups: [] as { prefix: string; items: string[] }[], singleLoose: sortItems(rawLoose) };
    }
    const buckets = new Map<string, string[]>();
    for (const n of rawLoose) {
      const pfx = extractAutoPrefix(n);
      if (!pfx) continue;
      const arr = buckets.get(pfx);
      if (arr) arr.push(n);
      else buckets.set(pfx, [n]);
    }
    const ag: { prefix: string; items: string[] }[] = [];
    const groupedSet = new Set<string>();
    for (const [pfx, items] of buckets) {
      if (items.length >= 2) {
        ag.push({ prefix: pfx, items: sortItems(items) });
        items.forEach((x) => groupedSet.add(x));
      }
    }
    return {
      manualFolders: mf,
      autoGroups: ag,
      singleLoose: sortItems(rawLoose.filter((x) => !groupedSet.has(x))),
    };
  }, [names, index, orderState, q, managing, viewOrder, themeTimes]);

  const allFolderKeys = useMemo(
    () => [
      ...manualFolders.map((f) => `s:${f.series}`),
      ...autoGroups.map((a) => `a:${a.prefix}`),
    ],
    [manualFolders, autoGroups],
  );
  const hasAnyFolder = allFolderKeys.length > 0;
  const allFoldersExpanded = hasAnyFolder && allFolderKeys.every((k) => expandedKeys.has(k));

  const toggleAllFolders = () => {
    if (allFoldersExpanded) {
      persistExpanded(new Set());
    } else {
      persistExpanded(new Set(allFolderKeys));
    }
  };

  const toggleOneFolder = (key: string) => {
    const next = new Set(expandedKeys);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    persistExpanded(next);
  };

  // 全量文件夹名单（给移入分组用）
  const allManualFolderNames = useMemo(() => {
    const s = new Set<string>(orderState.emptyFolders);
    for (const n of allNames) {
      const ser = index.get(n)?.series;
      if (ser) s.add(ser);
    }
    return applyCustomOrder([...s].sort((a, b) => zhCompare(a, b)), orderState.folders);
  }, [allNames, index, orderState]);

  const createEmptyFolder = async (andMovePicked = false) => {
    const name = (await askText('新建分组', '', andMovePicked ? '新建并移入' : '创建'))?.trim();
    if (!name) return;
    const nextFolders = orderState.folders.includes(name) ? orderState.folders : [name, ...orderState.folders];
    const nextEmpty = orderState.emptyFolders.includes(name) ? orderState.emptyFolders : [...orderState.emptyFolders, name];
    persistOrder({ ...orderState, folders: nextFolders, emptyFolders: nextEmpty });
    const nextExp = new Set(expandedKeys);
    nextExp.add(`s:${name}`);
    persistExpanded(nextExp);
    if (andMovePicked && picked.length > 0) {
      setSeries(kind, picked, name);
      setPicked([]);
      setMoveSheetOpen(false);
      toast('success', `已新建「${name}」并移入 ${picked.length} ${unit}`);
    } else {
      toast('success', `已新建分组「${name}」`);
    }
  };

  const movePickedTo = (folder: string) => {
    if (!picked.length) return;
    setSeries(kind, picked, folder);
    if (folder) {
      const nextEmpty = orderState.emptyFolders.filter((f) => f !== folder);
      if (nextEmpty.length !== orderState.emptyFolders.length) {
        persistOrder({ ...orderState, emptyFolders: nextEmpty });
      }
    }
    setPicked([]);
    setMoveSheetOpen(false);
    toast('success', folder ? `已移入「${folder}」` : '已移至未分组');
  };

  const renameFolder = async (from: string) => {
    const to = (await askText('重命名分组', from, '保存'))?.trim();
    if (!to || to === from) return;
    renameSeries(kind, from, to);
    const nextFolders = orderState.folders.map((f) => (f === from ? to : f));
    const nextEmpty = orderState.emptyFolders.map((f) => (f === from ? to : f));
    const nextItems = { ...orderState.items };
    if (nextItems[from]) {
      nextItems[to] = nextItems[from];
      delete nextItems[from];
    }
    persistOrder({ folders: nextFolders, emptyFolders: nextEmpty, items: nextItems });
  };

  const removeFolder = async (from: string, count: number) => {
    const ok = await confirmText(
      `删除分组「${from}」？`,
      count > 0 ? `里面的 ${count} 个${label}会保留在未分组中，不会被删除。` : '确定移除这个空分组吗？',
      '删除分组',
    );
    if (!ok) return;
    if (count > 0) renameSeries(kind, from, '');
    persistOrder({
      folders: orderState.folders.filter((f) => f !== from),
      emptyFolders: orderState.emptyFolders.filter((f) => f !== from),
      items: Object.fromEntries(Object.entries(orderState.items).filter(([k]) => k !== from)),
    });
  };

  const reorderFolder = (series: string, targetIdx: number) => {
    const current = manualFolders.map((f) => f.series);
    const idx = current.indexOf(series);
    if (idx < 0) return;
    const nextFolders = moveInArray(current, idx, targetIdx);
    persistOrder({ ...orderState, folders: nextFolders });
  };

  const reorderItemInFolder = (folderName: string, itemName: string, targetIdx: number) => {
    const list = folderName
      ? (manualFolders.find((f) => f.series === folderName)?.items ?? [])
      : singleLoose;
    const idx = list.indexOf(itemName);
    if (idx < 0) return;
    const nextList = moveInArray(list, idx, targetIdx);
    persistOrder({
      ...orderState,
      items: { ...orderState.items, [folderName]: nextList },
    });
  };

  // 整理态指针拖拽（文件夹排序、组内排序、跨组拖入）
  const startOrganizeDrag = (
    e: PointerEvent,
    type: 'folder' | 'item',
    id: string,
    fromFolder: string,
    displayTitle: string,
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (dragRef.current) return;
    e.preventDefault();
    e.stopPropagation();

    const ghost = document.createElement('div');
    ghost.className = 'stm-org-drag-ghost';
    ghost.textContent = type === 'folder' ? `分组：${displayTitle.slice(0, 22)}` : displayTitle.slice(0, 26);
    ghost.style.transform = `translate3d(${Math.round(e.clientX + 12)}px, ${Math.round(e.clientY - 14)}px, 0)`;
    document.body.appendChild(ghost);

    const st: FolderDragState = {
      type,
      id,
      fromFolder,
      pointerId: e.pointerId,
      ghostEl: ghost,
      dropTargetType: null,
      dropTargetId: null,
      dropPos: 'before',
    };
    dragRef.current = st;

    const clearMarks = () => {
      listHostRef.current?.querySelectorAll('.is-drop-before, .is-drop-after, .is-drop-into').forEach((el) => {
        el.classList.remove('is-drop-before', 'is-drop-after', 'is-drop-into');
      });
    };

    const onMove = (mv: PointerEvent) => {
      if (mv.pointerId !== st.pointerId) return;
      mv.preventDefault();
      st.ghostEl.style.transform = `translate3d(${Math.round(mv.clientX + 12)}px, ${Math.round(mv.clientY - 14)}px, 0)`;
      clearMarks();
      st.dropTargetType = null;
      st.dropTargetId = null;

      const hit = document.elementFromPoint(mv.clientX, mv.clientY);
      if (!hit || !listHostRef.current?.contains(hit)) return;

      if (st.type === 'folder') {
        const fEl = hit.closest<HTMLElement>('[data-org-folder]');
        const fid = fEl?.dataset.orgFolder;
        if (fEl && fid && fid !== st.id) {
          const rect = fEl.getBoundingClientRect();
          const isAfter = mv.clientY > rect.top + rect.height / 2;
          fEl.classList.add(isAfter ? 'is-drop-after' : 'is-drop-before');
          st.dropTargetType = 'folder';
          st.dropTargetId = fid;
          st.dropPos = isAfter ? 'after' : 'before';
        }
        return;
      }

      // item 拖拽：可落到另一个 item 上排序，或落到文件夹标题上跨组归入
      const itemEl = hit.closest<HTMLElement>('[data-org-item]');
      const targetItem = itemEl?.dataset.orgItem;
      if (itemEl && targetItem && targetItem !== st.id) {
        const rect = itemEl.getBoundingClientRect();
        const isAfter = mv.clientY > rect.top + rect.height / 2;
        itemEl.classList.add(isAfter ? 'is-drop-after' : 'is-drop-before');
        st.dropTargetType = 'item';
        st.dropTargetId = targetItem;
        st.dropPos = isAfter ? 'after' : 'before';
        return;
      }

      const fHead = hit.closest<HTMLElement>('[data-org-folder-head]');
      const targetFolder = fHead?.dataset.orgFolderHead;
      if (fHead && targetFolder !== undefined && targetFolder !== st.fromFolder) {
        fHead.classList.add('is-drop-into');
        st.dropTargetType = 'into-folder';
        st.dropTargetId = targetFolder;
      }
    };

    const cleanup = (commit: boolean) => {
      window.removeEventListener('pointermove', onMove, true);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('pointercancel', onCancel, true);
      clearMarks();
      st.ghostEl.remove();
      dragRef.current = null;
      if (!commit || !st.dropTargetType || st.dropTargetId === null) return;

      if (st.type === 'folder' && st.dropTargetType === 'folder') {
        const current = manualFolders.map((f) => f.series);
        const fromIdx = current.indexOf(st.id);
        let toIdx = current.indexOf(st.dropTargetId);
        if (fromIdx >= 0 && toIdx >= 0) {
          const rest = current.filter((x) => x !== st.id);
          const pos = rest.indexOf(st.dropTargetId);
          rest.splice(st.dropPos === 'after' ? pos + 1 : pos, 0, st.id);
          persistOrder({ ...orderState, folders: rest });
        }
        return;
      }

      if (st.type === 'item' && st.dropTargetType === 'into-folder') {
        setSeries(kind, [st.id], st.dropTargetId);
        toast('success', st.dropTargetId ? `已移入「${st.dropTargetId}」` : '已移至未分组');
        return;
      }

      if (st.type === 'item' && st.dropTargetType === 'item') {
        const targetSeries = sourceFor(kind, st.dropTargetId).series;
        if (targetSeries !== st.fromFolder) {
          setSeries(kind, [st.id], targetSeries);
        }
        const targetList = targetSeries
          ? (manualFolders.find((f) => f.series === targetSeries)?.items ?? [])
          : singleLoose;
        const rest = targetList.filter((x) => x !== st.id);
        const pos = rest.indexOf(st.dropTargetId);
        if (pos >= 0) {
          rest.splice(st.dropPos === 'after' ? pos + 1 : pos, 0, st.id);
          persistOrder({
            ...orderState,
            items: { ...orderState.items, [targetSeries]: rest },
          });
        }
      }
    };

    const onUp = (up: PointerEvent) => {
      if (up.pointerId === st.pointerId) cleanup(true);
    };
    const onCancel = (cc: PointerEvent) => {
      if (cc.pointerId === st.pointerId) cleanup(false);
    };

    window.addEventListener('pointermove', onMove, { capture: true, passive: false });
    window.addEventListener('pointerup', onUp, true);
    window.addEventListener('pointercancel', onCancel, true);
  };

  const themeSelection = useMemo(() => managing && onExportSelected ? new Set(picked) : null, [managing, onExportSelected, picked]);
  const deletable = picked.filter((n) => !locked?.(n));
  const togglePick = (n: string) => setPicked((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]));
  const allPicked = names.length > 0 && names.every((n) => picked.includes(n));
  const doneOrganize = () => {
    org.stop();
    setPicked([]);
    setMoveSheetOpen(false);
  };

  const exportPicked = async (selection = picked) => {
    if (!onExportSelected || busy || exporting || !selection.length) return;
    setExporting(true);
    try { await onExportSelected(selection); }
    finally { setExporting(false); }
  };

  const deletePicked = async () => {
    if (!deletable.length) return;
    const shown = deletable.length <= 6 ? deletable.map((n) => `「${n}」`).join('') : `${deletable.slice(0, 6).map((n) => `「${n}」`).join('')} 等 ${deletable.length} 个`;
    const kept = picked.filter((n) => locked?.(n));
    const note = deleteNote?.(deletable);
    const ok = kind === 'theme' || await confirmText(
      `删除 ${deletable.length} 个${label}？`,
      `${shown}\n\n${kept.length ? `${kept.map((n) => `「${n}」`).join('')}${locked?.(kept[0])}，不会删除。\n\n` : ''}${note ? `${note}\n\n` : ''}删除前自动备份。删除后 15 秒内可撤销。`,
      '删除',
    );
    if (!ok) return;
    setBusy(true);
    try {
      const finish = (removed: string[]) => {
        for (const n of removed) updateSource(kind, n, { author: '', links: [], series: '', version: '', notes: '', ...(kind === 'theme' ? { importedAt: undefined } : {}) });
        setPicked((cur) => cur.filter((n) => !removed.includes(n)));
      };
      if (kind === 'theme') await trashOrganizedThemes(deletable, finish, kept);
      else await trash(kind, deletable, finish);
    } finally {
      setBusy(false);
    }
  };

  const renderItemRow = (n: string, idx: number, total: number, folderName: string) => {
    if (!managing) {
      const v = sourceFor(kind, n);
      const hasLink = v.links.length > 0 || /https?:\/\//.test(v.notes);
      return (
        <NavRow
          key={n}
          selected={Boolean(onSelectItem && selectedName === n)}
          title={hasLink ? <>{n}<i class="fa-solid fa-link stn-navrow-link" role="img" aria-label="有链接" /></> : n}
          sub={sub(n) || undefined}
          trailing={trail?.(n)}
          onClick={() => onSelectItem?.(n)}
        />
      );
    }
    const why = locked?.(n);
    const checked = themeSelection?.has(n) ?? picked.includes(n);
    return (
      <div
        key={n}
        data-stn-part="subsection" class={`stm-org-row ${checked ? 'is-checked' : ''}`}
        data-org-item={n}
      >
        {!exportOnly && <button
          type="button"
          class="stm-org-grip"
          aria-label="按住拖动排序"
          title="按住拖动排序或跨组拖入"
          onPointerDown={(e) => startOrganizeDrag(e, 'item', n, folderName, n)}
        >
          {GRIP_SVG}
        </button>}
        <label class="stm-org-check-main">
          <input data-stn-part="check" type="checkbox" disabled={exporting} checked={checked} onChange={() => togglePick(n)} />
          <span class="stm-org-texts">
            <span class="stm-org-title">{n}</span>
            {(why || sub(n)) && <small class="stm-org-sub">{why ?? sub(n)}</small>}
          </span>
        </label>
        {!exportOnly && <div class="stm-org-quick-moves">
          <button data-stn-intent="move" data-stn-part="icon" type="button" class="stm-move-mini" disabled={idx === 0} title="置顶" aria-label="置顶" onClick={() => reorderItemInFolder(folderName, n, 0)}>⤒</button>
          <button data-stn-intent="move" data-stn-part="icon" type="button" class="stm-move-mini" disabled={idx === 0} title="上移" aria-label="上移" onClick={() => reorderItemInFolder(folderName, n, idx - 1)}>↑</button>
          <button data-stn-intent="move" data-stn-part="icon" type="button" class="stm-move-mini" disabled={idx >= total - 1} title="下移" aria-label="下移" onClick={() => reorderItemInFolder(folderName, n, idx + 1)}>↓</button>
        </div>}
      </div>
    );
  };

  const LOOSE_CAP = 80;
  const looseCollapsible = hasAnyFolder && !q;
  // 存在已分组文件夹且未分组数量 > 12 时默认收起，避免上百本未分组撑爆页面；用户点一次即独立记忆，不与上方「全部展开/收起」互相干扰
  const isLooseExpanded = !looseCollapsible || (looseOpenPref !== null ? looseOpenPref : singleLoose.length <= 12);
  const toggleLooseSection = () => {
    const next = !isLooseExpanded;
    setLooseOpenPref(next);
    writeLooseOpenPref(kind, next);
  };
  const capLoose = !q && !managing && !showAllLoose && singleLoose.length > LOOSE_CAP;
  const renderedLoose = isLooseExpanded ? (capLoose ? singleLoose.slice(0, LOOSE_CAP) : singleLoose) : [];

  // 按最终排序截取，保持分组内顺序和总数。整理模式保留完整拖动和多选范围。
  const [page, setPage] = useState({ query: '', limit: 0 });
  const limit = q && !managing ? (page.query === q ? page.limit : 40) : Infinity;
  const shownFolders = [];
  let remaining = limit;
  for (const folder of manualFolders) {
    if (remaining <= 0) break;
    shownFolders.push({ folder, rows: remaining >= folder.items.length ? folder.items : folder.items.slice(0, remaining) });
    remaining -= folder.items.length;
  }
  const shownLoose = remaining >= renderedLoose.length ? renderedLoose : renderedLoose.slice(0, Math.max(0, remaining));
  const searchMore = limit < names.length;

  const listContent = (
    <div ref={(el) => { listHostRef.current = el; (org.ref as { current: HTMLDivElement | null }).current = el; }} class="stm-lib-list-flow">
      {hasAnyFolder && (
        <div class="stm-lib-subhead">
          <span>已分组文件夹 ({allFolderKeys.length})</span>
          <button type="button" class="stm-text-btn" onClick={toggleAllFolders}>
            {allFoldersExpanded ? '全部收起' : '全部展开'}
          </button>
        </div>
      )}

      {shownFolders.map(({ folder: f, rows }, fIdx) => {
        const key = `s:${f.series}`;
        const isOpen = Boolean(q) || expandedKeys.has(key);
        const groupState = themeSelection ? themeGroupState(f.items, themeSelection) : false;
        const groupLabel = `${groupState === true ? '取消全选' : '全选'}「${f.series}」${q ? '的搜索结果' : ''}（${f.items.length} ${unit}）`;
        return (
          <div key={key} class={`stm-folder-block ${isOpen ? 'is-open' : ''}`} data-org-folder={f.series}>
            <div class="stm-folder-row" data-org-folder-head={f.series}>
              {managing && !exportOnly && (
                <button
                  type="button"
                  class="stm-org-grip"
                  aria-label="拖动分组排序"
                  title="拖动分组排序"
                  onPointerDown={(e) => startOrganizeDrag(e, 'folder', f.series, f.series, f.series)}
                >
                  {GRIP_SVG}
                </button>
              )}
              {themeSelection && (
                <button
                  type="button"
                  role="checkbox" data-stn-part="check"
                  class="stm-theme-group-check"
                  aria-label={groupLabel}
                  title={groupLabel}
                  aria-checked={groupState}
                  disabled={busy || exporting || !f.items.length}
                  onClick={() => setPicked((cur) => toggleThemeGroup(cur, f.items))}
                >
                  <span data-stn-part="check-indicator" aria-hidden="true">
                    {groupState && (
                      <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
                        <path d={groupState === true ? 'M5 10l3.2 3.5L15 6.5' : 'M5 10h10'}
                          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    )}
                  </span>
                </button>
              )}
              <button
                type="button"
                class="stm-folder-trigger"
                aria-expanded={isOpen}
                onClick={() => toggleOneFolder(key)}
              >
                {CHEV_SVG}
                {!themeSelection && FOLDER_SVG}
                <span class="stm-folder-title">{f.series}</span>
                <span class="stm-folder-cnt">{f.items.length} {unit}</span>
              </button>
              {managing && exportOnly ? null : managing ? (
                <div class="stm-org-quick-moves">
                  <button data-stn-intent="move" data-stn-part="icon" type="button" class="stm-move-mini" disabled={fIdx === 0} title="置顶分组" onClick={() => reorderFolder(f.series, 0)}>⤒</button>
                  <button data-stn-intent="move" data-stn-part="icon" type="button" class="stm-move-mini" disabled={fIdx === 0} title="上移分组" onClick={() => reorderFolder(f.series, fIdx - 1)}>↑</button>
                  <button data-stn-intent="move" data-stn-part="icon" type="button" class="stm-move-mini" disabled={fIdx >= manualFolders.length - 1} title="下移分组" onClick={() => reorderFolder(f.series, fIdx + 1)}>↓</button>
                </div>
              ) : (
                <MoreMenu
                  title={f.series}
                  items={[
                    {icon:'fa-file-import',intent:'import',text:'导入到本组',onClick:()=>importIntoFolder(kind,f.series)},
                    ...(onExportSelected && f.items.length ? [{icon:'fa-file-export',intent:'export' as const,text:q?'导出本组搜索结果':'导出本组',onClick:()=>{void exportPicked(f.items);}}] : []),
                    { icon: 'fa-pen', intent: 'rename', text: '重命名', onClick: () => { void renameFolder(f.series); } },
                    { icon: 'fa-trash-can', intent: 'delete' as const, text: '删除分组', danger: true, onClick: () => { void removeFolder(f.series, f.items.length); } },
                  ]}
                />
              )}
            </div>
            {/* 严格惰性渲染：折叠态绝不执行 items.map */}
            {isOpen && (
              <div class="stm-folder-children">
                {f.items.length === 0 ? (
                  <div class="stm-folder-empty">空分组 · 整理时可勾选条目移入或直接拖入此处</div>
                ) : (
                  rows.map((n, idx) => renderItemRow(n, idx, f.items.length, f.series))
                )}
              </div>
            )}
          </div>
        );
      })}

      {autoGroups.map((ag) => {
        const key = `a:${ag.prefix}`;
        const isOpen = expandedKeys.has(key);
        return (
          <div key={key} class={`stm-folder-block ${isOpen ? 'is-open' : ''}`}>
            <div class="stm-folder-row">
              <button type="button" class="stm-folder-trigger" aria-expanded={isOpen} onClick={() => toggleOneFolder(key)}>
                {CHEV_SVG}
                {FOLDER_SVG}
                <span class="stm-folder-title">【{ag.prefix}】系列</span>
                <span class="stm-folder-cnt">{ag.items.length} {unit}</span>
              </button>
            </div>
            {isOpen && (
              <div class="stm-folder-children">
                {ag.items.map((n, idx) => renderItemRow(n, idx, ag.items.length, ''))}
              </div>
            )}
          </div>
        );
      })}

      {((singleLoose.length > 0 && remaining > 0) || (managing && hasAnyFolder)) && (
        <>
          {hasAnyFolder && (
            <div
              class={`stm-lib-subhead stm-lib-loose-head ${looseCollapsible ? 'is-collapsible' : ''} ${isLooseExpanded ? 'is-open' : ''}`}
              data-org-folder-head=""
            >
              {looseCollapsible ? (
                <button
                  type="button"
                  class="stm-lib-loose-toggle"
                  aria-expanded={isLooseExpanded}
                  onClick={toggleLooseSection}
                >
                  <span class="stm-lib-loose-left">
                    {CHEV_SVG}
                    <span>未分组{label}</span>
                    <span data-stn-part="badge" class="stm-lib-loose-cnt">{singleLoose.length} {unit}</span>
                  </span>
                  <span class="stm-lib-loose-action">{isLooseExpanded ? '收起' : '展开'}</span>
                </button>
              ) : (
                <>
                  <span>未分组{label}</span>
                  <span>{singleLoose.length} {unit}</span>
                </>
              )}
            </div>
          )}
          {isLooseExpanded && (
            <>
              <div class="stm-loose-items">
                {shownLoose.map((n, idx) => renderItemRow(n, idx, renderedLoose.length, ''))}
              </div>
              {capLoose && (
                <button type="button" class="stn-btn stn-btn-small stm-load-more-btn" onClick={() => setShowAllLoose(true)}>
                  展开其余 {singleLoose.length - LOOSE_CAP} {unit}{label}
                </button>
              )}
            </>
          )}
        </>
      )}

      {searchMore && <button type="button" class="stn-btn stn-btn-small stm-load-more-btn"
        onClick={() => setPage({ query: q, limit: limit + 40 })}>加载更多（{limit} / {names.length}）</button>}
      {!names.length && (
        <div class="stm-lib-empty-inline">
          {q ? `没有匹配「${query}」的${label}` : `暂无${label}`}
        </div>
      )}
    </div>
  );

  const filterBar = filters && (
    <div data-stn-part="segments" class="stm-filter-chips" role="tablist">
      {filters.map((f, i) => (
        <button
          key={f.label}
          type="button"
          role="tab"
          aria-selected={fi === i}
          class={`stm-chip-btn ${fi === i ? 'is-active' : ''}`}
          onClick={() => setFi(i)}
        >
          {f.label} <span>{allNames.filter(f.test).length}</span>
        </button>
      ))}
    </div>
  );

  // 满宽整理模式：不套外层灰框/圆角卡，直接满宽铺开
  if (managing) {
    return (
      <div class="stm-org-fullbleed" data-theme-organize={themeSelection ? 'true' : undefined} data-export-only={exportOnly || undefined}>
        <div class="stm-org-topbar">
          <span class="stm-org-stat">{exportOnly && '导出主题 · '}已选 <b>{picked.length}</b> {unit}</span>
          <div class="stm-org-top-acts">
            {!exportOnly && <button data-stn-intent="create" type="button" class="stn-btn stn-btn-small" onClick={() => void createEmptyFolder(false)}>+ 新建分组</button>}
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={exporting} onClick={doneOrganize}>完成</button>
          </div>
        </div>
        {allNames.length > 5 && (
          <div class="stm-org-search-bar">
            <ImeSearchInput
              value={query}
              onSearch={setQuery}
              placeholder={searchPlaceholder ?? `搜索 ${allNames.length} ${unit}${label}…`}
            />
          </div>
        )}
        {filterBar && <div class="stm-org-filters">{filterBar}</div>}
        {listContent}
        <div data-stn-part="action-dock" class="stm-org-bottombar" data-preview-selection={(!exportOnly && !!onPreviewSelected) || undefined} role="toolbar" aria-label={`批量整理${label}`}>
          {!exportOnly && onPreviewSelected && (
            <button type="button" class="stn-btn stn-btn-small stm-org-preview" disabled={!picked.length || busy || exporting}
              onClick={() => onPreviewSelected(picked)}>
              生成预览图{picked.length ? `（${picked.length} 套）` : ''}
            </button>
          )}
          <button type="button" class="stn-btn stn-btn-small" disabled={exporting || !names.length} onClick={() => setPicked(allPicked ? [] : names)}>
            {allPicked ? '取消全选' : '全选'}
          </button>
          {!exportOnly && <button data-stn-intent="move" type="button" class="stn-btn stn-btn-small" disabled={!picked.length || exporting} onClick={() => setMoveSheetOpen(true)}>
            移入分组
          </button>}
          {onExportSelected && <button data-stn-intent="export" type="button" class="stn-btn stn-btn-small stn-btn-primary stm-org-export"
            disabled={!picked.length || busy || exporting} onClick={() => void exportPicked()}>
            {exporting ? '导出中…' : '导出'}
          </button>}
          {!exportOnly && <button data-stn-intent="delete" type="button" class="stn-btn stn-btn-small stn-btn-danger" disabled={!deletable.length || busy || exporting} onClick={() => void deletePicked()}>
            {busy ? '删除中…' : `删除(${deletable.length})`}
          </button>}
          {!onExportSelected && <button type="button" class="stn-btn stn-btn-small stn-btn-primary stm-org-done-push" onClick={doneOrganize}>
            完成
          </button>}
        </div>

        <BottomSheetDrawer open={moveSheetOpen} title={`将 ${picked.length} ${unit}${label}移入分组`} onClose={() => setMoveSheetOpen(false)}>
          <div class="stm-move-sheet-list">
            <button data-stn-intent="create" data-stn-part="menu-item" type="button" class="stm-move-sheet-row is-accent" onClick={() => void createEmptyFolder(true)}>
              <span>+ 新建分组并移入</span>
            </button>
            <button type="button" data-stn-part="option" class="stm-move-sheet-row" onClick={() => movePickedTo('')}>
              <span>移至未分组</span>
            </button>
            <MoveDestinations folders={allManualFolderNames} move={movePickedTo} />
          </div>
        </BottomSheetDrawer>
      </div>
    );
  }

  return (
    <section data-stn-part="card" class="stm-flat-card stm-lib-card">
      <div class="stm-lib-card-head">
        <div class="stm-lib-card-title-wrap">
          <h3 class="stm-lib-card-title">{title}</h3>
          <span class="stm-lib-card-count">{allNames.length} {unit}</span>
        </div>
        <div data-stn-part="tools" class="stm-lib-card-acts">
          <button data-stn-intent="import" type="button" class="stn-btn stn-btn-small" onClick={() => void openImport()}>
            ↑ 导入
          </button>
          <button data-stn-intent="organize" type="button" class="stn-btn stn-btn-small" onClick={org.start}>
            整理
          </button>
          {(showOverflowMenu || (extraOverflowItems && extraOverflowItems.length > 0)) && (
            <div ref={overflowRef} class="stm-overflow-wrap">
              <button data-stn-part="icon"
                type="button"
                class="stm-icon-32 stm-overflow-btn"
                aria-label="更多"
                aria-expanded={overflowOpen}
                onClick={() => setOverflowOpen((v) => !v)}
              >
                {DOTS_SVG}
                {suggestions.length > 0 && <i class="stm-dot-badge" aria-hidden="true" />}
              </button>
              {overflowOpen && (
                <div data-stn-part="menu" class="stm-overflow-menu" role="menu">
                  {showOverflowMenu && (
                    <button data-stn-part="menu-item"
                      type="button"
                      role="menuitem"
                      class="stm-overflow-item"
                      onClick={() => {
                        setOverflowOpen(false);
                        setSuggestSheetOpen(true);
                      }}
                    >
                      <span>智能系列归类建议{suggestions.length > 0 ? ` (${suggestions.length})` : ''}</span>
                    </button>
                  )}
                  <button data-stn-intent="create" data-stn-part="menu-item"
                    type="button"
                    role="menuitem"
                    class="stm-overflow-item"
                    onClick={() => {
                      setOverflowOpen(false);
                      void createEmptyFolder(false);
                    }}
                  >
                    <span>+ 新建分组</span>
                  </button>
                  {extraOverflowItems?.map((it) => (
                    <button data-stn-part="menu-item" data-stn-intent={it.intent} data-stn-action={it.danger ? 'danger' : undefined}
                      key={it.key}
                      type="button"
                      role="menuitem"
                      disabled={it.disabled}
                      class={`stm-overflow-item ${it.danger ? 'is-danger' : ''}`}
                      onClick={() => {
                        setOverflowOpen(false);
                        it.onClick();
                      }}
                    >
                      <span>{it.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {kind === 'theme' && allNames.length > 0 ? (
        <div ref={themeRow} class="stm-theme-search-row">
          <ImeSearchInput value={query} onSearch={setQuery} placeholder="搜索主题名或作者…" />
          <ThemeOrderMenu order={themeOrder} choose={chooseThemeOrder} unknown={allNames.length - (themeTimes?.size ?? 0)} />
        </div>
      ) : allNames.length > 3 && (
        <ImeSearchInput
          value={query}
          onSearch={setQuery}
          placeholder={searchPlaceholder ?? `搜索 ${allNames.length} 个${label}名称或备注…`}
        />
      )}
      {filterBar}
      {listContent}

      <BottomSheetDrawer open={suggestSheetOpen} title="智能系列归类建议" onClose={() => setSuggestSheetOpen(false)}>
        {suggestions.length === 0 ? (
          <div class="stm-lib-empty-inline">当前没有新的同名系列归类建议。</div>
        ) : (
          <div class="stm-suggest-wrap">
            <div class="stm-suggest-batch-bar">
              <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={applyAllSuggestions}>
                一键全部归入 ({suggestions.length} 组)
              </button>
              <button type="button" class="stn-btn stn-btn-small" onClick={dismissAllSuggestions}>
                全部忽略
              </button>
            </div>
            <div class="stm-suggest-list">
              {suggestions.map((g) => (
                <div key={g.series} class="stm-suggest-row">
                  <div class="stm-suggest-info">
                    <strong>{g.series}</strong>
                    <small>{g.names.length} 个{label}包含此系列前缀</small>
                  </div>
                  <div class="stm-suggest-acts">
                    <button type="button" class="stn-btn stn-btn-small" onClick={() => dismissSuggestion(g.series)}>忽略</button>
                    <button
                      type="button"
                      class="stn-btn stn-btn-small stn-btn-primary"
                      onClick={() => {
                        setSeries(kind, g.names, g.series);
                        toast('success', `已归入「${g.series}」分组`);
                      }}
                    >
                      归入分组
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </BottomSheetDrawer>
    </section>
  );
}

// ------------------------------------ FullScreenCharacterPicker ---

export function FullScreenCharacterPicker({
  open,
  title = '分配角色卡',
  boundAvatars,
  fixedReason,
  badgeFor,
  onToggle,
  onClose,
}: {
  open: boolean;
  title?: string;
  boundAvatars: Set<string>;
  fixedReason?: (avatar: string) => string | null;
  badgeFor?: (avatar: string) => string | null;
  onToggle: (card: { avatar: string; name: string }, nextBound: boolean) => Promise<void> | void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'bound' | 'unbound'>('all');
  const [busyAvatar, setBusyAvatar] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setFilter('all');
    }
  }, [open]);

  const chars = useMemo(() => (open ? allCharacters() : []), [open, archiveVersion.value]);
  const q = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return chars.filter((c) => {
      const isBound = boundAvatars.has(c.avatar);
      if (filter === 'bound' && !isBound) return false;
      if (filter === 'unbound' && isBound) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.avatar.toLowerCase().includes(q);
    });
  }, [chars, boundAvatars, filter, q]);

  const boundCount = useMemo(() => chars.filter((c) => boundAvatars.has(c.avatar)).length, [chars, boundAvatars]);

  return (
    <FullScreenPicker
      open={open}
      title={title}
      onClose={onClose}
      rightAction={<span data-stn-part="badge" class="stm-fsp-badge">已绑 {boundCount}</span>}
      subHeader={
        <div class="stm-fsp-tools">
          <ImeSearchInput value={query} onSearch={setQuery} placeholder={`搜索 ${chars.length} 张角色卡…`} />
          <div class="stm-filter-chips">
            <button type="button" class={`stm-chip-btn ${filter === 'all' ? 'is-active' : ''}`} onClick={() => setFilter('all')}>
              全部 <span>{chars.length}</span>
            </button>
            <button type="button" class={`stm-chip-btn ${filter === 'bound' ? 'is-active' : ''}`} onClick={() => setFilter('bound')}>
              已绑定 <span>{boundCount}</span>
            </button>
            <button type="button" class={`stm-chip-btn ${filter === 'unbound' ? 'is-active' : ''}`} onClick={() => setFilter('unbound')}>
              未绑定 <span>{Math.max(0, chars.length - boundCount)}</span>
            </button>
          </div>
        </div>
      }
      footer={
        <button type="button" class="stn-btn stn-btn-primary stm-fsp-done-btn" onClick={onClose}>
          完成
        </button>
      }
    >
      {filtered.length === 0 ? (
        <div class="stm-lib-empty-inline">{q ? `没有匹配「${query}」的角色卡` : '暂无角色卡'}</div>
      ) : (
        <div class="stm-char-grid">
          {filtered.map((c) => {
            const isBound = boundAvatars.has(c.avatar);
            const fixed = fixedReason?.(c.avatar) ?? null;
            const extraBadge = badgeFor?.(c.avatar) ?? null;
            const disabled = busyAvatar === c.avatar || (isBound && Boolean(fixed));
            return (
              <button
                key={c.avatar}
                type="button"
                disabled={disabled}
                data-stn-part="artwork" class={`stm-char-card ${isBound ? 'is-bound' : ''} ${fixed ? 'is-fixed' : ''}`}
                onClick={async () => {
                  if (isBound && fixed) return;
                  setBusyAvatar(c.avatar);
                  try {
                    await onToggle({ avatar: c.avatar, name: c.name }, !isBound);
                  } finally {
                    setBusyAvatar(null);
                  }
                }}
              >
                <img class="stm-char-card-img" src={thumbnailUrl(c.avatar)} alt="" loading="lazy" />
                <div class="stm-char-card-body">
                  <span class="stm-char-card-name">{c.name}</span>
                  {fixed ? (
                    <span class="stm-char-card-meta is-fixed">主绑（档案管理）</span>
                  ) : isBound ? (
                    <span class="stm-char-card-meta is-bound">✓ 已绑定</span>
                  ) : extraBadge ? (
                    <span class="stm-char-card-meta">{extraBadge}</span>
                  ) : (
                    <span class="stm-char-card-meta">点击绑定</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </FullScreenPicker>
  );
}

// ---------------------------------- FullScreenGlobalWorldPicker ---

export function FullScreenGlobalWorldPicker({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  void archiveVersion.value;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'on' | 'chat'>('all');
  const [busyBook, setBusyBook] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setFilter('all');
    }
  }, [open]);

  // 宿主按原数组下标读取 #world_info 选项，界面只能排序副本。
  const allBooks = useMemo(() => (open ? [...worldNames()].sort(zhCompare) : []), [open, archiveVersion.value]);
  const globalList = trueGlobalWorlds();
  const globalSet = new Set(globalList);
  const globalListKey = globalList.join('\0');
  const scopes = currentBookScopes();
  const scopesKey = `${[...scopes.character].join('\0')}|${[...scopes.chat].join('\0')}`;
  const q = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return allBooks.filter((w) => {
      if (filter === 'on' && !globalSet.has(w)) return false;
      if (filter === 'chat' && !scopes.character.has(w) && !scopes.chat.has(w)) return false;
      if (!q) return true;
      return w.toLowerCase().includes(q);
    });
  }, [allBooks, filter, q, globalListKey, scopesKey]);

  return (
    <FullScreenPicker
      open={open}
      title="添加全局世界书"
      onClose={onClose}
      rightAction={<span data-stn-part="badge" class="stm-fsp-badge">全局 {globalSet.size}</span>}
      subHeader={
        <div class="stm-fsp-tools">
          <ImeSearchInput value={query} onSearch={setQuery} placeholder={`搜索 ${allBooks.length} 本世界书…`} />
          <div class="stm-filter-chips">
            <button type="button" class={`stm-chip-btn ${filter === 'all' ? 'is-active' : ''}`} onClick={() => setFilter('all')}>
              全部 <span>{allBooks.length}</span>
            </button>
            <button type="button" class={`stm-chip-btn ${filter === 'on' ? 'is-active' : ''}`} onClick={() => setFilter('on')}>
              已全局 <span>{globalSet.size}</span>
            </button>
            <button type="button" class={`stm-chip-btn ${filter === 'chat' ? 'is-active' : ''}`} onClick={() => setFilter('chat')}>
              当前卡关联
            </button>
          </div>
        </div>
      }
      footer={
        <button type="button" class="stn-btn stn-btn-primary stm-fsp-done-btn" onClick={onClose}>
          完成
        </button>
      }
    >
      {filtered.length === 0 ? (
        <div class="stm-lib-empty-inline">{q ? `没有匹配「${query}」的世界书` : '暂无世界书'}</div>
      ) : (
        <div class="stm-gw-pick-list">
          {filtered.map((w) => {
            const on = globalSet.has(w);
            const curCard = scopes.character.has(w);
            return (
              <button
                key={w}
                type="button"
                disabled={busyBook === w}
                class={`stm-gw-pick-row ${on ? 'is-on' : ''}`}
                onClick={async () => {
                  setBusyBook(w);
                  try {
                    await setGlobal(`w:${w}`, !on);
                    refreshEnv();
                  } finally {
                    setBusyBook(null);
                  }
                }}
              >
                <span class="stm-gw-pick-main">
                  <span class="stm-gw-pick-name">{w}</span>
                  {curCard && <small>已关联当前角色卡</small>}
                </span>
                <span class={`stm-gw-pick-pill ${on ? 'is-on' : ''}`}>{on ? '✓ 全局开启' : '+ 添加'}</span>
              </button>
            );
          })}
        </div>
      )}
    </FullScreenPicker>
  );
}

// ---------------------------------- FullScreenPresetModelPicker ---

interface EndpointOption {
  id: string;
  name: string;
  source: string;
  sourceLabel: string;
  url?: string;
  apiKey?: string;
  defaultModel?: string;
  isVault: boolean;
}

export function FullScreenPresetModelPicker({
  open,
  value,
  onPick,
  onClose,
}: {
  open: boolean;
  value: ModelChoice | null;
  onPick: (choice: ModelChoice | null) => Promise<void> | void;
  onClose: () => void;
}) {
  const vault = apiVaultEntries.value;
  const cur = currentModel();

  const [endpointQuery, setEndpointQuery] = useState('');
  const [modelQuery, setModelQuery] = useState('');
  const [manualModel, setManualModel] = useState(value?.model ?? '');
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>('');
  const [mobileStep, setMobileStep] = useState<'models' | 'endpoints'>('models');
  const [fetchingId, setFetchingId] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 900px)').matches : false,
  );

  useEffect(() => {
    if (!open) return;
    if (!apiVaultLoaded.value) void ensureApiVaultLoaded();
    const mq = window.matchMedia('(min-width: 900px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [open]);

  const endpoints = useMemo<EndpointOption[]>(() => {
    const out: EndpointOption[] = [];
    for (const v of vault) {
      out.push({
        id: `vault:${v.id}`,
        name: v.name || v.url || SOURCE_LABEL[v.source] || v.source,
        source: v.source,
        sourceLabel: SOURCE_LABEL[v.source] ?? v.source,
        url: v.url,
        apiKey: v.apiKey,
        defaultModel: v.model,
        isVault: true,
      });
    }
    const vaultSources = new Set(vault.map((v) => v.source));
    for (const [src, lbl] of Object.entries(SOURCE_LABEL)) {
      if (vaultSources.has(src) && src === 'custom') continue;
      out.push({
        id: `src:${src}`,
        name: lbl,
        source: src,
        sourceLabel: lbl,
        isVault: false,
      });
    }
    return out;
  }, [vault]);

  useEffect(() => {
    if (!open) return;
    setManualModel(value?.model ?? '');
    setMobileStep('models');
    const targetSrc = value?.source || cur?.source || endpoints[0]?.source || 'custom';
    const matched =
      endpoints.find((ep) => ep.source === targetSrc && value?.model && ep.defaultModel === value.model) ||
      endpoints.find((ep) => ep.source === targetSrc) ||
      endpoints[0];
    if (matched) setSelectedEndpointId(matched.id);
  }, [open, value?.source, value?.model, endpoints.length]);

  const activeEndpoint = endpoints.find((ep) => ep.id === selectedEndpointId) ?? endpoints[0];

  const modelEntry = open && activeEndpoint?.isVault ? findApiVaultEntry(activeEndpoint.id.slice('vault:'.length)) : undefined;
  const fetchedModels = modelEntry && apiModelHistory(modelEntry).ids;
  const filteredEndpoints = useMemo(() => {
    const q = endpointQuery.trim().toLowerCase();
    if (!q) return endpoints;
    return endpoints.filter(
      (ep) =>
        ep.name.toLowerCase().includes(q) ||
        ep.sourceLabel.toLowerCase().includes(q) ||
        (ep.defaultModel ?? '').toLowerCase().includes(q),
    );
  }, [endpoints, endpointQuery]);

  const modelsForActive = useMemo(() => {
    if (!activeEndpoint) return [];
    const seen = new Set<string>();
    const list: { id: string; label: string; tag?: string }[] = [];
    const push = (id: string, lbl?: string, tag?: string) => {
      const clean = id.trim();
      if (!clean || seen.has(clean)) return;
      seen.add(clean);
      list.push({ id: clean, label: lbl?.trim() || clean, tag });
    };
    if (value && value.source === activeEndpoint.source && value.model) {
      push(value.model, value.model, '当前指定');
    }
    if (activeEndpoint.defaultModel) {
      push(activeEndpoint.defaultModel, activeEndpoint.defaultModel, '配置默认');
    }
    for (const m of fetchedModels ?? []) push(m, m);
    for (const m of stModelList(activeEndpoint.source)) push(m.id, m.label);
    return list;
  }, [activeEndpoint, value, fetchedModels]);

  const filteredModels = useMemo(() => {
    const q = modelQuery.trim().toLowerCase();
    if (!q) return modelsForActive;
    return modelsForActive.filter((m) => m.id.toLowerCase().includes(q) || m.label.toLowerCase().includes(q));
  }, [modelsForActive, modelQuery]);

  const pullRemoteModels = async () => {
    if (!activeEndpoint?.url || fetchingId || !modelEntry) return;
    setFetchingId(activeEndpoint.id);
    try {
      const history = apiModelHistory(modelEntry);
      const list = await probeChatConfiguration(modelEntry, 'models');
      history.remember(list);
      toast('success', `已拉取 ${list.length} 个模型`);
    } catch (e) {
      toast('error', `拉取模型列表失败：${(e as Error).message}`);
    } finally {
      setFetchingId(null);
    }
  };

  const renderEndpointList = (onPicked?: () => void) => (
    <div class="stm-mp-ep-col">
      <ImeSearchInput value={endpointQuery} onSearch={setEndpointQuery} placeholder={`搜索 ${endpoints.length} 个接入点…`} />
      <div class="stm-mp-ep-list">
        {filteredEndpoints.map((ep) => {
          const active = ep.id === activeEndpoint?.id;
          return (
            <button
              key={ep.id}
              type="button"
              class={`stm-mp-ep-row ${active ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedEndpointId(ep.id);
                setModelQuery('');
                onPicked?.();
              }}
            >
              <span class="stm-mp-ep-name">{ep.name}</span>
              <span class="stm-mp-ep-sub">
                <span>{ep.sourceLabel}</span>
                {ep.defaultModel && <span>· {ep.defaultModel}</span>}
              </span>
            </button>
          );
        })}
        {filteredEndpoints.length === 0 && <div class="stm-lib-empty-inline">没有匹配的接入点</div>}
      </div>
    </div>
  );

  const renderModelPane = () => (
    <div class="stm-mp-model-col">
      {!isDesktop && activeEndpoint && (
        <div class="stm-mp-mobile-ep-bar">
          <div class="stm-mp-mobile-ep-info">
            <span class="stm-mp-ep-tag">{activeEndpoint.sourceLabel}</span>
            <strong>{activeEndpoint.name}</strong>
          </div>
          <button type="button" class="stn-btn stn-btn-small" onClick={() => setMobileStep('endpoints')}>
            切换接入点 ▾
          </button>
        </div>
      )}
      <div class="stm-mp-model-tools">
        <ImeSearchInput value={modelQuery} onSearch={setModelQuery} placeholder="搜索模型名称或 ID…" />
        {activeEndpoint?.url && (
          <button data-stn-intent="refresh"
            type="button"
            class="stn-btn stn-btn-small"
            disabled={fetchingId === activeEndpoint.id}
            onClick={() => void pullRemoteModels()}
          >
            {fetchingId === activeEndpoint.id ? '拉取中…' : '刷新模型'}
          </button>
        )}
      </div>
      <div class="stm-mp-model-grid">
        {filteredModels.map((m) => {
          const isSelected = Boolean(value && activeEndpoint && value.source === activeEndpoint.source && value.model === m.id);
          return (
            <button
              key={m.id}
              type="button"
              data-stn-frame="card" class={`stm-mp-model-card ${isSelected ? 'is-selected' : ''}`}
              onClick={async () => {
                if (!activeEndpoint) return;
                await onPick({ source: activeEndpoint.source, model: m.id });
                onClose();
              }}
            >
              <span class="stm-mp-model-id">{m.label}</span>
              {m.tag && <span class="stm-mp-model-tag">{m.tag}</span>}
            </button>
          );
        })}
        {filteredModels.length === 0 && (
          <div class="stm-lib-empty-inline">
            {activeEndpoint?.url ? '列表为空，可点「刷新模型」拉取或在下方手填模型 ID。' : '当前来源暂无缓存模型，可在下方直接手填模型 ID。'}
          </div>
        )}
      </div>
      <div class="stm-mp-manual">
        <input
          type="text"
          class="text_pole stn-input"
          placeholder="或直接手填模型 ID，例如 gemini-2.5-pro"
          value={manualModel}
          onInput={(e) => setManualModel((e.currentTarget as HTMLInputElement).value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && manualModel.trim() && activeEndpoint) {
              void Promise.resolve(onPick({ source: activeEndpoint.source, model: manualModel.trim() })).then(onClose);
            }
          }}
        />
        <button
          type="button"
          class="stn-btn stn-btn-small stn-btn-primary"
          disabled={!manualModel.trim() || !activeEndpoint}
          onClick={async () => {
            if (!manualModel.trim() || !activeEndpoint) return;
            await onPick({ source: activeEndpoint.source, model: manualModel.trim() });
            onClose();
          }}
        >
          使用此模型
        </button>
      </div>
    </div>
  );

  const showingMobileEndpoints = !isDesktop && mobileStep === 'endpoints';

  return (
    <FullScreenPicker
      open={open}
      title={showingMobileEndpoints ? '切换接入点' : '选择专用模型'}
      onClose={() => {
        if (showingMobileEndpoints) setMobileStep('models');
        else onClose();
      }}
      rightAction={
        !showingMobileEndpoints && value ? (
          <button
            type="button"
            class="stn-btn stn-btn-small"
            onClick={async () => {
              await onPick(null);
              onClose();
            }}
          >
            不指定
          </button>
        ) : undefined
      }
    >
      {isDesktop ? (
        <div class="stm-mp-desktop-split">
          {renderEndpointList()}
          {renderModelPane()}
        </div>
      ) : showingMobileEndpoints ? (
        renderEndpointList(() => setMobileStep('models'))
      ) : (
        renderModelPane()
      )}
    </FullScreenPicker>
  );
}

// ------------------------- ChatBackgroundSection + FullScreenBgGallery ---

interface BgThumbItem {
  key: string;
  file: string;
  name: string;
  thumb: string;
  category: 'upload' | 'system';
}

function resolveSysBgThumb(file: string): string {
  const c = ctx();
  return c.getThumbnailUrl?.('bg', file) ?? `backgrounds/${encodeURIComponent(file)}`;
}

export function ChatBackgroundSection() {
  void bgTick.value;
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!bgFiles.value.length) void loadBgFiles();
  }, []);

  const cur = currentChatBg();
  const locked = lockedFile();
  const uploads = chatUploads();
  const sysFiles = bgFiles.value;
  const char = currentCharacter();

  const allItems = useMemo<BgThumbItem[]>(() => {
    const out: BgThumbItem[] = [];
    for (const p of uploads) {
      const base = p.split('/').pop() ?? p;
      out.push({ key: `u:${p}`, file: p, name: base.replace(/\.[^.]+$/, ''), thumb: p, category: 'upload' });
    }
    for (const f of sysFiles) {
      out.push({ key: `s:${f}`, file: f, name: f.replace(/\.[^.]+$/, ''), thumb: resolveSysBgThumb(f), category: 'system' });
    }
    return out;
  }, [uploads, sysFiles]);

  const quickItems = allItems.slice(0, 6);

  const onUploadFile = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const f = input.files?.[0];
    input.value = '';
    if (!f) return;
    setUploading(true);
    try {
      await uploadChatBg(f);
      toast('success', '已上传并应用为当前聊天背景');
    } catch (err) {
      toast('error', `上传背景失败：${(err as Error).message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div class="stm-bg-section-wrap stm-studio-stack">
      <AppearanceFold id="chatBackground" className="stm-flat-card" title="聊天背景图" summary={allItems.length + ' 张'}
        actions={allItems.length > 0 && (
          <button type="button" class="stm-text-btn" onClick={() => setGalleryOpen(true)}>
            全部 {allItems.length} 张 ›
          </button>
        )}>
        <div class="stm-bg-hero">
          <div class="stm-bg-hero-thumb">
            {cur.thumb ? (
              <img src={cur.thumb} alt="" loading="lazy" />
            ) : (
              <span class="stm-bg-hero-empty">无图</span>
            )}
          </div>
          <div class="stm-bg-hero-info">
            <div class="stm-bg-hero-name">{cur.name || '跟随酒馆默认背景'}</div>
            <div class="stm-bg-hero-sub">{cur.locked ? '已锁定到当前聊天' : '全局背景'}</div>
            <div class="stm-bg-hero-acts">
              <button data-stn-intent="upload" type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={uploading} onClick={() => fileRef.current?.click()}>
                {uploading ? '上传中…' : '上传新图'}
              </button>
              {char?.avatar && (
                <button
                  type="button"
                  class={`stn-btn stn-btn-small ${locked === AVATAR_BG ? 'is-accent-soft' : ''}`}
                  onClick={() => void setChatBg(AVATAR_BG)}
                >
                  跟随立绘
                </button>
              )}
              {cur.locked && (
                <button type="button" class="stn-btn stn-btn-small" onClick={() => void setChatBg(null)}>
                  清除锁定
                </button>
              )}
            </div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => void onUploadFile(e)} />
        </div>

        {quickItems.length > 0 && (
          <div class="stm-bg-quick-grid">
            {quickItems.map((it) => {
              const active = locked === it.file || cur.path.endsWith(`/${it.file}`) || cur.path === it.file;
              return (
                <button
                  key={it.key}
                  type="button"
                  class={`stm-bg-tile ${active ? 'is-active' : ''}`}
                  title={it.name}
                  onClick={() => void setChatBg(it.file)}
                >
                  <img src={it.thumb} alt={it.name} loading="lazy" />
                  <span class="stm-bg-tile-name">{it.name}</span>
                  {active && <span class="stm-bg-tile-check" aria-label="当前使用">✓</span>}
                </button>
              );
            })}
          </div>
        )}

      </AppearanceFold>
      <AppearanceFold id="shade" className="stm-flat-card" title="背景遮罩">
        <BgShadeRow />
      </AppearanceFold>

      <FullScreenBgGallery
        open={galleryOpen}
        items={allItems}
        activeFile={locked}
        activePath={cur.path}
        uploading={uploading}
        onUpload={() => fileRef.current?.click()}
        onPick={async (file) => {
          await setChatBg(file);
        }}
        onClose={() => setGalleryOpen(false)}
      />
    </div>
  );
}

function FullScreenBgGallery({
  open,
  items,
  activeFile,
  activePath,
  uploading,
  onUpload,
  onPick,
  onClose,
}: {
  open: boolean;
  items: BgThumbItem[];
  activeFile: string;
  activePath: string;
  uploading: boolean;
  onUpload: () => void;
  onPick: (file: string) => Promise<void>;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'all' | 'upload' | 'system'>('all');
  const [batchSize, setBatchSize] = useState(30);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setCat('all');
      setBatchSize(30);
    }
  }, [open]);

  const uploadCount = useMemo(() => items.filter((x) => x.category === 'upload').length, [items]);
  const sysCount = items.length - uploadCount;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (cat !== 'all' && it.category !== cat) return false;
      if (!q) return true;
      return it.name.toLowerCase().includes(q) || it.file.toLowerCase().includes(q);
    });
  }, [items, cat, query]);

  const visible = filtered.slice(0, batchSize);

  return (
    <FullScreenPicker
      open={open}
      title="选择聊天背景"
      onClose={onClose}
      rightAction={
        <button data-stn-intent="upload" type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={uploading} onClick={onUpload}>
          {uploading ? '上传中…' : '+ 上传'}
        </button>
      }
      subHeader={
        <div class="stm-fsp-tools">
          <ImeSearchInput value={query} onSearch={(v) => { setQuery(v); setBatchSize(30); }} placeholder={`搜索 ${items.length} 张背景图…`} />
          <div class="stm-filter-chips">
            <button type="button" class={`stm-chip-btn ${cat === 'all' ? 'is-active' : ''}`} onClick={() => { setCat('all'); setBatchSize(30); }}>
              全部 <span>{items.length}</span>
            </button>
            <button type="button" class={`stm-chip-btn ${cat === 'upload' ? 'is-active' : ''}`} onClick={() => { setCat('upload'); setBatchSize(30); }}>
              本聊上传 <span>{uploadCount}</span>
            </button>
            <button type="button" class={`stm-chip-btn ${cat === 'system' ? 'is-active' : ''}`} onClick={() => { setCat('system'); setBatchSize(30); }}>
              系统图库 <span>{sysCount}</span>
            </button>
          </div>
        </div>
      }
    >
      {visible.length === 0 ? (
        <div class="stm-lib-empty-inline">{query ? `没有匹配「${query}」的背景图` : '暂无背景图'}</div>
      ) : (
        <>
          <div class="stm-bg-gallery-grid">
            {visible.map((it) => {
              const active = activeFile === it.file || activePath.endsWith(`/${it.file}`) || activePath === it.file;
              return (
                <button
                  key={it.key}
                  type="button"
                  class={`stm-bg-tile ${active ? 'is-active' : ''}`}
                  title={it.name}
                  onClick={async () => {
                    await onPick(it.file);
                    onClose();
                  }}
                >
                  <img src={it.thumb} alt={it.name} loading="lazy" />
                  <span class="stm-bg-tile-name">{it.name}</span>
                  {active && <span class="stm-bg-tile-check" aria-label="当前使用">✓</span>}
                </button>
              );
            })}
          </div>
          {filtered.length > visible.length && (
            <button
              type="button"
              class="stn-btn stn-btn-small stm-load-more-btn"
              onClick={() => setBatchSize((n) => n + 30)}
            >
              加载更多（剩余 {filtered.length - visible.length} 张）
            </button>
          )}
        </>
      )}
    </FullScreenPicker>
  );
}
