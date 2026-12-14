import { useEffect, useRef, useState } from 'preact/hooks';

export function StarMemNumInput(props: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  title?: string;
  onCommit: (next: number) => number | void;
}) {
  const [draft, setDraft] = useState(String(props.value));
  const focusedRef = useRef(false);
  const dirtyRef = useRef(false);
  const latestDraftRef = useRef(String(props.value));
  const onCommitRef = useRef(props.onCommit);
  onCommitRef.current = props.onCommit;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!focusedRef.current) {
      const s = String(props.value);
      setDraft(s);
      latestDraftRef.current = s;
      dirtyRef.current = false;
    }
  }, [props.value]);

  const commitRaw = (raw: string, clampOutOfRange: boolean): number | undefined => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const trimmed = raw.trim();
    if (!trimmed) return undefined;
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) return undefined;
    if (!clampOutOfRange) {
      if (typeof props.min === 'number' && parsed < props.min) return undefined;
      if (typeof props.max === 'number' && parsed > props.max) return undefined;
    }
    let finalNum = parsed;
    if (typeof props.min === 'number' && finalNum < props.min) finalNum = props.min;
    if (typeof props.max === 'number' && finalNum > props.max) finalNum = props.max;
    dirtyRef.current = false;
    const ret = onCommitRef.current(finalNum);
    return typeof ret === 'number' ? ret : finalNum;
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (dirtyRef.current) {
        commitRaw(latestDraftRef.current, true);
      }
    };
  }, []);

  return (
    <input
      class="text_pole"
      type="number"
      min={props.min}
      max={props.max}
      step={props.step}
      disabled={props.disabled}
      title={props.title}
      value={draft}
      onFocus={() => {
        focusedRef.current = true;
      }}
      onInput={(e) => {
        const raw = (e.currentTarget as HTMLInputElement).value;
        setDraft(raw);
        latestDraftRef.current = raw;
        dirtyRef.current = true;
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          commitRaw(raw, false);
        }, 320);
      }}
      onBlur={(e) => {
        focusedRef.current = false;
        const raw = (e.currentTarget as HTMLInputElement).value;
        latestDraftRef.current = raw;
        if (!raw.trim() || !Number.isFinite(Number(raw.trim()))) {
          dirtyRef.current = false;
          setDraft(String(props.value));
          return;
        }
        const saved = commitRaw(raw, true);
        setDraft(String(typeof saved === 'number' ? saved : props.value));
      }}
    />
  );
}
