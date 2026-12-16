/// <reference types="vite/client" />
import { expect, it, vi } from 'vitest';
import { bindSearchInput } from './searchInput';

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
  const files = import.meta.glob<string>(['../**/*.tsx','../bundled/stitcher.js','../bundled/wardrobe.js','../shell/drawerPolish.ts'],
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
