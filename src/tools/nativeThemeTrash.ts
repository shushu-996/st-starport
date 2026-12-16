import { ctx, saveSettings } from '../st/st';

const DELETE_MARK = '[data-i18n="Are you sure you want to delete the theme?"]';
const themeSelect = () => document.querySelector<HTMLSelectElement>('#themes');
const themeName = (o: HTMLOptionElement) => o.dataset.themeName || o.value;
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function userOption(name: string): HTMLOptionElement | undefined {
  return Array.from(themeSelect()?.options ?? []).find(
    (o) => themeName(o) === name && o.dataset.themeSource !== 'builtin' && !o.disabled,
  );
}

export function isBuiltinOnlyTheme(name: string): boolean {
  const options = Array.from(themeSelect()?.options ?? []);
  return !userOption(name) && options.some((o) => themeName(o) === name && o.dataset.themeSource === 'builtin');
}

async function until<T>(find: () => T | undefined, ms: number): Promise<T | undefined> {
  const end = Date.now() + ms;
  for (;;) {
    const value = find();
    if (value !== undefined || Date.now() >= end) return value;
    await sleep(40);
  }
}

/** Replace only the matching host success notice; unrelated toasts still show. */
function muteThemeSuccess(key: string, field: 'toast-message' | 'toast-title', name?: string): () => void {
  const label = String(ctx().translate?.(key) ?? key).trim();
  const match = new Set([key, label]);
  let observer: MutationObserver;
  const stop = () => { observer.disconnect(); clearTimeout(timer); };
  observer = new MutationObserver((records) => {
    for (const record of records) for (const node of record.addedNodes) {
      if (!(node instanceof Element)) continue;
      const toasts = node.matches('.toast-success') ? [node] : [...node.querySelectorAll('.toast-success')];
      for (const el of toasts) {
        if (!match.has(el.querySelector(`.${field}`)?.textContent?.trim() ?? '')) continue;
        if (name && el.querySelector('.toast-message')?.textContent?.trim() !== name) continue;
        (el as HTMLElement).style.setProperty('display', 'none', 'important');
        try {
          if (window.jQuery && window.toastr?.clear) window.toastr.clear(window.jQuery(el), { force: true });
          else el.remove();
        } finally { stop(); }
        return;
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
  const timer = setTimeout(stop, 35000);
  return stop;
}

let deleting = false;

/** Serialize native actions with StarPort's by-name organizer. */
export async function withThemeDeleteLock(run: () => Promise<void>): Promise<boolean> {
  if (deleting) return false;
  deleting = true;
  try { await run(); return true; }
  finally { deleting = false; }
}

/** Let the host remove both the file and its private runtime registry entry.
 * Native confirmation is intentionally not bypassed, and we never fall back
 * to deleting the file ourselves if the native action cannot be verified. */
export async function deleteNativeTheme(name: string): Promise<'deleted' | 'cancelled' | 'failed'> {
  const select = themeSelect();
  const target = userOption(name);
  const before = select?.selectedOptions[0];
  const deleteButton = document.querySelector<HTMLElement>('#ui-preset-delete-button');
  const jq = window.jQuery;
  const popupUtil = ctx().Popup?.util;
  if (deleting || !select || !before || !target || target === before || !deleteButton || !jq || !popupUtil) return 'failed';
  const beforeName = themeName(before);
  const beforeSource = before.dataset.themeSource;
  if (ctx().powerUserSettings?.theme !== beforeName) return 'failed';

  const selectNative = async (option: HTMLOptionElement) => {
    select.value = option.value;
    // Native Luker handler returns a promise: wait for the actual apply/rollback
    // and do not run any document-level StarPort theme-switch observers here.
    await jq(select).triggerHandler('change');
    return ctx().powerUserSettings?.theme === themeName(option)
      && select.selectedOptions[0]?.value === option.value
      && (!option.dataset.themeSource || !ctx().powerUserSettings?.theme_source
        || ctx().powerUserSettings.theme_source === option.dataset.themeSource);
  };

  deleting = true;
  let canRestore = true;
  try {
    if (!await selectNative(target) || !deleteButton.isConnected || deleteButton.matches(':disabled, .disabled, [aria-disabled="true"]')) return 'failed';
    const existing = new Set(popupUtil.popups ?? []);
    type ThemePopup = { dlg: HTMLDialogElement; result?: number };
    let popupSeen: ThemePopup | undefined;
    const findPopup = () => {
      popupSeen ??= (popupUtil.popups ?? []).find(
        (p: ThemePopup) => !existing.has(p) && p.dlg?.querySelector(DELETE_MARK),
      );
      popupSeen?.dlg.classList.add('stm-native-theme-delete');
      return popupSeen;
    };
    const dialogs = new MutationObserver(findPopup);
    let afterList = 0;
    const controls = new MutationObserver((records) => {
      if (!userOption(name)) afterList += records.filter((r) => r.attributeName === 'aria-disabled').length;
    });
    controls.observe(deleteButton, { attributes: true, attributeFilter: ['aria-disabled'] });
    dialogs.observe(document.body, { childList: true, subtree: true });
    const stopSuccess = muteThemeSuccess('Theme deleted.', 'toast-message');
    let deletedLocally = false;
    try {
      deleteButton.click();
      const popup = await until(findPopup, 4000);
      dialogs.disconnect();
      if (!popup) return 'failed';
      // No timer on the user's decision: cancellation (including Escape) is normal.
      while (popup.dlg.isConnected) await sleep(60);
      if (!(Number(popup.result) > 0)) return 'cancelled';
      const deleted = await until(() => userOption(name) ? undefined : true, 30000);
      // If the request's outcome is unknown, don't race the host's possible late
      // fallback theme application by switching themes at the same time.
      if (!deleted) { canRestore = false; return 'failed'; }
      // Luker first rebuilds the dropdown and its controls; applying the
      // fallback theme syncs the controls again. Do not interrupt that apply.
      if (target.dataset.themeSource) await until(() => afterList >= 2 ? true : undefined, 1800);
      deletedLocally = true;
      return 'deleted';
    } finally {
      dialogs.disconnect();
      controls.disconnect();
      if (deletedLocally) setTimeout(stopSuccess, 1500); else stopSuccess();
    }
  } finally {
    try {
      if (canRestore && select.isConnected) {
        const previous = Array.from(select.options).find(
          (o) => themeName(o) === beforeName && o.dataset.themeSource === beforeSource,
        );
        if (previous && (select.selectedOptions[0] !== previous || ctx().powerUserSettings?.theme !== beforeName)) {
          // Failure to restore the prior appearance does not undo a successful
          // native deletion, and must not suppress its recovery action.
          try { await selectNative(previous); }
          catch (error) { console.warn('[StarMap] restore appearance after theme deletion', error); }
        }
      }
    } finally {
      deleting = false;
    }
  }
}

export async function importNativeThemeBackup(name: string, data: object): Promise<boolean> {
  if (userOption(name)) return false;
  const input = document.querySelector<HTMLInputElement>('#ui_preset_import_file');
  if (!input) return false;
  const power = ctx().powerUserSettings;
  const previous = power?.theme;
  const picker = themeSelect();
  const dt = new DataTransfer();
  dt.items.add(new File([JSON.stringify({ ...data, name })], `${name}.json`, { type: 'application/json' }));
  input.files = dt.files;
  const stopSuccess = muteThemeSuccess('Theme imported', 'toast-title', name);
  try {
    input.dispatchEvent(new Event('change', { bubbles: true }));
    const imported = await until(() => userOption(name), 15000);
    // Classic ST's saveTheme changes the preference during import even though
    // the picker and applied CSS still refer to the previous theme.
    if (imported && !imported.dataset.themeSource && previous && power === ctx().powerUserSettings &&
        power.theme === name && picker === themeSelect() && picker?.value === previous) {
      power.theme = previous;
      saveSettings();
    }
    return !!imported;
  }
  finally { setTimeout(stopSuccess, 300); }
}
