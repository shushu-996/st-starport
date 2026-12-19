/**
 * 全局工具箱与单卡独立配套面板的大 overlay（三栏外壳里）。首次打开时按需加载并带错误兜底，杜绝静默白页。
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { APP_NAME, ILLUSTRATION_NAME, MEMORY_NAME, ORBIT_NAME, VOICE_NAME, WRITER_NAME } from '../core/name';
import { HubMastheadSwitcher } from '../ui/HubSwitcher';
import { LazyErrorFallback, useLazyState, ViewErrorBoundary } from '../ui/LazyMount';
import { SheetDockHost } from '../ui/SheetDock';
import { TitleBar } from '../ui/TitleBar';
import { closeSheet, detailStack, globalTab, sheetOpen, sheetStandaloneIllust, sheetStandaloneMemory, sheetStandaloneOrbit, sheetStandaloneVoice, sheetStandaloneWriter, shellActive } from '../ui/views';
import { compact, leftCollapsed, navOpen } from './Shell';

const loadSheetBody = () => import('./SheetBody');
const loadStarMemoryPage = () => import('../ui/pages/StarMemoryPage');
const loadOrbitPage = () => import('../ui/Orbit');
const loadXingZhuanPage = () => import('../ui/pages/XingZhuanPage');

/** Resize from the actual sheet edge, keeping the opposite edge in place. */
function resizeWardrobeSheet(sheet: HTMLElement, axis: 'width' | 'height', delta: number, start?: DOMRect): void {
  const box = start ?? sheet.getBoundingClientRect();
  if (axis === 'width') {
    const right = Math.min(window.innerWidth - 8, box.right);
    const width = Math.max(760, Math.min(right - 8, box.width + delta));
    sheet.style.setProperty('--stn-wardrobe-right', `${right}px`);
    sheet.style.setProperty('--stn-wardrobe-width', `${width}px`);
  } else {
    const top = Math.max(8, box.top);
    const height = Math.max(480, Math.min(window.innerHeight - top - 8, box.height + delta));
    sheet.style.setProperty('--stn-wardrobe-top', `${top}px`);
    sheet.style.setProperty('--stn-wardrobe-height', `${height}px`);
  }
}

