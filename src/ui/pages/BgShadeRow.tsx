import { useEffect, useRef } from 'preact/hooks';
import { bgShadeMode, parseBgShadePercent } from '../../core/bgShade';
import { currentBgShadePercent } from '../../look/bgShade';
import { bgShade, setBgShade, setBgShadePercent } from '../../look/look';

const PRESETS = [0, 25, 50, 75, 100];

export function BgShadeRow() {
  const mode = bgShadeMode(bgShade.value);
  const percent = currentBgShadePercent.value;
  const entryGroup = useRef<HTMLLabelElement>(null);
  const entry = useRef<HTMLInputElement>(null);

  function applyPercent(value: number) {
    if (value !== currentBgShadePercent.peek()) setBgShadePercent(value);
  }

  function finishEntry(input: HTMLInputElement, cancel = false) {
    const value = cancel ? null : parseBgShadePercent(input.value);
    if (input.value !== '') input.value = '';
    if (value !== null) applyPercent(value);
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
          onChange={(e) => setBgShade(e.currentTarget.value === 'manual' ? 'manual' : 'auto')}>
          <option value="auto">自动 · 按图的亮度调</option>
          <option value="manual">手动</option>
        </select>
      </label>
      {mode === 'manual' && (
        <div class="stn-bgshade-adjust">
          <div class="stn-bgshade-presets" role="group" aria-label="常用调暗强度">
            {PRESETS.map((value) => (
              <button key={value} type="button" aria-pressed={value === percent}
                onClick={() => applyPercent(value)}>{value}%</button>
            ))}
          </div>
          <small>也可直接输入 · 0% 不调暗</small>
          <label class="stn-bgshade-entry" ref={entryGroup}>
            <input ref={entry} type="text" inputMode="numeric" enterKeyHint="done"
              autocomplete="off" aria-label="输入调暗百分比" placeholder={String(percent)}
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
      )}
    </div>
  );
}
