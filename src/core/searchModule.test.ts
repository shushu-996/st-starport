import { expect, it } from 'vitest';
import { FEATURE_SHORTCUTS } from './globalSearch';
import { searchModule } from './searchModule';

it('uses the same module key in both search surfaces and the launcher', () => {
  expect(searchModule('preset')).toBe(searchModule('module','presets'));
  expect(searchModule('feature','presets')).toBe(searchModule('prompt'));
  expect(searchModule('feature',undefined,'presets:stitch')).toBe(searchModule('preset'));
  expect(searchModule('plugin')).toBe(searchModule('plugins'));
  expect(searchModule('world')).toBe(searchModule('entry'));
  expect(searchModule('card')).toBe('cards');
  expect(searchModule('theme')).toBe('looks');
  expect(searchModule('persona')).toBe('personas');
  for (const item of FEATURE_SHORTCUTS) {
    const module = searchModule('shortcut',undefined,item.id);
    expect(searchModule('feature',undefined,item.id)).toBe(module);
    expect(module).not.toBe('find');
  }
});
