import { signal } from '@preact/signals';
import { toast } from '../st/st';

type WebKitDocument = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
type WebKitRoot = HTMLElement & { webkitRequestFullscreen?: () => void };
export const browserFullscreen = signal(false);
let readingOwner = false;
let entering = false;
let cancelled = false;
let installed = false;
const current = () => document.fullscreenElement ?? (document as WebKitDocument).webkitFullscreenElement;

export function installFullscreenSync(onReadingExit: () => void) {
  if (installed) return;
  installed = true;
  const sync = () => {
    browserFullscreen.value = current() === document.documentElement;
    if (!current() && readingOwner && !entering) {
      readingOwner = false;
      onReadingExit();
    }
  };
  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('webkitfullscreenchange', sync);
  sync();
}

// Call directly within the tap handler, while the browser still has user activation.
export async function enterFullscreen(reading = false) {
  if (current() || entering) return;
  const root = document.documentElement as WebKitRoot;
  entering = true;
  cancelled = false;
  try {
    if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' });
    else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
    else throw Error();
    readingOwner = reading;
    browserFullscreen.value = current() === root;
  } catch {
    if (!cancelled) toast('info', reading ? '浏览器未允许全屏，已进入页内纯享阅读。' : '浏览器未允许全屏，请在独立标签页中打开酒馆后重试。');
  } finally {
    entering = false;
    if (cancelled && reading) leaveReadingFullscreen();
  }
}

export async function exitFullscreen() {
  if (current() !== document.documentElement) return;
  try {
    if (document.exitFullscreen) await document.exitFullscreen();
    else (document as WebKitDocument).webkitExitFullscreen?.();
  } catch { toast('info', '请用浏览器返回键或 Esc 退出全屏。'); }
}

export function leaveReadingFullscreen() {
  if (entering) cancelled = true;
  if (!readingOwner) return;
  readingOwner = false;
  void exitFullscreen();
}

export function toggleFullscreen() {
  if (current()) void exitFullscreen();
  else void enterFullscreen();
}
