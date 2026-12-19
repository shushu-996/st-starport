import { computed } from '@preact/signals';
import { readingInks, validInks, wallpaperInk, type ReadingPatch } from '../core/readingPalette';
import type { TypographyConfig } from '../core/themeCssScan';
import { quoteColor } from '../core/quote';
import { hasWallpaper } from './bgShade';
import { paperReading, paperProfile, paperPalette, paperTone, mountedPapers } from './paperLayout';
import { activePaletteKey, syncThemeColors, currentStTheme, effectiveLookId, builtInLooks, paperLooks, LOOKS, lookShown, quoteId, quoteLookKind, themeTick } from './look';

export const readingContext = computed(() => {
  void themeTick.value;
  const built = lookShown();
  const paper = !built && paperReading.value;
  const id = paper ? paperTone.value : effectiveLookId();
  const look = (paper ? paperLooks() : builtInLooks()).find(l => l.id === id) ?? LOOKS[0];
  const photo = built && hasWallpaper.value;
  const theme = built ? '' : currentStTheme();
  const key = activePaletteKey();
  const label = built ? look.label + (photo ? ' · 背景图' : '') : paper ? paperPalette.value + ' · ' + (mountedPapers.value[id]?.label || look.label) : theme || '酒馆默认';
  const canvas = photo ? '#202633' : paper ? (mountedPapers.value[id]?.paper || look.preview.canvas) : look.preview.canvas;
  const defaults = photo && !look.dark ? wallpaperInk : paper ? (mountedPapers.value[id]?.reading ?? readingInks[id]) : look.ink ?? readingInks[id];
  return { key, label, theme, built, paper, photo, canvas, defaults, id };
});

export function readingOverrides(cfg: TypographyConfig, key: string): ReadingPatch {
  return validInks(cfg.readingColors?.[key] ?? {
    body: cfg.customBodyColor, em: cfg.customEmColor, quote: cfg.customQuoteColor,
  });
}

export function scopedTypography(cfg: TypographyConfig, patch: Partial<TypographyConfig>, key: string) {
  const next = { ...patch };
  const ink = readingOverrides(cfg, key);
  let changed = false;
  for (const [field, role] of [['customBodyColor','body'],['customEmColor','em'],['customQuoteColor','quote']] as const) {
    if (!(field in patch)) continue;
    changed = true;
    ink[role] = patch[field];
    delete next[field];
  }
  if (changed) next.readingColors = { ...cfg.readingColors, [key]: validInks(ink) };
  return next;
}

export function resolvedReading(cfg: TypographyConfig) {
  const c = readingContext.value;
  // Share only the matching day preset as a baseline. Editing this paper
  // writes to its own tone key and never mutates the original preset.
  const follow = c.paper && paperProfile.value.followDayInks && LOOKS.some(l => l.id === c.id && !l.dark);
  const saved = follow ? validInks(cfg.readingColors?.['look:' + c.id]) : {};
  const override = readingOverrides(cfg, c.key);
  const quote = c.built ? quoteColor(quoteId.value, c.photo ? 'dark' : quoteLookKind(c.id)) : null;
  return { ...(c.built || c.paper ? c.defaults : {}), ...saved, ...(quote ? { quote } : {}), ...override };
}

// Paper, wallpaper and native theme switches can happen without calling applyLook.
// Wait for the host to finish changing both theme and paper before reading settings.
export function watchPaletteContext() {
  const key = computed(() => readingContext.value.key);
  let active = true;
  const stop = key.subscribe(next => queueMicrotask(() => {
    if (active && next === key.peek()) syncThemeColors();
  }));
  return () => { active = false; stop(); };
}
