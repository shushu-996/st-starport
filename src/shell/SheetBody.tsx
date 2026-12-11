import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  searchGlobalResources,
  type GlobalSearchGroup,
  type GlobalSearchResult,
  type GlobalSearchSources,
  type ShortcutActionId,
} from '../core/globalSearch';
import {
  getRecentModules,
  recordRecentModule,
  type ModuleSearchEntry,
} from '../core/recentModules';
import { stThemes } from '../look/look';
import { personaIds, personaName, personaThumb, personaTitle } from '../st/personas';
import {
  allCharacters,
  globalRegexScripts,
  installedExtensions,
  presetNames,
  thumbnailUrl,
  worldNames,
} from '../tools/cards/cards';
import {
  GLOBAL_TAB_SEARCH_META,
  GlobalTabs,
  GlobalToolbox,
  GridFourIcon,
  isGlobalTabPinned,
} from '../ui/pages/GlobalToolbox';
import { openStarPortRegex, showSeg } from '../ui/pages/scope';
import { TitleBar } from '../ui/TitleBar';
import { ThemeUndoHeaderSlot } from '../ui/themeUndoNotice';
import {
  closeSheet,
  GLOBAL_TAB_ICONS,
  GLOBAL_TAB_LABELS,
  globalTab,
  illustStudioTab,
  openDetail,
  openGlobal,
  openStarPortBackgrounds,
  openStarPortExtensionSettings,
  openStarPortPreset,
  openStarPortSettings,
  openStarPortWardrobe,
  openStarPortWorldbook,
  requestedLooksSubMode,
  requestedLooksTopTab,
  requestedModelsTab,
  requestedPresetTab,
  requestedWorldTab,
  setGlobalTab,
  voiceStudioTab,
  type GlobalTab,
} from '../ui/views';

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
  const firstToken = q.split(/\s+/).filter(Boolean)[0] ?? q;
  const lower = text.toLowerCase();
  const idx = lower.indexOf(firstToken.toLowerCase());
  if (idx < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark class="stm-navb-mark">{text.slice(idx, idx + firstToken.length)}</mark>
      {text.slice(idx + firstToken.length)}
    </>
  );
}

function collectGlobalSearchSources(): GlobalSearchSources {
  const cards = allCharacters().map((c) => ({
    avatar: String(c.avatar),
    name: String(c.name ?? c.avatar),
    thumb: thumbnailUrl(String(c.avatar)),
  }));
  const presets = presetNames();
  const worlds = worldNames();
  const personas = personaIds().map((id) => ({
    id,
    name: personaName(id),
    title: personaTitle(id),
    thumb: personaThumb(id),
  }));
  const regexes = globalRegexScripts().map((r, i) => ({
    id: String(r?.id ?? `g_${i}`),
    name: String(r?.scriptName || '(未命名正则)'),
    enabled: !r?.disabled,
  }));
  const plugins = installedExtensions().map((p) => ({
    id: p.id,
    name: p.name,
    enabled: p.enabled,
  }));
  const themes = stThemes.value.map((t) => ({ name: t.name }));

  return {
    modules: GLOBAL_TAB_SEARCH_META,
    cards,
    presets,
    worlds,
    personas,
    regexes,
    plugins,
    themes,
  };
}

