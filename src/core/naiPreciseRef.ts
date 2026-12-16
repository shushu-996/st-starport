import { proxyLoginConflict } from './tavernProxyAuth';
import type { NaiTransport } from './naiTransport';
/**
 * NovelAI V4.5 / V5 精准参考（Precise Reference / Director Reference）纯协议与图像几何预处理：
 * 1. V4.5 采用等比缩放 + 居中黑边填充（contain letterbox）至官方 3 档画布（1024x1536 / 1536x1024 / 1472x1472）；
 * 2. V5 采用等比铺满 + 居中裁切（cover crop）至官方 97 个 64px 对齐桶（面积 <= 1024^2）中对数宽高比最近的一档；
 * 3. 有精准参考图时按现网协议封装为 multipart/form-data（request JSON Blob + director_ref_N PNG Blob），
 *    无精准参考图时保持纯 application/json 请求，兼容各类第三方反代站。
 */

export type NaiPreciseRefType = 'character' | 'character&style' | 'style' | 'costume';

export const DEFAULT_NAI_PRECISE_REF_STRENGTH = 1;
export const DEFAULT_NAI_PRECISE_REF_FIDELITY = 1;
export const NAI_PRECISE_REF_MAX_STRENGTH_V5 = 5;
export const NAI_PRECISE_REF_MAX_STRENGTH_V45 = 1;
export const NAI_PRECISE_REF_MAX_COUNT = 16;

export const NAI_PRECISE_REF_TYPE_OPTIONS: ReadonlyArray<{
  id: NaiPreciseRefType;
  label: string;
  v5Only?: boolean;
}> = [
  { id: 'character', label: '仅锁定人物五官与发型（推荐 · 允许剧情自由换装）' },
  { id: 'character&style', label: '人物五官 + 参考图画风笔触' },
  { id: 'style', label: '仅参考画风与色调' },
  { id: 'costume', label: '仅锁定同款服装（仅 V5 支持）', v5Only: true },
];

export interface NaiPreciseRefCaps {
  supported: boolean;
  outfit: boolean;
  fidelity: boolean;
  maxStrength: number;
  imageMode: 'v45' | 'v5' | null;
}

export interface AppliedPreciseRefRecord {
  name: string;
  caption: string;
  strength: number;
  fidelity: number;
}

/** V4.5 官方 3 档画布 [width, height] */
export const V45_PRECISE_REF_BUCKETS: ReadonlyArray<readonly [number, number]> = [
  [1024, 1536],
  [1536, 1024],
  [1472, 1472],
];

/** V5 官方 97 档 64px 对齐桶 [width, height]（面积均 <= 1024x1024） */
export const V5_PRECISE_REF_BUCKETS: ReadonlyArray<readonly [number, number]> = [
  [256, 4096], [256, 4032], [256, 3968], [256, 3904], [256, 3840], [256, 3776], [256, 3712],
  [256, 3648], [256, 3584], [256, 3520], [256, 3456], [256, 3392], [256, 3328],
  [320, 3264], [320, 3200], [320, 3136], [320, 3072], [320, 3008], [320, 2944], [320, 2880],
  [320, 2816], [320, 2752],
  [384, 2688], [384, 2624], [384, 2560], [384, 2496], [384, 2432], [384, 2368],
  [448, 2304], [448, 2240], [448, 2176], [448, 2112],
  [512, 2048], [512, 1984], [512, 1920], [512, 1856],
  [576, 1792], [576, 1728], [576, 1664],
  [640, 1600], [640, 1536],
  [704, 1472], [704, 1408],
  [768, 1344], [768, 1280],
  [832, 1216],
  [896, 1152],
  [960, 1088],
  [1024, 1024],
  [1088, 960],
  [1152, 896],
  [1216, 832],
  [1280, 768], [1344, 768],
  [1408, 704], [1472, 704],
  [1536, 640], [1600, 640],
  [1664, 576], [1728, 576], [1792, 576],
  [1856, 512], [1920, 512], [1984, 512], [2048, 512],
  [2112, 448], [2176, 448], [2240, 448], [2304, 448],
  [2368, 384], [2432, 384], [2496, 384], [2560, 384], [2624, 384], [2688, 384],
  [2752, 320], [2816, 320], [2880, 320], [2944, 320], [3008, 320], [3072, 320], [3136, 320],
  [3200, 320], [3264, 320],
  [3328, 256], [3392, 256], [3456, 256], [3520, 256], [3584, 256], [3648, 256], [3712, 256],
  [3776, 256], [3840, 256], [3904, 256], [3968, 256], [4032, 256], [4096, 256],
];

