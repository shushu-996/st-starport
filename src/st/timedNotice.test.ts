import { afterEach, expect, it, vi } from 'vitest';
import { timedNotice } from './timedNotice';

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it('retires only the previous update notice and cancels its timer before refresh', () => {
  vi.useFakeTimers();
  const clear = vi.fn();
  const info = vi.fn().mockReturnValueOnce({ id: 1 }).mockReturnValueOnce({ id: 2 });
  vi.stubGlobal('window', { toastr: { info, clear } });
  const slot = timedNotice();
  slot.show('info', '更新说明', '星港', 18000);
  slot.show('info', '正在更新', '星港', 4500);
  expect(clear).toHaveBeenCalledWith({ id: 1 }, { force: true });
  slot.close();
  expect(clear).toHaveBeenLastCalledWith({ id: 2 }, { force: true });
  vi.runAllTimers();
  expect(clear).toHaveBeenCalledTimes(2);
});

it('bounds sticky notices and never clears the whole container for missing handles', () => {
  vi.useFakeTimers();
  const clear = vi.fn();
  const success = vi.fn().mockReturnValueOnce({ id: 1 });
  vi.stubGlobal('window', { toastr: { success, clear } });
  const slot = timedNotice();
  slot.show('success', '已切换', '换卡', 3500);
  vi.advanceTimersByTime(3800);
  slot.show('success', '已切换', '换卡', 3500);
  slot.close();
  expect(clear).toHaveBeenCalledTimes(1);
  expect(clear).toHaveBeenCalledWith({ id: 1 }, { force: true });
});
