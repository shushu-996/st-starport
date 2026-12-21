import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ShelfCovers } from './shelfCovers';
import { sharpImage } from './sharpImg';

vi.mock('./sharpImg', () => ({ sharpImage: vi.fn(), paperCardWidth: () => 480 }));

describe('shelf cover scheduling on mobile', () => {
  let observe: (entries: Partial<IntersectionObserverEntry>[]) => void;
  const el = { isConnected: true, currentSrc: 'thumb' } as HTMLImageElement;
  const show = vi.fn();
  const decode = vi.fn();
  const enter = (isIntersecting = true) => observe([{ target: el, isIntersecting }]);
  const cover = () => ({ avatar: 'a.png', thumb: 'thumb', paperGrid: false, show });

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => setTimeout(fn, 1));
    vi.stubGlobal('cancelAnimationFrame', clearTimeout);
    vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) });
    vi.stubGlobal('IntersectionObserver', class {
      constructor(fn: typeof observe) { observe = fn; }
      observe() {}
      unobserve() {}
      disconnect() {}
    });
    vi.stubGlobal('Image', class { decode = decode; });
    vi.mocked(sharpImage).mockResolvedValue('blob:sharp');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.resetAllMocks();
  });

  it('does not start downloads during scrolling or swap a decoded cover mid-gesture', async () => {
    let finish!: () => void;
    decode.mockImplementation(() => new Promise<void>(resolve => { finish = resolve; }));
    const shelf = new ShelfCovers();
    shelf.watch(el, cover());
    enter();
    for (let i = 0; i < 5; i++) {
      shelf.scrolling();
      await vi.advanceTimersByTimeAsync(100);
    }
    expect(sharpImage).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(60);
    expect(decode).toHaveBeenCalledOnce();
    shelf.scrolling();
    finish();
    await vi.advanceTimersByTimeAsync(149);
    expect(show).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(5);
    expect(show).toHaveBeenCalledExactlyOnceWith('blob:sharp');
  });

  it('cancels offscreen requests and ignores stale results after a remount', async () => {
    const shelf = new ShelfCovers();
    const release = shelf.watch(el, cover());
    enter();
    await vi.advanceTimersByTimeAsync(151);
    enter(false);
    expect(vi.mocked(sharpImage).mock.calls[0]?.[3]?.aborted).toBe(true);
    release?.();
    const unwatch = shelf.watch(el, cover());
    enter();
    unwatch?.();
    await vi.runAllTimersAsync();
    expect(sharpImage).toHaveBeenCalledOnce();
    expect(show).not.toHaveBeenCalled();
  });

  it('keeps the thumbnail on a decode error', async () => {
    decode.mockRejectedValue(new Error('corrupt'));
    new ShelfCovers().watch(el, cover());
    enter();
    await vi.runAllTimersAsync();
    expect(decode).toHaveBeenCalledOnce();
    expect(show).not.toHaveBeenCalled();
  });
});
