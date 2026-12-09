/**
 * 星港 · 许愿池前端运行时工具：
 * - 截图粘贴 / 选图自动缩放与 WebP 轻量压缩（把 5MB 手机原图瘦身至 150KB 左右，清晰可读且秒传不卡）；
 * - 草稿与本机投递记录的 `localStorage` 持久化（切出去截屏再回到星航台不丢半截文字）；
 * - 向 Cloudflare Worker 中转接口投递图文，支持连通性检测与离线 `.zip` 导出兜底。
 */
import { signal } from '@preact/signals';
import {
  buildWishOfflineZip,
  DEFAULT_WISH_ENDPOINT,
  deriveWishTitle,
  estimateBase64Bytes,
  MAX_WISH_IMAGE_BYTES,
  normalizeWishEndpointUrl,
  validateWishSubmission,
  type WishCategory,
  type WishClientEnv,
  type WishHistoryRecord,
  type WishImagePayload,
  type WishSubmissionPayload,
} from '../core/wishPool';
import { IS_PRIVATE_EDITION } from '../privateSlot';
import { saveSettings, settings } from '../st/st';
import { installedVersion } from './update';

const WISH_DRAFT_STORAGE_KEY = 'stn-wish-draft-v1';
const WISH_HISTORY_STORAGE_KEY = 'stn-wish-history-v1';

export interface WishDraftState {
  category: WishCategory;
  title: string;
  content: string;
  author: string;
  contact: string;
  includeEnv: boolean;
}

export const wishHistoryTick = signal(0);

export function readWishDraft(): WishDraftState {
  const fallback: WishDraftState = {
    category: 'wish',
    title: '',
    content: '',
    author: '',
    contact: '',
    includeEnv: true,
  };
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(WISH_DRAFT_STORAGE_KEY);
    if (!raw) return fallback;
    const j = JSON.parse(raw) as Partial<WishDraftState>;
    return {
      category: j.category === 'ui' || j.category === 'bug' || j.category === 'other' ? j.category : 'wish',
      title: typeof j.title === 'string' ? j.title : '',
      content: typeof j.content === 'string' ? j.content : '',
      author: typeof j.author === 'string' ? j.author : '',
      contact: typeof j.contact === 'string' ? j.contact : '',
      includeEnv: j.includeEnv !== false,
    };
  } catch {
    return fallback;
  }
}

export function writeWishDraft(draft: WishDraftState): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(WISH_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch { /* ignore */ }
}

export function readWishHistory(): WishHistoryRecord[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(WISH_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? (arr as WishHistoryRecord[]).slice(0, 30) : [];
  } catch {
    return [];
  }
}

export function appendWishHistory(rec: WishHistoryRecord): void {
  const prev = readWishHistory().filter((x) => x.id !== rec.id);
  const next = [rec, ...prev].slice(0, 30);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(WISH_HISTORY_STORAGE_KEY, JSON.stringify(next));
    }
  } catch { /* ignore */ }
  wishHistoryTick.value++;
}

export function clearWishHistory(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(WISH_HISTORY_STORAGE_KEY);
    }
  } catch { /* ignore */ }
  wishHistoryTick.value++;
}

export function getEffectiveWishEndpoint(): string {
  const custom = normalizeWishEndpointUrl(settings().wishEndpointUrl);
  if (custom) return custom;
  return normalizeWishEndpointUrl(DEFAULT_WISH_ENDPOINT);
}

export function setCustomWishEndpoint(rawUrl: string): string {
  const s = settings();
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) {
    delete s.wishEndpointUrl;
    saveSettings();
    return '';
  }
  const normalized = normalizeWishEndpointUrl(trimmed);
  if (!normalized) {
    throw new Error('请输入完整的 http:// 或 https:// 收信地址');
  }
  s.wishEndpointUrl = normalized;
  saveSettings();
  return normalized;
}

export function collectSafeWishClientEnv(): WishClientEnv {
  const ver = installedVersion() || (IS_PRIVATE_EDITION ? '3.3.x' : '3.1.x');
  const w = typeof window !== 'undefined' ? window.innerWidth : 0;
  const h = typeof window !== 'undefined' ? window.innerHeight : 0;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (w > 0 && w <= 768);
  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = 'Chrome';
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';
  return {
    starportVersion: ver,
    edition: IS_PRIVATE_EDITION ? 'private' : 'public',
    viewport: w && h ? `${w}×${h}` : 'unknown',
    mobile,
    browser,
  };
}

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ''));
    r.onerror = () => reject(r.error ?? new Error('读取图片失败'));
    r.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('无法解码所选图片'));
    img.src = src;
  });
}

/**
 * 将用户粘贴或上传的截图自动缩放并编码为清晰轻量的 WebP（不支持 WebP 编码的内核回退 JPEG）：
 * - 默认长边不超过 `1600px`，保证报错文字与界面细节清晰可辨，同时将单图控制在 `100KB ~ 350KB` 左右；
 * - 若第一轮仍超 `1.5MB`，自动再降一档分辨率与质量，确保不会触发 Worker 或 GitHub API 体积拦截。
 */
