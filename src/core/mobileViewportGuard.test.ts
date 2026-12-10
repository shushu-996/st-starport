import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createViewportFreezeController,
  createViewportWidthChanges,
  isTextEntryTarget,
} from './mobileViewportGuard';

describe('mobileViewportGuard', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('accurately distinguishes soft-keyboard text inputs from non-text controls', () => {
    expect(isTextEntryTarget({ tagName: 'INPUT', type: 'text' })).toBe(true);
    expect(isTextEntryTarget({ tagName: 'INPUT', type: 'number' })).toBe(true);
    expect(isTextEntryTarget({ tagName: 'INPUT', type: 'search' })).toBe(true);
    expect(isTextEntryTarget({ tagName: 'TEXTAREA' })).toBe(true);
    expect(isTextEntryTarget({ tagName: 'DIV', isContentEditable: true })).toBe(true);

    expect(isTextEntryTarget({ tagName: 'INPUT', type: 'range' })).toBe(false);
    expect(isTextEntryTarget({ tagName: 'INPUT', type: 'checkbox' })).toBe(false);
    expect(isTextEntryTarget({ tagName: 'INPUT', type: 'button' })).toBe(false);
    expect(isTextEntryTarget({ tagName: 'INPUT', type: 'color' })).toBe(false);
    expect(isTextEntryTarget({ tagName: 'INPUT', type: 'text', readOnly: true })).toBe(false);
    expect(isTextEntryTarget({ tagName: 'INPUT', type: 'text', disabled: true })).toBe(false);
    expect(isTextEntryTarget({ tagName: 'BUTTON' })).toBe(false);
    expect(isTextEntryTarget(null)).toBe(false);
  });

  it('skips height-only resize bursts from mobile keyboards and fires only on real width changes', () => {
    const widths = createViewportWidthChanges(390);
    const calls: number[] = [];
    const off = widths.subscribe((w) => calls.push(w));

    // Height-only changes deliver the same width and don't wake consumers.
    widths.update(390);
    widths.update(390);
    widths.update(0);
    expect(calls).toEqual([]);

    widths.update(844);
    widths.update(844);
    expect(calls).toEqual([844]);
    off();
    widths.update(390);
    expect(calls).toEqual([844]);
  });

  it('keeps --stn-full-vh frozen across keyboard open & slide-down frames and defers heavy tasks until settled', () => {
    let vp = { width: 390, height: 820 };
    let nowMs = 1000;
    const vhWrites: number[] = [];
    const kbStates: boolean[] = [];

    const ctrl = createViewportFreezeController({
      getViewportSize: () => vp,
      setFullVhPx: (px) => vhWrites.push(px),
      setKeyboardEditingClass: (on) => kbStates.push(on),
      now: () => nowMs,
      requestFrame: (cb) => Number(setTimeout(cb, 16)),
      cancelFrame: (id) => clearTimeout(id),
    });

    expect(vhWrites).toEqual([820]);

    // 1. 点进百分比输入框，软键盘弹出使视口高度缩到 460：--stn-full-vh 绝不能跟着缩
    ctrl.onFocusIn({ tagName: 'INPUT', type: 'text' });
    expect(kbStates).toEqual([true]);
    vp = { width: 390, height: 460 };
    ctrl.onViewportResize();
    expect(ctrl.getFullHeight()).toBe(820);
    expect(vhWrites).toEqual([820]);

    // 2. 点旁边空白（甚至点档位按钮 BUTTON）失焦收键盘：立刻移除 stn-kb-editing，且排队任务等键盘收完再跑
    ctrl.onFocusOut({ tagName: 'BUTTON' });
    expect(kbStates).toEqual([true, false]);

    const taskOrder: string[] = [];
    const saveTask = () => taskOrder.push('save');
    const shadeTask = () => taskOrder.push('shade');
    ctrl.scheduleAfterSettle(shadeTask);
    ctrl.scheduleAfterSettle(saveTask);
    ctrl.scheduleAfterSettle(saveTask); // 同一引用自动去重

    // 3. 模拟 Android 软键盘在 200ms 内分多帧下滑（460 -> 540 -> 660 -> 760 -> 820）
    for (const h of [540, 660, 760, 820]) {
      nowMs += 45;
      vi.advanceTimersByTime(45);
      vp = { width: 390, height: h };
      ctrl.onViewportResize();
      // 下滑动画中途零写入、延后任务尚未抢跑
      expect(vhWrites).toEqual([820]);
      expect(taskOrder).toEqual([]);
    }

    // 4. 键盘动画停止后静置 130ms，延后任务一次性干净执行，且因静止高度仍是 820 无需重复写 DOM
    nowMs += 135;
    vi.advanceTimersByTime(135);
    expect(vhWrites).toEqual([820]);
    expect(taskOrder).toEqual(['shade', 'save']);
  });

  it('extends the keyboard-close quiet period without reading viewport geometry in visual resize events', () => {
    const getViewportSize = vi.fn(() => ({ width: 390, height: 820 }));
    const saved = vi.fn();
    const ctrl = createViewportFreezeController({
      getViewportSize,
      setFullVhPx: () => {},
      setKeyboardEditingClass: () => {},
    });
    ctrl.onFocusIn({ tagName: 'INPUT' });
    ctrl.onFocusOut(null);
    ctrl.scheduleAfterSettle(saved);
    for (let i = 0; i < 3; i++) {
      vi.advanceTimersByTime(60);
      ctrl.onVisualViewportResize();
    }
    expect(getViewportSize).toHaveBeenCalledTimes(1);
    expect(saved).not.toHaveBeenCalled();
    vi.advanceTimersByTime(135);
    expect(saved).toHaveBeenCalledTimes(1);
  });

  it('flushes deferred tasks immediately on pagehide/backgrounding so user edits are never lost', () => {
    const vp = { width: 390, height: 820 };
    let saved = false;
    const ctrl = createViewportFreezeController({
      getViewportSize: () => vp,
      setFullVhPx: () => {},
      setKeyboardEditingClass: () => {},
    });

    ctrl.onFocusIn({ tagName: 'INPUT', type: 'text' });
    ctrl.onFocusOut(null);
    ctrl.scheduleAfterSettle(() => { saved = true; });
    expect(saved).toBe(false);

    ctrl.flushPendingNow();
    expect(saved).toBe(true);
  });
});
