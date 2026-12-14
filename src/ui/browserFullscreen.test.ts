import { afterEach, expect, it, vi } from 'vitest';
import { browserFullscreen, enterFullscreen, installFullscreenSync, toggleFullscreen } from './browserFullscreen';

afterEach(() => vi.unstubAllGlobals());

it('tracks explicit fullscreen toggles, native exits and denied requests', async () => {
  const root = { requestFullscreen: vi.fn(async () => { doc.fullscreenElement = root; }) };
  const doc = Object.assign(new EventTarget(), {
    documentElement: root, fullscreenElement: null as object | null,
    exitFullscreen: vi.fn(async () => {
      doc.fullscreenElement = null;
      doc.dispatchEvent(new Event('fullscreenchange'));
    }),
  });
  vi.stubGlobal('document', doc);
  installFullscreenSync();
  await enterFullscreen();
  expect(root.requestFullscreen).toHaveBeenCalledWith({navigationUI:'hide'});
  expect(browserFullscreen.peek()).toBe(true);
  await enterFullscreen();
  expect(root.requestFullscreen).toHaveBeenCalledTimes(1);
  toggleFullscreen();
  expect(doc.exitFullscreen).toHaveBeenCalledTimes(1);
  expect(browserFullscreen.peek()).toBe(false);
  await enterFullscreen();
  await doc.exitFullscreen();
  expect(browserFullscreen.peek()).toBe(false);
  const info = vi.fn();
  vi.stubGlobal('window', { toastr: { info } });
  root.requestFullscreen.mockRejectedValueOnce(new Error('denied'));
  await enterFullscreen();
  expect(browserFullscreen.peek()).toBe(false);
  expect(info).toHaveBeenCalledTimes(1);
});