export interface V45ResizePlan {
  canvasWidth: number;
  canvasHeight: number;
  drawWidth: number;
  drawHeight: number;
  offsetX: number;
  offsetY: number;
}

export interface V5BucketPlan {
  width: number;
  height: number;
  resizeWidth: number;
  resizeHeight: number;
  left: number;
  top: number;
  unchanged: boolean;
}

export function normalizeNaiPreciseRefType(raw: unknown): NaiPreciseRefType {
  if (raw === 'character&style' || raw === 'style' || raw === 'costume') return raw;
  return 'character';
}

export function clampPreciseRefStrength(
  raw: unknown,
  maxStrength = NAI_PRECISE_REF_MAX_STRENGTH_V45,
  fallback = DEFAULT_NAI_PRECISE_REF_STRENGTH,
): number {
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n)) return Math.min(maxStrength, Math.max(0.05, fallback));
  const clamped = Math.min(maxStrength, Math.max(0.05, n));
  return Math.round(clamped * 100) / 100;
}

export function clampPreciseRefFidelity(
  raw: unknown,
  fallback = DEFAULT_NAI_PRECISE_REF_FIDELITY,
): number {
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n)) return Math.min(1, Math.max(0, fallback));
  const clamped = Math.min(1, Math.max(0, n));
  return Math.round(clamped * 100) / 100;
}

export function naiSupportsPreciseRef(model: string): boolean {
  const m = String(model || '').toLowerCase();
  if (!m || m.includes('nai-diffusion-5-full-medium')) return false;
  return m.includes('nai-diffusion-4-5') || m.includes('nai-diffusion-5');
}

export function naiPreciseRefCaps(model: string): NaiPreciseRefCaps {
  if (!naiSupportsPreciseRef(model)) {
    return { supported: false, outfit: false, fidelity: false, maxStrength: 1, imageMode: null };
  }
  const isV5 = String(model || '').toLowerCase().includes('nai-diffusion-5');
  if (isV5) {
    return {
      supported: true,
      outfit: true,
      fidelity: false,
      maxStrength: NAI_PRECISE_REF_MAX_STRENGTH_V5,
      imageMode: 'v5',
    };
  }
  return {
    supported: true,
    outfit: false,
    fidelity: true,
    maxStrength: NAI_PRECISE_REF_MAX_STRENGTH_V45,
    imageMode: 'v45',
  };
}

/**
 * 将参考类型与「优先保留原服装」映射为 NovelAI 官方 base_caption：
 * - V5：
 *   - character + preferSameOutfit=false       -> 'character'
 *   - character + preferSameOutfit=true        -> 'character_mainoutfit'
 *   - character&style + preferSameOutfit=false -> 'character&style_anyoutfit'
 *   - character&style + preferSameOutfit=true  -> 'character&style'
 *   - style   -> 'style'
 *   - costume -> 'costume'
 * - V4.5：
 *   - costume -> null（V4.5 不支持单独服装参考）
 *   - 其余映射为基础值 'character' / 'character&style' / 'style'
 */
export function resolvePreciseRefCaption(
  refType: NaiPreciseRefType,
  preferSameOutfit: boolean,
  model: string,
): string | null {
  const caps = naiPreciseRefCaps(model);
  if (!caps.supported) return null;
  if (refType === 'costume') return caps.outfit ? 'costume' : null;
  if (refType === 'style') return 'style';
  if (refType === 'character') {
    return caps.outfit && preferSameOutfit ? 'character_mainoutfit' : 'character';
  }
  return caps.outfit && !preferSameOutfit ? 'character&style_anyoutfit' : 'character&style';
}

