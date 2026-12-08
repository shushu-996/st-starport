import { useEffect, useRef, useState } from 'preact/hooks';
import { bgShadeMode, parseBgShadePercent } from '../../core/bgShade';
import { currentBgShadePercent } from '../../look/bgShade';
import { bgShade, setBgShade, setBgShadePercent } from '../../look/look';

export function BgShadeRow() {
  const mode = bgShadeMode(bgShade.value);
  const percent = currentBgShadePercent.value;
  const [drag, setDrag] = useState<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const entryGroup = useRef<HTMLDivElement>(null);
  const entry = useRef<HTMLInputElement>(null);
  const shown = drag ?? preview ?? percent;

  function finishEntry(input: HTMLInputElement, cancel = false) {
    const value = cancel ? null : parseBgShadePercent(input.value);
    if (value !== null && value !== currentBgShadePercent.peek()) setBgShadePercent(value);
    // Never write into the native editor during typing, selection, or IME updates.
    if (input.value !== '') input.value = '';
    setPreview(null);
  }

  useEffect(() => {
    // A tap outside can dismiss the whole panel before its input gets a blur event.
    function outsidePress(event: PointerEvent) {
      const input = entry.current;
      const group = entryGroup.current;
      if (!input?.value || !group || event.composedPath().includes(group)) return;
      finishEntry(input);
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
            setPreview(null);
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
          <div class="stn-bgshade-edit" ref={entryGroup}>
            <label class="stn-bgshade-entry">
              <input ref={entry} type="text" inputMode="numeric" enterKeyHint="done"
                autocomplete="off" aria-label="输入调暗百分比" placeholder={String(drag ?? percent)}
                onInput={(e) => setPreview(parseBgShadePercent(e.currentTarget.value))}
                onCompositionEnd={(e) => setPreview(parseBgShadePercent(e.currentTarget.value))}
                onBlur={(e) => finishEntry(e.currentTarget)}
                onKeyDown={(e) => {
                  if (e.isComposing || e.keyCode === 229 || (e.key !== 'Enter' && e.key !== 'Escape')) return;
                  e.preventDefault();
                  e.stopPropagation();
                  finishEntry(e.currentTarget, e.key === 'Escape');
                  e.currentTarget.blur();
                }} />
              <span aria-hidden="true">%</span>
            </label>
            <button type="button" class="stn-btn stn-btn-small stn-bgshade-confirm" aria-label="确定调暗百分比"
              onClick={() => {
                const input = entry.current;
                if (input) { finishEntry(input); input.blur(); }
              }}>确定</button>
          </div>
          <small>拖动松手生效 · 0% 不调暗</small>
        </div>
      )}
    </div>
  );
}
