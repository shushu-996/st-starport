import type { JSX, Ref } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';

type Props = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onInput' | 'onSearch'> & {
  value: string;
  onSearch: (text: string) => void;
  inputRef?: Ref<HTMLInputElement>;
};

/** 组词留在输入框内，确认后只通知列表一次。普通输入和清空同步生效。 */
export function SearchField({ value, onSearch, inputRef, ...attrs }: Props) {
  const composing = useRef(false);
  const last = useRef(value);
  const [draft, setDraft] = useState<string | null>(null);
  useLayoutEffect(() => { last.current = value; }, [value]);
  const commit = (text: string) => {
    setDraft(null);
    if (last.current === text) return;
    last.current = text;
    onSearch(text);
  };
  return <input data-stn-part="search" autoComplete="off" {...attrs} ref={inputRef} value={draft ?? value}
    onCompositionStart={() => { composing.current = true; }}
    onCompositionEnd={e => { composing.current = false; commit(e.currentTarget.value); }}
    onInput={e => {
      if (composing.current || (e as InputEvent).isComposing) setDraft(e.currentTarget.value);
      else commit(e.currentTarget.value);
    }} />;
}

/** 外层弹窗在捕获阶段先收到按键。组词或查询未清空时，交给输入框处理。 */
export function searchHandlesEscape(e: KeyboardEvent) {
  return e.key === 'Escape' && e.target instanceof HTMLInputElement
    && e.target.matches('.stm-search-box > input') && (e.isComposing || e.keyCode === 229 || !!e.target.value);
}

/** 普通列表共用搜索框。页面只管理查询和结果，紧凑弹层用 compact。 */
export function SearchBox({ value, onSearch, placeholder, ariaLabel, className = '', inputClassName, compact, disabled, icon = true }: {
  value: string;
  onSearch: (text: string) => void;
  placeholder: string;
  ariaLabel?: string;
  className?: string;
  inputClassName?: string;
  compact?: boolean;
  disabled?: boolean;
  icon?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const clear = () => {
    onSearch('');
    input.current?.focus();
  };
  return (
    <div data-stn-part="search-box" class={`stm-search-box${compact ? ' is-compact' : ''} ${className}`.trim()}>
      {icon && <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
      </svg>}
      <SearchField type="search" inputRef={input} class={inputClassName} aria-label={ariaLabel ?? placeholder}
        placeholder={placeholder} value={value} disabled={disabled} onSearch={onSearch}
        onKeyDown={e => {
          if (!searchHandlesEscape(e)) return;
          e.stopPropagation();
          if (e.isComposing || e.keyCode === 229) return;
          e.preventDefault();
          clear();
        }} />
      {value && <button type="button" class="stm-search-clear" aria-label="清空搜索" disabled={disabled}
        onMouseDown={e => e.preventDefault()} onClick={clear}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
      </button>}
    </div>
  );
}

export function ApiSearch({ value, onChange, placeholder, disabled }: {
  value: string; onChange: (value: string) => void; placeholder: string; disabled?: boolean;
}) {
  return <SearchBox className="stm-api-v5-search" value={value} onSearch={onChange}
    placeholder={placeholder} disabled={disabled} />;
}
