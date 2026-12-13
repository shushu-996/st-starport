import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleHubMenuBack, registerHubMenu } from './hubBack';

describe('TRT 标题切换菜单返回', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('第一次收菜单，第二次交给原工作台返回链，不误调宿主', () => {
    vi.stubGlobal('document', { querySelector: () => null });
    const close = vi.fn(), native = vi.fn(() => true);
    const unmount = registerHubMenu(close);
    expect(handleHubMenuBack(native)).toBe(true);
    expect(handleHubMenuBack(native)).toBeUndefined();
    expect(close).toHaveBeenCalledTimes(1);
    expect(native).not.toHaveBeenCalled();
    unmount();
  });

  it('切换实例不会被旧实例清理，Esc 或卸载后不吞下一次返回', () => {
    vi.stubGlobal('document', { querySelector: () => null });
    const old = vi.fn(), current = vi.fn();
    const clearOld = registerHubMenu(old);
    const clearCurrent = registerHubMenu(current);
    clearOld();
    expect(handleHubMenuBack()).toBe(true);
    expect(old).not.toHaveBeenCalled();
    expect(current).toHaveBeenCalledTimes(1);
    clearCurrent();
    registerHubMenu(old)();
    expect(handleHubMenuBack()).toBeUndefined();
  });

  it('上层有原生对话框时保留宿主的返回结果，不误收底下菜单', () => {
    vi.stubGlobal('document', { querySelector: () => ({}) });
    const close = vi.fn();
    const unmount = registerHubMenu(close);
    expect(handleHubMenuBack(() => true)).toBe(true);
    expect(handleHubMenuBack(() => false)).toBe(false);
    expect(handleHubMenuBack()).toBe(false);
    expect(close).not.toHaveBeenCalled();
    unmount();
  });
});
