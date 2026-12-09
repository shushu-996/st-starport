/**
 * 全局工具箱与单卡独立配套面板的大 overlay（三栏外壳里）。首次打开时按需加载并带错误兜底，杜绝静默白页。
 */
import { useEffect, useRef } from 'preact/hooks';
import { APP_NAME, ILLUSTRATION_NAME } from '../core/name';
import { HubMastheadSwitcher } from '../ui/HubSwitcher';
import { LazyErrorFallback, useLazyState, ViewErrorBoundary } from '../ui/LazyMount';
import { TitleBar } from '../ui/TitleBar';
import { closeSheet, detailStack, globalTab, sheetOpen, sheetStandaloneIllust } from '../ui/views';
import { compact } from './Shell';

const loadSheetBody = () => import('./SheetBody');

export function SheetHost() {
  const open = sheetOpen.value;
  const sheetRef = useRef<HTMLElement>(null);
  const stack = detailStack.value;
  const isPaintSolo = sheetStandaloneIllust.value && stack.length === 0;
  const standalone = isPaintSolo || Boolean(stack.length > 0 && stack[0]?.closeSheetOnBack);
  const subLabel = isPaintSolo
    ? ILLUSTRATION_NAME
    : standalone
      ? (stack[0]?.d.kind === 'card' ? '本卡配套' : '详情设置')
      : '星航台';
  const headIcon = isPaintSolo ? 'fa-wand-magic-sparkles' : standalone ? 'fa-sliders' : 'fa-compass';
  const { Comp: Body, error, retry } = useLazyState(open, loadSheetBody);

  useEffect(() => {
    document.body.classList.toggle('stn-sheet-open', open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const sheet = sheetRef.current;
      if (!sheet || getComputedStyle(sheet).visibility === 'hidden') return;
      if (document.querySelector('dialog[open]:not(.ugd-main)') || document.querySelector('.stn-imp')) return;
      closeSheet();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('stn-sheet-open');
    };
  }, [open]);

  if (!open) return null;

  const ariaTitle = `${APP_NAME} · ${subLabel}`;
  const headTitle = (
    <HubMastheadSwitcher
      current={isPaintSolo ? 'paint' : 'hub'}
      subLabel={subLabel}
    />
  );
  const phone = compact.value;
  const resetKey = `${globalTab.value}:${stack.length}:${stack[stack.length - 1]?.back ?? ''}`;

  return (
    <>
      <div class="stn-sheet-backdrop" onMouseDown={() => closeSheet()} />
      <section ref={sheetRef} class={`stn-sheet stn-scope ${standalone ? 'stm-sheet-standalone' : ''}`} role="dialog" aria-label={ariaTitle}>
        {Body ? (
          <ViewErrorBoundary resetKey={resetKey} onClose={() => closeSheet()}>
            <Body title={headTitle} icon={headIcon} phone={phone} standalone={standalone} />
          </ViewErrorBoundary>
        ) : (
          <>
            <TitleBar class="stn-sheet-bar" icon={headIcon} title={headTitle} onClose={() => closeSheet()} />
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
