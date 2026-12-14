import { ensurePresetReady } from '../../st/presetSlots';
import { signal } from '@preact/signals';
import {
  ctx,
  currentCharacter,
  flushSettingsNow,
  loaded,
  scheduleReloadChatSafe,
  saveSettings,
  settings,
  toast,
  type Any,
} from '../../st/st';
import { archiveVersion, currentPresetName, ensureFullCharacter, findChar } from '../cards/cards';
import { regexType } from '../../st/regexTypes';
import { refreshEnv } from '../env/env';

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
let legacyMigrated = false;

function readLegacyLocalGroups(): Record<string, string> {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(GROUP_STORE_KEY) : null;
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function mirrorGroupsToLocal(map: Record<string, string>): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const legacy: Record<string, string> = {};
    for (const [id, group] of Object.entries(map)) {
      if (group.trim()) legacy[`global:${id}`] = group.trim();
    }
    localStorage.setItem(GROUP_STORE_KEY, JSON.stringify(legacy));
  } catch {
    /* ignore quota / privacy errors */
  }
}

/**
 * 读取全局正则分组映射（服务端 `ctx().extensionSettings.starmap_tools.regexGroups` 为主，
 * 首次读取自动迁移旧浏览器 `localStorage` 中的全局分组数据）。
 */
export function readGlobalRegexGroups(): Record<string, string> {
  let serverMap: Record<string, string> | null = null;
  try {
    const s = settings();
    serverMap = (s.regexGroups ??= {});
  } catch {
    serverMap = null;
  }

  if (serverMap && !legacyMigrated) {
    legacyMigrated = true;
    const legacy = readLegacyLocalGroups();
    let changed = false;
    for (const [k, v] of Object.entries(legacy)) {
      const clean = String(v ?? '').trim();
      if (!clean) continue;
      if (k.startsWith('global:')) {
        const id = k.slice('global:'.length);
        if (id && !serverMap[id]) {
          serverMap[id] = clean;
          changed = true;
        }
      }
    }
    if (changed) {
      saveSettings();
    }
  }

  if (serverMap) return serverMap;

  // Fallback when settings() is unavailable (e.g. isolated unit tests)
  const fallback: Record<string, string> = {};
  for (const [k, v] of Object.entries(readLegacyLocalGroups())) {
    if (k.startsWith('global:') && v) fallback[k.slice('global:'.length)] = String(v).trim();
  }
  return fallback;
}

/** 仅全局正则维护自定义分组；预设与角色卡正则天然归属各自预设/角色卡。 */
export function setRegexLocalGroup(scope: RegexScope, id: string, group: string): void {
  if (scope !== 'global' || !id) return;
  setRegexGroupsBatch([{ id, group }]);
}

export function setRegexGroupsBatch(entries: { id: string; group: string }[]): void {
  if (!entries.length) return;
  const map = readGlobalRegexGroups();
  for (const { id, group } of entries) {
    if (!id) continue;
    const clean = group.trim();
    if (clean) map[id] = clean;
    else delete map[id];
  }
  mirrorGroupsToLocal(map);
  try {
    saveSettings();
  } catch {
    /* ignore in unit tests */
  }
  regexHubTick.value++;
}

export function pruneGlobalRegexGroups(removedIds: string[]): void {
  if (!removedIds.length) return;
  const map = readGlobalRegexGroups();
  let changed = false;
  for (const id of removedIds) {
    if (id in map) {
      delete map[id];
      changed = true;
    }
  }
  if (changed) {
    mirrorGroupsToLocal(map);
    try { saveSettings(); } catch { /* ignore */ }
  }
}

/** 纯本地智能分组建议（仅用于未分组全局正则的预览勾选，不覆盖已有分组）。 */
export function suggestRegexGroup(rule: Pick<UnifiedRegexItem, 'name' | 'findRegex' | 'replaceString'>): string {
  const text = `${rule.name} ${rule.findRegex} ${rule.replaceString}`.toLowerCase();
  if (/think|思考|cot/.test(text)) return '隐藏思考';
  if (/状态栏|status|phone|<div|<style|<clock/.test(text)) return '状态栏';
  if (/mvu|变量|流式/.test(text)) return '变量脚本';
  if (/删除|去除|清理|空行|引号|隐藏|过滤/.test(text)) return '排版清理';
  const m = rule.name.match(/^(?:【([^】]+)】|\[([^\]]+)\]|([\u4e00-\u9fa5a-zA-Z0-9]{2,6})[-·])/);
  if (m) return (m[1] || m[2] || m[3] || '').trim();
  return '';
}

