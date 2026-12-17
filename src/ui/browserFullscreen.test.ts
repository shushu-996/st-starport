import { afterEach, expect, it, vi } from 'vitest';
import { enterFullscreen, installFullscreenSync, leaveReadingFullscreen } from './browserFullscreen';

afterEach(() => vi.unstubAllGlobals());

it('pairs reading taps, coalesces pending requests and respects native fullscreen ownership', async () => {
  const root = { requestFullscreen: vi.fn(async () => { doc.fullscreenElement = root; }) };
  const doc = Object.assign(new EventTarget(), {
    querySelector: vi.fn(), documentElement: root, fullscreenElement: root as object | null,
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
  await enterFullscreen();
  doc.querySelector.mockReturnValueOnce({});
  await doc.exitFullscreen();
  expect(exit).toHaveBeenCalledTimes(1);
  leaveReadingFullscreen();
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

it('iOS TRT 仍请求真全屏，系统下滑后保留纯享，用户可主动恢复或退出', async () => {
  vi.resetModules();
  const fs = await import('./browserFullscreen');
  vi.stubGlobal('window', { navigator: { userAgent: 'iPhone' }, location: { protocol: 'tauri:' } });
  const root = { webkitRequestFullscreen: vi.fn(() => {
    doc.webkitFullscreenElement = root;
    doc.dispatchEvent(new Event('webkitfullscreenchange'));
  }) };
  const doc = Object.assign(new EventTarget(), {
    documentElement: root, webkitFullscreenElement: null as object | null,
    webkitExitFullscreen: vi.fn(() => {
      doc.webkitFullscreenElement = null;
      doc.dispatchEvent(new Event('webkitfullscreenchange'));
    }),
  });
  vi.stubGlobal('document', doc);
  const exit = vi.fn();
  fs.installFullscreenSync(exit);
  await fs.enterFullscreen();
  expect(doc.webkitFullscreenElement).toBe(root);
  doc.webkitExitFullscreen();
  expect(exit).not.toHaveBeenCalled();
  expect(fs.readingFullscreenLost.value).toBe(true);
  expect(root.webkitRequestFullscreen).toHaveBeenCalledTimes(1);
  await fs.enterFullscreen();
  expect(fs.readingFullscreenLost.value).toBe(false);
  expect(doc.webkitFullscreenElement).toBe(root);
  fs.leaveReadingFullscreen();
  expect(doc.webkitFullscreenElement).toBeNull();
  expect(fs.readingFullscreenLost.value).toBe(false);
  expect(exit).not.toHaveBeenCalled();
});
