import { useCardOverlay } from './CardLocalNav';
import { type ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';

export function ApiSearch({ value, onChange, placeholder, disabled = false }: {
  value: string; onChange: (value: string) => void; placeholder: string; disabled?: boolean;
}) {
  const [draft, setDraft] = useState(value);
  const composing = useRef(false);
  useEffect(() => { if (!composing.current) setDraft(value); }, [value]);
  return (
    <label class="stm-api-v5-search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4.5 4.5" />
      </svg>
      <input type="search" aria-label={placeholder} placeholder={placeholder} value={draft} disabled={disabled}
        onCompositionStart={() => { composing.current = true; }}
        onCompositionEnd={(event) => {
          composing.current = false;
          const next = event.currentTarget.value;
          setDraft(next);
          onChange(next);
        }}
        onInput={(event) => {
          const next = event.currentTarget.value;
          setDraft(next);
          if (!composing.current) onChange(next);
        }} />
    </label>
  );
}

export function ApiDialog({ title, children, footer, onClose, busy = false, headerAction, studioSheet }: {
  headerAction?: ComponentChildren; studioSheet?: boolean;
  title: string; children: ComponentChildren; footer?: ComponentChildren; onClose: () => void; busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { host, backdrop } = useCardOverlay(onClose, busy);
  useEffect(() => {
    const dialog = ref.current;
    if (host) dialog?.show();
    else dialog?.showModal();
    return () => dialog?.close();
  }, [host]);
  const node = (
    <dialog class={`stn-scope stm-api-v5-dialog${studioSheet ? ' sp-illustration-sheet' : ''}`} ref={ref} aria-label={title}
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}
      onClick={(event) => { if (!busy && event.target === event.currentTarget) onClose(); }}>
      <div class="stm-api-v5-dialog-inner">
        <header class="stm-api-v5-between"><strong>{title}</strong>{headerAction}
          <button type="button" class="stm-api-v5-icon-button" aria-label="关闭" onClick={onClose} disabled={busy}>×</button>
        </header>
        <div class="stm-api-v5-dialog-body">{children}</div>
        {footer && <footer class="stm-api-v5-actions">{footer}</footer>}
      </div>
    </dialog>
  );
  return createPortal(host ? <div ref={backdrop} class="stm-card-local-overlay"
    onClick={e => { if (!busy && e.currentTarget === e.target) onClose(); }}>{node}</div> : node, host ?? document.body);
}
