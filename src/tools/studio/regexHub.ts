import { signal } from '@preact/signals';
import { ctx, currentCharacter, toast, type Any } from '../../st/st';

export type RegexScope = 'global' | 'preset' | 'character';

export interface UnifiedRegexItem {
  id: string;
  name: string;
  findRegex: string;
  replaceString: string;
  enabled: boolean;
  scope: RegexScope;
  group: string;
  raw: Any;
}

const GROUP_STORE_KEY = 'stm-regex-local-groups-v1';
export const regexHubTick = signal(0);

function readGroupStore(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(GROUP_STORE_KEY) || '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

export function setRegexLocalGroup(scope: RegexScope, id: string, group: string): void {
  const map = readGroupStore();
  const key = `${scope}:${id}`;
  const clean = group.trim();
  if (clean) map[key] = clean;
  else delete map[key];
  try { localStorage.setItem(GROUP_STORE_KEY, JSON.stringify(map)); } catch { /* ignore */ }
  regexHubTick.value++;
}

function getTH(): Any | null {
  return (window as unknown as { TavernHelper?: Any }).TavernHelper ?? null;
}

function normalizeItem(r: Any, idx: number, scope: RegexScope, groupMap: Record<string, string>): UnifiedRegexItem | null {
  if (!r || typeof r !== 'object') return null;
  const id = String(r.id ?? `${scope}_${idx}`);
  const isHelperShape = 'script_name' in r || 'find_regex' in r || ('enabled' in r && !('disabled' in r));
  const name = String(r.script_name ?? r.scriptName ?? `未命名正则 #${idx + 1}`);
  const findRegex = String(r.find_regex ?? r.findRegex ?? '');
  const replaceString = String(r.replace_string ?? r.replaceString ?? '');
  const enabled = isHelperShape ? Boolean(r.enabled) : !r.disabled;
  return {
    id,
    name,
    findRegex,
    replaceString,
    enabled,
    scope,
    group: groupMap[`${scope}:${id}`] ?? '',
    raw: r,
  };
}

function toHelperPayload(it: UnifiedRegexItem): Any {
  const base = it.raw && typeof it.raw === 'object' ? { ...it.raw } : {};
  return {
    ...base,
    id: it.id,
    script_name: it.name,
    find_regex: it.findRegex,
    replace_string: it.replaceString,
    enabled: it.enabled,
    scope: it.scope,
  };
}

function toNativePayload(it: UnifiedRegexItem): Any {
  const base = it.raw && typeof it.raw === 'object' ? { ...it.raw } : {};
  delete base.script_name;
  delete base.find_regex;
  delete base.replace_string;
  delete base.enabled;
  delete base.scope;
  return {
    placement: [2],
    markdownOnly: true,
    promptOnly: false,
    runOnEdit: true,
    substituteRegex: 0,
    minDepth: null,
    maxDepth: null,
    trimStrings: [],
    ...base,
    id: it.id,
    scriptName: it.name,
    findRegex: it.findRegex,
    replaceString: it.replaceString,
    disabled: !it.enabled,
  };
}

export async function loadAllScopedRegexes(): Promise<UnifiedRegexItem[]> {
  const c = ctx();
  const th = getTH();
  const groupMap = readGroupStore();

  const ch = currentCharacter();
  const globalNative = c.extensionSettings?.regex;
  const presetNative = c.chatCompletionSettings?.extensions?.regex_scripts;
  const charNative = ch?.data?.extensions?.regex_scripts;

  // An explicitly empty native list is valid. The helper is only needed when
  // the host does not expose a list for that scope.
  const read = async (raw: unknown, args: Record<string, string>): Promise<Any[]> => {
    if (Array.isArray(raw)) return raw;
    try {
      const fallback = await th?.getTavernRegexes?.(args);
      if (Array.isArray(fallback)) return fallback;
    } catch { /* A host without this scope can still display the others. */ }
    return [];
  };
  const [globalRaw, presetRaw, charRaw] = await Promise.all([
    read(globalNative, { type: 'global' }),
    read(presetNative, { type: 'preset', name: 'in_use' }),
    ch ? read(charNative, { type: 'character', name: 'current' }) : [],
  ]);
  const globalIds = new Set(globalRaw.map((r) => String(r?.id ?? '')));
  const withoutGlobalEcho = (list: Any[], native: unknown) => {
    if (!Array.isArray(native) && globalIds.size > 0 && list.every((r) => globalIds.has(String(r?.id ?? '')))) return [];
    return list;
  };

  return [
    ...globalRaw.map((r, i) => normalizeItem(r, i, 'global', groupMap)),
    ...withoutGlobalEcho(presetRaw, presetNative).map((r, i) => normalizeItem(r, i, 'preset', groupMap)),
    ...withoutGlobalEcho(charRaw, charNative).map((r, i) => normalizeItem(r, i, 'character', groupMap)),
  ].filter((x): x is UnifiedRegexItem => x !== null);
}

export async function saveScopedRegexes(scope: RegexScope, allItems: UnifiedRegexItem[]): Promise<boolean> {
  const c = ctx();
  const th = getTH();
  const scopeItems = allItems.filter((x) => x.scope === scope);
  let savedByHelper = false;

  if (typeof th?.replaceTavernRegexes === 'function') {
    try {
      const opt = scope === 'preset'
        ? { type: 'preset', name: 'in_use' }
        : scope === 'character'
          ? { type: 'character', name: 'current' }
          : { type: 'global' };
      await th.replaceTavernRegexes(scopeItems.map(toHelperPayload), opt);
      savedByHelper = true;
    } catch { /* fallback to native */ }
  }

  const nativeList = scopeItems.map(toNativePayload);
  try {
    if (scope === 'global' && !savedByHelper && c.extensionSettings) {
      c.extensionSettings.regex = nativeList;
      c.saveSettingsDebounced?.();
    } else if (scope === 'preset') {
      if (c.chatCompletionSettings) {
        c.chatCompletionSettings.extensions = c.chatCompletionSettings.extensions || {};
        c.chatCompletionSettings.extensions.regex_scripts = nativeList;
      }
      const pm = c.getPresetManager?.(c.mainApi) || c.getPresetManager?.('openai');
      const selName = pm?.getSelectedPresetName?.();
      const presetObj = selName ? pm?.getCompletionPresetByName?.(selName) : null;
      if (presetObj && typeof presetObj === 'object') {
        presetObj.extensions = presetObj.extensions || {};
        presetObj.extensions.regex_scripts = nativeList;
      }
      if (!savedByHelper) c.saveSettingsDebounced?.();
    } else if (scope === 'character' && !savedByHelper) {
      const ch = currentCharacter();
      if (ch) {
        ch.data = ch.data || {};
        ch.data.extensions = ch.data.extensions || {};
        ch.data.extensions.regex_scripts = nativeList;
        c.saveSettingsDebounced?.();
      }
    }
  } catch (err) {
    toast('warning', `保存正则失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  }

  try {
    const win = window as Any;
    if (typeof win.loadRegexScripts === 'function') win.loadRegexScripts();
    else c.loadRegexScripts?.();
  } catch { /* ignore */ }

  regexHubTick.value++;
  return true;
}
