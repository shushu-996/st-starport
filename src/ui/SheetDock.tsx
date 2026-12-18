import { cloneElement, createContext, isValidElement, toChildArray, type JSX, type Ref } from 'preact';
import { createPortal } from 'preact/compat';
import { useContext } from 'preact/hooks';
import { useStudioMobile } from './useStudioMobile';

export const SheetDockHost = createContext<HTMLDivElement | null>(null);

/** Tab switches can load a workbench. Move focus first and let Enter or Space activate. */
function moveTabFocus(e: JSX.TargetedKeyboardEvent<HTMLDivElement>) {
  if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey ||
      !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(
    ':scope > button[role=tab]:not(:disabled,[hidden],[aria-disabled=true])',
  )).filter(tab => tab.getClientRects().length);
  const index = tabs.findIndex(tab => tab === e.target);
  if (index < 0) return;
  e.preventDefault();
  const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
  const step = (e.key === 'ArrowRight') !== rtl ? 1 : -1;
  const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 :
    (index + step + tabs.length) % tabs.length;
  tabs[next].focus({ preventScroll: true });
}

/** Keep the live dock outside the scroll container, even if a host theme
 * establishes a new containing block there. Embedded panels stay inline. */
export function SheetDock({dockRef, ...props}: JSX.HTMLAttributes<HTMLDivElement> & {dockRef?: Ref<HTMLDivElement>}) {
  const host = useContext(SheetDockHost);
  const narrow = useStudioMobile();
  const studio = props.class === 'stm-studio-dock';
  const tabs = props.role === 'tablist' ? (
    <div {...props} ref={dockRef} data-stn-part="dock" onKeyDown={props.onKeyDown ?? moveTabFocus}>
      {toChildArray(props.children).map(child => {
        if (!isValidElement(child) || child.type !== 'button') return child;
        const button = child.props as JSX.ButtonHTMLAttributes<HTMLButtonElement>;
        if (button.role !== 'tab') return child;
        const selected = button['aria-selected'];
        return cloneElement(child, {tabIndex: selected === true || selected === 'true' ? 0 : -1});
      })}
    </div>
  ) : <div {...props} />;
  // Holding a ref for animation must not opt a dock out of the portal.
  // The host stays at the bottom even if the tavern transforms a zero-height root.
  if (!host || (!studio && !narrow) || props.class === 'stm-studio-segbar') return tabs;

  return (
    <>
      {/* Retain page :has() spacing hooks without a second set of controls. */}
      {!studio && <span hidden aria-hidden="true" class={props.class} style={{ display: 'none' }} />}
      {createPortal(tabs, host)}
    </>
  );
}
