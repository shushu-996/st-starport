import { describe, expect, it } from 'vitest';
import { CHAT_GALLERY_ARCHIVE_META_KEY } from '../../core/illust';
import { albumGroups, collectCardArchives, combineCardImages, LOOSE_SHOTS, moveImages, shotKey, type GalleryRow } from './galleryIndex';

const origin = 'https://example.invalid';
function slot(id:string, url = '/user/images/同名/' + id + '.png'): GalleryRow {
  return { floor: 1, item: { id, imageUrl: url, createdAt: '2026-12-10', plan:{captionZh:id} } as GalleryRow['item'], isHistory: false };
}
function chat(name: string, rows: GalleryRow[], avatar?: string) {
  return { file_name: name + '.jsonl', avatar_url: avatar, chat_metadata: { [CHAT_GALLERY_ARCHIVE_META_KEY]: rows } };
}
describe('右栏画廊的存档和分组', () => {
  it('只取本卡其他存档的本地图片，忽略其他同名卡、当前存档的旧副本、外链和没有索引的档', () => {
    const raw = [
      chat('当前', [slot('已删除')]),
      chat('旧档', [slot('过去'), slot('外链', 'https://external.invalid/user/images/同名/out.png'),
        slot('协议相对', '//user/images/other.png')]),
      chat('同名另一张', [slot('不可见')], '同名-2.png'),
      { file_id: '没有索引' },
    ];
    for (const records of [raw, {...raw}]) {
      const { rows, missing } = collectCardArchives(records, '同名.png', '当前', origin);
      expect(rows.map(r => [r.archive, r.item.id, r.isHistory])).toEqual([['旧档', '过去', true]]);
      expect(missing).toBe(1);
    }
  });
  it('图片路径而非楼号决定是否重复；优先保留实时图，保留旧档同楼的不同图片', () => {
    const active = slot('现在');
    const old = slot('另一张');
    const { rows } = collectCardArchives([chat('旧档', [old, slot('重复', origin + encodeURI(active.item.imageUrl) + '?t=1')])], '同名.png', '当前', origin);
    expect(combineCardImages([active], rows, '当前', origin).map(x => x.item.id)).toEqual(['现在','另一张']);
  });
  it('新建、移动及移回未分组不改动原图，外部地址和签名不会写入分组', () => {
    const names = ['初夏', '海风'];
    const keys = [shotKey(slot('现在'), '当前', origin), shotKey(slot('外链', 'https://elsewhere.invalid/p.png?token=abc'), '当前', origin)];
    const first = moveImages(albumGroups({ names }), keys, '初夏');
    const after = moveImages(first, [keys[0]], '海风');
    const reloaded = albumGroups(JSON.parse(JSON.stringify(after)));
    expect(first.byImage[keys[0]]).toBe('初夏');
    expect(reloaded.byImage[keys[0]]).toBe('海风');
    expect(reloaded.byImage[keys[1]]).toBe('初夏');
    expect(JSON.stringify(reloaded)).not.toMatch(/elsewhere|token|abc/);
    expect(moveImages(reloaded, keys, LOOSE_SHOTS).byImage).toEqual({});
  });
});
