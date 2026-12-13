import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MessageIllustration } from '../core/illust';
import { embeddedVibes, readGalleryOriginal, viewedVersion } from './galleryRecord';

afterEach(() => vi.unstubAllGlobals());

describe('星绘 · 只读生成记录', () => {
  it('按原图找版本，不把当前版本写回或套到历史图上', () => {
    const item = { imageUrl: 'old', activeVersionIndex: 1, versions: [{imageUrl:'old'}, {imageUrl:'new'}] } as MessageIllustration;
    expect(viewedVersion(item)).toBe(0);
    expect(item.activeVersionIndex).toBe(1);
    expect(viewedVersion({...item, imageUrl: 'archive'})).toBe(-1);
    expect(viewedVersion()).toBe(-1);
  });
  it('仅取明确嵌入的数值参数，保留零值、顺序、缺项，不读图片内容和名称', () => {
    const rawChunks = { Comment: JSON.stringify({reference_strength_multiple:[0,0.7],
      reference_information_extracted_multiple:[0.9], reference_image_multiple_cached:['bytes'], name:'not a reference'}) };
    expect(embeddedVibes({generator:'novelai',rawChunks})).toEqual([
      {strength:0,informationExtracted:0.9},{strength:0.7,informationExtracted:undefined},
    ]);
    expect(embeddedVibes({generator:'unknown',rawChunks})).toEqual([]);
    expect(embeddedVibes({generator:'novelai',rawChunks:{Comment:'bad'}})).toEqual([]);
    expect(embeddedVibes({generator:'novelai',rawChunks:{Comment:'{"reference_strength_multiple":[null,"",false]}'}})).toEqual([]);
  });
  it('点开只读同源图片，切开后不继续解析之前的请求', async () => {
    vi.stubGlobal('location', new URL('https://app.invalid/chat'));
    const controller = new AbortController();
    const parse = vi.fn(async () => null);
    const get = vi.fn(async () => new Response(new Blob(['test'],{type:'image/webp'})));
    vi.stubGlobal('fetch',get);
    await readGalleryOriginal('//not-local.invalid/file.png',controller.signal,parse);
    expect(get).not.toHaveBeenCalled();
    await readGalleryOriginal('/user/images/one.webp',controller.signal,parse);
    expect(parse).toHaveBeenCalledTimes(1);
    const pending = readGalleryOriginal('/user/images/two.png',controller.signal,parse);
    controller.abort();
    await pending;
    expect(parse).toHaveBeenCalledTimes(1);
  });
  it('智绘姬本地图片沿用生成记录：接受内嵌 PNG/WebP 和同源 blob，拒绝非图片及跨站地址', async () => {
    vi.stubGlobal('location', new URL('https://app.invalid/chat'));
    const parse = vi.fn(async () => null);
    const get = vi.fn(async () => new Response(new Blob(['test'], { type: 'image/png' })));
    vi.stubGlobal('fetch', get);
    const { signal } = new AbortController();
    for (const url of ['data:image/png;base64,AA==', 'data:image/webp;base64,AA==', 'blob:https://app.invalid/123']) {
      await readGalleryOriginal(url, signal, parse);
    }
    for (const url of ['data:text/html,test', 'data:image/svg+xml,test', 'blob:https://other.invalid/id', 'https://other.invalid/a.png']) {
      await readGalleryOriginal(url, signal, parse);
    }
    expect(get).toHaveBeenCalledTimes(3);
    expect(parse).toHaveBeenCalledTimes(3);
  });
});
