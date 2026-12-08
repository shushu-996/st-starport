import { useState } from 'preact/hooks';
import { bgShadeMode, parseBgShadePercent } from '../../core/bgShade';
import { currentBgShadePercent } from '../../look/bgShade';
import { bgShade, setBgShade, setBgShadePercent } from '../../look/look';

export function BgShadeRow() {
  const mode = bgShadeMode(bgShade.value);
  const percent = currentBgShadePercent.value;
  const [drag, setDrag] = useState<number | null>(null);
  const [typed, setTyped] = useState<string | null>(null);
  const shown = drag ?? percent;
  const valueText = shown === 0 ? '0%，不调暗' : `${shown}%`;
  return (
    <div class="stn-bgshade">
      <label class="stn-frow stn-look-frow">
        <span class="stn-frow-k">背景图调暗</span>
        <select aria-label="背景图调暗" class="text_pole stn-select" value={mode}
          onChange={(e) => {
            setDrag(null);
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
            <input type="text" inputMode="numeric" enterKeyHint="done" maxLength={9}
              aria-label="输入调暗百分比" value={typed ?? String(shown)}
              onFocus={(e) => e.currentTarget.select()}
              onInput={(e) => setTyped(e.currentTarget.value)}
              onBlur={(e) => {
                const value = parseBgShadePercent(e.currentTarget.value);
                setTyped(null);
                if (value !== null && value !== percent) setBgShadePercent(value);
              }}
              onKeyDown={(e) => {
                if (e.isComposing || (e.key !== 'Enter' && e.key !== 'Escape')) return;
                e.preventDefault();
                e.stopPropagation();
                if (e.key === 'Escape') e.currentTarget.value = String(percent);
                e.currentTarget.blur();
              }} />
            <span aria-hidden="true">%</span>
          </label>
          <small>松手应用 · 0% 不调暗</small>
        </div>
      )}
    </div>
  );
}
