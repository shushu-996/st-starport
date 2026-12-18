import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { useFocusSection } from '../views';
import './AppearanceFold.css';

const prefix = 'st-starport.appearance.fold.';
const memory = new Map<string,boolean>();

function remembered(key: string) {
  if (!memory.has(key)) {
    let open = false;
    try { open = localStorage.getItem(prefix + key) === '1'; } catch { /* Session only. */ }
    memory.set(key,open);
  }
  return memory.get(key)!;
}

function remember(key: string, open: boolean) {
  if (memory.get(key) === open) return;
  memory.set(key,open);
  try { localStorage.setItem(prefix + key, open ? '1' : '0'); }
  catch { /* The session still remembers when storage is unavailable. */ }
}

interface Props {
  id: string;
  title: string;
  summary?: ComponentChildren;
  children: ComponentChildren;
  hint?: string;
  actions?: ComponentChildren;
  bookmark?: boolean;
  className?: string;
  /** Filter results open temporarily without changing normal browsing preferences. */
  temporary?: boolean;
}

export function AppearanceFold({id,title,summary,children,hint,actions,bookmark,className,temporary=false}: Props) {
  const ref = useRef<HTMLDetailsElement>(null);
  useFocusSection(title,ref,()=>{ if (ref.current) ref.current.open=true; });
  // Keep controls mounted so folding never discards a draft or a file selection.
  useLayoutEffect(() => {
    const node = ref.current!;
    node.open = temporary || remembered(id);
    return () => { if (!temporary) remember(id,node.open); };
  },[id,temporary]);
  return <details ref={ref} data-studio-fold={id}
    class={'stm-appearance-fold ' + (className ?? 'stn-card-section')}
    data-stn-part={className === "stm-ink-fold" ? "subsection" : "card"} data-stn-bookmark={bookmark ? 'heading' : undefined}
    data-temporary={temporary || undefined}
    onToggle={e => { if (!temporary) remember(id,e.currentTarget.open); }}>
    <summary data-stn-part="fold-trigger" class="stn-card-section-head">
      <span class="stn-card-section-top">
        <span class="stn-card-section-title">{title}</span>
        {summary != null && <small>{summary}</small>}
      </span>
    </summary>
    <section class="stm-appearance-content">
      {actions && <div class="stn-card-section-actions">{actions}</div>}
      {hint && <p class="stn-card-section-hint">{hint}</p>}
      {children}
    </section>
  </details>;
}

export function AppearanceFoldActions() {
  const change = (button: HTMLButtonElement, open: boolean) => {
    const page = button.closest('.stm-looks-subpage, [data-fold-scope]');
    page?.querySelectorAll<HTMLDetailsElement>('details[data-studio-fold]').forEach(node => {
      node.open = open;
      if (!node.hasAttribute('data-temporary')) remember(node.dataset.studioFold!,open);
    });
  };
  return <div data-stn-part="tools" class="stm-fold-actions" role="group" aria-label="当前页分区">
    <button type="button" class="stm-text-btn" data-stn-action="text" onClick={e=>change(e.currentTarget,true)}>全部展开</button>
    <button type="button" class="stm-text-btn" data-stn-action="text" onClick={e=>change(e.currentTarget,false)}>全部收起</button>
  </div>;
}
