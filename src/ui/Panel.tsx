import { compactViewport } from '../core/paperViewport';
import { compact } from '../shell/Shell';
import { paperLayout, paperProfile } from '../look/paperLayout';
import { SideChoices } from './SideChoices';
import { ThemeUndoHeaderSlot } from './themeUndoNotice';
import { batch, signal } from '@preact/signals';
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { getCompatStorage } from '../core/legacyCompat';
import { APP_NAME } from '../core/name';
import { observeViewportWidth } from '../core/mobileViewportGuard';
import { exportDiagnostics } from '../tools/diag';
import { dismissBlockingHostOverlays } from './hostCompat';
import { HubMastheadSwitcher } from './HubSwitcher';
import { LazyErrorFallback, useLazyState, ViewErrorBoundary } from './LazyMount';
import { ActionFeedback } from './common';
import { TitleBar } from './TitleBar';
import { ImportButton } from './quickImport';
import { useStudioMobile } from './useStudioMobile';
import { openFloorCatalog } from './FloorCatalogDialog';
import { detailStack, globalTab, shellActive, type ViewId } from './views';
import { backCurrent, currentStack, currentTitle, visibleDock, openCurrent, resetCurrent, type CurrentPage } from './current/navigation';
import { searchHandlesEscape } from './SearchField';
import './current/current.css';
import './current/currentDock.css';

export type TabId = ViewId;

export const panelOpen = signal(false);
export const activeTab = signal<TabId>('card');

const loadPanelBody = () => import('./PanelBody');

function chooseTab(tab: TabId) {
  resetCurrent(() => batch(() => {
    // 保持现有快捷命令可用：开场白现在归入本卡，不多占一个一级标签。
    activeTab.value = tab === 'greetings' ? 'card' : tab;
    if (tab === 'greetings') currentStack.value = [{ id: 'greetings' }];
  }));
}

export function closePanelThen(after?: () => void) {
  if (!panelOpen.peek()) { after?.(); return; }
  resetCurrent(() => {
    panelOpen.value = false;
    after?.();
  });
}

export function closePanel() {
  closePanelThen();
}

function isOverlay(page?: CurrentPage) {
  return page?.id === 'manage' || page?.id === 'pick' || page?.id === 'cover';
}

const WIDTH_KEY = 'stn-dock-width';
const MIN_W = 320;
const DEFAULT_W = 440;

function maxWidth(viewportWidth = window.innerWidth || document.documentElement.clientWidth || 1280): number {
  return Math.max(MIN_W, Math.floor(viewportWidth * 0.5));
}

function clampWidth(w: number, viewportWidth?: number): number {
  return Math.round(Math.min(Math.max(MIN_W, w), maxWidth(viewportWidth)));
}

function loadWidth(viewportWidth?: number): number {
  const saved = Number(getCompatStorage(WIDTH_KEY));
  return clampWidth(Number.isFinite(saved) && saved > 0 ? saved : DEFAULT_W, viewportWidth);
}

function setDockWidth(w: number): void {
  document.body.style.setProperty('--stn-dock-w', `${w}px`);
}

function detectThemeLayout(): void {
  const themed = getComputedStyle(document.documentElement).getPropertyValue('--stnd-panel-w').trim() !== '';
  document.body.classList.toggle('stn-theme-layout', themed);
}

export function openPanel(tab?: TabId): void {
  dismissBlockingHostOverlays();
  if (tab) chooseTab(tab);
  panelOpen.value = true;
}

