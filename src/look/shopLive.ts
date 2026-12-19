import {ctx} from '../st/st';
import {digest} from './themePackages';

// Luker may remount its cached document even after /themes/save was read back.
// Its custom_css setter creates a draft and can exhaust localStorage. Only
// substitute the exact sheet we replaced, for this account and this page.
interface Replacement { base: string; saved: string }
const sessions = new WeakMap<object, Map<string, Replacement>>();

export function matchesHostCopy(owner: object, name: string, expected: string, value: string) {
  const item = sessions.get(owner)?.get(name);
  return item?.saved === expected && item.base === value;
}

export function syncShopStyle(previous?: string): boolean {
  const host = ctx(), power = host.powerUserSettings;
  const name = power?.theme;
  const item = sessions.get(host.accountStorage)?.get(name);
  if (!item) return false;
  const active = host.themes?.getActive?.();
  if (host.themes?.getActive && !active) return false;
  if (active && (active.name !== name || active.source !== 'user')) return false;
  if (power.theme_source === 'builtin') return false;
  const sheet = document.getElementById('custom-style') as HTMLStyleElement | null;
  if (!sheet) return false;
  const current = sheet.textContent;
  if (current !== item.saved) {
    if (current !== item.base && current !== previous) return false;
    const raw = power.custom_css;
    if (raw !== item.base && raw !== item.saved && (!previous || raw !== previous)) return false;
    const editor = document.querySelector<HTMLTextAreaElement>('#custom_css, #customCSS');
    if (editor && (editor.matches(':focus') || (editor.value && editor.value !== item.base &&
        editor.value !== item.saved && editor.value !== previous))) return false;
    sheet.textContent = item.saved;
    if (sheet.textContent !== item.saved) return false;
  }
  return !sheet.sheet?.disabled && sheet.media !== 'not all';
}

// Called only after verified readback, including a retry of a completed POST.
// Preserve the original host copy across consecutive updates and rollback.
export function publishShopStyle(owner: object, name: string, expected: string, saved: string) {
  const host = ctx();
  if (host.accountStorage !== owner || !owner || typeof owner !== 'object') return false;
  let updates = sessions.get(owner);
  if (!updates) sessions.set(owner, updates = new Map());
  const prior = updates.get(name);
  const stillCached = host.powerUserSettings?.theme !== name || host.powerUserSettings?.custom_css !== expected;
  const base = prior?.saved === expected && stillCached ? prior.base : expected;
  updates.set(name, {base, saved});
  return host.powerUserSettings?.theme !== name || syncShopStyle(expected);
}

// A previous shop session may already have saved the published version, for
// example when a draft write failed. Recover only exact published predecessors
// on an explicit shop scan, never an unknown edit or a background update check.
export async function recoverShopStyle(name: string, saved: string, previous: string[], current: () => boolean) {
  const host = ctx(), power = host.powerUserSettings;
  if (!previous.length || power?.theme !== name || !host.themes?.getActive ||
      !Object.getOwnPropertyDescriptor(power, 'custom_css')?.set) return;
  const owner = host.accountStorage;
  const before = power.custom_css;
  if (!before || before === saved || document.getElementById('custom-style')?.textContent !== before) return;
  const hash = await digest(new TextEncoder().encode(before));
  if (!previous.includes(hash) || !current() || owner !== ctx().accountStorage ||
      ctx().powerUserSettings !== power || power.theme !== name || power.custom_css !== before) return;
  const active = host.themes.getActive();
  if (active?.source !== 'user' || active.name !== name || power.theme_source === 'builtin') return;
  publishShopStyle(owner, name, before, saved);
}

// The active name alone does not identify a revision. Inspect the sheet only
// while the shop is open, after reading the user's document from the server.
export function shopSheetDiffers(name: string, saved?: string): boolean {
  const host = ctx();
  if (!saved || host.powerUserSettings?.theme !== name || !host.themes?.getActive) return false;
  const active = host.themes.getActive();
  if (!active || active.name !== name || active.source !== 'user') return false;
  const sheet = document.getElementById('custom-style') as HTMLStyleElement | null;
  return !sheet || sheet.sheet?.disabled === true || sheet.media === 'not all' || sheet.textContent !== saved;
}
