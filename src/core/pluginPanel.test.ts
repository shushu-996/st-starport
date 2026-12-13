import { expect, it } from 'vitest';
import { uniquePanelOwner } from './pluginPanel';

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
