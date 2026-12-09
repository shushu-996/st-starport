import { describe, expect, it } from 'vitest';
import { dropWardrobeGroup, rankWardrobeGroups } from './wardrobeGroupOrder';

describe('wardrobe group ordering', () => {
  const groups = ['古风', '古风/仙侠', '古风/江湖', '科幻', '科幻/星际', '同名组'];

  it('moves an entire parent without splitting its subgroups', () => {
    expect(dropWardrobeGroup(groups, '古风', '科幻', true)).toEqual([
      '科幻', '科幻/星际', '古风', '古风/仙侠', '古风/江湖', '同名组',
    ]);
  });

  it('only moves child groups inside the same parent', () => {
    expect(dropWardrobeGroup(groups, '古风/江湖', '古风/仙侠', false, '古风')).toEqual([
      '古风', '古风/江湖', '古风/仙侠', '科幻', '科幻/星际', '同名组',
    ]);
    expect(dropWardrobeGroup(groups, '古风/江湖', '科幻/星际', true, '古风')).toBe(groups);
  });

  it('reorders automatic groups while ignoring no-longer-available names', () => {
    expect(rankWardrobeGroups(groups, ['旧同名组', '同名组', '同名组', '科幻'])).toEqual([
      '同名组', '科幻', '古风', '古风/仙侠', '古风/江湖', '科幻/星际',
    ]);
  });
});
