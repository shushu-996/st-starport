import { signal } from '@preact/signals';
import { toast } from '../st/st';

type WebKitDocument = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
type WebKitRoot = HTMLElement & { webkitRequestFullscreen?: () => void };
const current = () => document.fullscreenElement ?? (document as WebKitDocument).webkitFullscreenElement;
let installed = false;
let phase: 'idle' | 'entering' | 'reading' | 'leaving' = 'idle';
let wanted = false;

// iOS WebKit 将快速下滑识别为原生退出全屏。保留阅读布局，等用户主动恢复全屏。
export const readingFullscreenLost = signal(false);

export function isIosTrt(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window as Window & { __TAURITAVERN__?: unknown; __TAURI_RUNNING__?: boolean };
  const nav = host.navigator;
  const ios = /iPhone|iPad|iPod/.test(nav?.userAgent ?? '') ||
    (nav?.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  return ios && Boolean(host.__TAURITAVERN__ || host.__TAURI_RUNNING__ || host.location?.protocol === 'tauri:');
}

function entered() {
  phase = 'reading';
  readingFullscreenLost.value = false;
  if (!wanted) leaveReadingFullscreen();
}

export function installFullscreenSync(onExit: () => void) {
  if (installed) return;
  installed = true;
  const sync = () => {
    if (current() === document.documentElement && phase === 'entering') {
      entered();
    } else if (!current() && (phase === 'reading' || phase === 'leaving')) {
      const nativeExit = phase === 'reading';
      phase = 'idle';
      wanted = false;
      if (nativeExit && isIosTrt()) readingFullscreenLost.value = true;
      else if (nativeExit) onExit();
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
      entered();
    }
  } catch {
    phase = 'idle';
    if (wanted) toast('info', '浏览器未允许全屏，已收起星港顶栏和输入框。');
  }
}

export function leaveReadingFullscreen() {
  readingFullscreenLost.value = false;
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
