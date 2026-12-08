import { bgShadeMode } from '../../core/bgShade';
import { currentBgShadePercent } from '../../look/bgShade';
import { bgShade, setBgShade, setBgShadePercent } from '../../look/look';

export function BgShadeRow() {
  const mode = bgShadeMode(bgShade.value);
  const percent = currentBgShadePercent.value;
  const valueText = percent === 0 ? '0%，不调暗' : `${percent}%`;
  return (
    <div class="stn-bgshade">
      <label class="stn-frow stn-look-frow">
        <span class="stn-frow-k">背景图调暗</span>
        <select class="text_pole stn-select" value={mode}
          onChange={(e) => setBgShade(e.currentTarget.value === 'manual' ? 'manual' : 'auto')}>
          <option value="auto">自动 · 按图的亮度调</option>
          <option value="manual">手动</option>
        </select>
      </label>
      {mode === 'manual' && (
        <div class="stn-bgshade-adjust">
          <input type="range" min={0} max={100} step={1} value={percent}
            aria-label="背景图调暗强度" aria-valuetext={valueText}
            onInput={(e) => setBgShadePercent(e.currentTarget.valueAsNumber, false)}
            onChange={(e) => setBgShadePercent(e.currentTarget.valueAsNumber, true)}
            style={{ '--stn-bgshade-fill': `${percent}%` }} />
          <output aria-hidden="true">{percent}%</output>
          <small>0% 不调暗</small>
        </div>
      )}
    </div>
  );
}
