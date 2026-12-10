import { signal } from '@preact/signals';
import { useEffect, useRef } from 'preact/hooks';
import { getCompatStorage } from '../core/legacyCompat';
import { APP_NAME } from '../core/name';
import { exportDiagnostics } from '../tools/diag';
import { dismissBlockingHostOverlays } from './hostCompat';
import { HubMastheadSwitcher } from './HubSwitcher';
import { LazyErrorFallback, useLazyState, ViewErrorBoundary } from './LazyMount';
import { TitleBar } from './TitleBar';
import { openFloorCatalog } from './FloorCatalogDialog';
import { detailStack, globalTab, shellActive, VIEW_LABELS, type ViewId } from './views';

export type TabId = ViewId;

export const panelOpen = signal(false);
export const activeTab = signal<TabId>('card');

const loadPanelBody = () => import('./PanelBody');

/** In shell mode the management views open as overlays, so the dock keeps only the watch-while-playing tabs. */
function tabsNow(): TabId[] {
  return shellActive.value
    ? ['card', 'greetings', 'illust', 'notebook', 'flow', 'vars']
    : ['card', 'greetings', 'illust', 'notebook', 'flow', 'vars', 'global'];
}

const WIDTH_KEY = 'stn-dock-width';
const MIN_W = 320;
const DEFAULT_W = 440;

function maxWidth(): number {
  const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
  return Math.max(MIN_W, Math.floor(vw * 0.5));
}

function clampWidth(w: number): number {
  return Math.round(Math.min(Math.max(MIN_W, w), maxWidth()));
}

function loadWidth(): number {
  const saved = Number(getCompatStorage(WIDTH_KEY));
  return clampWidth(Number.isFinite(saved) && saved > 0 ? saved : DEFAULT_W);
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
  if (tab) activeTab.value = tab;
  panelOpen.value = true;
}

export function Panel() {
  const open = panelOpen.value;
  const dockRef = useRef<HTMLElement>(null);
  const { Comp: Body, error, retry } = useLazyState(open, loadPanelBody);
  if (!tabsNow().includes(activeTab.value)) activeTab.value = 'card';

  useEffect(() => {
    document.body.classList.toggle('stn-docked', open);
    if (!open) {
      document.body.classList.remove('stn-theme-layout');
      return;
    }
    detectThemeLayout();
    setDockWidth(loadWidth());
    let viewportWidth = window.innerWidth || document.documentElement.clientWidth;
    const onResize = () => {
      // In some mobile WebViews the keyboard sends resize events for each height change.
      // These dock calculations only depend on width; leave the browser's focus/scroll alone.
      const width = window.innerWidth || document.documentElement.clientWidth;
      if (width === viewportWidth) return;
      viewportWidth = width;
      detectThemeLayout();
      setDockWidth(loadWidth());
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || (window.innerWidth || 1280) > 1000) return;
      const dock = dockRef.current;
      if (!dock || getComputedStyle(dock).visibility === 'hidden') return;
      if (document.querySelector('dialog[open]:not(.ugd-main), .stn-sheet, .stn-imp, .stm-nai-sheet, .stm-lightbox, .stn-asheet, .stm-catalog-sheet, #stm_ps_workbench_modal:not([hidden]):not(.stm-embedded-stitcher)')) return;
      panelOpen.value = false;
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('resize', onResize);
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
  };

  const cardsSurface = !shellActive.value && activeTab.value === 'global' && !detailStack.value.length && globalTab.value === 'cards';
  return (
    <aside ref={dockRef} class={`stn-panel stn-dock stn-scope${cardsSurface ? ' stn-ct-stable' : ''}`} role="dialog" aria-label={APP_NAME}>
      <div class="stn-resize-handle" title="拖动调整宽度" onPointerDown={onResizeStart} />
      <TitleBar
        class="stn-dock-titlebar"
        icon={shellActive.value ? 'fa-toolbox' : 'fa-compass'}
        title={
          <HubMastheadSwitcher
            current={!shellActive.value && activeTab.value === 'global' ? 'hub' : 'chat'}
            subLabel={!shellActive.value && activeTab.value === 'global' ? '星航台' : '当前对话'}
            showCharAvatar={shellActive.value || activeTab.value !== 'global'}
          />
        }
        onClose={() => { panelOpen.value = false; }}
      >
        <button type="button" class="stn-titlebar-btn" title="打开当前聊天楼层剧情目录与书签" aria-label="打开楼层目录" onClick={openFloorCatalog}><i class="fa-solid fa-book-bookmark" /></button>
        <button type="button" class="stn-titlebar-btn" title="导出诊断文件，用来排查问题" aria-label="导出诊断文件" onClick={() => { void exportDiagnostics(); }}><i class="fa-solid fa-file-arrow-down" /></button>
      </TitleBar>
      <div class="stn-header-tabs">
        <div class="stn-tabs stm-constellation-tabs" role="tablist">
          {tabsNow().map((id) => (
            <button
              key={id}
              role="tab"
              aria-selected={activeTab.value === id}
              class={activeTab.value === id ? 'active' : ''}
              onClick={(e) => {
                activeTab.value = id;
                (e.currentTarget as HTMLButtonElement).scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
              }}
            >
              <span>{id === 'global' ? '全局' : VIEW_LABELS[id]}</span>
            </button>
          ))}
        </div>
      </div>
      <div class="stn-body">
        {Body ? (
          <ViewErrorBoundary resetKey={activeTab.value} onClose={() => { panelOpen.value = false; }}>
            <Body tab={activeTab.value} />
          </ViewErrorBoundary>
        ) : error ? (
          <LazyErrorFallback detail={error} onRetry={retry} onClose={() => { panelOpen.value = false; }} />
        ) : (
          <div class="stn-empty">正在载入面板…</div>
        )}
      </div>
    </aside>
  );
}
