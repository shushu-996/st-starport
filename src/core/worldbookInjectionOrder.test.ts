import { expect, it } from 'vitest';
import { previewWorldbookOrder } from './worldbookInjectionOrder';

const slots = ['main', 'worldInfoBefore', 'worldInfoAfter', 'dialogueExamples', 'chatHistory'].map(identifier => ({ identifier }));
const row = (position: number, order: number, depth = 4, role = 0) => ({ position, order, depth, role });

it('先看预设里的插入位置，再比较深度、身份和 Order，且不改原表', () => {
  const rows = [row(4, 100, 0), row(1, 999), row(4, 888), row(0, 777), row(4, 300), row(4, 444, 4, 2)];
  const original = structuredClone(rows);
  expect(previewWorldbookOrder(rows, slots).map(r => r.order)).toEqual([777, 999, 444, 300, 888, 100]);
  expect(previewWorldbookOrder(rows, [...slots].reverse()).map(r => r.order)).toEqual([444, 300, 888, 100, 999, 777]);
  expect(rows).toEqual(original);
});

it('作者注释跟随当前聊天，示例前后分开，未启用的位置和锚点单列在末尾', () => {
  const rows = [row(7, 9), row(3, 5), row(2, 6), row(4, 1), row(1, 8), row(5, 2), row(6, 3), row(5, 4)];
  const preview = previewWorldbookOrder(rows, slots.filter(s => s.identifier !== 'worldInfoAfter'), { position: 1, depth: 2 });
  expect(preview.map(r => r.order)).toEqual([4, 2, 3, 1, 6, 5, 8, 9]);
  expect(preview.slice(-2).map(r => r.placementHint)).toEqual(['位置未启用', '随宏插入']);
  expect(previewWorldbookOrder(rows, slots, { position: 0 })[0].order).toBe(6);
  expect(previewWorldbookOrder([row(2, 1)], slots)[0].placementHint).toBe('位置待定');
});