export function planV45PreciseRef(srcWidth: number, srcHeight: number): V45ResizePlan {
  const w = Math.max(1, srcWidth);
  const h = Math.max(1, srcHeight);
  const srcRatio = w / h;
  let best = V45_PRECISE_REF_BUCKETS[0];
  for (const bucket of V45_PRECISE_REF_BUCKETS) {
    if (Math.abs(bucket[0] / bucket[1] - srcRatio) < Math.abs(best[0] / best[1] - srcRatio)) {
      best = bucket;
    }
  }
  const [canvasWidth, canvasHeight] = best;
  const targetRatio = canvasWidth / canvasHeight;
  let drawWidth: number;
  let drawHeight: number;
  if (srcRatio > targetRatio) {
    drawWidth = canvasWidth;
    drawHeight = Math.max(1, Math.round(canvasWidth / srcRatio));
  } else {
    drawHeight = canvasHeight;
    drawWidth = Math.max(1, Math.round(canvasHeight * srcRatio));
  }
  return {
    canvasWidth,
    canvasHeight,
    drawWidth,
    drawHeight,
    offsetX: Math.round((canvasWidth - drawWidth) / 2),
    offsetY: Math.round((canvasHeight - drawHeight) / 2),
  };
}

export function planV5PreciseRef(srcWidth: number, srcHeight: number): V5BucketPlan {
  const w = Math.max(1, srcWidth);
  const h = Math.max(1, srcHeight);
  const logRatio = Math.log(w / h);
  let best = V5_PRECISE_REF_BUCKETS[0];
  let bestDiff = Math.abs(logRatio - Math.log(best[0] / best[1]));
  for (const bucket of V5_PRECISE_REF_BUCKETS) {
    const diff = Math.abs(logRatio - Math.log(bucket[0] / bucket[1]));
    if (diff < bestDiff) {
      best = bucket;
      bestDiff = diff;
    }
  }
  const [width, height] = best;
  const scale = Math.max(width / w, height / h);
  const resizeWidth = Math.max(Math.floor(w * scale + 0.5), width);
  const resizeHeight = Math.max(Math.floor(h * scale + 0.5), height);
  return {
    width,
    height,
    resizeWidth,
    resizeHeight,
    left: Math.floor((resizeWidth - width) / 2),
    top: Math.floor((resizeHeight - height) / 2),
    unchanged: w === width && h === height,
  };
}

export function stripImageDataUrlPrefix(input: string): string {
  const s = String(input || '').trim();
  const comma = s.indexOf(',');
  return s.startsWith('data:') && comma !== -1 ? s.slice(comma + 1).replace(/\s+/g, '') : s.replace(/\s+/g, '');
}

export function detectBase64ImageMime(base64: string): string {
  const clean = stripImageDataUrlPrefix(base64);
  if (clean.startsWith('iVBORw0KGgo')) return 'image/png';
  if (clean.startsWith('/9j/')) return 'image/jpeg';
  if (clean.startsWith('UklGR')) return 'image/webp';
  if (clean.startsWith('R0lGOD')) return 'image/gif';
  return 'image/png';
}

function makeRandomCacheUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const hex = '0123456789abcdef';
  let out = '';
  for (let i = 0; i < 36; i++) {
    if (i === 8 || i === 13 || i === 18 || i === 23) out += '-';
    else if (i === 14) out += '4';
    else out += hex[Math.floor(Math.random() * 16)];
  }
  return out;
}

