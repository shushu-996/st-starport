import type { JSX } from 'preact';
import { useState } from 'preact/hooks';

type Props = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onInput'> & {
  value: number | string;
  onInput?: JSX.GenericEventHandler<HTMLInputElement>;
};

/** Keep the user's draft, including an empty value, until they finish editing. */
export function StudioNumber({value, onInput, onChange, ...props}: Props) {
  const [draft, setDraft] = useState<string>();
  return <input {...props} value={draft ?? value}
    onInput={event => setDraft(event.currentTarget.value)}
    onBlur={event => {
      if (draft !== undefined && !event.currentTarget.validity.badInput) {
        if (event.currentTarget.value || value === '' || props.placeholder) {
          (onInput || onChange)?.(event);
        }
      }
      setDraft(undefined);
      props.onBlur?.(event);
    }}
    onKeyDown={event => {
      if (event.key === 'Enter') event.currentTarget.blur();
      props.onKeyDown?.(event);
    }} />;
}
