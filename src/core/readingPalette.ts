import type { HarmonyPalette } from './themeCssScan';

export type PaletteChanges = Partial<HarmonyPalette> & {
  lockSidebarNeutral?: boolean;
  hueShift?: number;
  colorMap?: Record<string, string>;
};

export interface ColorScheme {
  name: string;
  /** Source context, retained when a scheme is shared or rebound. */
  scope: string;
  boundTo?: string;
  accent: string;
  ink: ReadingPatch;
  nativeInk?: ReadingPatch;
  palette?: PaletteChanges;
}

export type ReadingInk = { body: string; em: string; quote: string };
export type ReadingPatch = Partial<ReadingInk>;

// Match the approved ink swatches. Keep the same hue family for narration and speech.
export const readingInks: Record<string, ReadingInk> = {
  light:       { body: '#283343', em: '#234a78', quote: '#145da5' },
  warm:        { body: '#392e27', em: '#68401e', quote: '#98451d' },
  peach:       { body: '#412f2c', em: '#733b2b', quote: '#a93e2b' },
  pomegranate: { body: '#382932', em: '#74203d', quote: '#aa1644' },
  sage:        { body: '#24372f', em: '#285337', quote: '#096749' },
  sakura:      { body: '#402e39', em: '#732b4e', quote: '#a52b5b' },
  lilac:       { body: '#352e44', em: '#513675', quote: '#703ca4' },
  seasalt:     { body: '#243446', em: '#204d72', quote: '#125f9b' },
  frost:       { body: '#28313c', em: '#214865', quote: '#096673' },
  moonmist:    { body: '#272e46', em: '#303f82', quote: '#414db0' },
  dark:        { body: '#dcdde1', em: '#c7c8d2', quote: '#f3efe9' },
  twilight:    { body: '#e1dee4', em: '#cec6d6', quote: '#f2eff4' },
};
// Optional paper tone. Keep the legacy 12-slot reading palette stable.
export const warmBlackInk: ReadingInk = { body: '#f2e9db', em: '#cbbdaa', quote: '#e5c28b' };
export const wallpaperInk = { body: '#ececf1', em: '#b9d7ff', quote: '#88caff' };

export function validInks(patch?: ReadingPatch): ReadingPatch {
  const result: ReadingPatch = {};
  for (const key of ['body','em','quote'] as const) {
    const color = patch?.[key];
    if (typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)) result[key] = color;
  }
  return result;
}

// A wallpaper has its own readable inks, but belongs to the same built-in theme.
export function bindingKey(scope: string) {
  return scope.startsWith('look:') ? scope.replace(/:photo$/, '') : scope;
}

export function availableSchemes(list: ColorScheme[], scope: string) {
  return list.filter(item => !item.boundTo || item.boundTo === bindingKey(scope));
}

// Old versions used (source, name) as the identifier. Keep both copies when
// two formerly private libraries have the same name. Never mutate a snapshot.
export function uniqueSchemeNames(items: ColorScheme[]): ColorScheme[] {
  const names = new Set<string>();
  return items.map(item => {
    let name = item.name;
    for (let i = 2; names.has(name); i++) name = item.name + ' (' + i + ')';
    names.add(name);
    return name === item.name ? item : { ...item, name };
  });
}

export function schemeInks(scheme: ColorScheme): ReadingPatch {
  const p = scheme.palette;
  return {
    ...validInks(scheme.nativeInk),
    ...validInks({ body: p?.mainText, em: p?.italicsText, quote: p?.quoteText }),
    ...validInks(scheme.ink),
  };
}

export function paletteForTarget(scheme: ColorScheme, key: string, current?: PaletteChanges) {
  if (scheme.scope === key) return { ink: validInks(scheme.ink), palette: scheme.palette ?? null };
  const ink = schemeInks(scheme);
  if (!key.startsWith('theme:') || key === 'theme:') return { ink };
  // Route portable text colors through the destination's own editable palette.
  // A built-in scheme has no native panel colors, so keep the destination's.
  const palette = { ...(scheme.palette ?? current) };
  if (ink.body) palette.mainText = ink.body;
  if (ink.em) palette.italicsText = ink.em;
  if (ink.quote) palette.quoteText = ink.quote;
  return { ink: {}, palette };
}