function decodeBase64ToBytes(b64: string): Uint8Array {
  const clean = stripImageDataUrlPrefix(b64);
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function applyPreciseRefsToNaiParameters(
  params: Record<string, unknown>,
  opts: {
    model: string;
    refType?: NaiPreciseRefType;
    preferSameOutfit?: boolean;
    strength?: number;
    fidelity?: number;
    preparedRefs: ReadonlyArray<{ name: string; pngBase64: string }>;
  },
): {
  applied: AppliedPreciseRefRecord[];
  pngBase64s: string[];
  skippedReason?: 'unsupported_model' | 'unsupported_outfit';
} {
  const caps = naiPreciseRefCaps(opts.model);
  if (!caps.supported) {
    return { applied: [], pngBase64s: [], skippedReason: 'unsupported_model' };
  }
  const refType = normalizeNaiPreciseRefType(opts.refType);
  const caption = resolvePreciseRefCaption(refType, Boolean(opts.preferSameOutfit), opts.model);
  if (!caption) {
    return { applied: [], pngBase64s: [], skippedReason: 'unsupported_outfit' };
  }

  const strength = clampPreciseRefStrength(opts.strength, caps.maxStrength, DEFAULT_NAI_PRECISE_REF_STRENGTH);
  const fidelity = caps.fidelity ? clampPreciseRefFidelity(opts.fidelity, DEFAULT_NAI_PRECISE_REF_FIDELITY) : 1;
  const secondary = Math.round((1 - fidelity) * 1e6) / 1e6;

  const descriptions: Array<{ caption: { base_caption: string; char_captions: [] }; legacy_uc: false }> = [];
  const infoExtracted: number[] = [];
  const strengths: number[] = [];
  const secondaryStrengths: number[] = [];
  const cached: Array<{ cache_secret_key: string; data: string }> = [];
  const pngBase64s: string[] = [];
  const applied: AppliedPreciseRefRecord[] = [];

  for (const item of opts.preparedRefs.slice(0, NAI_PRECISE_REF_MAX_COUNT)) {
    const cleanB64 = stripImageDataUrlPrefix(item.pngBase64);
    if (!cleanB64) continue;
    const idx = pngBase64s.length;
    pngBase64s.push(cleanB64);
    cached.push({ cache_secret_key: makeRandomCacheUuid(), data: `director_ref_${idx}` });
    descriptions.push({ caption: { base_caption: caption, char_captions: [] }, legacy_uc: false });
    infoExtracted.push(1);
    strengths.push(strength);
    secondaryStrengths.push(secondary);
    applied.push({ name: item.name, caption, strength, fidelity });
  }

  if (applied.length > 0) {
    params.director_reference_descriptions = descriptions;
    params.director_reference_information_extracted = infoExtracted;
    params.director_reference_strength_values = strengths;
    params.director_reference_secondary_strength_values = secondaryStrengths;
    params.director_reference_images_cached = cached;
  }

  return { applied, pngBase64s };
}

export function buildNaiGenerateRequestInit(
  body: Record<string, unknown>,
  directorRefPngBase64s: readonly string[],
  apiKey: string,
): { headers: Record<string, string>; body: string | FormData } {
  const auth = `Bearer ${apiKey.trim()}`;
  if (!directorRefPngBase64s.length) {
    return {
      headers: {
        Authorization: auth,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    };
  }

  const cloned = JSON.parse(JSON.stringify(body)) as Record<string, unknown>;
  const params = cloned.parameters as Record<string, unknown> | undefined;
  const cached = params?.director_reference_images_cached as
    | Array<{ cache_secret_key: string; data: string }>
    | undefined;
  const form = new FormData();
  const dedup = new Map<string, string>();

  if (cached) {
    for (let i = 0; i < cached.length; i++) {
      const b64 = stripImageDataUrlPrefix(directorRefPngBase64s[i] ?? '');
      if (!b64) continue;
      let partName = dedup.get(b64);
      if (!partName) {
        partName = `director_ref_${i}`;
        const bytes = decodeBase64ToBytes(b64);
        const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
        form.append(partName, new Blob([buffer], { type: 'image/png' }));
        dedup.set(b64, partName);
      }
      cached[i].data = partName;
    }
  }

  form.append('request', new Blob([JSON.stringify(cloned)], { type: 'application/json' }));
  return {
    headers: { Authorization: auth },
    body: form,
  };
}

const preparedRefPngCache = new Map<string, string>();
const MAX_PREPARED_REF_CACHE = 16;

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      resolve(stripImageDataUrlPrefix(res));
    };
    reader.onerror = () => reject(reader.error ?? new Error('读取参考图字节失败'));
    reader.readAsDataURL(blob);
  });
}

