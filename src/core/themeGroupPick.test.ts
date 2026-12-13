import { describe, expect, it } from 'vitest';
import { selectedThemes, themeGroupState, toggleThemeGroup } from './themeGroupPick';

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

it('预览范围只包含勾选的主题，跨组去重，列表变动时不扩展到全部', () => {
  const list = ['梅','兰','竹','菊'].map(name => ({name}));
  const byName = new Map(list.map(t => [t.name, t]));
  const picked = toggleThemeGroup(['竹'], ['梅','兰']);
  const scope = selectedThemes(byName, [...picked,'梅']);
  picked.length = 0;
  expect(scope).toEqual([list[2],list[0],list[1]]);
  expect(selectedThemes(byName, ['兰'])).toEqual([list[1]]);
  expect(selectedThemes(byName, [])).toBeUndefined();
  expect(selectedThemes(byName, ['梅','已删除'])).toBeUndefined();
});
