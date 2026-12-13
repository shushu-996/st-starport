import type { IllustrationVersion, MessageIllustration } from '../core/illust';
import type { ParsedAiImageMeta } from '../core/naiMeta';

export type Shot = IllustrationVersion | MessageIllustration;
export interface VibeRow { name?: string; strength?: number; requestedStrength?: number; informationExtracted?: number }

/** Match the viewed version, never a different generation in the same chat slot. */
export function viewedVersion(item?: MessageIllustration) {
  const versions = item?.versions;
  if (!item || !Array.isArray(versions) || versions.length < 2) return -1;
  const preferred = item.activeVersionIndex ?? versions.length - 1;
  if (versions[preferred]?.imageUrl === item.imageUrl) return preferred;
  return versions.findIndex(v => v?.imageUrl === item.imageUrl);
}

const unit = (value: unknown) => typeof value === 'number' && Number.isFinite(value)
  && value >= 0 && value <= 1 ? value : undefined;

/** Only explicitly saved values. Never resolve against today's library or use reference image payloads. */
export function embeddedVibes(meta: Pick<ParsedAiImageMeta, 'rawChunks' | 'generator'> | null): VibeRow[] {
  if (meta?.generator !== 'novelai' || !meta.rawChunks.Comment) return [];
  try {
    const obj = JSON.parse(meta.rawChunks.Comment);
    const strengths = Array.isArray(obj?.reference_strength_multiple) ? obj.reference_strength_multiple : [];
    const infos = Array.isArray(obj?.reference_information_extracted_multiple) ? obj.reference_information_extracted_multiple : [];
    const rows = Array.from({ length: Math.min(64, Math.max(strengths.length, infos.length)) }, (_, i) => ({
      strength: unit(strengths[i]), informationExtracted: unit(infos[i]),
    }));
    return rows.some(row => row.strength !== undefined || row.informationExtracted !== undefined) ? rows : [];
  } catch { return []; }
}

/** Called only while viewing a record. Do not fetch cross-origin resources, follow redirects or retain a decoded image. */
export async function readGalleryOriginal(
  url: string, signal: AbortSignal, inspect: (blob: Blob) => Promise<ParsedAiImageMeta | null>,
): Promise<ParsedAiImageMeta | null> {
  const src = new URL(url, location.href);
  // 智绘姬的本地缓存可能是同源 blob: 或内嵌图片，不必把图片上传到酒馆再读取。
  const inlineImage = src.protocol === 'data:' && /^data:image\/(?:png|webp)[;,]/i.test(src.href);
  if (!url.trim() || (!inlineImage && src.origin !== location.origin) || src.username || src.password || signal.aborted) return null;
  const response = await fetch(src, { signal, redirect: 'error', mode: 'same-origin' });
  if (!response.ok || signal.aborted) return null;
  const blob = await response.blob();
  if (signal.aborted || (blob.type && !/^image\/(png|webp)\b|^application\/octet-stream\b/i.test(blob.type))) return null;
  return inspect(blob);
}
