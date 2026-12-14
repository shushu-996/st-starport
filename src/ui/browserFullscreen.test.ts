import { afterEach, expect, it, vi } from 'vitest';
import { enterFullscreen, installFullscreenSync, leaveReadingFullscreen } from './browserFullscreen';

afterEach(() => vi.unstubAllGlobals());

it('pairs reading taps, coalesces pending requests and respects native fullscreen ownership', async () => {
  const root = { requestFullscreen: vi.fn(async () => { doc.fullscreenElement = root; }) };
  const doc = Object.assign(new EventTarget(), {
    documentElement: root, fullscreenElement: root as object | null,
    exitFullscreen: vi.fn(async () => {
      doc.fullscreenElement = null;
      doc.dispatchEvent(new Event('fullscreenchange'));
    }),
  });
  vi.stubGlobal('document', doc);
  const exit = vi.fn();
  installFullscreenSync(exit);
  await enterFullscreen();
  leaveReadingFullscreen();
  expect(doc.exitFullscreen).not.toHaveBeenCalled();
  await doc.exitFullscreen();
  expect(exit).not.toHaveBeenCalled();
  const pending = enterFullscreen();
  leaveReadingFullscreen();
  await enterFullscreen();
  await pending;
  expect(root.requestFullscreen).toHaveBeenCalledTimes(1);
  expect(doc.fullscreenElement).toBe(root);
  leaveReadingFullscreen();
  expect(doc.fullscreenElement).toBeNull();
  expect(exit).not.toHaveBeenCalled();
  await enterFullscreen();
  await doc.exitFullscreen();
  doc.dispatchEvent(new Event('webkitfullscreenchange'));
  expect(exit).toHaveBeenCalledTimes(1);
  const cancelled = enterFullscreen();
  leaveReadingFullscreen();
  await cancelled;
  expect(doc.fullscreenElement).toBeNull();
  const info = vi.fn();
  vi.stubGlobal('window', { toastr: { info } });
  root.requestFullscreen.mockRejectedValueOnce(new Error('denied'));
  await enterFullscreen();
  expect(info).toHaveBeenCalledTimes(1);
});
