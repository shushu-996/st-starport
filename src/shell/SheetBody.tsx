import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  filterModulesByQuery,
  getRecentModules,
  recordRecentModule,
  type ModuleSearchEntry,
} from '../core/recentModules';
import {
  GLOBAL_TAB_SEARCH_META,
  GlobalTabs,
  GlobalToolbox,
  GridFourIcon,
  isGlobalTabPinned,
} from '../ui/pages/GlobalToolbox';
import { TitleBar } from '../ui/TitleBar';
import { ThemeUndoHeaderSlot } from '../ui/themeUndoNotice';
import { closeSheet, GLOBAL_TAB_ICONS, GLOBAL_TAB_LABELS, globalTab, setGlobalTab, type GlobalTab } from '../ui/views';

function SearchGlassIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function HighlightText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const lower = text.toLowerCase();
  const idx = lower.indexOf(q.toLowerCase());
  if (idx < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark class="stm-navb-mark">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
}

function ModuleQuickSearchDropdown({
  anchorEl,
  query,
  cur,
  onPick,
  onClose,
}: {
  anchorEl: HTMLElement | null;
  query: string;
  cur: GlobalTab;
  onPick: (id: GlobalTab) => void;
  onClose: () => void;
}) {
  const [box, setBox] = useState<{ top: number; left: number; width: number } | null>(null);

  useEffect(() => {
    const measure = () => {
      const rect = anchorEl?.getBoundingClientRect();
      const vw = window.innerWidth || 390;
      if (!rect) {
        setBox({ top: 46, left: 0, width: vw });
        return;
      }
      setBox({
        top: Math.round(rect.bottom),
        left: Math.round(rect.left),
        width: Math.round(rect.width),
      });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [anchorEl]);

  const byId = useMemo(() => {
    const map = new Map<GlobalTab, ModuleSearchEntry>();
    for (const item of GLOBAL_TAB_SEARCH_META) map.set(item.id, item);
    return map;
  }, []);

  const trimmed = query.trim();
  const items = useMemo<ModuleSearchEntry[]>(() => {
    if (!trimmed) {
      const recentIds = getRecentModules(GLOBAL_TAB_SEARCH_META.map((x) => x.id), 6);
      return recentIds.map((id) => byId.get(id)).filter((x): x is ModuleSearchEntry => Boolean(x));
    }
    return filterModulesByQuery(GLOBAL_TAB_SEARCH_META, trimmed);
  }, [trimmed, byId]);

  if (typeof document === 'undefined' || !box) return null;

  return createPortal(
    <div
      class="stn-scope stm-navb-search-layer"
      style={{ top: `${box.top}px` }}
      onClick={onClose}
    >
      <div
        class="stm-navb-search-drop"
        role="listbox"
        aria-label={trimmed ? '模块搜索结果' : '最近使用模块'}
        style={{ left: `${box.left}px`, width: `${box.width}px`, maxHeight: `calc(100dvh - ${box.top + 14}px)` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div class="stm-navb-search-sec">
          {trimmed ? `匹配模块 (${items.length})` : '最近使用'}
        </div>
        {items.length > 0 ? (
          <div class="stm-navb-search-list">
            {items.map((item) => {
              const active = item.id === cur;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  class={`stm-navb-search-item ${active ? 'is-active' : ''}`}
                  onClick={() => onPick(item.id)}
                >
                  <span class="stm-navb-search-ico">
                    <i class={`fa-solid ${GLOBAL_TAB_ICONS[item.id]} fa-fw`} aria-hidden="true" />
                  </span>
                  <span class="stm-navb-search-text">
                    <span class="stm-navb-search-row">
                      <b><HighlightText text={item.label} query={trimmed} /></b>
                      <span class="stm-navb-search-grp">{item.group}</span>
                    </span>
                    <small><HighlightText text={item.desc} query={trimmed} /></small>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div class="stm-navb-search-empty">没有找到匹配「{trimmed}」的模块</div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default function SheetBody({
  title,
  icon = 'fa-globe',
  phone,
  standalone = false,
}: {
  title: ComponentChildren;
  icon?: string;
  phone: boolean;
  standalone?: boolean;
}) {
  const cur = globalTab.value;
  const mobileHub = phone && !standalone;
  const [searchOpen, setSearchOpen] = useState(false);
  const [draftQuery, setDraftQuery] = useState('');
  const [query, setQuery] = useState('');
  const [allDrawerOpen, setAllDrawerOpen] = useState(false);
  const composingRef = useRef(false);
  const headerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const closeSearch = () => {
    setSearchOpen(false);
    setDraftQuery('');
    setQuery('');
    composingRef.current = false;
  };

  useEffect(() => {
    if (!mobileHub) {
      closeSearch();
      setAllDrawerOpen(false);
    }
  }, [mobileHub]);

  useEffect(() => {
    if (!searchOpen) return;
    requestAnimationFrame(() => inputRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeSearch();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [searchOpen]);

  const unpinnedActive = mobileHub && !isGlobalTabPinned(cur);

  return (
    <>
      <div ref={headerRef} class="stm-navb-head-wrap">
        {mobileHub && searchOpen ? (
          <header class="stn-titlebar stn-sheet-bar stm-navb-bar is-searching">
            <div class="stm-navb-search-pill">
              <SearchGlassIcon />
              <input
                ref={inputRef}
                type="text"
                class="stm-lib-search"
                placeholder="搜模块、功能…"
                aria-label="搜索星航台模块或功能"
                autocomplete="off"
                value={draftQuery}
                onCompositionStart={() => {
                  composingRef.current = true;
                }}
                onCompositionEnd={(e) => {
                  composingRef.current = false;
                  const v = (e.currentTarget as HTMLInputElement).value;
                  setDraftQuery(v);
                  setQuery(v);
                }}
                onInput={(e) => {
                  const v = (e.currentTarget as HTMLInputElement).value;
                  const isComp = Boolean((e as unknown as { isComposing?: boolean }).isComposing) || composingRef.current;
                  setDraftQuery(v);
                  if (!isComp) setQuery(v);
                }}
              />
              {draftQuery && (
                <button
                  type="button"
                  class="stm-navb-search-clear"
                  aria-label="清空搜索"
                  onClick={() => {
                    composingRef.current = false;
                    setDraftQuery('');
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                >
                  ×
                </button>
              )}
            </div>
            <button type="button" class="stm-navb-search-cancel" onClick={closeSearch}>
              取消
            </button>
          </header>
        ) : (
          <TitleBar
            class={`stn-sheet-bar ${mobileHub ? 'stm-navb-bar' : ''}`.trim()}
            icon={icon}
            title={title}
            onClose={() => closeSheet()}
          >
            {mobileHub && (
              <div class="stm-navb-actions">
                <button
                  type="button"
                  class="stm-navb-icon-btn"
                  aria-label="搜索模块或功能"
                  title="搜索模块或功能"
                  onClick={() => {
                    setAllDrawerOpen(false);
                    setSearchOpen(true);
                  }}
                >
                  <SearchGlassIcon />
                </button>
                <button
                  type="button"
                  class={`stm-navb-icon-btn ${allDrawerOpen || unpinnedActive ? 'is-active' : ''}`}
                  aria-label={unpinnedActive ? `全部模块，当前：${GLOBAL_TAB_LABELS[cur]}` : '全部模块与页签管理'}
                  aria-expanded={allDrawerOpen}
                  aria-haspopup="dialog"
                  title="查看全部模块或管理顶栏页签排序"
                  onClick={() => {
                    closeSearch();
                    setAllDrawerOpen((v) => !v);
                  }}
                >
                  <GridFourIcon size={16} />
                </button>
              </div>
            )}
          </TitleBar>
        )}
      </div>

      {mobileHub && searchOpen && (
        <ModuleQuickSearchDropdown
          anchorEl={headerRef.current}
          query={query}
          cur={cur}
          onPick={(id) => {
            recordRecentModule(id);
            setGlobalTab(id);
            closeSearch();
          }}
          onClose={closeSearch}
        />
      )}

      {mobileHub && (
        <div class="stm-sheet-mobile-nav stm-navb-row2">
          <GlobalTabs
            hideAllTrigger
            drawerOpen={allDrawerOpen}
            onDrawerOpenChange={setAllDrawerOpen}
          />
        </div>
      )}
      <ThemeUndoHeaderSlot />
      <div class="stn-sheet-main">
        {!phone && !standalone && <GlobalTabs vertical />}
        <div class="stn-sheet-body">
          <GlobalToolbox />
        </div>
      </div>
    </>
  );
}
