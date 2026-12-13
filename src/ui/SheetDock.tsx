import { createContext, type JSX } from 'preact';
import { createPortal } from 'preact/compat';
import { useContext } from 'preact/hooks';
import { useStudioMobile } from './useStudioMobile';

export const SheetDockHost = createContext<HTMLDivElement | null>(null);

/** Keep the live dock outside the scroll container, even if a host theme
 * establishes a new containing block there. Embedded panels stay inline. */
export function SheetDock(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const host = useContext(SheetDockHost);
  const narrow = useStudioMobile();
  const studio = props.class === 'stm-studio-dock';
  const tabs = <div {...props} />;
  if (!host || (!studio && !narrow) || props.class === 'stm-studio-segbar') return tabs;

  return (
    <>
      {/* Retain page :has() spacing hooks without a second set of controls. */}
      {!studio && <span hidden aria-hidden="true" class={props.class} style={{ display: 'none' }} />}
      {createPortal(tabs, host)}
    </>
  );
}
