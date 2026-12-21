/// <reference types="vite/client" />
import { expect, it, vi } from 'vitest';
import { bindSearchInput } from './searchInput';
import { searchHandlesEscape } from '../ui/SearchField';

it('lets the search box clear before a capturing panel handles Escape', () => {
  class Input {
    value = '星';
    matches(selector: string): boolean { return selector === '.stm-search-box > input'; }
  }
  vi.stubGlobal('HTMLInputElement', Input);
  try {
    const target = new Input();
    const escape = { key: 'Escape', target } as unknown as KeyboardEvent;
    expect(searchHandlesEscape(escape)).toBe(true);
    expect(searchHandlesEscape({ ...escape, key: 'Enter' })).toBe(false);
    target.value = '';
    expect(searchHandlesEscape(escape)).toBe(false);
    expect(searchHandlesEscape({ ...escape, isComposing: true })).toBe(true);
    expect(searchHandlesEscape({ ...escape, keyCode: 229 })).toBe(true);
    target.matches = () => false;
    target.value = '普通输入';
    expect(searchHandlesEscape(escape)).toBe(false);
  } finally {
    vi.unstubAllGlobals();
  }
});

it('filters once on IME commit, including browsers with a duplicate final input', () => {
  const input = Object.assign(new EventTarget(), { value: '原文' });
  const commit = vi.fn();
  bindSearchInput(input as HTMLInputElement, commit);
  input.dispatchEvent(new Event('compositionstart'));
  input.value = 'dong';
  input.dispatchEvent(new Event('input'));
  expect(commit).not.toHaveBeenCalled();
  input.value = '冬';
  input.dispatchEvent(new Event('compositionend'));
  input.dispatchEvent(new Event('input'));
  for (const value of ['', '冬', '冬天']) {
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }
  expect(commit.mock.calls.flat()).toEqual(['冬', '', '冬', '冬天']);
});

it('does not filter on a cancelled composition', () => {
  const input = Object.assign(new EventTarget(), { value: 'a' });
  const commit = vi.fn();
  bindSearchInput(input as HTMLInputElement, commit);
  input.dispatchEvent(new Event('compositionstart'));
  input.dispatchEvent(new Event('compositionend'));
  expect(commit).not.toHaveBeenCalled();
});

it('shares one search frame and keeps the library keyboard exemption local', () => {
  const files = import.meta.glob<string>('../ui/**/*.tsx', { eager: true, query: '?raw', import: 'default' });
  const source = files['../ui/SearchField.tsx'];
  expect(source).toContain('data-stn-part="search-box"');
  expect(source).not.toContain('stm-lib-search');
  expect(files['../ui/pages/LibraryWorkbench.tsx']).toContain('inputClassName="stm-lib-search"');
  for (const path of ['CharFolderModal', 'PersonaQuickPopover', 'pages/CardsTable', 'pages/SceneSettingsPanel',
    'current/Finder', 'current/DrawGallery', 'current/DrawFloorPicker', 'VarsView', 'CharacterRosterSection']) {
    expect(files[`../ui/${path}.tsx`], path).toContain('<SearchBox ');
  }
});

it('checks search inputs across pages and dialogs for IME handling', () => {
  const files = import.meta.glob<string>('../**/*.tsx', { eager: true, query: '?raw', import: 'default' });
  const missing: string[] = [];
  for (const [file, source] of Object.entries(files)) {
    // Include text inputs with a search hint as well as explicit search controls.
    for (const match of source.matchAll(/<input\b[\s\S]*?\/>/g)) {
      const tag = match[0];
      if (!/type=["']search["']|placeholder=["'][^"']*(?:搜|查找|筛选|过滤)/.test(tag)) continue;
      if (!tag.includes('onCompositionEnd=')) missing.push(file + ':' + source.slice(0, match.index).split('\n').length);
    }
  }
  expect(Object.keys(files).length).toBeGreaterThan(20);
  expect(missing).toEqual([]);
});

it('keeps Starport results as the only suggestions in search fields and editable pickers', () => {
  const files = import.meta.glob<string>(['../**/*.tsx','../bundled/stitcher.js','../bundled/wardrobe.js','../bundled/wardrobeRuntime.js','../shell/drawerPolish.ts'],
    { eager:true, query:'?raw', import:'default' });
  const missing: string[] = [];
  for (const [file, source] of Object.entries(files)) {
    if (/<datalist\b/i.test(source)) missing.push(file + ' native list');
    for (const match of source.matchAll(/<input\b[\s\S]*?>/g)) {
      const tag = match[0];
      if (!/type=["']search["']|data-stn-part=["']search["']|placeholder=["'][^"']*(?:搜|查找|筛选|过滤)/.test(tag)) continue;
      if (!/autocomplete=["']off["']/i.test(tag)) missing.push(file + ':' + source.slice(0, match.index).split('\n').length);
    }
  }
  expect(Object.keys(files)).toContain('../bundled/stitcher.js');
  expect(missing).toEqual([]);
});
