/**
 * 星绘 · 三层彻底去元数据纯净图下载器（浏览器端 Canvas 像素重绘 + Alpha/RGB 隐写水印抹除 + PNG 文本块剥离）：
 * 1. 自动通过同源 fetch / Blob 解码图像，绘制到独立无污染离屏 Canvas；
 * 2. 调用 `wipeStealthFromRgbaInPlace` 原地抹除 NovelAI `stealth_pngcomp` / `stealth_pnginfo`（透明通道最低位隐写）
 *    与 `stealth_rgbcomp` / `stealth_rgbinfo`（RGB 通道最低位隐写）；
 * 3. 编码为无损 PNG 后再执行 `stripPngMetadataChunks` 字节级过滤，确保任何浏览器扩展或宿主注入的 `tEXt/iTXt/zTXt/eXIf` 块一并清空。
 */

import { sanitizeDownloadFileName, sanitizeDownloadStem } from '../../core/downloadName';
import { stripPngMetadataChunks, wipeStealthFromRgbaInPlace } from '../../core/naiMeta';
import { saveSingleBlob, triggerBlobDownload } from '../../st/saveFile';
import { toast } from '../../st/st';

/** 原图直下（保留完整生图参数与隐写水印；对超长 Data URL 自动转 Blob 防止 Android Chrome >2MB 导航上限报错） */
export function downloadOriginalImage(url: string, baseName: string): void {
  const safeFileName = sanitizeDownloadFileName(baseName, 'png', 'illust');
  if (url.startsWith('data:')) {
    void fetch(url)
      .then((r) => r.blob())
      .then((blob) => triggerBlobDownload(blob, safeFileName, 'png'))
      .catch(() => {
        const a = document.createElement('a');
        a.href = url;
        a.download = safeFileName;
        a.rel = 'noopener';
        document.body.append(a);
        a.click();
        a.remove();
      });
    return;
  }
  const a = document.createElement('a');
  a.href = url;
  a.download = safeFileName;
  a.rel = 'noopener';
  document.body.append(a);
  a.click();
  window.setTimeout(() => a.remove(), 1200);
}

async function loadDrawableImage(source: string | Blob): Promise<{
  draw: (ctx2d: CanvasRenderingContext2D, w: number, h: number) => void;
  width: number;
  height: number;
  dispose: () => void;
}> {
  let blob: Blob;
  if (typeof source === 'string') {
    const resp = await fetch(source, { credentials: 'same-origin' });
    if (!resp.ok) {
      throw new Error(`无法读取原图数据（HTTP ${resp.status}）`);
    }
    blob = await resp.blob();
  } else {
    blob = source;
  }

  if (typeof createImageBitmap === 'function') {
    const bmp = await createImageBitmap(blob);
    return {
      width: bmp.width,
      height: bmp.height,
      draw: (ctx2d, w, h) => ctx2d.drawImage(bmp, 0, 0, w, h),
      dispose: () => {
        try {
          bmp.close();
        } catch { /* ignore */ }
      },
    };
  }

  const tempUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('图片解码失败'));
      el.src = tempUrl;
    });
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx2d, w, h) => ctx2d.drawImage(img, 0, 0, w, h),
      dispose: () => URL.revokeObjectURL(tempUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(tempUrl);
    throw err;
  }
}

/**
 * 将图片源洗净为不含任何文件头元数据与 Alpha/RGB 隐写水印的纯净无损 PNG Blob。
 */
export async function stripImageMetadataToCleanPngBlob(source: string | Blob): Promise<Blob> {
  const loaded = await loadDrawableImage(source);
  try {
    const { width, height } = loaded;
    if (width <= 0 || height <= 0) {
      throw new Error('无效的图片尺寸');
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx2d = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx2d) {
      throw new Error('浏览器不支持 Canvas 2D 渲染');
    }
    loaded.draw(ctx2d, width, height);

    const imgData = ctx2d.getImageData(0, 0, width, height);
    wipeStealthFromRgbaInPlace(imgData.data, width, height);
    ctx2d.putImageData(imgData, 0, 0);

    const rawPngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('生成纯净 PNG 失败'));
      }, 'image/png');
    });

    const bytes = new Uint8Array(await rawPngBlob.arrayBuffer());
    const stripped = stripPngMetadataChunks(bytes);
    if (stripped === bytes) return rawPngBlob;
    return new Blob([stripped as unknown as BlobPart], { type: 'image/png' });
  } finally {
    loaded.dispose();
  }
}

/**
 * 一键导出并下载无元数据纯净 PNG（晒图防扒画师串与 Tag）。
 */
export async function downloadCleanImage(
  source: string | Blob,
  baseName: string,
  opts?: { silent?: boolean },
): Promise<boolean> {
  try {
    const cleanBlob = await stripImageMetadataToCleanPngBlob(source);
    const cleanBase = sanitizeDownloadStem(baseName, 'illust', 110).replace(/_clean$/i, '') || 'illust';
    await saveSingleBlob(cleanBlob, `${cleanBase}_clean.png`, 'png');
    if (!opts?.silent) {
      toast('success', '已准备无元数据纯净图（文件头与隐写水印均已抹除）');
    }
    return true;
  } catch (err) {
    toast('error', `去元数据导出失败：${(err as Error)?.message || String(err)}`);
    return false;
  }
}
