import { toast } from '../st/st';

type WebKitDocument = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
type WebKitRoot = HTMLElement & { webkitRequestFullscreen?: () => void };
const current = () => document.fullscreenElement ?? (document as WebKitDocument).webkitFullscreenElement;
let installed = false;
let phase: 'idle' | 'entering' | 'reading' | 'leaving' = 'idle';
let wanted = false;

export function installFullscreenSync(onExit: () => void) {
  if (installed) return;
  installed = true;
  const sync = () => {
    if (current() === document.documentElement && phase === 'entering') {
      phase = 'reading';
      if (!wanted) leaveReadingFullscreen();
    } else if (!current() && (phase === 'reading' || phase === 'leaving')) {
      const nativeExit = phase === 'reading';
      phase = 'idle';
      wanted = false;
      if (nativeExit) onExit();
    }
  };
  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('webkitfullscreenchange', sync);
  document.addEventListener('webkitfullscreenerror', () => {
    if (phase === 'entering') phase = 'idle';
  });
}

// Request only on a user gesture. Never re-enter from resize/fullscreenchange.
export async function enterFullscreen() {
  wanted = true;
  if (phase !== 'idle' || current()) return;
  const root = document.documentElement as WebKitRoot;
  phase = 'entering';
  try {
    if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' });
    else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
    else throw Error();
    if (phase === 'entering' && current() === root) {
      phase = 'reading';
      if (!wanted) leaveReadingFullscreen();
    }
  } catch {
    phase = 'idle';
    if (wanted) toast('info', '浏览器未允许全屏，已收起星港顶栏和输入框。');
  }
}

export function leaveReadingFullscreen() {
  wanted = false;
  if (phase !== 'reading' || current() !== document.documentElement) return;
  phase = 'leaving';
  const failed = () => {
    phase = 'idle';
    toast('info', '请用浏览器返回键或 Esc 退出全屏。');
  };
  try {
    if (document.exitFullscreen) void document.exitFullscreen().catch(failed);
    else (document as WebKitDocument).webkitExitFullscreen?.();
  } catch { failed(); }
}