export async function compressWishImageFile(
  file: File,
): Promise<WishImagePayload & { previewDataUrl: string }> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`「${file.name || '文件'}」不是图片格式`);
  }
  const rawDataUrl = await readFileAsDataUrl(file);

  // GIF 动图且本身已小于 1.2MB 时直接保留原动图
  if (file.type === 'image/gif' && file.size <= 1_200_000) {
    const b64 = rawDataUrl.split(',')[1] ?? '';
    return {
      name: file.name || 'capture.gif',
      mime: 'image/gif',
      base64: b64,
      sizeBytes: estimateBase64Bytes(b64),
      previewDataUrl: rawDataUrl,
    };
  }

  const img = await loadImageElement(rawDataUrl);
  const origW = img.naturalWidth || img.width || 800;
  const origH = img.naturalHeight || img.height || 600;

  const encodeAt = (maxEdge: number, quality: number): { dataUrl: string; mime: string; w: number; h: number } => {
    const scale = Math.min(1, maxEdge / Math.max(origW, origH));
    const w = Math.max(1, Math.round(origW * scale));
    const h = Math.max(1, Math.round(origH * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c2d = canvas.getContext('2d');
    if (!c2d) throw new Error('浏览器不支持 Canvas 图像压缩');
    c2d.drawImage(img, 0, 0, w, h);
    let outUrl = canvas.toDataURL('image/webp', quality);
    let mime = 'image/webp';
    if (!outUrl.startsWith('data:image/webp')) {
      outUrl = canvas.toDataURL('image/jpeg', quality);
      mime = 'image/jpeg';
    }
    return { dataUrl: outUrl, mime, w, h };
  };

  let attempt = encodeAt(1600, 0.84);
  let b64 = attempt.dataUrl.split(',')[1] ?? '';
  let bytes = estimateBase64Bytes(b64);

  if (bytes > MAX_WISH_IMAGE_BYTES) {
    attempt = encodeAt(1280, 0.72);
    b64 = attempt.dataUrl.split(',')[1] ?? '';
    bytes = estimateBase64Bytes(b64);
  }
  if (bytes > MAX_WISH_IMAGE_BYTES) {
    attempt = encodeAt(960, 0.62);
    b64 = attempt.dataUrl.split(',')[1] ?? '';
    bytes = estimateBase64Bytes(b64);
  }
  if (bytes > MAX_WISH_IMAGE_BYTES) {
    throw new Error(`图片「${file.name}」压缩后仍超过 1.5MB，请裁剪后再上传`);
  }

  return {
    name: file.name || 'screenshot.webp',
    mime: attempt.mime,
    base64: b64,
    width: attempt.w,
    height: attempt.h,
    sizeBytes: bytes,
    previewDataUrl: attempt.dataUrl,
  };
}

export interface WishSubmitResult {
  wishId: string;
  mdPath: string;
  commitSha?: string;
}

export async function submitWishToCloud(
  payload: WishSubmissionPayload,
  endpointOverride?: string,
): Promise<WishSubmitResult> {
  const check = validateWishSubmission(payload);
  if (!check.ok) throw new Error(check.error);

  const endpoint = endpointOverride ? normalizeWishEndpointUrl(endpointOverride) : getEffectiveWishEndpoint();
  if (!endpoint) {
    throw new Error('许愿池通道正在维护中，你可先点击「保存许愿包 (.zip)」留存图文。');
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      title: deriveWishTitle(payload.title, payload.content),
      submittedAt: payload.submittedAt ?? new Date().toISOString(),
    }),
  });

  const rawText = await res.text();
  let json: Record<string, unknown> | null = null;
  try {
    json = JSON.parse(rawText) as Record<string, unknown>;
  } catch { /* ignore */ }

  if (!res.ok || json?.ok === false) {
    const serverMsg = typeof json?.error === 'string' && json.error.trim()
      ? json.error.trim()
      : rawText.slice(0, 160) || `HTTP ${res.status}`;
    throw new Error(`投递未成功：${serverMsg}`);
  }

  const wishId = String(json?.wishId ?? `wish-${Date.now().toString(36)}`);
  const mdPath = String(json?.mdPath ?? '');
  const commitSha = typeof json?.commitSha === 'string' ? json.commitSha : undefined;

  const title = deriveWishTitle(payload.title, payload.content);
  appendWishHistory({
    id: wishId,
    category: payload.category,
    title,
    excerpt: String(payload.content ?? '').trim().slice(0, 80),
    imageCount: payload.images.length,
    createdAt: new Date().toISOString(),
    mode: 'cloud',
    ...(mdPath ? { mdPath } : {}),
  });

  return { wishId, mdPath, commitSha };
}

export async function testWishEndpointHealth(rawUrl?: string): Promise<string> {
  const endpoint = rawUrl ? normalizeWishEndpointUrl(rawUrl) : getEffectiveWishEndpoint();
  if (!endpoint) throw new Error('请先填写许愿池 Worker 地址');
  const healthUrl = endpoint.replace(/\/api\/wish$/i, '/api/health');
  const started = Date.now();
  const res = await fetch(healthUrl, { method: 'GET' });
  const txt = await res.text();
  let j: Record<string, unknown> | null = null;
  try { j = JSON.parse(txt) as Record<string, unknown>; } catch { /* ignore */ }
  if (!res.ok || j?.ok === false) {
    throw new Error(`HTTP ${res.status}：${typeof j?.error === 'string' ? j.error : txt.slice(0, 120)}`);
  }
  const ms = Date.now() - started;
  const repoLabel = typeof j?.repo === 'string' ? j.repo : '私有许愿库';
  return `连通正常（目标库：${repoLabel} · ${ms}ms）`;
}

export function exportWishAsOfflineZipDownload(payload: WishSubmissionPayload): { wishId: string; zipFileName: string } {
  const check = validateWishSubmission(payload);
  if (!check.ok) throw new Error(check.error);

  const { archive, zipBytes, zipFileName } = buildWishOfflineZip(payload);
  const blob = new Blob([zipBytes as unknown as BlobPart], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = zipFileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 300_000);

  appendWishHistory({
    id: archive.wishId,
    category: payload.category,
    title: archive.title,
    excerpt: String(payload.content ?? '').trim().slice(0, 80),
    imageCount: payload.images.length,
    createdAt: new Date().toISOString(),
    mode: 'zip',
    mdPath: archive.mdPath,
  });

  return { wishId: archive.wishId, zipFileName };
}