function getTH(): Any | null {
  return (window as unknown as { TavernHelper?: Any }).TavernHelper ?? null;
}

export function newRegexId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeRegexItem(
  r: Any,
  idx: number,
  scope: RegexScope,
  groupMap: Record<string, string>,
): UnifiedRegexItem | null {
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
    group: scope === 'global' ? (groupMap[id] ?? '') : '',
    raw: r,
  };
}

function toHelperPayload(it: UnifiedRegexItem): Any {
  const base = it.raw && typeof it.raw === 'object' ? { ...it.raw } : {};
  return {
    source: { user_input: false, ai_output: true, slash_command: false, world_info: false },
    destination: { display: true, prompt: false },
    min_depth: null,
    max_depth: null,
    ...base,
    id: it.id,
    script_name: it.name,
    find_regex: it.findRegex,
    replace_string: it.replaceString,
    enabled: it.enabled,
    scope: it.scope,
  };
}

export function toNativeRegexPayload(it: UnifiedRegexItem): Any {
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

export function importedRegexes(rows: Any[], scope: RegexScope): UnifiedRegexItem[] {
  return rows.map((row, i) => normalizeRegexItem(
    { ...row, id: newRegexId(), disabled: true, enabled: false }, i, scope, {},
  )!);
}

export async function loadAllScopedRegexes(): Promise<UnifiedRegexItem[]> {
  const c = ctx();
  const th = getTH();
  const groupMap = readGlobalRegexGroups();

  const ch = currentCharacter();
  const globalNative = c.extensionSettings?.regex;
  const pm = c.getPresetManager?.();
  const presetNative = pm?.readPresetExtensionField
    ? pm.readPresetExtensionField({ path: 'regex_scripts' }) ?? []
    : c.chatCompletionSettings?.extensions?.regex_scripts;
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
    ...globalRaw.map((r, i) => normalizeRegexItem(r, i, 'global', groupMap)),
    ...withoutGlobalEcho(presetRaw, presetNative).map((r, i) => normalizeRegexItem(r, i, 'preset', groupMap)),
    ...withoutGlobalEcho(charRaw, charNative).map((r, i) => normalizeRegexItem(r, i, 'character', groupMap)),
  ].filter((x): x is UnifiedRegexItem => x !== null);
}

/** 判断该条正则是否影响前台聊天显示（纯「仅提示词 / promptOnly」规则开关时无需重画聊天屏）。 */
export function regexAffectsDisplay(item: Pick<UnifiedRegexItem, 'raw'>): boolean {
  const r = item.raw;
  if (!r || typeof r !== 'object') return true;
  if (r.destination && typeof r.destination === 'object') {
    return r.destination.display !== false;
  }
  if (r.promptOnly && !r.markdownOnly) return false;
  return true;
}

function notifyNativeRegexChanged(redraw = true): void {
  try {
    const win = window as Any;
    const c = ctx();
    if (typeof win.loadRegexScripts === 'function') win.loadRegexScripts();
    else c.loadRegexScripts?.();
  } catch { /* ignore */ }
  try { refreshEnv(); } catch { /* ignore */ }
  archiveVersion.value++;
  regexHubTick.value++;
  if (redraw) scheduleReloadChatSafe(500);
}

/**
 * 持久化当前生效的全局 / 预设 / 本卡正则：
 * 优先走酒馆/Luker 原生持久化接口（regexEngine.saveScriptsByType / writePresetExtensionField / writeExtensionField），
 * 避免仅改内存调 saveSettingsDebounced 导致刷新后角色卡或预设正则丢失。
 */
