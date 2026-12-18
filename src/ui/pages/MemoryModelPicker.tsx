import { useRef, useState } from 'preact/hooks';
import { SearchField } from '../SearchField';
import { MemoryIcon } from './MemoryLesson';
import { ApiDialog } from './ApiV5Parts';
import { ApiVaultSection } from './ApiVaultSection';
import { isLukerApiHost, type ApiMode } from '../../tools/studio/apiVault';

type Channel = { id: string; label: string; model?: string; disabled?: boolean };

export function MemoryLibraryButton({ mode = 'cc', onStored }: { mode?: ApiMode; onStored?: (name: string) => void }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  };
  return <>
    <button data-stn-part="icon" ref={trigger} type="button" class="mem-help" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      管理连接库<MemoryIcon name="right"/>
    </button>
    {open && <ApiDialog title="星航台 · API 连接库" onClose={close}
      footer={<button type="button" class="primary" onClick={close}>返回星忆</button>}>
      <ApiVaultSection libraryOnly={isLukerApiHost() ? mode : 'cc'}
        onStored={entry => { onStored?.(entry.name); close(); }}/>
    </ApiDialog>}
  </>;
}

/** The caller owns selection, so a wizard choice stays a draft until its confirmation step. */
export function MemoryModelPicker({ options, value, choose, mode = 'cc' }: {
  options: readonly Channel[];
  value: string;
  choose: (id: string) => void;
  mode?: ApiMode;
}) {
  const [query, setQuery] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const search = (text: string) => {
    setQuery(text);
    if (list.current) list.current.scrollTop = 0;
  };
  const terms = query.normalize('NFKC').trim().toLowerCase().split(/\s+/);
  const visible = options.filter(ch => {
    const text = (ch.label + ' ' + (ch.model || '')).normalize('NFKC').toLowerCase();
    return terms.every(term => text.includes(term));
  });
  return <div class="mem-model-picker">
    <div class="mem-heading">
      <small aria-live="polite">{query.trim() ? '找到 ' + visible.length + ' 项' : '共 ' + options.length + ' 项'}</small>
      <MemoryLibraryButton mode={mode} onStored={search}/>
    </div>
    <label data-stn-part="search-box" class="mem-find"><MemoryIcon name="search"/>
      <SearchField type="search" value={query} onSearch={search} placeholder="搜索连接名称或模型" aria-label="搜索连接名称或模型"/>
    </label>
    <div data-stn-part="options" class="mem-model-list" ref={list}>
      {visible.map(ch => {
        const suffix = ch.model ? '（' + ch.model + '）' : '';
        const split = suffix && ch.label.endsWith(suffix);
        return <button data-stn-part="option" type="button" key={ch.id} class="mem-model-row" disabled={ch.disabled} aria-pressed={!ch.disabled && ch.id === value}
          onClick={() => choose(ch.id)}>
          <span>{split ? ch.label.slice(0, -suffix.length) : ch.label}{split && <small>{ch.model}</small>}</span>
          {!ch.disabled && ch.id === value && <MemoryIcon name="yes"/>}
        </button>;
      })}
      {!visible.length && <div class="mem-heading"><small>没有匹配的连接</small>
        <button data-stn-action="text" type="button" class="mem-help" onClick={() => search('')}>清空搜索</button>
      </div>}
    </div>
  </div>;
}
