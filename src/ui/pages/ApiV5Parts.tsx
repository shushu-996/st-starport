import { ApiSearch } from '../SearchField';
export { ApiSearch } from '../SearchField';
import { CardDialog } from '../CardDialog';
import { ActionFeedback } from '../common';
import { TitleBar } from '../TitleBar';
import { type ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';

export function ApiDialog({ title, children, footer, onClose, busy = false, headerAction, studioSheet, problem, className }: {
  className?: string;
  headerAction?: ComponentChildren; studioSheet?: boolean; problem?: string;
  title: string; children: ComponentChildren; footer?: ComponentChildren; onClose: () => void; busy?: boolean;
}) {
  return (
    <CardDialog viewport={studioSheet} className={`stm-api-v5-dialog${className ? ' ' + className : ''}${studioSheet ? ' sp-illustration-sheet' : ''}`}
      title={title} busy={busy} onClose={onClose}>
      <div class="stm-api-v5-dialog-inner">
        <TitleBar dialog title={title} disabled={busy} onClose={onClose}>{headerAction}</TitleBar>
        <div class="stm-api-v5-dialog-body">{children}</div>
        {(footer || problem) && <footer data-stn-part="tools" class="stm-api-v5-actions stn-dialog-actions">
          {problem && <ActionFeedback tone="error" text={problem} />}
          {footer}
        </footer>}
      </div>
    </CardDialog>
  );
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
