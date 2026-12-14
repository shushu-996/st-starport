import { afterEach, expect, it, vi } from 'vitest';
import { browserFullscreen, enterFullscreen, installFullscreenSync, leaveReadingFullscreen } from './browserFullscreen';

afterEach(() => vi.unstubAllGlobals());

it('only leaves fullscreen owned by reading, including a cancelled pending request', async () => {
  const root = { requestFullscreen: vi.fn(async () => { doc.fullscreenElement = root; }) };
  const doc = Object.assign(new EventTarget(), {
    documentElement: root, fullscreenElement: null as object | null,
    exitFullscreen: vi.fn(async () => {
      doc.fullscreenElement = null;
      doc.dispatchEvent(new Event('fullscreenchange'));
    }),
  });
  vi.stubGlobal('document', doc);
  const exit = vi.fn();
  installFullscreenSync(exit);
  await enterFullscreen();
  expect(root.requestFullscreen).toHaveBeenCalledWith({navigationUI:'hide'});
  await enterFullscreen(true);
  leaveReadingFullscreen();
  expect(doc.exitFullscreen).not.toHaveBeenCalled();
  await doc.exitFullscreen();
  expect(exit).not.toHaveBeenCalled();
  await enterFullscreen(true);
  expect(browserFullscreen.peek()).toBe(true);
  await doc.exitFullscreen();
  expect(exit).toHaveBeenCalledTimes(1);
  const pending = enterFullscreen(true);
  leaveReadingFullscreen();
  await pending;
  expect(doc.fullscreenElement).toBeNull();
  expect(browserFullscreen.peek()).toBe(false);
  expect(exit).toHaveBeenCalledTimes(1);
  vi.stubGlobal('window', { toastr: { info: vi.fn() } });
  root.requestFullscreen.mockRejectedValueOnce(new Error('denied'));
  await enterFullscreen(true);
  expect(browserFullscreen.peek()).toBe(false);
  expect((window as any).toastr.info).toHaveBeenCalled();
});
