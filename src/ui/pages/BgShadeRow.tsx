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
  const entry = useRef<HTMLInputElement>(null);
  const draftValue = useRef('');
  const selectionSlot = useRef(0);
  const selectedIndex = PRESETS.findIndex((preset) => preset.value === percent);
  if (selectedIndex >= 0) selectionSlot.current = selectedIndex;

  function applyPercent(value: number, deferPaint = false) {
    if (value !== currentBgShadePercent.peek()) setBgShadePercent(value, deferPaint);
  }

  function finishEntry(input: HTMLInputElement, cancel = false, deferDomClear = false) {
    const raw = draftValue.current || input.value;
    draftValue.current = '';
    const value = cancel ? null : parseBgShadePercent(raw);
    if (input.value !== '') {
      if (deferDomClear) {
        // 等原生 blur 先让 Android IME 干净断开 InputConnection，再清空节点文本，避免与软键盘收起 IPC 撞锁
        queueMicrotask(() => {
          if (document.activeElement !== input && input.value !== '') input.value = '';
        });
      } else {
        input.value = '';
      }
    }
    if (value !== null) applyPercent(value, true);
  }

  useEffect(() => {
    // 若通过点击背景遮罩直接卸载整个面板（未触发 blur），卸载前仍确保将已输入的百分比落盘
    return () => {
      const raw = draftValue.current;
      draftValue.current = '';
      if (!raw) return;
      const value = parseBgShadePercent(raw);
      if (value !== null) applyPercent(value, true);
    };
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
          <div data-stn-part="segments" class="stn-bgshade-presets" role="group" aria-label="背景图调暗档位"
            style={{ '--stn-bgshade-slot': selectionSlot.current }}>
            {PRESETS.map(({ label, value }) => (
              <button key={value} type="button" title={`${value}%`} aria-pressed={value === percent}
                onClick={() => applyPercent(value)}>{label}</button>
            ))}
            <span data-stn-part="segment-indicator" class="stn-bgshade-selection" aria-hidden="true"
              data-custom-value={selectedIndex < 0 ? '' : undefined} />
          </div>
          <label class="stn-bgshade-entry">
            <input ref={entry} type="text" inputMode="numeric" enterKeyHint="done"
              autocomplete="off" aria-label="输入调暗百分比" placeholder={String(percent)}
              onInput={(e) => { draftValue.current = e.currentTarget.value; }}
              onBlur={(e) => finishEntry(e.currentTarget, false, true)}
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
