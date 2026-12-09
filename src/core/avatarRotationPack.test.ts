import { describe, expect, it, vi } from 'vitest';
import type { AvatarRotation } from './avatarRotation';
import { createRotationPackReader, createRotationPackWriter } from './avatarRotationPack';

const assetPath = (name: string) => `/user/images/starport_avatar_rotation/${name}.png`;
const png = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10, 1, 2);
const gif = Uint8Array.of(71, 73, 70, 56, 57, 97, 1, 2);
const rotation: AvatarRotation = {
  enabled: false, interval: 8, mode: 'random', updatedAt: 'past',
  images: [{ path: assetPath('a'), name: '甲', original: true }, { path: assetPath('b'), name: '乙', sourceHash: 'hash' }],
};

describe('portable persona rotation pools', () => {
  it('round trips files and per-persona order, sharing upload bytes but not settings', async () => {
    const fetchImage = vi.fn(async (url: string) => new Response(url === assetPath('a') ? png : gif));
    const writer = createRotationPackWriter(fetchImage as typeof fetch);
    const p1 = await writer.add(rotation);
    const p2 = await writer.add({ ...rotation, enabled: true, mode: 'ordered', images: [...rotation.images].reverse() });
    expect(fetchImage).toHaveBeenCalledTimes(2);
    const wire = JSON.parse(JSON.stringify({ p1, p2, assets: writer.assets }));
    expect(JSON.stringify(wire)).not.toContain(assetPath('a'));
    expect(p1).not.toHaveProperty('updatedAt');
    const uploadedBytes: Uint8Array[] = [];
    const upload = vi.fn(async (file: File) => {
      uploadedBytes.push(new Uint8Array(await file.arrayBuffer()));
      return { path: assetPath(`new-${uploadedBytes.length}`), name: file.name };
    });
    const read = createRotationPackReader(wire.assets, upload);
    const a = await read(wire.p1);
    const b = await read(wire.p2);
    expect(uploadedBytes).toEqual([png, gif]);
    expect(a).toEqual({ skipped: 0, rotation: {
      enabled: false, interval: 8, mode: 'random',
      images: [{ path: assetPath('new-1'), name: '甲', original: true }, { path: assetPath('new-2'), name: '乙', sourceHash: 'hash' }],
    } });
    expect(b.rotation).toMatchObject({ enabled: true, mode: 'ordered', images: [{ path: assetPath('new-2') }, { path: assetPath('new-1') }] });
    expect(b.rotation?.images[0]).not.toBe(a.rotation?.images[1]);
  });

  it('does not fetch external paths or export mismatched response bytes', async () => {
    const fetchImage = vi.fn(async () => new Response('<html>'));
    const writer = createRotationPackWriter(fetchImage as typeof fetch);
    await expect(writer.add({ ...rotation, images: [{ path: 'https://example.com/a.png', name: 'bad' }] })).rejects.toThrow('地址');
    expect(fetchImage).not.toHaveBeenCalled();
    await expect(writer.add(rotation)).rejects.toThrow('图片格式');
    expect(writer.assets).toEqual([]);
  });

  it('accepts an old share pack and skips unsafe or missing images without uploading them', async () => {
    const upload = vi.fn(async () => ({ path: assetPath('new'), name: 'new' }));
    const read = createRotationPackReader(['data:image/svg+xml;base64,PHN2Zz4=', 'https://example.com/image.png', 'data:image/png;base64,PGh0bWw+'], upload);
    expect(await read(undefined)).toEqual({ skipped: 0 });
    const result = await read({ enabled: true, images: [0, 1, 2, 9].map(asset => ({ asset })) });
    expect(result).toEqual({ skipped: 4 });
    expect(upload).not.toHaveBeenCalled();
  });

  it('keeps the remaining pool if a destination upload fails', async () => {
    const writer = createRotationPackWriter(vi.fn(async () => new Response(png)) as typeof fetch);
    const recorded = await writer.add(rotation);
    const upload = vi.fn().mockRejectedValueOnce(new Error('quota')).mockResolvedValueOnce({ path: assetPath('new'), name: 'new' });
    const result = await createRotationPackReader(writer.assets, upload)(recorded);
    expect(result).toEqual({ skipped: 1, rotation: { enabled: false, interval: 8, mode: 'random', images: [{ path: assetPath('new'), name: '乙', sourceHash: 'hash' }] } });
  });
});