async function fetchRefSourceAsBlob(rawSource: string | Blob, transport: NaiTransport, signal?: AbortSignal): Promise<Blob | null> {
  if (rawSource instanceof Blob) return rawSource;
  const s = String(rawSource || '').trim();
  if (!s) return null;
  if (s.startsWith('data:image/')) {
    const mime = /^data:(image\/[a-zA-Z0-9+.-]+);base64,/i.exec(s)?.[1] || 'image/png';
    const bytes = decodeBase64ToBytes(s);
    const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    return new Blob([buf], { type: mime });
  }
  const fetchUrl = /^https?:\/\//i.test(s) || s.startsWith('/') ? s : `/${s}`;
  const origin = globalThis.location?.origin || 'https://tavern.invalid';
  const resolved = new URL(fetchUrl, origin);
  const remote = resolved.origin !== origin;
  const proxy = '/proxy/' + encodeURIComponent(resolved.href);
  const urls = !remote || transport === 'direct' ? [fetchUrl] : transport === 'server' ? [proxy] : [proxy, fetchUrl];
  for (const url of urls) {
    if (url === proxy && await proxyLoginConflict()) continue;
    try {
      const response = await fetch(url, { signal, credentials: remote && url !== proxy ? 'omit' : 'same-origin', redirect: transport === 'server' ? 'error' : 'follow' });
      if (response.ok && !response.headers.get('content-type')?.includes('text/html')) {
        const blob = await response.blob();
        if (blob.size) return blob;
      }
    } catch (err) {
      if (signal?.aborted) throw err;
    }
  }
  return null;
}

/**
 * 从角色参考图 URL / DataURL / Blob 读取原图，按目标模型（V4.5 或 V5）官方几何规则预处理为无前缀 PNG Base64。
 */
export async function preparePreciseRefPngBase64FromSource(
  rawSource: string | Blob,
  mode: 'v45' | 'v5',
  signal?: AbortSignal,
  transport: NaiTransport = 'auto',
): Promise<string> {
  const cacheKey =
    typeof rawSource === 'string' && rawSource.length > 0 && rawSource.length < 512
      ? `${mode}::${rawSource}`
      : '';
  if (cacheKey) {
    const hit = preparedRefPngCache.get(cacheKey);
    if (hit) return hit;
  }

  const blob = await fetchRefSourceAsBlob(rawSource, transport, signal);
  if (!blob) return '';

  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return blobToBase64(blob);
  }

  const objUrl = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('无法解码精准参考图像'));
      img.src = objUrl;
    });
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) return '';

    let outPngB64 = '';
    if (mode === 'v45') {
      const plan = planV45PreciseRef(srcW, srcH);
      const canvas = document.createElement('canvas');
      canvas.width = plan.canvasWidth;
      canvas.height = plan.canvasHeight;
      const g = canvas.getContext('2d');
      if (!g) return '';
      g.fillStyle = '#000000';
      g.fillRect(0, 0, plan.canvasWidth, plan.canvasHeight);
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      g.drawImage(img, plan.offsetX, plan.offsetY, plan.drawWidth, plan.drawHeight);
      outPngB64 = stripImageDataUrlPrefix(canvas.toDataURL('image/png'));
    } else {
      const plan = planV5PreciseRef(srcW, srcH);
      if (plan.unchanged && blob.type === 'image/png') {
        outPngB64 = await blobToBase64(blob);
      } else {
        const canvas = document.createElement('canvas');
        canvas.width = plan.width;
        canvas.height = plan.height;
        const g = canvas.getContext('2d');
        if (!g) return '';
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(img, -plan.left, -plan.top, plan.resizeWidth, plan.resizeHeight);
        outPngB64 = stripImageDataUrlPrefix(canvas.toDataURL('image/png'));
      }
    }

    if (cacheKey && outPngB64) {
      if (preparedRefPngCache.size >= MAX_PREPARED_REF_CACHE) {
        const oldest = preparedRefPngCache.keys().next().value;
        if (oldest) preparedRefPngCache.delete(oldest);
      }
      preparedRefPngCache.set(cacheKey, outPngB64);
    }
    return outPngB64;
  } finally {
    URL.revokeObjectURL(objUrl);
  }
}
