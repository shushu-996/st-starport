import { expect, it } from 'vitest';
import { uniquePanelOwner, additionalSettings, type SettingsPanel } from './pluginPanel';

const plugins = [{ name: '回声编辑台', id: 'echo-editor' }, { name: '回声编辑台 Plus', id: 'echo-plus' }];
it('matches a unique header or directory, including version badges', () => {
  expect(uniquePanelOwner('回声编辑台 v0.1.9', plugins)).toBe('echo-editor');
  expect(uniquePanelOwner('Echo Editor', plugins)).toBe('echo-editor');
  expect(uniquePanelOwner('回声编辑台 Plus', plugins)).toBe('echo-plus');
});
it('does not open partial matches or ambiguous display names', () => {
  expect(uniquePanelOwner('回声', plugins)).toBeNull();
  expect(uniquePanelOwner('回声编辑台', [...plugins, { name: '回声编辑台', id: 'fork' }])).toBeNull();
  expect(uniquePanelOwner('回声编辑台', [plugins[1]])).toBeNull();
  expect(uniquePanelOwner('', plugins)).toBeNull();
});

it('只补充内置、未匹配和多面板设置，排除已有唯一入口和星港自身', () => {
  const panel = (title: string, owner: string | null, self = false) => ({title, owner, self} as SettingsPanel);
  const extras = additionalSettings([
    panel('星港', null, true), panel('有唯一入口', 'one'), panel('角色表情', null),
    panel('面板一', 'multi'), panel('面板二', 'multi'), panel('', null),
  ]);
  expect(extras.map(p => p.title)).toEqual(['角色表情', '面板一', '面板二']);
});