function WardrobeResizeEdge({ axis, sheet }: { axis: 'width' | 'height'; sheet: { current: HTMLElement | null } }) {
  const drag = useRef<{ pointerId: number; start: DOMRect; point: number } | null>(null);
  const horizontal = axis === 'width';
  return <div
    class={`stn-wardrobe-resize-edge stn-wardrobe-resize-${axis}`}
    role="separator"
    aria-label={horizontal ? '调整星航台宽度' : '调整星航台高度'}
    aria-orientation={horizontal ? 'vertical' : 'horizontal'}
    tabIndex={0}
    onPointerDown={event => {
      if (event.button !== 0 || !sheet.current) return;
      event.preventDefault();
      drag.current = { pointerId: event.pointerId, start: sheet.current.getBoundingClientRect(), point: horizontal ? event.clientX : event.clientY };
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={event => {
      const session = drag.current;
      if (!sheet.current || session?.pointerId !== event.pointerId) return;
      resizeWardrobeSheet(sheet.current, axis, horizontal ? session.point - event.clientX : event.clientY - session.point, session.start);
    }}
    onLostPointerCapture={() => { drag.current = null; }}
    onKeyDown={event => {
      const keys = horizontal ? ['ArrowRight', 'ArrowLeft'] : ['ArrowUp', 'ArrowDown'];
      const index = keys.indexOf(event.key);
      if (index < 0 || !sheet.current) return;
      event.preventDefault();
      resizeWardrobeSheet(sheet.current, axis, index ? 32 : -32);
    }}
  />;
}


export function SheetHost() {
  const open = sheetOpen.value;
  const sheetRef = useRef<HTMLElement>(null);
  const [soloDockHost, setSoloDockHost] = useState<HTMLDivElement | null>(null);
  const stack = detailStack.value;
  const isPaintSolo = sheetStandaloneIllust.value && stack.length === 0;
  const isVoiceSolo = sheetStandaloneVoice.value && stack.length === 0;
  const isMemorySolo = sheetStandaloneMemory.value && stack.length === 0;
  const isOrbitSolo = sheetStandaloneOrbit.value && stack.length === 0;
  const isWriterSolo = sheetStandaloneWriter.value && stack.length === 0;
  const standalone = isPaintSolo || isVoiceSolo || isMemorySolo || isOrbitSolo || isWriterSolo || Boolean(stack.length > 0 && stack[0]?.closeSheetOnBack);
  const subLabel = isPaintSolo
    ? ILLUSTRATION_NAME
    : isVoiceSolo
      ? VOICE_NAME
      : isMemorySolo
        ? MEMORY_NAME
        : isOrbitSolo
          ? ORBIT_NAME
          : isWriterSolo
            ? `${WRITER_NAME} · 写卡台`
            : standalone
              ? (stack[0]?.d.kind === 'card' ? '本卡配套' : '详情设置')
              : '星航台';
  const headIcon = isPaintSolo
    ? 'fa-wand-magic-sparkles'
    : isVoiceSolo
      ? 'fa-microphone-lines'
      : isMemorySolo
        ? 'fa-diagram-project'
        : isOrbitSolo
          ? 'fa-satellite'
          : isWriterSolo
            ? 'fa-feather-pointed'
            : standalone
              ? 'fa-sliders'
              : 'fa-compass';
  const { Comp: SoloMemory, error: soloMemError, retry: retrySoloMem } = useLazyState(open && isMemorySolo, loadStarMemoryPage);
  const { Comp: SoloOrbit, error: soloOrbitError, retry: retrySoloOrbit } = useLazyState(open && isOrbitSolo, loadOrbitPage);
  const { Comp: SoloWriter, error: soloWriterError, retry: retrySoloWriter } = useLazyState(open && isWriterSolo, loadXingZhuanPage);
  const [warm, setWarm] = useState(false);
  const visible = shellActive.value && (compact.value ? navOpen.value : !leftCollapsed.value);
  const needsBody = open && !isMemorySolo && !isOrbitSolo && !isWriterSolo;
  const { Comp: Body, error, retry } = useLazyState(needsBody || warm, loadSheetBody);
  useEffect(() => {
    if (open || !visible || warm || Body || error) return;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    // 导航可见时只预取代码，不挂载页面或读取玩家数据。
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(() => setWarm(true));
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(() => setWarm(true), 350);
    return () => window.clearTimeout(id);
  }, [open, visible, warm, Body, error]);

  useEffect(() => {
    document.body.classList.toggle('stn-sheet-open', open);
    document.documentElement.toggleAttribute('data-stn-sheet-open', open);
    if (!open) return;
    const trt = Boolean((window as { __TAURITAVERN__?: unknown }).__TAURITAVERN__);
    if (trt) document.documentElement.classList.add('stn-trt-sheet-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const sheet = sheetRef.current;
      if (!sheet || getComputedStyle(sheet).visibility === 'hidden') return;
      if (document.querySelector('dialog[open]:not(.ugd-main)') || document.querySelector('.stn-imp, .sp-bonus-host, .stm-rsp-backdrop')) return;
      closeSheet();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('stn-sheet-open');
      document.documentElement.removeAttribute('data-stn-sheet-open');
      if (trt) document.documentElement.classList.remove('stn-trt-sheet-open');
    };
  }, [open]);

  const phone = compact.value;
  const cardsSurface = !standalone && !stack.length && globalTab.value === 'cards';
  const wardrobeResize = !phone && !standalone && !stack.length && globalTab.value === 'personas';
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!open || !wardrobeResize || !sheet) return;
    const grow = (event: Event) => {
      const needed = (event as CustomEvent<number>).detail;
      if (!Number.isFinite(needed) || needed <= 0) return;
      const box = sheet.getBoundingClientRect();
      const space = window.innerHeight - box.bottom - 8;
      if (space > 1) resizeWardrobeSheet(sheet, 'height', Math.min(needed, space), box);
    };
    sheet.addEventListener('stm:wardrobe-editor-grow', grow);
    return () => sheet.removeEventListener('stm:wardrobe-editor-grow', grow);
  }, [open, wardrobeResize]);

  if (!open) return null;

  const ariaTitle = `${APP_NAME} · ${subLabel}`;
  const headTitle = (
    <HubMastheadSwitcher
      current={isPaintSolo ? 'paint' : isVoiceSolo ? 'voice' : isMemorySolo ? 'memory' : isOrbitSolo ? 'orbit' : isWriterSolo ? 'writer' : 'hub'}
      subLabel={subLabel}
      compactLabel={phone || (!isPaintSolo && !isVoiceSolo && !isWriterSolo)}
    />
  );
  const resetKey = `${globalTab.value}:${stack.length}:${stack[stack.length - 1]?.back ?? ''}`;

  const fallbackTitleBar = (
    <TitleBar class="stn-sheet-bar" icon={headIcon} title={headTitle} onClose={() => closeSheet()} />
  );

  return (
    <>
      <div data-stn-part="overlay" class="stn-sheet-backdrop" onMouseDown={() => closeSheet()} />
      <section ref={sheetRef} data-stn-part="panel" data-stn-frame="viewport" class={`stn-sheet stn-scope ${standalone ? 'stm-sheet-standalone' : ''} ${wardrobeResize ? 'stn-wardrobe-resizable' : ''} ${cardsSurface ? 'stn-ct-stable' : ''}`} role="dialog" aria-label={ariaTitle}>
        {wardrobeResize && <>
          <WardrobeResizeEdge axis="width" sheet={sheetRef} />
          <WardrobeResizeEdge axis="height" sheet={sheetRef} />
        </>}
        {isMemorySolo ? (
          <>
            {fallbackTitleBar}
            <div class="stn-sheet-main">
              <div class="stn-sheet-body">
                <SheetDockHost.Provider value={soloDockHost}>
                  {SoloMemory ? (
                    <ViewErrorBoundary resetKey={`solo-memory:${resetKey}`} onClose={() => closeSheet()}>
                      <SoloMemory mode="global" />
                    </ViewErrorBoundary>
                  ) : soloMemError ? (
                    <LazyErrorFallback detail={soloMemError} onRetry={retrySoloMem} onClose={() => closeSheet()} />
                  ) : (
                    <div class="stn-empty">正在载入{subLabel}…</div>
                  )}
                </SheetDockHost.Provider>
              </div>
              <div class="stm-sheet-dock-host" ref={setSoloDockHost} />
            </div>
          </>
        ) : isOrbitSolo ? (
          <>
            {fallbackTitleBar}
            <div class="stn-sheet-main">
              <div class="stn-sheet-body">
                <SheetDockHost.Provider value={soloDockHost}>
                  {SoloOrbit ? (
                    <ViewErrorBoundary resetKey={`solo-orbit:${resetKey}`} onClose={() => closeSheet()}>
                      <SoloOrbit />
                    </ViewErrorBoundary>
                  ) : soloOrbitError ? (
                    <LazyErrorFallback detail={soloOrbitError} onRetry={retrySoloOrbit} onClose={() => closeSheet()} />
                  ) : (
                    <div class="stn-empty">正在载入{subLabel}…</div>
                  )}
                </SheetDockHost.Provider>
              </div>
              <div class="stm-sheet-dock-host" ref={setSoloDockHost} />
            </div>
          </>
        ) : isWriterSolo ? (
          <>
            {fallbackTitleBar}
            <div class="stn-sheet-main">
              <div class="stn-sheet-body">
                <SheetDockHost.Provider value={soloDockHost}>
                  {SoloWriter ? (
                    <ViewErrorBoundary resetKey={`solo-writer:${resetKey}`} onClose={() => closeSheet()}>
                      <SoloWriter />
                    </ViewErrorBoundary>
                  ) : soloWriterError ? (
                    <LazyErrorFallback detail={soloWriterError} onRetry={retrySoloWriter} onClose={() => closeSheet()} />
                  ) : (
                    <div class="stn-empty">正在载入{subLabel}…</div>
                  )}
                </SheetDockHost.Provider>
              </div>
              <div class="stm-sheet-dock-host" ref={setSoloDockHost} />
            </div>
          </>
        ) : Body ? (
          <ViewErrorBoundary resetKey={resetKey} fallbackHeader={fallbackTitleBar} onClose={() => closeSheet()}>
            <Body title={headTitle} icon={headIcon} phone={phone} standalone={standalone} />
          </ViewErrorBoundary>
        ) : (
          <>
            {fallbackTitleBar}
            <div class="stn-sheet-body">
              {error
                ? <LazyErrorFallback detail={error} onRetry={retry} onClose={() => closeSheet()} />
                : <div class="stn-empty">正在载入{subLabel}…</div>}
            </div>
          </>
        )}
      </section>
    </>
  );
}
