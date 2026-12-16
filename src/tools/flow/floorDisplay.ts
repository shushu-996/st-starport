import { ctx, settings, flushSettingsNow } from '../../st/st';
import { paperStats } from '../../look/paperLayout';
import { lookShown } from '../../look/look';

const fields = {
  number: ['mesIDDisplayEnabled', 'mesIDDisplay_enabled', 'no-mesIDDisplay', false],
  timestamp: ['messageTimestampsEnabled', 'timestamps_enabled', 'no-timestamps', true],
  timer: ['messageTimerEnabled', 'timer_enabled', 'no-timer', false],
  tokens: ['messageTokensEnabled', 'message_token_count_enabled', 'no-tokenCount', false],
} as const;
export type FloorField = keyof typeof fields;
const keys = Object.keys(fields) as FloorField[];

// Built-in looks have their own timer and token renderer, independent of ST's
// native token-counting feature. Keep these two switches separate from it.
function ownKey(key: FloorField) {
  if (!lookShown()) return;
  if (key === 'timer') return 'showFloorDuration';
  if (key === 'tokens') return 'showFloorTokens';
}

export function floorVisible(key: FloorField): boolean {
  if (paperStats.value) return settings().paperFloorDisplay?.[key] ?? (key !== 'timer');
  const own = ownKey(key);
  if (own) return settings()[own] !== false;
  const saved = settings().floorDisplay?.[key];
  if (typeof saved === 'boolean') return saved;
  const [id, prop, , fallback] = fields[key];
  return ctx().powerUserSettings?.[prop] ?? (document.getElementById(id) as HTMLInputElement | null)?.checked ?? fallback;
}

function applyNative(key: FloorField, enabled: boolean) {
  const [id, prop, negative] = fields[key];
  const pu = ctx().powerUserSettings;
  if (pu) pu[prop] = enabled;
  const input = document.getElementById(id) as HTMLInputElement | null;
  if (input) input.checked = enabled;
  document.body.classList.toggle(negative, !enabled);
}

export function setFloorVisible(key: FloorField, enabled: boolean) {
  const s = settings();
  const own = ownKey(key);
  if (paperStats.value) s.paperFloorDisplay = { ...s.paperFloorDisplay, [key]: enabled };
  else if (own) s[own] = enabled;
  else {
    s.floorDisplay = { ...s.floorDisplay, [key]: enabled };
    applyNative(key, enabled);
  }
  void flushSettingsNow();
}

// ST applies the theme's own defaults during startup. Restore only switches
// explicitly changed by the user, without firing input events or saving again.
export function restoreFloorDisplay() {
  if (paperStats.peek()) return;
  const saved = settings().floorDisplay;
  if (!saved) return;
  for (const key of keys) {
    const value = saved[key];
    if (typeof value === 'boolean' && !ownKey(key)) applyNative(key, value);
  }
}

export function installFloorDisplay(notify: () => void) {
  const c = ctx();
  // A host may finish applying its base theme after APP_READY. Observe only
  // changes to the four visibility flags, not ordinary body class changes.
  const mask = () => keys.map(key => Number(document.body.classList.contains(fields[key][2]))).join('');
  let lastMask = mask();
  new MutationObserver(() => {
    const next = mask();
    if (next === lastMask) return;
    lastMask = next;
    restoreFloorDisplay();
    lastMask = mask();
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  let queued = false;
  const restore = () => {
    if (queued) return;
    queued = true;
    window.setTimeout(() => {
      queued = false;
      restoreFloorDisplay();
      notify();
    }, 0);
  };
  for (const name of ['APP_READY', 'SETTINGS_LOADED_AFTER', 'EXTENSION_SETTINGS_LOADED', 'UI_THEME_CHANGED']) {
    const event = c.eventTypes[name];
    if (event) c.eventSource.on(event, restore);
  }
  // A direct user edit in the native panel supersedes an older stored choice.
  document.addEventListener('input', e => {
    if (!(e.target instanceof HTMLInputElement) || !e.isTrusted) return;
    const input = e.target;
    const key = keys.find(k => fields[k][0] === input.id);
    if (key && settings().floorDisplay?.[key] !== undefined) {
      settings().floorDisplay = { ...settings().floorDisplay, [key]: input.checked };
      void flushSettingsNow();
    }
  }, true);
  if (window.jQuery) window.jQuery(document).on('change', '#themes', restore);
  else document.addEventListener('change', e => { if ((e.target as Element)?.id === 'themes') restore(); });
  restoreFloorDisplay();
}
