import { describe, expect, it } from 'vitest';
import { extractWorldbookInspectItems, getWbViewUids } from '../bundled/stitcher';

const data = {
  entries: {
    0: { uid: 0, order: 80, displayIndex: 3 },
    1: { uid: 1, order: 100, displayIndex: 4 },
    2: { uid: 2, order: 80, displayIndex: 1 },
    3: { uid: 3, order: 0, displayIndex: 2 },
    4: { uid: 4, order: 9, displayIndex: 0 },
  },
};

describe('世界书缝合的 Order 排序', () => {
  it('A 按数值双向排序，Order 相同时维持原显示顺序，不改源书', () => {
    const source = structuredClone(data);
    const uids = (dir: 'asc' | 'desc') => extractWorldbookInspectItems(source, null, dir).map(item => item.uid);
    expect(uids('asc')).toEqual([3, 4, 2, 0, 1]);
    expect(uids('desc')).toEqual([1, 2, 0, 4, 3]);
    expect(uids('asc')).toEqual([3, 4, 2, 0, 1]);
    expect(source).toEqual(data);
  });

  it.each([false, true])('B 只改变预览，不改保存顺序、同值相对位置、暂存项和修改状态（dirty=%s）', dirty => {
    const draft = {
      data: structuredClone(data), uidOrder: [4, 0, 3, 2, 1],
      dirty, stagedMeta: new Map([[2, { sourceUid: 21 }]]),
    };
    const original = structuredClone(draft);
    expect(getWbViewUids(draft, 'stitch')).toEqual(original.uidOrder);
    const view = { ...draft, previewOrderDir: 'desc' as const };
    expect(getWbViewUids(view, 'stitch')).toEqual([1, 0, 2, 4, 3]);
    expect(getWbViewUids(view, 'manage')).toEqual(original.uidOrder);
    expect(getWbViewUids({ ...draft, previewOrderDir: 'asc' }, 'stitch')).toEqual([3, 4, 0, 2, 1]);
    expect(draft).toEqual(original);
  });
});
