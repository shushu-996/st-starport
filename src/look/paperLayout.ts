import { batch, computed, signal } from '@preact/signals';
import { fufuReady } from './fufuPalette';
import { customPaperLayout } from './storePolicy';

// Package-specific drawings are independent of the shared controls and layout.
const shortcuts = signal(true);
const stats = signal(true);
export const paperLayout = computed(() => customPaperLayout.value || fufuReady.value);
export const paperShortcuts = computed(() => fufuReady.value || (customPaperLayout.value && shortcuts.value));
export const paperStats = computed(() => fufuReady.value || (customPaperLayout.value && stats.value));

export function syncCustomPaper(active: boolean, root: HTMLElement) {
  const style = active ? getComputedStyle(root) : null;
  batch(() => {
    shortcuts.value = style?.getPropertyValue('--stn-shortcuts').trim() !== 'native';
    stats.value = style?.getPropertyValue('--stn-floor').trim() !== 'native';
    customPaperLayout.value = active;
  });
}
