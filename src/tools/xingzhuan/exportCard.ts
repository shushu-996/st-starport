/**
 * 星撰 · 角色卡 PNG（chara + ccv3 双文本块）与 JSON 导出工具：
 * - 若封面本身已是 PNG 字节流且未换成其他格式，直接原地替换文本块，零重编码像素；
 * - 若用户上传了 JPG / WebP 等其他图片格式，先用离屏 Canvas 转为标准 PNG 字节流再写双块；
 * - 复用星港 `saveFiles` 兼容桌面端、iOS 系统分享面板与 Android 延迟保存。
 */

import {
  projectDraftToCardJson,
  sanitizeCardFileName,
  type XingZhuanDraft,
} from '../../core/xingzhuan/cardModel';
import {
  DEFAULT_BLANK_CARD_PNG_BYTES,
  embedCardChunksIntoPng,
  isPngBytes,
} from '../../core/xingzhuan/pngCardCodec';
import { saveFiles } from '../../st/saveFile';
import { projectPocketCard } from '../../core/xingzhuan/packPocket';

async function rasterizeImageBlobToPngBytes(blob: Blob): Promise<Uint8Array> {
  if (typeof document === 'undefined') {
    return DEFAULT_BLANK_CARD_PNG_BYTES;
  }

  if (typeof createImageBitmap === 'function') {
    const bmp = await createImageBitmap(blob);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, bmp.width);
      canvas.height = Math.max(1, bmp.height);
      const ctx2d = canvas.getContext('2d');
      if (!ctx2d) throw new Error('无法初始化图像画布');
      ctx2d.drawImage(bmp, 0, 0);
      const pngBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png'),
      );
      if (!pngBlob) throw new Error('转换 PNG 失败');
      return new Uint8Array(await pngBlob.arrayBuffer());
    } finally {
      bmp.close?.();
    }
  }

  // 回退 HTMLImageElement
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('无法解码所选封面图片'));
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, img.naturalWidth || img.width || 512);
    canvas.height = Math.max(1, img.naturalHeight || img.height || 768);
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) throw new Error('无法初始化图像画布');
    ctx2d.drawImage(img, 0, 0);
    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png'),
    );
    if (!pngBlob) throw new Error('转换 PNG 失败');
    return new Uint8Array(await pngBlob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function normalizeCoverBlobToPngBytes(coverBlob: Blob | null | undefined): Promise<Uint8Array> {
  if (!coverBlob || coverBlob.size === 0) {
    return DEFAULT_BLANK_CARD_PNG_BYTES;
  }
  const rawBytes = new Uint8Array(await coverBlob.arrayBuffer());
  if (isPngBytes(rawBytes)) {
    return rawBytes;
  }
  return rasterizeImageBlobToPngBytes(coverBlob);
}

export async function buildExportedCardPngFile(
  draft: XingZhuanDraft,
  coverBlob: Blob | null | undefined,
  includePocket = true,
): Promise<File> {
  const pngBytes = await normalizeCoverBlobToPngBytes(coverBlob);
  const project = includePocket ? projectPocketCard : projectDraftToCardJson;
  const ccv3Payload = project(draft, { forceCcv3: true, touchTimestamp: true });
  const ccv2Payload = {
    ...ccv3Payload,
    spec: 'chara_card_v2',
    spec_version: '2.0',
  };
  const finalBytes = embedCardChunksIntoPng(pngBytes, ccv3Payload, ccv2Payload);
  const safeName = sanitizeCardFileName(draft.meta.name || '未命名角色');
  const ab = finalBytes.slice().buffer as ArrayBuffer;
  return new File([ab], `${safeName}.png`, { type: 'image/png' });
}

export function buildExportedCardJsonFile(draft: XingZhuanDraft): File {
  const payload = projectPocketCard(draft);
  const safeName = sanitizeCardFileName(draft.meta.name || '未命名角色');
  const jsonText = `${JSON.stringify(payload, null, 2)}\n`;
  return new File([jsonText], `${safeName}.json`, { type: 'application/json' });
}

export async function exportDraftAsPng(
  draft: XingZhuanDraft,
  coverBlob: Blob | null | undefined,
): Promise<void> {
  const file = await buildExportedCardPngFile(draft, coverBlob);
  await saveFiles([file]);
}

export async function exportDraftAsJson(draft: XingZhuanDraft): Promise<void> {
  const file = buildExportedCardJsonFile(draft);
  await saveFiles([file]);
}
