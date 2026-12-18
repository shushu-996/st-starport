import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';

export function StudioFold({ mobile, title, meta, children, initialOpen, embedded }: {
  mobile: boolean; title: string; meta: string; children: ComponentChildren; initialOpen?: boolean; embedded?: boolean;
}) {
  if (!mobile) return <>{children}</>;
  return <details data-stn-part={embedded ? 'subsection' : 'card'} class="stm-studio-fold" open={initialOpen}>
    <summary data-stn-part="fold-trigger">{title}<small>{meta}</small></summary>
    {children}
  </details>;
}

/** A fold with independent controls. Keep the controls outside the toggle so
 * pressing Save / More never toggles the card or hides a file picker. */
export function StudioActionFold({ mobile, title, meta, actions, children }: {
  mobile: boolean; title: string; meta: string; actions: ComponentChildren; children: ComponentChildren;
}) {
  const [open, setOpen] = useState(true);
  if (!mobile) return <>{children}</>;
  return <section data-stn-part="card" class="sp-action-fold">
    <div class="sp-action-head">
      <button data-stn-part="fold-trigger" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">{open ? '▾' : '▸'}</span>{title}
      </button>
      {open ? actions : <small>{meta}</small>}
    </div>
    <div class="sp-action-body" hidden={!open}>{children}</div>
  </section>;
}
