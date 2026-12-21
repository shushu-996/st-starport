import { expect, it } from 'vitest';
import {
  hasGallerySlots, mergeGalleryFloors, upsertChatGalleryArchive,
  type ArchivedChatGalleryItem, type MessageIllustration,
} from './illust';

const art = (id: string) => ({ id, imageUrl: '/user/images/' + id + '.png', plan: {}, assembled: {} }) as MessageIllustration;

it('identifies pictures in old replies and swipe slots without touching message text', () => {
  const blank = { get mes() { throw Error('read story text'); }, swipe_info: [null, {}, {extra:{starmap_illust:[]}}] };
  expect(hasGallerySlots(blank)).toBe(false);
  expect(hasGallerySlots({extra:{starmap_illust_history:[art('old')]}})).toBe(true);
  expect(hasGallerySlots({swipe_info:[{}, {extra:{starmap_illust:[art('hidden')]}}]})).toBe(true);
  expect(hasGallerySlots({extra:{starmap_illust:[art('now')]}})).toBe(true);
});

it('keeps archive order and eviction across many floors, including a reintroduced old swipe', () => {
  const rows = Array.from({length: 430}, (_, floor) => ({
    floor, items: [art(String(floor)), art(String(Math.floor(floor / 9)))],
  }));
  let sequential: ArchivedChatGalleryItem[] = [];
  for (const row of rows) sequential = upsertChatGalleryArchive(sequential, row.floor, row.items, undefined, 30);
  const merged = mergeGalleryFloors([], rows, undefined, 30);
  expect(merged).toEqual(sequential);
  expect(merged).toHaveLength(30);
  expect(merged.at(-1)?.floor).toBe(429);
  expect(new Set(merged.map(x => x.item.imageUrl)).size).toBe(30);
});
