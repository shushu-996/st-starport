/**
 * 把文件或 Blob 安全交给玩家设备保存：
 * 1. iPhone / iPad（主屏幕 PWA / WebView）优先弹系统分享菜单（存储图像 / 存储到文件），避免整页跳进无返回键预览；
 * 2. Android Chrome / Brave / Edge 弹出系统 DocumentsUI「选择保存位置」界面时，并不是在 click() 瞬间读取字节，
 *    而是等玩家选好目录点右下角「保存」时才读取 blob: 流——若 1~15 秒就过早 revokeObjectURL，系统会直接报「无法保存文档」。
 *    因此统一保持 5 分钟有效期并用环形池控内存，同时清洗长中文与特殊字符文件名。
 */
import { sanitizeDownloadFileName } from '../core/downloadName';
import { toast } from './st';

const IOS =
  typeof navigator !== 'undefined' &&
  (/iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

/** Android DocumentsUI 选目录预留 5 分钟有效期，同时限制最多缓存 12 个活跃下载 URL 防内存堆积。 */
const BLOB_KEEP_ALIVE_MS = 5 * 60_000;
const MAX_LIVE_BLOBS = 12;
const liveDownloads: { url: string; timer: number }[] = [];
let pageHideHooked = false;

function releaseEntry(url: string): void {
  const idx = liveDownloads.findIndex((x) => x.url === url);
  if (idx >= 0) {
    const [removed] = liveDownloads.splice(idx, 1);
    clearTimeout(removed.timer);
  }
  try {
    URL.revokeObjectURL(url);
  } catch { /* ignore */ }
}

function registerDownloadBlobUrl(blob: Blob): string {
  if (!pageHideHooked && typeof window !== 'undefined') {
    pageHideHooked = true;
    window.addEventListener('pagehide', () => {
      while (liveDownloads.length > 0) {
        const item = liveDownloads.pop();
        if (!item) break;
        clearTimeout(item.timer);
        try { URL.revokeObjectURL(item.url); } catch { /* ignore */ }
      }
    });
  }
  while (liveDownloads.length >= MAX_LIVE_BLOBS) {
    const oldest = liveDownloads.shift();
    if (oldest) {
      clearTimeout(oldest.timer);
      try { URL.revokeObjectURL(oldest.url); } catch { /* ignore */ }
    }
  }
  const url = URL.createObjectURL(blob);
  const timer = window.setTimeout(() => releaseEntry(url), BLOB_KEEP_ALIVE_MS);
  liveDownloads.push({ url, timer });
  return url;
}

export function triggerBlobDownload(blob: Blob, rawFileName: string, defaultExt = 'bin'): void {
  const safeName = sanitizeDownloadFileName(rawFileName, defaultExt, 'download');
  const objUrl = registerDownloadBlobUrl(blob);
  const a = document.createElement('a');
  a.href = objUrl;
  a.download = safeName;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => a.remove(), 1200);
}

export async function saveFiles(files: File[]): Promise<void> {
  if (!files.length) return;
  const safeFiles = files.map((f) => {
    const safeName = sanitizeDownloadFileName(f.name, 'bin', 'download');
    return safeName === f.name ? f : new File([f], safeName, { type: f.type || 'application/octet-stream' });
  });
  if (IOS && navigator.canShare?.({ files: safeFiles })) {
    try {
      await navigator.share({ files: safeFiles });
      return;
    } catch (e) {
      const why = (e as Error).name;
      // 玩家自己关掉了分享菜单
      if (why === 'AbortError') return;
      // 异步洗图或取卡耗时较长导致手势激活过期：提供一键轻触补弹系统菜单
      if (why === 'NotAllowedError') {
        toast('info', '文件已准备好，点此打开系统保存菜单。', undefined, {
          onclick: () => { void navigator.share({ files: safeFiles }).catch(() => {}); },
          timeOut: 15000,
        });
        return;
      }
    }
  }
  for (const f of safeFiles) triggerBlobDownload(f, f.name);
}

export async function saveSingleBlob(blob: Blob, rawFileName: string, defaultExt = 'png'): Promise<void> {
  const safeName = sanitizeDownloadFileName(rawFileName, defaultExt, 'illust');
  const file = new File([blob], safeName, { type: blob.type || 'application/octet-stream' });
  await saveFiles([file]);
}
