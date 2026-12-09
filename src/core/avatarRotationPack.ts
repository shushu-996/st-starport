import { avatarRotationImagePath, rotationInterval, type AvatarRotation, type RotationImage } from './avatarRotation';
import { uint8ToBase64 } from './illust';

const MAX_ASSET_BYTES = 12 * 1024 ** 2;
const MAX_TOTAL_BASE64 = 64 * 1024 ** 2;
const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const;
type ImageMime = (typeof TYPES)[number];

function detectMime(bytes: Uint8Array): ImageMime | undefined {
  const starts = (sig: number[], at = 0) => sig.every((byte, i) => bytes[at + i] === byte);
  if (starts([137, 80, 78, 71, 13, 10, 26, 10])) return 'image/png';
  if (starts([255, 216, 255])) return 'image/jpeg';
  if (starts([71, 73, 70, 56]) && (bytes[4] === 55 || bytes[4] === 57) && bytes[5] === 97) return 'image/gif';
  if (starts([82, 73, 70, 70]) && starts([87, 69, 66, 80], 8)) return 'image/webp';
}

interface PackedImage extends Omit<RotationImage, 'path'> { asset: number }
interface PackedRotation extends Pick<AvatarRotation, 'enabled' | 'interval' | 'mode'> { images: PackedImage[] }

const fields = (rec: Record<string, unknown>) => ({
  name: typeof rec.name === 'string' && rec.name ? rec.name.slice(0, 300) : '头像',
  ...(rec.original === true ? { original: true } : {}),
  ...(typeof rec.sourceHash === 'string' ? { sourceHash: rec.sourceHash.slice(0, 512) } : {}),
});

const config = (rec: { enabled?: unknown; interval?: unknown; mode?: unknown }) => ({
  enabled: rec.enabled === true,
  interval: rotationInterval(typeof rec.interval === 'number' ? rec.interval : 1),
  mode: rec.mode === 'random' ? 'random' as const : 'ordered' as const,
});

export function createRotationPackWriter(fetchImage: typeof fetch = fetch) {
  const assets: string[] = [];
  const ids = new Map<string, number>();
  let size = 0;
  return {
    assets,
    async add(rotation: AvatarRotation): Promise<PackedRotation | undefined> {
      if (!rotation.images.length) return;
      const images: PackedImage[] = [];
      for (const img of rotation.images) {
        const path = avatarRotationImagePath(img.path);
        if (!path) throw new Error('轮换池中有无法读取的图片地址');
        let asset = ids.get(path);
        if (asset === undefined) {
          const response = await fetchImage(path, { mode: 'same-origin', redirect: 'error' });
          if (!response.ok) throw new Error(`读不到轮换图片「${img.name}」`);
          const blob = await response.blob();
          if (blob.size > MAX_ASSET_BYTES) throw new Error(`轮换图片「${img.name}」超过 12 MB`);
          const bytes = new Uint8Array(await blob.arrayBuffer());
          const mime = detectMime(bytes);
          if (!mime) throw new Error(`轮换图片「${img.name}」不是支持的图片格式`);
          size += Math.ceil(bytes.length / 3) * 4;
          if (size > MAX_TOTAL_BASE64) throw new Error('轮换图片打包后超过 64 MB，请分批导出');
          asset = assets.push(`data:${mime};base64,${uint8ToBase64(bytes)}`) - 1;
          ids.set(path, asset);
        }
        images.push({ asset, ...fields({ ...img }) });
      }
      return { ...config(rotation), images };
    },
  };
}

function decodeAsset(value: unknown): File | undefined {
  if (typeof value !== 'string' || value.length > MAX_ASSET_BYTES * 4 / 3 + 80) return;
  const comma = value.indexOf(',');
  const mime = TYPES.find(type => value.slice(0, comma) === `data:${type};base64`);
  if (!mime) return;
  const body = value.slice(comma + 1);
  if (!body || body.length % 4 !== 0 || /[^A-Za-z0-9+/=]/.test(body)) return;
  try {
    const raw = atob(body);
    if (raw.length > MAX_ASSET_BYTES) return;
    const bytes = Uint8Array.from(raw, c => c.charCodeAt(0));
    if (detectMime(bytes) !== mime) return;
    return new File([bytes], '头像', { type: mime });
  } catch { return; }
}

export function createRotationPackReader(assets: unknown, upload: (file: File) => Promise<RotationImage>) {
  const restored = new Map<number, Promise<string | undefined>>();
  let size = 0;
  async function restoreAsset(id: number): Promise<string | undefined> {
    const value: unknown = Array.isArray(assets) ? assets[id] : null;
    if (typeof value !== 'string' || size + value.length > MAX_TOTAL_BASE64) return;
    size += value.length;
    const file = decodeAsset(value);
    if (!file) return;
    try { return avatarRotationImagePath((await upload(file)).path); }
    catch { return; }
  }
  return async (input: unknown): Promise<{ rotation?: AvatarRotation; skipped: number }> => {
    if (!input || typeof input !== 'object') return { skipped: 0 };
    const rec = input as Record<string, unknown>;
    if (!Array.isArray(rec.images)) return { skipped: 0 };
    const images: RotationImage[] = [];
    for (const item of rec.images) {
      if (!item || typeof item !== 'object' || !Number.isSafeInteger(item.asset) || item.asset < 0) continue;
      if (!restored.has(item.asset)) restored.set(item.asset, restoreAsset(item.asset));
      const path = await restored.get(item.asset);
      if (path) images.push({ path, ...fields(item) });
    }
    const skipped = rec.images.length - images.length;
    if (!images.length) return { skipped };
    return { rotation: { ...config(rec), images }, skipped };
  };
}
