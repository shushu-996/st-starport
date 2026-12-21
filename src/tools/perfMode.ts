import { computed, signal } from '@preact/signals';
import { shellActive } from '../ui/views';
import { saveSettings, settings } from '../st/st';

// A separate opt-out for the native UI. This signal never opens the shell.
export const nativePerfOn = signal(true);
export const perfAllowed = computed(() => shellActive.value || nativePerfOn.value);

export function setNativePerfEnabled(enabled: boolean) {
  settings().perfNativeEnabled = enabled;
  nativePerfOn.value = enabled;
  saveSettings();
}
