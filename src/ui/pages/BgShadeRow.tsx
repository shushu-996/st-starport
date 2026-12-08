import { useEffect, useRef } from 'preact/hooks';
import { bgShadeMode, parseBgShadePercent } from '../../core/bgShade';
import { currentBgShadePercent } from '../../look/bgShade';
import { bgShade, setBgShade, setBgShadePercent } from '../../look/look';

const PRESETS = [
  { label: '关闭', value: 0 },
  { label: '浅', value: 25 },
  { label: '中', value: 50 },
  { label: '暗', value: 75 },
  { label: '最暗', value: 100 },
];

export function BgShadeRow() {
  const mode = bgShadeMode(bgShade.value);
  const percent = currentBgShadePercent.value;
  const entryGroup = useRef<HTMLLabelElement>(null);
  const entry = useRef<HTMLInputElement>(null);
  const selectionSlot = useRef(0);
  const selectedIndex = PRESETS.findIndex((preset) => preset.value === percent);
  if (selectedIndex >= 0) selectionSlot.current = selectedIndex;

  function applyPercent(value: number, deferPaint = false) {
    if (value !== currentBgShadePercent.peek()) setBgShadePercent(value, deferPaint);
  }

  function finishEntry(input: HTMLInputElement, cancel = false) {
    const value = cancel ? null : parseBgShadePercent(input.value);
    if (input.value !== '') input.value = '';
    if (value !== null) applyPercent(value, true);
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
          <div class="stn-bgshade-presets" role="group" aria-label="背景图调暗档位"
            style={{ '--stn-bgshade-slot': selectionSlot.current }}>
            {PRESETS.map(({ label, value }) => (
              <button key={value} type="button" title={`${value}%`} aria-pressed={value === percent}
                onClick={() => applyPercent(value)}>{label}</button>
            ))}
            <span class="stn-bgshade-selection" aria-hidden="true"
              data-custom-value={selectedIndex < 0 ? '' : undefined} />
          </div>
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
          <small>点选档位，或直接输入百分比。</small>
        </div>
      )}
    </div>
  );
}
