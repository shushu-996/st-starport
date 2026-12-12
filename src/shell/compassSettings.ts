import { signal } from '@preact/signals';
import { settings, saveSettings } from '../st/st';
import { compassPrefs, type CompassPrefs } from '../core/compass';

export const compass = signal(compassPrefs());
export function initCompass() {
  compass.value = compassPrefs(settings().compass);
}
export function updateCompass(change: Partial<CompassPrefs>) {
  const next = compassPrefs({ ...compass.peek(), ...change });
  compass.value = next;
  settings().compass = next;
  saveSettings();
}
export const setCompassEnabled = (enabled: boolean) => updateCompass({ enabled });

/** The mobile back bridge and Escape both dismiss the topmost layer without saving a draft. */
export function dismissCompass(): boolean {
  const back = document.querySelector<HTMLButtonElement>('#stn-shell-root .sp-compass [data-compass-back]');
  back?.click();
  return !!back;
}
