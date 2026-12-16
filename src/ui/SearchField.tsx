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

export function ApiSearch({ value, onChange, placeholder, disabled = false }: {
  value: string; onChange: (value: string) => void; placeholder: string; disabled?: boolean;
}) {
  return (
    <label data-stn-part="search-box" class="stm-api-v5-search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4.5 4.5" />
      </svg>
      <SearchField type="search" aria-label={placeholder} placeholder={placeholder} value={value}
        disabled={disabled} onSearch={onChange} />
    </label>
  );
}
