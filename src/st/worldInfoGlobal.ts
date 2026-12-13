import { ctx, loaded, runSlash, saveSettings, slashQuote, type Any } from './st';

export function readGlobalWorldNames(wi: Any = loaded.worldInfo): string[] {
  const sel = wi?.selected_world_info;
  if (Array.isArray(sel)) return [...sel];
  const fallback = wi?.world_info?.globalSelect;
  return Array.isArray(fallback) ? [...fallback] : [];
}

/**
 * 按世界书标题精确同步 `#world_info` 的 `<option>` 选中态与 Select2 内部缓存值，
 * 避免新增或删除世界书导致排序下标整体偏移后，Select2 旧数字下标把全局世界书覆盖成相邻错位书。
 */
export function syncWorldInfoSelectElement(
  selectEl: HTMLSelectElement | null | undefined,
  activeNames: string[],
  opts?: { jq?: Any; triggerChange?: boolean },
): string[] {
  if (!selectEl || !selectEl.options) return [];
  const exactSet = new Set(activeNames.map((n) => String(n ?? '').trim()).filter(Boolean));
  const selectedValues: string[] = [];

  for (const opt of Array.from(selectEl.options)) {
    const label = String(opt.textContent ?? '').trim();
    if (!label) {
      opt.selected = false;
      continue;
    }
    // 原生 change 会把所有选项写回。AbC 和 abc 可同时存在，不能在已选集合上做模糊匹配。
    const matched = exactSet.has(label);
    opt.selected = matched;
    if (matched) selectedValues.push(opt.value);
  }

  const jq = opts?.jq ?? (globalThis as Any).$;
  if (typeof jq === 'function') {
    try {
      const $sel = jq(selectEl);
      $sel?.val?.(selectedValues);
      $sel?.trigger?.(opts?.triggerChange ? 'change' : 'change.select2');
    } catch {
      // 忽略无 Select2 环境下的通知异常
    }
  } else if (opts?.triggerChange && typeof Event === 'function') {
    selectEl.dispatchEvent(new Event('change', { bubbles: true }));
  }

  return selectedValues;
}

export interface GlobalWorldToggleDeps {
  wi?: Any;
  getSelectEl?: () => HTMLSelectElement | null;
  jq?: Any;
  save?: () => void;
  emitSettingsUpdated?: () => Promise<void> | void;
  fallbackSlash?: (bookName: string, on: boolean) => Promise<void>;
}

/**
 * 原子切换单本全局世界书，绕过 `/world` 斜杠命令的竖线 `|` / 逗号 `,` 截断与 Select2 旧下标污染。
 * - Luker 宿主优先走原生 `setGlobalWorldInfoSelection`；
 * - 原版 SillyTavern 宿主按 `<option>` 真实书名重算当前 value 数组后再写入 `#world_info`。
 */
export async function applyGlobalWorldBookChange(
  bookName: string,
  on: boolean,
  deps: GlobalWorldToggleDeps = {},
): Promise<boolean> {
  const target = String(bookName ?? '').trim();
  if (!target) return false;

  const wi = 'wi' in deps ? deps.wi : loaded.worldInfo;
  const getSelectEl = deps.getSelectEl ?? (() => (typeof document !== 'undefined' ? (document.getElementById('world_info') as HTMLSelectElement | null) : null));
  const save = deps.save ?? saveSettings;
  const emitSettingsUpdated = deps.emitSettingsUpdated ?? (() => {
    const c = ctx();
    const ev = c.eventTypes?.WORLDINFO_SETTINGS_UPDATED;
    if (ev) return c.eventSource?.emit?.(ev);
  });

  if (wi && typeof wi.setGlobalWorldInfoSelection === 'function') {
    await wi.setGlobalWorldInfoSelection(target, on, { save: true, refreshList: on });
    const current = readGlobalWorldNames(wi);
    syncWorldInfoSelectElement(getSelectEl(), current, { jq: deps.jq, triggerChange: false });
    return current.includes(target) === on;
  }

  if (wi) {
    if (
      on
      && Array.isArray(wi.world_names)
      && !wi.world_names.includes(target)
      && typeof wi.updateWorldInfoList === 'function'
    ) {
      await wi.updateWorldInfoList();
    }

    const current = readGlobalWorldNames(wi);
    const knownNames: string[] = Array.isArray(wi.world_names) ? wi.world_names : [];
    let canonical = target;
    if (knownNames.length && !knownNames.includes(target) && (on || !current.includes(target))) {
      // 旧档书名大小写不一致时，只允许在刷新后的完整目录里唯一命中。
      const lower = target.toLowerCase();
      const matches = knownNames.filter(n => n.toLowerCase() === lower);
      if (matches.length !== 1) return false;
      canonical = matches[0];
    }
    const nextNames = on
      ? (current.includes(canonical) ? current : [...current, canonical])
      : current.filter(n => n !== canonical);

    if (Array.isArray(wi.selected_world_info)) {
      wi.selected_world_info.splice(0, wi.selected_world_info.length, ...nextNames);
    }
    if (wi.world_info && typeof wi.world_info === 'object') {
      wi.world_info.globalSelect = [...nextNames];
    }

    const selectEl = getSelectEl();
    if (selectEl && selectEl.options && selectEl.options.length > 0) {
      syncWorldInfoSelectElement(selectEl, nextNames, { jq: deps.jq, triggerChange: true });
    } else {
      save();
      await emitSettingsUpdated();
    }

    return readGlobalWorldNames(wi).includes(canonical) === on;
  }

  const fallback = deps.fallbackSlash ?? (async (name: string, state: boolean) => {
    await runSlash(`/world state=${state ? 'on' : 'off'} silent=true ${slashQuote(name)}`);
  });
  await fallback(target, on);
  return true;
}

export async function setStGlobalWorldBook(bookName: string, on: boolean): Promise<boolean> {
  return applyGlobalWorldBookChange(bookName, on);
}