async function persistScopedRegexes(
  scope: RegexScope,
  allItems: UnifiedRegexItem[],
): Promise<boolean> {
  const c = ctx();
  const th = getTH();
  const re = loaded.regexEngine;
  const scopeItems = allItems.filter((x) => x.scope === scope);
  const nativeList = scopeItems.map(toNativeRegexPayload);
  let persisted = false;

  try {
    if (scope === 'global') {
      if (typeof re?.saveScriptsByType === 'function') {
        await re.saveScriptsByType(nativeList, regexType('GLOBAL'));
        persisted = true;
      } else if (c.extensionSettings) {
        c.extensionSettings.regex = nativeList;
        persisted = true;
      }
      if (persisted) {
        saveSettings();
        void flushSettingsNow();
      }
    } else if (scope === 'preset') {
      const pm = c.getPresetManager?.(c.mainApi) || c.getPresetManager?.('openai');
      const selName = pm?.getSelectedPresetName?.();
      if (typeof re?.saveScriptsByType === 'function') {
        await re.saveScriptsByType(nativeList, regexType('PRESET'));
        persisted = true;
      } else if (selName && typeof pm?.writePresetExtensionField === 'function') {
        await pm.writePresetExtensionField({ name: selName, path: 'regex_scripts', value: nativeList });
        persisted = true;
      }
      // 原生引擎和预设管理器负责持久化与缓存。不要在异步保存后写回可能已经切换的当前预设。
      if (persisted) saveSettings();
    } else if (scope === 'character') {
      const ch = currentCharacter();
      if (!ch) {
        toast('warning', '当前未打开角色卡，无法保存本卡正则');
        return false;
      }
      if (typeof re?.saveScriptsByType === 'function') {
        await re.saveScriptsByType(nativeList, regexType('SCOPED'));
        persisted = true;
      } else {
        const found = findChar(String(ch.avatar ?? ''));
        if (found && typeof c.writeExtensionField === 'function') {
          if (await c.writeExtensionField(found.chid, 'regex_scripts', nativeList) === false) throw new Error('角色卡写入失败');
          persisted = true;
        }
      }
    }

    if (!persisted && typeof th?.replaceTavernRegexes === 'function') {
      const opt = scope === 'preset'
        ? { type: 'preset', name: 'in_use' }
        : scope === 'character'
          ? { type: 'character', name: 'current' }
          : { type: 'global' };
      await th.replaceTavernRegexes(scopeItems.map(toHelperPayload), opt);
      persisted = true;
    }

    if (!persisted) {
      toast('warning', '当前酒馆环境未暴露正则保存接口，请前往原生正则面板修改。');
      return false;
    }
  } catch (err) {
    toast('warning', `保存正则失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  }

  return true;
}

export async function saveScopedRegexes(
  scope: RegexScope, items: UnifiedRegexItem[], opts?: { redraw?: boolean },
): Promise<boolean> {
  return saveRegexBatch([scope], items, () => opts?.redraw !== false);
}

// 原生写入仍逐范围执行。即使后续范围失败，也要刷新已成功的部分。
export async function saveRegexBatch(
  scopes: RegexScope[], items: UnifiedRegexItem[], needsRedraw: (scope: RegexScope) => boolean = () => true,
): Promise<boolean> {
  let saved = false;
  let redraw = false;
  try {
    for (const scope of new Set(scopes)) {
      if (!await persistScopedRegexes(scope, items)) return false;
      saved = true;
      redraw ||= needsRedraw(scope);
    }
    return true;
  } finally {
    if (saved) notifyNativeRegexChanged(redraw);
  }
}

// -------------------------------------------- 任意预设 / 角色卡正则读写 ---

function currentPresetApi(): string {
  return String(loaded.regexEngine?.getCurrentPresetAPI?.() ?? ctx().mainApi ?? 'openai');
}

export function isPresetRegexAllowed(presetName: string): boolean {
  const es = ctx().extensionSettings ?? {};
  const list: unknown[] = es.preset_allowed_regex?.[currentPresetApi()] ?? [];
  return list.includes(presetName);
}

export function setPresetRegexAllowed(presetName: string, on: boolean): void {
  const re = loaded.regexEngine;
  const api = currentPresetApi();
  if (on && typeof re?.allowPresetScripts === 'function') {
    re.allowPresetScripts(api, presetName);
  } else if (!on && typeof re?.disallowPresetScripts === 'function') {
    re.disallowPresetScripts(api, presetName);
  } else {
    const es = ctx().extensionSettings;
    if (es) {
      es.preset_allowed_regex ??= {};
      const list: string[] = (es.preset_allowed_regex[api] ??= []);
      const idx = list.indexOf(presetName);
      if (on && idx < 0) list.push(presetName);
      if (!on && idx >= 0) list.splice(idx, 1);
      saveSettings();
    }
  }
  notifyNativeRegexChanged(presetName === currentPresetName());
}

export function isCardRegexAllowed(avatar: string): boolean {
  const es = ctx().extensionSettings ?? {};
  return (es.character_allowed_regex ?? []).includes(avatar);
}

export function setCardRegexAllowed(avatar: string, on: boolean): void {
  const re = loaded.regexEngine;
  const found = findChar(avatar);
  if (found && on && typeof re?.allowScopedScripts === 'function') {
    re.allowScopedScripts(found.char);
  } else if (found && !on && typeof re?.disallowScopedScripts === 'function') {
    re.disallowScopedScripts(found.char);
  } else {
    const es = ctx().extensionSettings;
    if (es) {
      const list: string[] = (es.character_allowed_regex ??= []);
      const idx = list.indexOf(avatar);
      if (on && idx < 0) list.push(avatar);
      if (!on && idx >= 0) list.splice(idx, 1);
      saveSettings();
    }
  }
  notifyNativeRegexChanged(String(currentCharacter()?.avatar ?? '') === avatar);
}

export async function loadPresetRegexes(presetName: string): Promise<UnifiedRegexItem[]> {
  const c = ctx();
  const pm = c.getPresetManager?.(c.mainApi) || c.getPresetManager?.('openai');
  await ensurePresetReady(pm, presetName);
  const raw = typeof pm.readPresetExtensionField === 'function'
    ? pm.readPresetExtensionField({ name: presetName, path: 'regex_scripts' })
    : (presetName === currentPresetName() ? c.chatCompletionSettings : pm.getCompletionPresetByName?.(presetName))?.extensions?.regex_scripts;
  if (raw != null && !Array.isArray(raw)) throw new Error('预设正则格式异常');
  const list = Array.isArray(raw) ? raw : [];
  return list
    .map((r, i) => normalizeRegexItem(r, i, 'preset', {}))
    .filter((x): x is UnifiedRegexItem => x !== null);
}

export async function savePresetRegexes(presetName: string, items: UnifiedRegexItem[], redraw = true): Promise<boolean> {
  if (presetName === currentPresetName()) {
    return saveScopedRegexes('preset', items.map((x) => ({ ...x, scope: 'preset' })), { redraw });
  }
  const c = ctx();
  const pm = c.getPresetManager?.(c.mainApi) || c.getPresetManager?.('openai');
  if (typeof pm?.writePresetExtensionField !== 'function') {
    toast('warning', '当前酒馆版本不支持后台保存非当前预设的正则，请先切到该预设再编辑。');
    return false;
  }
  try {
    const nativeList = items.map((x) => toNativeRegexPayload({ ...x, scope: 'preset' }));
    await pm.writePresetExtensionField({ name: presetName, path: 'regex_scripts', value: nativeList });
    notifyNativeRegexChanged(false);
    return true;
  } catch (err) {
    toast('warning', `保存预设「${presetName}」正则失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  }
}

export async function loadCardRegexes(avatar: string): Promise<{ ok: boolean; items: UnifiedRegexItem[] }> {
  await ensureFullCharacter(avatar);
  const found = findChar(avatar);
  if (!found || found.char.shallow) {
    return { ok: false, items: [] };
  }
  const raw = found.char.data?.extensions?.regex_scripts;
  const list = Array.isArray(raw) ? raw : [];
  return {
    ok: true,
    items: list
      .map((r, i) => normalizeRegexItem(r, i, 'character', {}))
      .filter((x): x is UnifiedRegexItem => x !== null),
  };
}

export async function saveCardRegexes(avatar: string, items: UnifiedRegexItem[], redraw = true): Promise<boolean> {
  const curAvatar = String(currentCharacter()?.avatar ?? '');
  if (curAvatar && curAvatar === avatar) {
    return saveScopedRegexes('character', items.map((x) => ({ ...x, scope: 'character' })), { redraw });
  }
  await ensureFullCharacter(avatar);
  const found = findChar(avatar);
  if (!found || found.char.shallow) {
    toast('warning', '角色卡数据尚未完整加载，已取消写入以免覆盖原正则。');
    return false;
  }
  const c = ctx();
  if (typeof c.writeExtensionField !== 'function') {
    toast('warning', '当前酒馆版本不支持后台保存非当前角色卡正则，请先打开该角色卡再编辑。');
    return false;
  }
  try {
    const nativeList = items.map((x) => toNativeRegexPayload({ ...x, scope: 'character' }));
    if (await c.writeExtensionField(found.chid, 'regex_scripts', nativeList) === false) throw new Error('角色卡写入失败');
    notifyNativeRegexChanged(false);
    return true;
  } catch (err) {
    toast('warning', `保存角色卡正则失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  }
}