function executeShortcutAction(id: ShortcutActionId): void {
  const [domain, sub] = id.split(':') as [string, string];
  switch (domain) {
    case 'illust':
      illustStudioTab.value = sub as typeof illustStudioTab.value;
      recordRecentModule('illust');
      setGlobalTab('illust');
      return;
    case 'voice':
      voiceStudioTab.value = sub as typeof voiceStudioTab.value;
      recordRecentModule('voice');
      setGlobalTab('voice');
      return;
    case 'models':
      requestedModelsTab.value = sub as 'connections' | 'bindings' | 'mvu';
      recordRecentModule('models');
      setGlobalTab('models');
      return;
    case 'presets':
      requestedPresetTab.value = sub as 'manage' | 'stitch' | 'params' | 'library';
      recordRecentModule('presets');
      setGlobalTab('presets');
      return;
    case 'worlds':
      requestedWorldTab.value = sub as 'manage' | 'stitch' | 'library';
      recordRecentModule('worlds');
      setGlobalTab('worlds');
      return;
    case 'looks':
      recordRecentModule('looks');
      if (sub === 'backgrounds') {
        openStarPortBackgrounds({ asSheet: true });
      } else if (sub === 'palette' || sub === 'fonts' || sub === 'lab') {
        requestedLooksSubMode.value = sub;
        setGlobalTab('looks');
      } else {
        requestedLooksTopTab.value = sub as 'library' | 'layout';
        setGlobalTab('looks');
      }
      return;
    case 'regex':
      showSeg('regex', sub as 'now' | 'presets' | 'cards');
      recordRecentModule('regex');
      setGlobalTab('regex');
      return;
    case 'scripts':
      showSeg('scripts', sub as 'now' | 'presets' | 'cards');
      recordRecentModule('scripts');
      setGlobalTab('scripts');
      return;
    case 'plugins':
      recordRecentModule('plugins');
      if (sub === 'ext-settings') openStarPortExtensionSettings('', { asSheet: true });
      else setGlobalTab('plugins');
      return;
    case 'settings':
      recordRecentModule('settings');
      if (sub === 'formatting') openStarPortSettings('formatting', { asSheet: true });
      else setGlobalTab('settings');
      return;
    case 'backup':
      recordRecentModule('backup');
      setGlobalTab('backup');
      return;
    case 'notebook':
      recordRecentModule('notebook');
      setGlobalTab('notebook');
      return;
  }
}

function executeGlobalSearchResult(item: GlobalSearchResult): void {
  switch (item.kind) {
    case 'shortcut':
      if (item.shortcutId) executeShortcutAction(item.shortcutId);
      return;
    case 'module':
      if (item.tab) {
        recordRecentModule(item.tab);
        setGlobalTab(item.tab);
      }
      return;
    case 'card':
      if (item.targetId) openDetail({ kind: 'card', avatar: item.targetId }, '星航台');
      return;
    case 'preset':
      if (item.targetId) openStarPortPreset(item.targetId);
      return;
    case 'world':
      if (item.targetId) openStarPortWorldbook(item.targetId);
      return;
    case 'persona':
      if (item.targetId) openStarPortWardrobe(item.targetId);
      return;
    case 'regex':
      if (item.targetId) openStarPortRegex('global', item.targetId);
      return;
    case 'plugin':
      openGlobal('plugins');
      return;
    case 'theme':
      if (item.targetId) openDetail({ kind: 'theme', name: item.targetId }, '星航台');
      return;
  }
}

