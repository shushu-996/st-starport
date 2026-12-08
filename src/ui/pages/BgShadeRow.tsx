import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { bgShadeMode, parseBgShadePercent } from '../../core/bgShade';
import { currentBgShadePercent } from '../../look/bgShade';
import { bgShade, setBgShade, setBgShadePercent } from '../../look/look';

export function BgShadeRow() {
  const mode = bgShadeMode(bgShade.value);
  const percent = currentBgShadePercent.value;
  const pendingDrag = useRef<number | null>(null);
  const range = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const entryGroup = useRef<HTMLDivElement>(null);
  const entry = useRef<HTMLInputElement>(null);
  const shown = preview ?? percent;

  function paintSlider(value: number) {
    const slider = range.current;
    if (!slider) return;
    if (slider.valueAsNumber !== value) slider.valueAsNumber = value;
    slider.style.setProperty('--stn-bgshade-fill', `${value}%`);
    slider.setAttribute('aria-valuetext', value === 0 ? '0%，不调暗' : `${value}%`);
  }

  useLayoutEffect(() => {
    if (pendingDrag.current === null) paintSlider(shown);
  }, [mode, shown]);

  function finishDrag(cancel = false) {
    const value = pendingDrag.current;
    if (value === null) return; // Ignore late/duplicate change events with no uncommitted drag.
    pendingDrag.current = null;
    if (!cancel && value !== currentBgShadePercent.peek()) setBgShadePercent(value);
    const saved = currentBgShadePercent.peek();
    paintSlider(saved);
    if (entry.current) entry.current.placeholder = String(saved);
  }

  function finishEntry(input: HTMLInputElement, cancel = false) {
    const value = cancel ? null : parseBgShadePercent(input.value);
    if (value !== null) {
      pendingDrag.current = null;
      if (value !== currentBgShadePercent.peek()) setBgShadePercent(value);
    }
    paintSlider(currentBgShadePercent.peek());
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
  return (
    <div class="stn-bgshade">
      <label class="stn-frow stn-look-frow">
        <span class="stn-frow-k">背景图调暗</span>
        <select aria-label="背景图调暗" class="text_pole stn-select" value={mode}
          onChange={(e) => {
            finishDrag();
            setPreview(null);
            setBgShade(e.currentTarget.value === 'manual' ? 'manual' : 'auto');
          }}>
          <option value="auto">自动 · 按图的亮度调</option>
          <option value="manual">手动</option>
        </select>
      </label>
      {mode === 'manual' && (
        <div class="stn-bgshade-adjust">
          <input ref={range} type="range" min={0} max={100} step={1}
            aria-label="背景图调暗强度"
            onInput={(e) => {
              // Keep native dragging out of component render and wallpaper updates.
              const value = e.currentTarget.valueAsNumber;
              pendingDrag.current = value;
              paintSlider(value);
              if (entry.current) entry.current.placeholder = String(value);
            }}
            onChange={() => {
              if (pendingDrag.current !== null) finishDrag();
              else paintSlider(preview ?? currentBgShadePercent.peek());
            }}
            onPointerUp={() => finishDrag()}
            onTouchEnd={() => finishDrag()}
            onPointerCancel={() => finishDrag(true)}
            onBlur={() => finishDrag()} />
          <div class="stn-bgshade-edit" ref={entryGroup}>
            <label class="stn-bgshade-entry">
              <input ref={entry} type="text" inputMode="numeric" enterKeyHint="done"
                autocomplete="off" aria-label="输入调暗百分比" placeholder={String(percent)}
                onFocus={() => finishDrag()}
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
          </div>
          <small>拖动松手生效 · 0% 不调暗</small>
        </div>
      )}
    </div>
  );
}
