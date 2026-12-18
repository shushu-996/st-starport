import { ApiSearch } from '../SearchField';
export { ApiSearch } from '../SearchField';
import { useCardOverlay } from './CardLocalNav';
import { type ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';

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
    <dialog data-stn-part="dialog" data-stn-frame={studioSheet ? 'viewport' : undefined} class={`stn-scope stm-api-v5-dialog${studioSheet ? ' sp-illustration-sheet' : ''}`} ref={ref} aria-label={title}
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}
      onClick={(event) => { if (!busy && event.target === event.currentTarget) onClose(); }}>
      <div class="stm-api-v5-dialog-inner">
        <header class="stm-api-v5-between"><strong>{title}</strong>{headerAction}
          <button data-stn-part="icon" type="button" class="stm-api-v5-icon-button" aria-label="关闭" onClick={onClose} disabled={busy}>×</button>
        </header>
        <div class="stm-api-v5-dialog-body">{children}</div>
        {footer && <footer data-stn-part="tools" class="stm-api-v5-actions">{footer}</footer>}
      </div>
    </dialog>
  );
  return createPortal(host ? <div data-stn-part="overlay" ref={backdrop} class="stm-card-local-overlay"
    onClick={e => { if (!busy && e.currentTarget === e.target) onClose(); }}>{node}</div> : node, host ?? document.body);
}

/** Keep the editor mounted while browsing long source and model lists. */
export function ApiChoiceField({ title, options, value, placeholder, onPick, filter }: {
  filter?: boolean;
  title: string;
  options: readonly { value: string; label: string }[];
  value: string;
  placeholder?: string;
  onPick: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = options.find(o => o.value === value);
  const close = () => {
    setOpen(false);
    setQuery('');
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  };
  const terms = query.trim().normalize('NFKC').toLowerCase().split(/\s+/);
  const results = open ? options.filter(o => {
    const text = (o.label + ' ' + o.value).normalize('NFKC').toLowerCase();
    return terms.every(q => text.includes(q));
  }) : [];
  return <>
    <button data-stn-part={filter ? 'filter' : 'field'} class="mem-api-choice" type="button" ref={trigger} aria-haspopup="dialog" aria-expanded={open}
      aria-label={title + '，' + (selected?.label || placeholder || value)} onClick={() => setOpen(true)}>
      <span>{selected?.label || placeholder || value}</span><span aria-hidden="true">›</span>
    </button>
    {open && <ApiDialog title={title} onClose={close}>
      {options.length > 5 && <ApiSearch value={query} onChange={setQuery} placeholder={'搜索' + title}/>}
      <div data-stn-part="options" class="mem-api-results">
        {results.map(o => <button data-stn-part="option" key={o.value} class="mem-api-choice" type="button" aria-pressed={o.value === value}
          onClick={() => { if (o.value !== value) onPick(o.value); close(); }}>
          <span>{o.label}</span>{o.value === value && <span aria-hidden="true">✓</span>}
        </button>)}
        {!results.length && <p role="status" class="stm-api-v5-empty">没有匹配项，换个关键词试试。</p>}
      </div>
    </ApiDialog>}
  </>;
}