function GlobalSpotlightDropdown({
  anchorEl,
  query,
  cur,
  groups,
  onPickResult,
  onPickRecentTab,
  onClose,
}: {
  anchorEl: HTMLElement | null;
  query: string;
  cur: GlobalTab;
  groups: GlobalSearchGroup[];
  onPickResult: (item: GlobalSearchResult) => void;
  onPickRecentTab: (id: GlobalTab) => void;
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
  const recentItems = useMemo<ModuleSearchEntry[]>(() => {
    if (trimmed) return [];
    const recentIds = getRecentModules(GLOBAL_TAB_SEARCH_META.map((x) => x.id), 6);
    return recentIds.map((id) => byId.get(id)).filter((x): x is ModuleSearchEntry => Boolean(x));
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
        aria-label={trimmed ? '全局搜索结果' : '最近使用模块'}
        style={{ left: `${box.left}px`, width: `${box.width}px`, maxHeight: `calc(100dvh - ${box.top + 14}px)` }}
        onClick={(e) => e.stopPropagation()}
      >
        {!trimmed ? (
          <>
            <div class="stm-navb-search-sec">最近使用 · 可直接搜角色卡 / 预设 / 世界书 / 人设 / 正则</div>
            <div class="stm-navb-search-list">
              {recentItems.map((item) => {
                const active = item.id === cur;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    class={`stm-navb-search-item ${active ? 'is-active' : ''}`}
                    onClick={() => onPickRecentTab(item.id)}
                  >
                    <span class="stm-navb-search-ico">
                      <i class={`fa-solid ${GLOBAL_TAB_ICONS[item.id]} fa-fw`} aria-hidden="true" />
                    </span>
                    <span class="stm-navb-search-text">
                      <span class="stm-navb-search-row">
                        <b>{item.label}</b>
                        <span class="stm-navb-search-grp">{item.group}</span>
                      </span>
                      <small>{item.desc}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : groups.length > 0 ? (
          <div class="stm-navb-search-groups">
            {groups.map((grp) => (
              <div key={grp.kind} class="stm-navb-search-group">
                <div class="stm-navb-search-sec">
                  {grp.label} ({grp.items.length})
                </div>
                <div class="stm-navb-search-list">
                  {grp.items.map((item) => {
                    const active = item.kind === 'module' && item.tab === cur;
                    const ico = item.kind === 'module' && item.tab ? GLOBAL_TAB_ICONS[item.tab] : item.icon;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="option"
                        aria-selected={active}
                        class={`stm-navb-search-item ${active ? 'is-active' : ''}`}
                        onClick={() => onPickResult(item)}
                      >
                        {item.thumb ? (
                          <img class="stm-navb-search-thumb" src={item.thumb} alt="" loading="lazy" />
                        ) : (
                          <span class="stm-navb-search-ico">
                            <i class={`fa-solid ${ico ?? 'fa-compass'} fa-fw`} aria-hidden="true" />
                          </span>
                        )}
                        <span class="stm-navb-search-text">
                          <span class="stm-navb-search-row">
                            <b><HighlightText text={item.title} query={trimmed} /></b>
                            {item.badge && <span class="stm-navb-search-grp">{item.badge}</span>}
                          </span>
                          {item.subtitle && (
                            <small><HighlightText text={item.subtitle} query={trimmed} /></small>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div class="stm-navb-search-empty">没有找到与「{trimmed}」相关的模块、角色、预设或世界书</div>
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
  const bodyRef = useRef<HTMLDivElement>(null);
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

  // 手机端底部悬浮二级胶囊：滑动让位（>12px 隐藏），停手 320ms 自动浮回
  useEffect(() => {
    const bodyEl = bodyRef.current;
    if (!mobileHub || !bodyEl) return;
    bodyEl.classList.remove('stm-l2-hidden');
    const lastTop = new WeakMap<EventTarget, number>();
    let accum = 0;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;

    const onScroll = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.closest('.stm-resource-tabs, .stm-scope-tabs, .stm-gtabs-track')) return;
      const top = target.scrollTop;
      const prev = lastTop.get(target);
      lastTop.set(target, top);
      if (prev === undefined) return;
      const delta = Math.abs(top - prev);
      if (delta === 0) return;
      accum += delta;
      if (accum >= 12) {
        bodyEl.classList.add('stm-l2-hidden');
      }
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        accum = 0;
        bodyEl.classList.remove('stm-l2-hidden');
      }, 320);
    };

    bodyEl.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      clearTimeout(idleTimer);
      bodyEl.classList.remove('stm-l2-hidden');
      bodyEl.removeEventListener('scroll', onScroll, true);
    };
  }, [mobileHub, cur]);

  // 打开搜索时缓存一次轻量资源快照，打字期间零重复扫描
  const searchSources = useMemo<GlobalSearchSources | null>(
    () => (mobileHub && searchOpen ? collectGlobalSearchSources() : null),
    [mobileHub, searchOpen],
  );

  const searchGroups = useMemo<GlobalSearchGroup[]>(() => {
    if (!searchSources || !query.trim()) return [];
    return searchGlobalResources(query, searchSources);
  }, [searchSources, query]);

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
                placeholder="搜模块、角色、预设、世界书、人设…"
                aria-label="全局快搜模块、角色、预设或世界书"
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
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !composingRef.current && searchGroups[0]?.items[0]) {
                    e.preventDefault();
                    executeGlobalSearchResult(searchGroups[0].items[0]);
                    closeSearch();
                  }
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
                  aria-label="全局快搜模块、角色、预设或世界书"
                  title="全局快搜模块、角色、预设、世界书或人设"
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
        <GlobalSpotlightDropdown
          anchorEl={headerRef.current}
          query={query}
          cur={cur}
          groups={searchGroups}
          onPickResult={(item) => {
            executeGlobalSearchResult(item);
            closeSearch();
          }}
          onPickRecentTab={(id) => {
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
        <div
          ref={bodyRef}
          class={`stn-sheet-body ${mobileHub && (searchOpen || allDrawerOpen) ? 'stm-l2-suppressed' : ''}`.trim()}
        >
          <GlobalToolbox />
        </div>
      </div>
    </>
  );
}
