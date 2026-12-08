import { useEffect, useRef, useState } from 'preact/hooks';
import { bgShadeMode, parseBgShadePercent } from '../../core/bgShade';
import { currentBgShadePercent } from '../../look/bgShade';
import { bgShade, setBgShade, setBgShadePercent } from '../../look/look';

export function BgShadeRow() {
  const mode = bgShadeMode(bgShade.value);
  const percent = currentBgShadePercent.value;
  const [drag, setDrag] = useState<number | null>(null);
  const [typed, setTyped] = useState<string | null>(null);
  const entry = useRef<HTMLInputElement>(null);
  const editing = useRef(false);
  const shown = drag ?? (typed === null ? null : parseBgShadePercent(typed)) ?? percent;

  function finishEntry(input: HTMLInputElement, cancel = false) {
    if (!editing.current) return;
    editing.current = false;
    const value = cancel ? null : parseBgShadePercent(input.value);
    // Commit before letting the controls fall back to the stored percentage.
    if (value !== null && value !== currentBgShadePercent.peek()) setBgShadePercent(value);
    input.value = String(currentBgShadePercent.peek());
    setTyped(null);
  }

  useEffect(() => {
    // On touch, the next tap can hide or unmount the panel before the field blurs.
    function outsidePress(event: PointerEvent) {
      const input = entry.current;
      if (!input || !editing.current || input.parentElement?.contains(event.target as Node)) return;
      finishEntry(input);
      input.blur();
    }
    document.addEventListener('pointerdown', outsidePress, true);
    return () => document.removeEventListener('pointerdown', outsidePress, true);
  }, []);
  const valueText = shown === 0 ? '0%，不调暗' : `${shown}%`;
  return (
    <div class="stn-bgshade">
      <label class="stn-frow stn-look-frow">
        <span class="stn-frow-k">背景图调暗</span>
        <select aria-label="背景图调暗" class="text_pole stn-select" value={mode}
          onChange={(e) => {
            setDrag(null);
            editing.current = false;
            setTyped(null);
            setBgShade(e.currentTarget.value === 'manual' ? 'manual' : 'auto');
          }}>
          <option value="auto">自动 · 按图的亮度调</option>
          <option value="manual">手动</option>
        </select>
      </label>
      {mode === 'manual' && (
        <div class="stn-bgshade-adjust">
          <input type="range" min={0} max={100} step={1} value={shown}
            aria-label="背景图调暗强度" aria-valuetext={valueText}
            /* Keep drag updates local: changing the root shade every time repaints the full wallpaper. */
            onInput={(e) => setDrag(e.currentTarget.valueAsNumber)}
            onChange={(e) => {
              setBgShadePercent(e.currentTarget.valueAsNumber);
              setDrag(null);
            }}
            onBlur={() => setDrag(null)}
            style={{ '--stn-bgshade-fill': `${shown}%` }} />
          <label class="stn-bgshade-entry">
            <input ref={entry} type="text" inputMode="numeric" enterKeyHint="done" maxLength={9}
              aria-label="输入调暗百分比" placeholder={String(percent)} value={typed ?? String(shown)}
              onFocus={(e) => {
                editing.current = true;
                // A blank edit field makes the first mobile keystroke replace the old value.
                e.currentTarget.value = '';
                setTyped('');
              }}
              onInput={(e) => {
                editing.current = true;
                setTyped(e.currentTarget.value);
              }}
              onCompositionEnd={(e) => setTyped(e.currentTarget.value)}
              onChange={(e) => finishEntry(e.currentTarget)}
              onBlur={(e) => finishEntry(e.currentTarget)}
              onKeyDown={(e) => {
                if (e.isComposing || (e.key !== 'Enter' && e.key !== 'Escape')) return;
                e.preventDefault();
                e.stopPropagation();
                finishEntry(e.currentTarget, e.key === 'Escape');
                e.currentTarget.blur();
              }} />
            <span aria-hidden="true">%</span>
          </label>
          <small>松手或输完应用 · 0% 不调暗</small>
        </div>
      )}
    </div>
  );
}
