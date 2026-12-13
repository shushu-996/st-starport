import { afterEach, expect, it, vi } from 'vitest';
import { loadThemes, nativePlainTheme, stThemes, themesLoading } from './look';

afterEach(() => {
  vi.unstubAllGlobals();
  stThemes.value = [];
});

function option(name: string, source: string, disabled = false) {
  return { dataset: { themeName: name, themeSource: source }, value: source + ':' + name, disabled };
}

it('uses the actual Luker option value even when user themes have matching names', () => {
  const options = [option('Dark V 1.0', 'user'), option('Dark Lite', 'builtin'), option('Dark V 1.0', 'builtin')];
  expect(nativePlainTheme(options)).toBe('builtin:Dark V 1.0');
  options[2].disabled = true;
  expect(nativePlainTheme(options)).toBe('builtin:Dark Lite');
  expect(nativePlainTheme([options[0], option('Dark V 1.0', ''), option('Lens', 'builtin')])).toBeNull();
});

it('shares pending settings reads and protects a forced refresh from late responses', async () => {
  const replies: ((value: Response) => void)[] = [];
  const fetch = vi.fn(() => new Promise<Response>(resolve => replies.push(resolve)));
  vi.stubGlobal('window', { SillyTavern: { getContext: () => ({ getRequestHeaders: () => ({}) }) } });
  vi.stubGlobal('fetch', fetch);
  const first = loadThemes();
  expect(loadThemes()).toBe(first);
  expect(fetch).toHaveBeenCalledTimes(1);
  const fresh = loadThemes(true);
  expect(loadThemes()).toBe(fresh);
  replies[1](Response.json({ themes: [{ name: '新' }] }));
  await fresh;
  replies[0](Response.json({ themes: [{ name: '旧' }] }));
  await first;
  expect(stThemes.value).toEqual([{ name: '新' }]);
  expect(themesLoading.value).toBe(false);
});
