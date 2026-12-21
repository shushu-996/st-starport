import { describe, it, expect, vi } from 'vitest';
import { paperCardWidth, sharpImage } from './sharpImg';

describe('visible paper shelf card resolution', () => {
  it.each([
    [138, 1, 360], [160, 2, 360], [168, 2.75, 480],
    [174, 3, 600], [232, 2, 480], [278, 4, 600],
  ])('%d CSS pixels at %d× uses the bounded %d px tier', (w, dpr, expected) => {
    expect(paperCardWidth(w, dpr)).toBe(expected);
  });
});

it('drops queued shelf work and retries a shared cover for a remaining consumer', async () => {
  const shelf = new AbortController();
  const fetcher = vi.fn(async (_url: string, opts: RequestInit) => {
    if (opts.signal === shelf.signal) {
      return new Promise<Response>((_, reject) => {
        shelf.signal.addEventListener('abort', () => reject(shelf.signal.reason));
      });
    }
    return new Response(null, { status: 404 });
  });
  vi.stubGlobal('navigator', {});
  vi.stubGlobal('fetch', fetcher);
  vi.stubGlobal('createImageBitmap', vi.fn());
  try {
    const work = ['a', 'b', 'c'].map(key => sharpImage(key, key, 360, shelf.signal));
    const other = sharpImage('a', 'a', 360);
    expect(fetcher).toHaveBeenCalledTimes(2);
    shelf.abort();
    expect(await Promise.all(work)).toEqual([null, null, null]);
    await other;
    expect(fetcher.mock.calls.map(([url]) => url)).toEqual(['a', 'b', 'a', '/characters/a']);
  } finally {
    vi.unstubAllGlobals();
  }
});
