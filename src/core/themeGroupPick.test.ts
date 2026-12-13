import { describe, expect, it } from 'vitest';
import { themeGroupState, toggleThemeGroup } from './themeGroupPick';

describe('第三方主题 · 组头选择', () => {
  it('未选、部分、全部和空组', () => {
    const selected = new Set(['海', '月']);
    expect(themeGroupState(['星'], selected)).toBe(false);
    expect(themeGroupState(['海', '星'], selected)).toBe('mixed');
    expect(themeGroupState(['海', '月'], selected)).toBe(true);
    expect(themeGroupState([], selected)).toBe(false);
    expect(toggleThemeGroup([...selected], [])).toEqual([...selected]);
  });
  it('补齐部分选中，不重复，取消不波及其他组', () => {
    const before = ['海', '月'];
    const full = toggleThemeGroup(before, ['海', '星']);
    expect(full).toEqual(['海', '月', '星']);
    expect(toggleThemeGroup(full, ['海', '星'])).toEqual(['月']);
    expect(before).toEqual(['海', '月']);
  });
  it('筛选时仅切换命中项，不更改隐藏选择', () => {
    expect(toggleThemeGroup(['冬雪'], ['冬日'])).toEqual(['冬雪', '冬日']);
    expect(toggleThemeGroup(['冬日', '冬雪'], ['冬日'])).toEqual(['冬雪']);
  });
});