export function Panel() {
  const open = panelOpen.value;
  const dockRef = useRef<HTMLElement>(null);
  const { Comp: Body, error, retry } = useLazyState(open, loadPanelBody);
  if (shellActive.value && activeTab.value === 'global') activeTab.value = 'card';
  const tab = activeTab.value;
  const global = tab === 'global';
  const stack = currentStack.value;
  const top = stack.at(-1);
  const overlay = isOverlay(top) ? top : undefined;
  const page = overlay ? stack.findLast((p) => !isOverlay(p)) : top;
  const root = !page && !global;
  const journalRoot = root && paperLayout.value && compact.value;
  const trackCover = journalRoot || (root && paperLayout.value && paperProfile.value.desktopTurns);
  const body = useRef<HTMLDivElement>(null);
  const mobile = useStudioMobile();
  const scroll = useRef(new Map<CurrentPage | TabId, number>());
  useLayoutEffect(() => {
    const el = body.current;
    if (!open || !el) { scroll.current.clear(); return; }
    el.scrollTop = scroll.current.get(page ?? tab) ?? 0;
    return () => { scroll.current.set(page ?? tab, el.scrollTop); };
  }, [page, tab, open, Body]);
  useLayoutEffect(() => {
    for (const key of scroll.current.keys()) {
      if (typeof key !== 'string' && !stack.includes(key)) scroll.current.delete(key);
    }
    if (body.current) body.current.inert = !!overlay;
  }, [stack, overlay]);

  // Only the panel scroller can move the cover away from its fixed header.
  useLayoutEffect(() => {
    const el = body.current;
    const dock = dockRef.current;
    if (!trackCover || !open || !el || !dock) return;
    const syncHeader = () => dock.toggleAttribute('data-body-scrolled', el.scrollTop > 2);
    syncHeader();
    el.addEventListener('scroll', syncHeader, { passive: true });
    return () => {
      el.removeEventListener('scroll', syncHeader);
      dock.removeAttribute('data-body-scrolled');
    };
  }, [trackCover, open, tab, Body]);

  // 和星航台胶囊一致。只监听右栏内容区，嵌套列表滚动也让位，不触发组件重绘。
  useEffect(() => {
    const el = body.current;
    if (!mobile || !open || !root || overlay || !Body || !el) return;
    const tops = new WeakMap<HTMLElement, number>();
    tops.set(el, scroll.current.get(tab) ?? 0);
    let distance = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const reveal = () => {
      distance = 0;
      el.classList.remove('stm-l2-hidden');
    };
    const onScroll = ({ target }: Event) => {
      if (!(target instanceof HTMLElement) || target.matches('input, textarea')) return;
      const next = target.scrollTop;
      const delta = Math.abs(next - (tops.get(target) ?? 0));
      tops.set(target, next);
      if (!delta) return;
      if (distance < 12) {
        distance += delta;
        if (distance >= 12) el.classList.add('stm-l2-hidden');
      }
      clearTimeout(idle);
      idle = setTimeout(reveal, 320);
    };
    el.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      el.removeEventListener('scroll', onScroll, true);
      clearTimeout(idle);
      reveal();
    };
  }, [mobile, open, root, overlay, tab, Body]);

  useEffect(() => {
    document.body.classList.toggle('stn-docked', open);
    if (!open) {
      document.body.classList.remove('stn-theme-layout');
      if (currentStack.peek().length) currentStack.value = [];
      return;
    }
    detectThemeLayout();
    setDockWidth(loadWidth());
    // The dock only depends on width; height-only keyboard changes never
    // need to read layout or recheck the host theme from a resize listener.
    const stopObservingWidth = observeViewportWidth((width) => {
      detectThemeLayout();
      setDockWidth(loadWidth(width));
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || searchHandlesEscape(e)) return;
      const nested = currentStack.peek().length > 0;
      if (!nested && !compactViewport()) return;
      const dock = dockRef.current;
      if (!dock || getComputedStyle(dock).visibility === 'hidden') return;
      if (document.querySelector('dialog[open]:not(.ugd-main), .stn-sheet, .stn-imp, .sp-bonus-host, .stm-nai-sheet, .stm-lightbox, .stn-asheet, .stm-catalog-sheet, #stm_ps_workbench_modal:not([hidden]):not(.stm-embedded-stitcher)')) return;
      if (document.querySelector('.stm-hub-switch-popover, .stn-float-menu, .stn-pick-menu, .stn-more-menu, .stn-menu-scrim, .stn-menu-portal')) return;
      e.preventDefault();
      e.stopPropagation();
      if (nested) backCurrent(); else closePanel();
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      stopObservingWidth();
      document.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  if (!open) return null;

  const onResizeStart = (e: PointerEvent) => {
    e.preventDefault();
    const handle = e.currentTarget as HTMLElement;
    handle.setPointerCapture(e.pointerId);
    document.body.classList.add('stn-resizing');
    const move = (ev: PointerEvent) => setDockWidth(clampWidth(window.innerWidth - ev.clientX));
    const up = (ev: PointerEvent) => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      document.body.classList.remove('stn-resizing');
      const w = clampWidth(window.innerWidth - ev.clientX);
      localStorage.setItem(WIDTH_KEY, String(w));
      setDockWidth(w);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('lostpointercapture', () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      document.body.classList.remove('stn-resizing');
    }, { once: true });
  };

  const cardsSurface = global && !detailStack.value.length && globalTab.value === 'cards';
  const selected = tab === 'vars' ? 'flow' : tab;
  const mods = global ? '' : ' stm-current' + (root ? ' is-root' : ' is-child');
  return (
    <aside ref={dockRef} data-stn-part="panel" data-card-local-host={global ? undefined : ''} class={`stn-panel stn-dock stn-scope${mods}${cardsSurface ? ' stn-ct-stable' : ''}`}
      role="dialog" aria-label={global ? APP_NAME : '当前对话'}>
      <div class="stn-resize-handle" title="拖动调整宽度" onPointerDown={onResizeStart} />
      <TitleBar
        class={page ? "stn-dock-titlebar" : "stn-dock-titlebar stm-workspace-head"}
        inkIcons={journalRoot}
        icon={page || journalRoot ? undefined : 'fa-compass'}
        title={page ? currentTitle(page) : <>
          <HubMastheadSwitcher current={global ? 'hub' : 'chat'} subLabel={global ? '星航台' : '当前对话'}
            compactLabel showCharAvatar={!global && !journalRoot} onDiagnostics={global ? undefined : () => { void exportDiagnostics(); }} />
          {global && <ImportButton />}
        </>}
        onBack={page ? backCurrent : journalRoot ? closePanel : undefined}
        onClose={page ? () => chooseTab('card') : closePanel}
        closeLabel={page ? '回到本卡' : '关闭右栏'}
      >
        {root && <span class="ff-pen-slot" />}
        {!page && <button type="button" class="stn-titlebar-btn" title="剧情目录与书签" aria-label="剧情目录与书签" onClick={openFloorCatalog}>{journalRoot ? (
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 3h14v18l-7-5-7 5ZM10 7h4" />
          </svg>
        ) : <i class="fa-solid fa-book-bookmark" />}</button>}
        {global && <button data-stn-intent="export" data-stn-part="icon" type="button" class="stn-titlebar-btn" aria-label="导出诊断文件" onClick={() => { void exportDiagnostics(); }}><i class="fa-solid fa-file-arrow-down" /></button>}
        {!global && page?.id !== 'find' && <button type="button" class="stn-titlebar-btn" title="找功能" aria-label="找功能" onClick={() => openCurrent({ id: 'find' })}>
          <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true">
            <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
        </button>}
      </TitleBar>
      {root && selected === 'flow' && <div data-stn-part="segments" class="stm-current-tabs" role="tablist" aria-label="数据分区">
        <button type="button" role="tab" aria-selected={tab === 'flow'} onClick={() => chooseTab('flow')}>用量明细</button>
        <button type="button" role="tab" aria-selected={tab === 'vars'} onClick={() => chooseTab('vars')}>变量状态</button>
      </div>}
      <ThemeUndoHeaderSlot />
      <div class="stn-body" ref={body}>
        {Body ? (
          <ViewErrorBoundary resetKey={page ? currentTitle(page) : tab} onClose={closePanel}>
            <Body tab={tab} page={page} />
          </ViewErrorBoundary>
        ) : error ? (
          <LazyErrorFallback detail={error} onRetry={retry} onClose={closePanel} />
        ) : (
          <ActionFeedback tone="loading" text="正在载入面板…" />
        )}
      </div>
      {root && <div class="stm-current-bottom">
        <nav data-stn-part="dock" aria-label="当前对话分区">
          <SideChoices side="right" extra={<>
            <button type="button" key="世界书" onClick={()=>openCurrent({id:'worlds'})}>世界书</button>
            <button type="button" key="预设" onClick={()=>openCurrent({id:'pick',field:'对话预设'})}>预设</button>
            <button type="button" key="人设" onClick={()=>openCurrent({id:'pick',field:'用户人设'})}>人设</button>
            <button type="button" key="模型" onClick={()=>openCurrent({id:'pick',field:'对话模型'})}>模型</button>
            <button type="button" key="主题" onClick={()=>openCurrent({id:'pick',field:'界面美化'})}>主题</button>
            <button type="button" key="开场白" onClick={()=>openCurrent({id:'greetings'})}>开场白</button>
            <button type="button" key="正则" onClick={()=>openCurrent({id:'rules'})}>正则</button>
            <button type="button" key="备注" onClick={()=>openCurrent({id:'remarks'})}>备注</button>
          </>}>
          {visibleDock().map(([id, title]) => (
            <button type="button" key={id} aria-current={selected === id ? 'page' : undefined}
              onClick={() => { if (id === 'orbit') void import('./Orbit').then(m=>m.openOrbit()); else if (selected !== id) chooseTab(id); }}>{title}</button>
          ))}
          </SideChoices>
        </nav>
      </div>}
      {overlay && Body && <div data-stn-part="overlay" class="stm-current-shade" onClick={(e) => { if (e.target === e.currentTarget) backCurrent(); }}>
        <section data-stn-part="drawer" class="stm-current-sheet" role="dialog" aria-modal="true" aria-label={currentTitle(overlay)}>
          <header><b>{currentTitle(overlay)}</b><button data-stn-part="icon" type="button" class="stm-current-icon" aria-label="关闭" onClick={backCurrent}><i class="fa-solid fa-xmark" /></button></header>
          <div class="stm-current-sheet-body">
            <ViewErrorBoundary resetKey={currentTitle(overlay)} onClose={backCurrent}><Body tab={tab} page={overlay} /></ViewErrorBoundary>
          </div>
        </section>
      </div>}
    </aside>
  );
}
