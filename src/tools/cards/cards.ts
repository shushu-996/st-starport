import { characterIndex, invalidateCharacterIndex } from '../../st/characterIndex';
import { invalidateWorldOwners, refreshCardWorld, invalidateExtraBooks, worldIndex } from './worldOwners';
import { cachedPreset } from '../../st/presetSlots';
import { activateChatPreset } from '../../st/presetSwitch';
/**
 * 角色档案：everything that belongs to one card — what the card itself carries (lorebook, scoped
 * regex, Tavern Helper scripts, author fields) plus what the user fills in by hand (source links,
 * author notes, required extensions, recommended preset).
 *
 * Hand-filled data lives in extension_settings.starmap_tools (cards / regexOwners); the recommended
 * preset is the `preset` of the 换卡体检 profile, so switching cards can restore it.
 */
import { saveFiles } from '../../st/saveFile';
import { signal } from '@preact/signals';
import { track } from '../../st/busy';
import {
  autoSourceUrl,
  backupFileName,
  cardBookEntries,
  detectContacts,
  diffBooks,
  emptyRecord,
  findOrphans,
  isRecordEmpty,
  mergeRecords,
  parseArchive,
  ARCHIVE_FORMAT,
  worldBookEntries,
  type ArchiveFile,
  type BookDiff,
  type CardRecord,
  type Contact,
  type ModelChoice,
  type OrphanRecord,
  type RegexOwner,
  type RequiredExt,
} from '../../core/cards';
import { APP_NAME, charaFileName, ctx, currentCharacter, loaded, reloadChatSafe, runSlash, saveSettings, settings, slashQuote, thCharacterScriptsEnabled, toast, type Any, type CardFacts, type EnvProfile, confirmText } from '../../st/st';
import { refreshEnv, thScripts } from '../env/env';
import { attachedBooks, detachBook, profileEmpty } from '../env/setup';
import { setCardDirectorChoice } from '../illust/engine';
import { markDeleted, syncStore } from '../../st/store';

/** Avatar of the card shown in 档案; null = follow the current card. */
export const archiveTarget = signal<string | null>(null);
/** Bumped after every change so views re-read settings. */
export const archiveVersion = signal(0);
const bump = () => { archiveVersion.value++; };

// ---------------------------------------------------------- characters ---

export function allCharacters(): Any[] {
  return ((ctx().characters ?? []) as Any[]).filter((c) => c?.avatar);
}

export function findChar(avatar: string): { char: Any; chid: number } | null {
  const c = ctx();
  const chid = characterIndex(c, avatar);
  return chid >= 0 ? { char: c.characters[chid], chid } : null;
}

export async function ensureFullCharacter(avatar: string): Promise<void> {
  const f = findChar(avatar);
  if (f?.char?.shallow && typeof ctx().unshallowCharacter === 'function') {
    await ctx().unshallowCharacter(f.chid);
    refreshCardWorld(findChar(avatar)?.char);
    bump();
  }
}

export function thumbnailUrl(avatar: string): string {
  return `/thumbnail?type=avatar&file=${encodeURIComponent(avatar)}`;
}

// ---------------------------------------------------------- extensions ---

import { installedExtensions, type ExtInfo } from '../../st/installedExtensions';
export { installedExtensions, type ExtInfo };

export const loose = (s: string) => s.toLowerCase().replace(/[^a-z0-9一-鿿]+/g, '');

/**
 * ST loads one copy per folder name (the per-user copy wins over a global one with the same name),
 * so matching by folder name is enough to know whether the extension that actually runs is on.
 */
export function matchExtension(req: RequiredExt, installed: ExtInfo[]): ExtInfo | undefined {
  const k = loose(req.name);
  if (!k) return undefined;
  return installed.find((e) => loose(e.id) === k || loose(e.name) === k)
    ?? installed.find((e) => loose(e.id).includes(k) || loose(e.name).includes(k) || (loose(e.id).length >= 4 && k.includes(loose(e.id))));
}

export type ExtStatus = 'enabled' | 'disabled' | 'missing';
export function extStatus(req: RequiredExt, installed = installedExtensions()): { status: ExtStatus; match?: ExtInfo } {
  const match = matchExtension(req, installed);
  return { status: !match ? 'missing' : match.enabled ? 'enabled' : 'disabled', match };
}

const TAVERN_HELPER: RequiredExt = { name: 'JS-Slash-Runner', url: 'https://github.com/N0VI028/JS-Slash-Runner' };

// ---------------------------------------------------------- card info ---

export type WorldState = 'ok' | 'missing' | 'unbound' | 'detached' | 'none';

export interface CardInfo {
  avatar: string;
  name: string;
  isCurrent: boolean;
  shallow: boolean;
  creator: string;
  version: string;
  creatorNotes: string;
  tags: string[];
  contacts: Contact[];
  autoSource: string;
  world: { name: string; state: WorldState; embedded: number | null; extra: string[]; importName: string };
  regex: { total: number; enabled: number; allowed: boolean };
  scripts: { total: number; enabled: boolean; names: string[] };
  /** Requirements derived from the card itself (e.g. Tavern Helper scripts → 酒馆助手). */
  autoExts: { req: RequiredExt; reason: string }[];
  record?: CardRecord;
  preset?: { api: string; name: string };
}

export const zhCompare = new Intl.Collator('zh').compare;

export function worldNames(): string[] {
  return loaded.worldInfo?.world_names ?? [];
}

let worldSetCache: { ref: unknown; len: number; first: string; last: string; set: Set<string> } | null = null;
export function worldNameSet(): Set<string> {
  const arr = worldNames();
  const len = arr.length;
  const first = len ? String(arr[0]) : '';
  const last = len ? String(arr[len - 1]) : '';
  if (worldSetCache && worldSetCache.ref === arr && worldSetCache.len === len && worldSetCache.first === first && worldSetCache.last === last) {
    return worldSetCache.set;
  }
  const set = new Set(arr);
  worldSetCache = { ref: arr, len, first, last, set };
  return set;
}

let charLoreCache: { ref: unknown; len: number; revision: number; map: Map<string, string[]> } | null = null;
function getCharLoreMap(): Map<string, string[]> {
  const list = (loaded.worldInfo?.world_info?.charLore ?? []) as Any[];
  const len = list.length;
  // Luker replaces a card's extraBooks in place without changing the list length.
  const revision = archiveVersion.peek();
  if (charLoreCache && charLoreCache.ref === list && charLoreCache.len === len && charLoreCache.revision === revision) return charLoreCache.map;
  const map = new Map<string, string[]>();
  for (const e of list) {
    if (e?.name) map.set(String(e.name), Array.isArray(e.extraBooks) ? e.extraBooks : []);
  }
  charLoreCache = { ref: list, len, revision, map };
  return map;
}

interface FastLookup {
  worldSet: Set<string>;
  charLoreMap: Map<string, string[]>;
  curAvatar: string;
  deferFactsSave?: { dirty: boolean };
}

function buildFastLookup(deferFactsSave?: { dirty: boolean }): FastLookup {
  return { worldSet: worldNameSet(), charLoreMap: getCharLoreMap(), curAvatar: currentCharacter()?.avatar ?? '', deferFactsSave };
}

function cardFactsKey(char: Any): string {
  return `${char.data_size ?? ''}|${char.data?.character_version ?? ''}`;
}

/** A shallow card only has counts if we have already seen the matching full card. */
export function cachedCardFacts(char: Any, facts = settings().cardFacts): CardFacts | null {
  const entry = facts?.[char.avatar];
  return entry?.key === cardFactsKey(char) ? entry : null;
}

/**
 * 卡里的正则、脚本、世界书各有多少。完整的卡现读，顺便记下；只有名字等几项的卡（懒加载）用记下的，
 * 没记过或卡换过了 = null（这张卡就不显示这几样的提醒，而不是显示成「没有」）。
 */
export function cardFacts(char: Any, deferSave?: { dirty: boolean }, all = (settings().cardFacts ??= {})): CardFacts | null {
  if (char.shallow) return cachedCardFacts(char, all);
  const d = char.data ?? {};
  const key = cardFactsKey(char);
  const ext = d.extensions ?? {};
  const rx: Any[] = ext.regex_scripts ?? [];
  const book = d.character_book;
  const f: CardFacts = {
    key,
    regex: rx.length,
    regexOn: rx.filter((r) => !r.disabled).length,
    scripts: thScripts(ext.tavern_helper ?? ext.TavernHelper_scripts).length,
    book: book?.entries ? book.entries.length : null,
    bookName: book?.name ?? '',
  };
  const prev = all[char.avatar];
  const same = !!prev
    && prev.key === f.key
    && prev.regex === f.regex
    && prev.regexOn === f.regexOn
    && prev.scripts === f.scripts
    && prev.book === f.book
    && prev.bookName === f.bookName;
  if (!same) {
    all[char.avatar] = f;
    if (deferSave) deferSave.dirty = true;
    else saveSettings();
  }
  return f;
}

export function cardInfo(char: Any): CardInfo {
  return buildCardInfo(char);
}

function buildCardInfo(char: Any, fast?: FastLookup): CardInfo {
  const d = char.data ?? {};
  const ext = d.extensions ?? {};
  const es = ctx().extensionSettings ?? {};
  const bound: string = ext.world ?? '';
  const facts = cardFacts(char, fast?.deferFactsSave);
  const hasBound = fast ? fast.worldSet.has(bound) : worldNameSet().has(bound);
  const state: WorldState = bound ? (hasBound ? 'ok' : 'missing') : facts?.book ? (settings().cards[char.avatar]?.worldDetached ? 'detached' : 'unbound') : 'none';
  const loreKey = charaFileName(char.avatar);
  const extra: string[] = fast
    ? (fast.charLoreMap.get(loreKey) ?? [])
    : (getCharLoreMap().get(loreKey) ?? []);
  const th = char.shallow ? [] : thScripts(ext.tavern_helper ?? ext.TavernHelper_scripts);
  const scriptCount = facts?.scripts ?? 0;
  const autoExts: CardInfo['autoExts'] = [];
  if (scriptCount) autoExts.push({ req: TAVERN_HELPER, reason: `卡里有 ${scriptCount} 个酒馆助手脚本` });
  const isCurrent = fast ? (!!fast.curAvatar && fast.curAvatar === char.avatar) : (!!currentCharacter() && currentCharacter()!.avatar === char.avatar);
  return {
    avatar: char.avatar,
    name: char.name ?? d.name ?? '',
    isCurrent,
    shallow: !!char.shallow,
    creator: String(d.creator ?? char.creator ?? ''),
    version: String(d.character_version ?? ''),
    creatorNotes: String(d.creator_notes ?? char.creatorcomment ?? ''),
    tags: Array.isArray(d.tags) ? d.tags.map(String) : Array.isArray(char.tags) ? char.tags.map(String) : [],
    contacts: fast ? [] : detectContacts(`${d.creator ?? ''}\n${d.creator_notes ?? ''}`),
    autoSource: fast ? '' : autoSourceUrl(ext),
    world: {
      name: bound,
      state,
      embedded: facts?.book ?? null,
      extra,
      importName: bound || facts?.bookName || `${char.name}'s Lorebook`,
    },
    regex: {
      total: facts?.regex ?? 0,
      enabled: facts?.regexOn ?? 0,
      allowed: (es.character_allowed_regex ?? []).includes(char.avatar),
    },
    scripts: {
      total: scriptCount,
      enabled: thCharacterScriptsEnabled(es, char),
      names: th.map((s) => s.name),
    },
    autoExts,
    record: settings().cards[char.avatar],
    preset: settings().profiles[char.avatar]?.preset,
  };
}

/** Everything this card needs, hand-filled first, then derived ones not already listed. */
export function requiredExtensions(info: CardInfo): { req: RequiredExt; reason?: string; auto: boolean }[] {
  const manual = (info.record?.extensions ?? []).map((req) => ({ req, auto: false }));
  const installed = installedExtensions();
  const manualIds = new Set(manual.map((m) => matchExtension(m.req, installed)?.id ?? loose(m.req.name)));
  const auto = info.autoExts
    .filter((a) => !manualIds.has(matchExtension(a.req, installed)?.id ?? loose(a.req.name)))
    .map((a) => ({ ...a, auto: true }));
  return [...manual, ...auto];
}

// ------------------------------------------------------------ records ---

export function updateRecord(avatar: string, cardName: string, patch: Partial<CardRecord>): void {
  const s = settings();
  const next: CardRecord = { ...(s.cards[avatar] ?? emptyRecord(cardName)), ...patch, cardName, updatedAt: new Date().toISOString() };
  if (isRecordEmpty(next)) { delete s.cards[avatar]; markDeleted('cards', avatar); }
  else s.cards[avatar] = next;
  saveSettings();
  bump();
}

// --------------------------------------------------- recommended preset ---

/** 预设属于哪种 API，给人看的名字。 */
export function apiLabel(api: string): string {
  return ({ openai: '对话补全', textgenerationwebui: '文本补全', kobold: 'KoboldAI', novel: 'NovelAI' } as Record<string, string>)[api] ?? api;
}

export function presetApi(): string {
  try {
    return loaded.regexEngine?.getCurrentPresetAPI?.() ?? ctx().mainApi ?? '';
  } catch {
    return ctx().mainApi ?? '';
  }
}

export function currentPresetName(): string {
  try {
    return ctx().getPresetManager()?.getSelectedPresetName?.() ?? '';
  } catch {
    return '';
  }
}

export function presetNames(): string[] {
  try {
    return ctx().getPresetManager()?.getAllPresets?.() ?? [];
  } catch {
    return [];
  }
}

/** 从 PresetManager 一次性拿到原始预设数组与名称索引，避免逐个调用 getCompletionPresetByName 触发 O(N²) 名称归一化与 DOM 查询 */
function getRawPresetsIndex(): { presets: Any[]; presetNames: string[] | Record<string, number>; selectedName: string; settings: Any } | null {
  try {
    const pm: Any = ctx().getPresetManager?.();
    if (!pm) return null;
    const raw = pm.getPresetListRaw?.() ?? pm.getPresetList?.();
    if (!raw) return null;
    return {
      presets: Array.isArray(raw.presets) ? raw.presets : [],
      presetNames: raw.preset_names ?? {},
      selectedName: String(pm.getSelectedPresetName?.() ?? ''),
      settings: raw.settings ?? null,
    };
  } catch {
    return null;
  }
}

function lookupRawPreset(idx: NonNullable<ReturnType<typeof getRawPresetsIndex>>, name: string): Any | null {
  if (idx.selectedName && idx.selectedName === name && idx.settings) return idx.settings;
  if (Array.isArray(idx.presetNames)) {
    const i = idx.presetNames.indexOf(name);
    return i >= 0 ? idx.presets[i] ?? null : null;
  }
  const i = idx.presetNames[name];
  return i !== undefined ? idx.presets[i] ?? null : null;
}

/** One pass over native data. Read only: never clone or assign a live prompt. */
export function* readPresetBodies(): Generator<[string, Any]> {
  const idx = getRawPresetsIndex();
  const names = presetNames();
  const pm = ctx().getPresetManager?.();
  const index = idx && Array.isArray(idx.presetNames)
    ? new Map(idx.presetNames.map((n, i) => [n, i])) : null;
  for (const name of names) {
    const raw = idx && index && name !== idx.selectedName
      ? idx.presets[index.get(name) ?? -1] : idx && lookupRawPreset(idx, name);
    let body = raw;
    if (!body) {
      try { body = pm?.getCompletionPresetByName?.(name); }
      catch { body = undefined; }
    }
    yield [name, body];
  }
}

export function presetRegexCount(name: string): number {
  try {
    const idx = getRawPresetsIndex();
    const p = (idx && lookupRawPreset(idx, name)) ?? ctx().getPresetManager()?.getCompletionPresetByName?.(name);
    return (p?.extensions?.regex_scripts ?? []).length;
  } catch {
    return 0;
  }
}

/** O(N) 一次性统计所有含正则的预设（避免正则页首次渲染逐个查询导致卡顿） */
export function presetsWithRegexCounts(): { p: string; n: number | null }[] {
  const idx = getRawPresetsIndex();
  if (!idx) return [];
  const names = idx.presetNames;
  const entries = Array.isArray(names) ? names.map((name, i) => [name, i] as const) : Object.entries(names);
  const out: { p: string; n: number | null }[] = [];
  const append = (p: string, body: Any) => {
    const list = body?.extensions?.regex_scripts;
    out.push({ p, n: body ? (Array.isArray(list) ? list.length : 0) : null });
  };
  if (idx.selectedName && idx.settings) append(idx.selectedName, idx.settings);
  for (const [p, i] of entries) {
    if (p !== idx.selectedName || !idx.settings) append(p, cachedPreset(idx.presets, i));
  }
  return out;
}

/** Count only regexes, using saved counts for shallow cards. */
export function cardsWithRegexSummary(): { avatar: string; name: string; total: number; allowed: boolean }[] {
  const facts = settings().cardFacts ?? {};
  const allowedSet = new Set<string>((ctx().extensionSettings?.character_allowed_regex ?? []).map(String));
  const out: { avatar: string; name: string; total: number; allowed: boolean }[] = [];
  for (const ch of allCharacters()) {
    const raw = ch.data?.extensions?.regex_scripts;
    const total = ch.shallow ? cachedCardFacts(ch, facts)?.regex ?? 0 : Array.isArray(raw) ? raw.length : 0;
    if (ch.avatar) {
      out.push({
        avatar: String(ch.avatar),
        name: String(ch.name ?? ch.data?.name ?? ''),
        total,
        allowed: allowedSet.has(String(ch.avatar)),
      });
    }
  }
  return out;
}

/** 读取预设内显式保存的条目分组数量（兼容柏宝箱 baibaiToolkit.presetPromptGroups 与旧版 entryGrouping） */
export function presetPromptGroupCount(name: string): number {
  try {
    const idx = getRawPresetsIndex();
    const p = (idx && lookupRawPreset(idx, name)) ?? ctx().getPresetManager()?.getCompletionPresetByName?.(name);
    const bbtGroups = p?.extensions?.baibaiToolkit?.presetPromptGroups?.groups;
    if (Array.isArray(bbtGroups) && bbtGroups.length > 0) return bbtGroups.length;
    const compat = p?.extensions?.entryGrouping;
    if (Array.isArray(compat)) return compat.length;
    if (compat && typeof compat === 'object') {
      const list = compat.groups ?? compat.entries ?? compat.entryGroups ?? compat.items;
      if (Array.isArray(list)) return list.length;
    }
    return 0;
  } catch {
    return 0;
  }
}

/** 卡的美化：和这张卡聊天时整个界面换成这套美化。null = 不指定。 */
export function setCardTheme(avatar: string, cardName: string, name: string | null): void {
  const s = settings();
  const p: EnvProfile = s.profiles[avatar] ?? { cardName };
  if (name) p.theme = name;
  else delete p.theme;
  p.cardName = cardName;
  p.updatedAt = new Date().toISOString();
  if (profileEmpty(p)) { delete s.profiles[avatar]; markDeleted('profiles', avatar); }
  else s.profiles[avatar] = p;
  saveSettings();
  bump();
}

export function setRecommendedPreset(avatar: string, cardName: string, name: string | null): void {
  const s = settings();
  const p: EnvProfile = s.profiles[avatar] ?? { cardName };
  if (name) p.preset = { api: presetApi(), name };
  else delete p.preset;
  p.cardName = cardName;
  p.updatedAt = new Date().toISOString();
  if (profileEmpty(p)) { delete s.profiles[avatar]; markDeleted('profiles', avatar); }
  else s.profiles[avatar] = p;
  saveSettings();
  refreshEnv();
  bump();
}

/** Switch to a preset by its exact name. /preset falls back to the closest-named preset, so check first. */
export async function switchPreset(name: string): Promise<boolean> {
  if (!presetNames().includes(name)) {
    toast('error', `没有换预设。找不到「${name}」，可能已经删除或改名了。`, '预设');
    return false;
  }
  try {
    await track('preset', async () => {
      const c = ctx();
      if (presetApi() === 'openai' && c.getPresetManager?.('openai')?.selectPreset) {
        await activateChatPreset(c, name, loaded.openai?.getPresetApplicationPromise);
      } else {
        await runSlash(`/preset ${slashQuote(name)}`);
        if (currentPresetName().trim() !== name.trim()) throw Error('酒馆未应用所选预设');
      }
    });
  } catch (err) {
    toast('warning', (err as Error).message, '切换预设失败');
    return false;
  }
  refreshEnv();
  bump();
  return true;
}

// ------------------------------------------------------------ lorebooks ---

export interface WorldBookCounts {
  enabled: number;
  total: number;
}

export const worldCountsTick = signal(0);
const worldCountsCache = new Map<string, WorldBookCounts>();
const worldCountsLoading = new Set<string>();

function computeWorldBookCounts(data: Any): WorldBookCounts | null {
  if (!data || typeof data !== 'object') return null;
  const rawEntries = data.entries;
  const list: Any[] = Array.isArray(rawEntries)
    ? rawEntries
    : rawEntries && typeof rawEntries === 'object'
      ? Object.values(rawEntries)
      : [];
  let enabled = 0;
  for (const e of list) {
    if (!e || typeof e !== 'object') continue;
    if (!e.disable && e.enabled !== false) enabled++;
  }
  return { enabled, total: list.length };
}

export function invalidateWorldBookCounts(name?: string): void {
  if (name) worldCountsCache.delete(name);
  else worldCountsCache.clear();
  worldCountsTick.value++;
}

async function fetchWorldBookCounts(name: string): Promise<void> {
  if (!name || worldCountsLoading.has(name)) return;
  worldCountsLoading.add(name);
  try {
    const loader = loaded.worldInfo?.loadWorldInfo ?? ctx().loadWorldInfo;
    if (typeof loader !== 'function') return;
    const data = await loader(name);
    const counts = computeWorldBookCounts(data);
    if (counts) {
      worldCountsCache.set(name, counts);
      worldCountsTick.value++;
    }
  } catch {
    /* ignore */
  } finally {
    worldCountsLoading.delete(name);
  }
}

/**
 * 读取指定世界书的「启用条目 / 总条目数」（首次异步载入并缓存，条目开关变更时自动刷新）。
 */
export function getWorldBookCounts(name: string): WorldBookCounts | null {
  void worldCountsTick.value;
  const clean = String(name ?? '').trim();
  if (!clean) return null;
  const hit = worldCountsCache.get(clean);
  if (hit) return hit;
  void fetchWorldBookCounts(clean);
  return null;
}

export function formatWorldBookCountText(
  counts: WorldBookCounts | null,
  fallbackTotal?: number | null,
): string | undefined {
  if (counts) {
    return counts.total === 0 ? '0 条' : `${counts.enabled} / ${counts.total} 条启用`;
  }
  if (fallbackTotal !== null && fallbackTotal !== undefined) {
    return `${fallbackTotal} 条`;
  }
  return undefined;
}

export async function checkWorld(info: CardInfo): Promise<BookDiff | null> {
  if (info.world.state !== 'ok' || info.world.embedded === null) return null;
  const f = findChar(info.avatar);
  const data = await loaded.worldInfo?.loadWorldInfo?.(info.world.name);
  if (!f || !data) return null;
  return diffBooks(cardBookEntries(f.char.data?.character_book), worldBookEntries(data));
}

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** Save the current world file to data/<user>/user/files before it gets overwritten. */
async function backupWorld(name: string): Promise<string> {
  const data = await loaded.worldInfo?.loadWorldInfo?.(name);
  if (!data) throw new Error(`读不到世界书「${name}」`);
  const file = backupFileName(name, new Date());
  const res = await fetch('/api/files/upload', {
    method: 'POST',
    headers: ctx().getRequestHeaders(),
    body: JSON.stringify({ name: file, data: toBase64(JSON.stringify({ ...data, stnBackupOf: name }, null, 2)) }),
  });
  if (!res.ok) throw new Error(`备份失败：${res.status} ${await res.text()}`);
  settings().worldBackups.push({ file, world: name, at: new Date().toISOString() });
  saveSettings();
  return file;
}

/** 世界书条目 → 卡里的 character_book 条目（和酒馆保存角色卡时 convertWorldInfoToCharacterBook 写的一样）。 */
function worldToCharacterBook(name: string, entries: Record<string, Any>): Any {
  return {
    name,
    entries: Object.values(entries).map((e: Any) => ({
      id: e.uid, keys: e.key, secondary_keys: e.keysecondary, comment: e.comment, content: e.content, constant: e.constant, selective: e.selective,
      insertion_order: e.order, enabled: !e.disable, position: e.position == 0 ? 'before_char' : 'after_char', use_regex: true,
      extensions: {
        ...e.extensions, position: e.position, exclude_recursion: e.excludeRecursion, display_index: e.displayIndex,
        probability: e.probability ?? null, useProbability: e.useProbability ?? false, depth: e.depth ?? 4, selectiveLogic: e.selectiveLogic ?? 0,
        outlet_name: e.outletName ?? '', group: e.group ?? '', group_override: e.groupOverride ?? false, group_weight: e.groupWeight ?? null,
        prevent_recursion: e.preventRecursion ?? false, delay_until_recursion: e.delayUntilRecursion ?? false, scan_depth: e.scanDepth ?? null,
        match_whole_words: e.matchWholeWords ?? null, use_group_scoring: e.useGroupScoring ?? false, case_sensitive: e.caseSensitive ?? null,
        automation_id: e.automationId ?? '', role: e.role ?? 0, vectorized: e.vectorized ?? false, sticky: e.sticky ?? null, cooldown: e.cooldown ?? null,
        delay: e.delay ?? null, match_persona_description: e.matchPersonaDescription ?? false, match_character_description: e.matchCharacterDescription ?? false,
        match_character_personality: e.matchCharacterPersonality ?? false, match_character_depth_prompt: e.matchCharacterDepthPrompt ?? false,
        match_scenario: e.matchScenario ?? false, match_creator_notes: e.matchCreatorNotes ?? false, triggers: e.triggers ?? [], ignore_budget: e.ignoreBudget ?? false,
      },
    })),
  };
}

/**
 * 「用现在的更新卡里的」：把绑定的世界书写回卡里自带的那份（之后导出、分享这张卡带的就是它）。
 * 写之前把卡里原来那份存一个备份文件。
 */
export async function updateCardBook(avatar: string): Promise<boolean> {
  const f = findChar(avatar);
  const name: string = f?.char?.data?.extensions?.world ?? '';
  const data = name ? await loaded.worldInfo?.loadWorldInfo?.(name) : null;
  if (!f || !data?.entries) { toast('error', name ? `卡里的世界书没有更新，因为读不到世界书「${name}」。` : '卡里的世界书没有更新，因为这张卡没有绑世界书。'); return false; }
  try {
    const old = f.char.data?.character_book;
    if (old) {
      const file = backupFileName(`${name}（卡里原来的）`, new Date());
      const res = await fetch('/api/files/upload', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ name: file, data: toBase64(JSON.stringify({ character_book: old, stnBackupOf: avatar }, null, 2)) }) });
      if (!res.ok) throw new Error(`备份失败：${res.status}`);
      settings().worldBackups.push({ file, world: name, at: new Date().toISOString() });
      saveSettings();
    }
    const book = worldToCharacterBook(name, data.entries);
    const res = await fetch('/api/characters/merge-attributes', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ avatar, data: { character_book: book } }) });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    if (f.char.data) f.char.data.character_book = book;
    toast('success', '已更新卡里的世界书。原来的版本已备份。');
    bump();
    return true;
  } catch (e) {
    toast('error', `没能更新「${f.char.name}」卡里的世界书。请再试一次。（${String((e as Error)?.message ?? e)}）`);
    return false;
  }
}

const savingWorld = new Set<string>();

/** Only the first binding on an empty card embeds a copy. Changing the link preserves the original. */
export async function setPrimaryWorld(avatar: string, previous: string, name: string): Promise<boolean> {
  if (savingWorld.has(avatar) || previous === name) return false;
  savingWorld.add(avatar);
  try {
    await ensureFullCharacter(avatar);
    const char = findChar(avatar)?.char;
    if (!char?.data || char.shallow) throw new Error('未能读取完整角色卡，请刷新后再试。');
    const wi = loaded.worldInfo;
    const patch: Any = { extensions: { world: name } };
    if (name && !previous && !char.data.character_book) {
      const data = await wi?.loadWorldInfo?.(name);
      if (!data?.entries) throw new Error('无法读取选中的世界书。');
      patch.character_book = worldToCharacterBook(name, data.entries);
    }
    if (name && !worldNames().includes(name)) throw new Error('选中的世界书已不存在。');
    if (findChar(avatar)?.char !== char || (char.data.extensions?.world ?? '') !== previous)
      throw new Error('角色或绑定已变化，请重新选择。');
    // Luker accepts a specific live card. Older hosts only edit the active chat in this helper.
    const luker = Boolean((globalThis as Any).Luker || document.getElementById('luker_update_controls'));
    const native = luker && currentCharacter()?.avatar === avatar && !patch.character_book && typeof wi?.charUpdatePrimaryWorld === 'function';
    if (native) {
      if (!await wi!.charUpdatePrimaryWorld(name, char)) throw new Error('酒馆未确认绑定，请刷新后重试。');
    } else {
      const res = await fetch('/api/characters/merge-attributes', {
        method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ avatar, data: patch }),
      });
      if (!res.ok) throw new Error('酒馆保存失败（HTTP ' + res.status + '）。');
    }
    const target = findChar(avatar);
    if (!target?.char.data) throw new Error('已保存，请刷新角色列表。');
    const live = target.char;
    const current = currentCharacter()?.avatar === avatar;
    if (!native) {
      const apply = (data: Any) => {
        Object.assign(data.extensions ??= {}, patch.extensions);
        if (patch.character_book) data.character_book = patch.character_book;
      };
      apply(live.data);
      const snapshot = live.json_data;
      if (snapshot) {
        try {
          const raw = JSON.parse(snapshot);
          apply(raw.data);
          live.json_data = JSON.stringify(raw);
        } catch { /* Some hosts keep a read-only snapshot. */ }
      }
      if (current) {
        const field = document.querySelector<HTMLInputElement>('#character_world');
        const json = document.querySelector<HTMLInputElement>('#character_json_data');
        if (field && field.value === previous) field.value = name;
        if (json && snapshot && json.value === snapshot) json.value = live.json_data;
        wi?.setWorldInfoButtonClass?.(target.chid);
      }
    }
    refreshCardWorld(live);
    if (name && attachedBooks(avatar).includes(name)) detachBook(avatar, name);
    if ((!name && live.data.character_book) || settings().cards[avatar]?.worldDetached)
      updateRecord(avatar, live.name, { worldDetached: !name || undefined });
    skipWorldPrompt(avatar);
    bump();
    if (current) refreshEnv();
    toast('success', name ? '已将「' + name + '」设为「' + live.name + '」的主世界书。' : '已解绑「' + live.name + '」的主世界书。', '角色档案');
    return true;
  } catch (e) {
    toast('error', '主世界书绑定：' + String((e as Error)?.message ?? e), '角色档案');
    return false;
  } finally {
    savingWorld.delete(avatar);
  }
}

/** 酒馆打开带世界书的卡时，每张卡会弹一次英文的「要不要导入」。工具箱自己导入时，让它别再问。 */
export function skipWorldPrompt(avatar: string): void {
  try { ctx().accountStorage?.setItem(`AlertWI_${avatar}`, 'true'); } catch { /* ignore */ }
}

export type ImportResult = 'imported' | 'overwritten' | 'exists' | 'nobook' | 'failed';

/**
 * Import the card's embedded lorebook (same as ST's "导入卡内世界书"), binding it to the card if needed.
 * Never overwrites an existing world file unless `overwrite` is set, and then backs it up first.
 */
export async function importCardWorld(avatar: string, { overwrite = false, quiet = false } = {}): Promise<ImportResult> {
  // 懒加载时没打开过的卡读不到世界书，先把整张卡读回来
  await ensureFullCharacter(avatar);
  const f = findChar(avatar);
  const wi = loaded.worldInfo;
  const book = f?.char?.data?.character_book;
  if (!f || !wi || !book?.entries?.length) return 'nobook';
  const info = cardInfo(f.char);
  const name = info.world.importName;
  const exists = worldNames().includes(name);
  if (exists && !overwrite) return 'exists';
  try {
    let backup = '';
    if (exists) backup = await backupWorld(name);
    await wi.saveWorldInfo(name, wi.convertCharacterBook(structuredClone(book)), true);
    await wi.updateWorldInfoList();
    if (f.char.data?.extensions?.world !== name) await ctx().writeExtensionField(f.chid, 'world', name);
    refreshCardWorld(findChar(avatar)?.char);
    if (settings().cards[avatar]?.worldDetached) updateRecord(avatar, f.char.name, { worldDetached: undefined });
    skipWorldPrompt(avatar);
    if (!quiet) {
      toast('success', exists
        ? `已用卡里的世界书替换「${name}」。原来的版本已备份。`
        : `已从卡里导入世界书「${name}」，并绑定到「${f.char.name}」。`, '角色档案');
    }
    refreshEnv();
    bump();
    return exists ? 'overwritten' : 'imported';
  } catch (e) {
    console.error('[StarMap] world import failed', e);
    toast('error', `没能导入世界书「${name}」。请再试一次。（${(e as Error).message}）`, '角色档案');
    return 'failed';
  }
}

/** Cards whose embedded lorebook could be imported without overwriting anything. */
export function cardsMissingWorld(): Pick<CardInfo, 'avatar' | 'name'>[] {
  const s = settings();
  const known = worldNameSet();
  const out: Pick<CardInfo, 'avatar' | 'name'>[] = [];
  for (const [avatar, { ch, bound, bookName, key }] of worldIndex(ctx().characters ?? []).embedded) {
    if (!bound && s.cards[avatar]?.worldDetached) continue;
    const saved = s.cardFacts?.[avatar];
    if (key !== undefined && (saved?.key !== key || !saved.book)) continue;
    const name = bound || (key === undefined ? bookName : saved?.bookName) || `${ch.name}'s Lorebook`;
    if (!known.has(name)) out.push({ avatar, name: ch.name });
  }
  return out;
}

export async function importAllMissingWorlds(): Promise<number> {
  let n = 0;
  for (const i of cardsMissingWorld()) if ((await importCardWorld(i.avatar, { quiet: true })) === 'imported') n++;
  toast('success', `已从卡里导入 ${n} 本世界书。`, '角色档案');
  return n;
}

// ----------------------------------------------------------- regex owners ---

export function globalRegexScripts(): Any[] {
  return ctx().extensionSettings?.regex ?? [];
}

/**
 * 把全局正则移进一张卡或一个预设（酒馆自己的「卡里的正则」「预设里的正则」，只在那张卡 / 那个预设里运行）。
 * 酒馆自带的「移动」只能移到正在聊的卡和正在用的预设，这里哪个都行。移过去的正则打开，
 * 顺手允许那张卡 / 那个预设的正则运行，再从全局删掉。弹一条通知，点一下全部移回全局。
 */
type MoveTo = RegexOwner & { kind: 'card' | 'preset' };

/** 那张卡 / 那个预设现在的正则；卡或预设找不到时是 null。 */
async function targetRegex(to: MoveTo): Promise<Any[] | null> {
  if (to.kind === 'card') {
    await ensureFullCharacter(to.key);
    const f = findChar(to.key);
    return f && !f.char.shallow ? [...(f.char.data?.extensions?.regex_scripts ?? [])] : null;
  }
  if (!presetNames().includes(to.key)) return null;
  const v = ctx().getPresetManager()?.readPresetExtensionField?.({ name: to.key, path: 'regex_scripts' });
  return Array.isArray(v) ? [...v] : [];
}

async function writeTargetRegex(to: MoveTo, list: Any[]): Promise<void> {
  if (to.kind === 'card') await ctx().writeExtensionField(findChar(to.key)!.chid, 'regex_scripts', list);
  else await ctx().getPresetManager().writePresetExtensionField({ name: to.key, path: 'regex_scripts', value: list });
}

function targetAllowed(to: MoveTo): boolean {
  const es = ctx().extensionSettings ?? {};
  return to.kind === 'card' ? (es.character_allowed_regex ?? []).includes(to.key) : (es.preset_allowed_regex?.[presetApi()] ?? []).includes(to.key);
}

function allowTarget(to: MoveTo, on: boolean): void {
  const re = loaded.regexEngine;
  if (to.kind === 'card') { const c = findChar(to.key)?.char; if (on) re.allowScopedScripts(c); else re.disallowScopedScripts(c); }
  else if (on) re.allowPresetScripts(presetApi(), to.key);
  else re.disallowPresetScripts(presetApi(), to.key);
}

/**
 * 以前的版本可以给全局正则选「属于」哪张卡 / 哪个预设，换卡时自动开关。现在去掉了：
 * 刷新页面后把它们移进选好的卡 / 预设（卡、预设或正则不在了的只删记录），记录都删掉。
 * 要在角色列表载入后调用（不然卡都找不到，记录会被当成没用的删掉）。
 */
export async function migrateRegexOwners(): Promise<void> {
  const s = settings();
  const ids = Object.keys(s.regexOwners);
  if (!ids.length) return;
  const presets = presetNames();
  const global = new Set(globalRegexScripts().map((r) => String(r.id)));
  const moves: { id: string; to: MoveTo }[] = [];
  for (const id of ids) {
    const o = s.regexOwners[id];
    if (global.has(id) && ((o.kind === 'card' && findChar(o.key)) || (o.kind === 'preset' && presets.includes(o.key)))) moves.push({ id, to: o as MoveTo });
    else { delete s.regexOwners[id]; markDeleted('regexOwners', id); }
  }
  saveSettings();
  if (moves.length) await moveRegex(moves, (n) => `以前选了「属于」的 ${n} 条正则，已移进选好的卡和预设里。`);
}

export async function moveRegex(moves: { id: string; to: MoveTo }[], message?: (n: number) => string): Promise<void> {
  const GLOBAL = 0;
  const re = loaded.regexEngine;
  const global: Any[] = re?.getScriptsByType?.(GLOBAL) ?? [];
  const groups = new Map<string, { to: MoveTo; scripts: Any[] }>();
  for (const m of moves) {
    const s = global.find((x) => x.id === m.id);
    if (!s) continue;
    const k = `${m.to.kind}:${m.to.key}`;
    if (!groups.has(k)) groups.set(k, { to: m.to, scripts: [] });
    groups.get(k)!.scripts.push({ ...structuredClone(s), disabled: false });
  }
  const done: { to: MoveTo; ids: string[]; wasAllowed: boolean }[] = [];
  for (const { to, scripts } of groups.values()) {
    try {
      const cur = await targetRegex(to);
      if (!cur) continue;
      const ids = scripts.map((s) => s.id);
      await writeTargetRegex(to, [...cur.filter((s) => !ids.includes(s.id)), ...scripts]);
      const wasAllowed = targetAllowed(to);
      if (!wasAllowed) allowTarget(to, true);
      done.push({ to, ids, wasAllowed });
    } catch (e) {
      console.error('[StarMap] regex move failed', to, e);
    }
  }
  const moved = new Set(done.flatMap((d) => d.ids));
  if (!moved.size) { toast('error', '没能移过去。请刷新页面再试一次。'); return; }
  const removed = global.map((s, index) => ({ s, index })).filter((x) => moved.has(x.s.id));
  await re.saveScriptsByType(global.filter((s) => !moved.has(s.id)), GLOBAL);
  const s = settings();
  for (const id of moved) if (s.regexOwners[id]) { delete s.regexOwners[id]; markDeleted('regexOwners', id); }
  const after = () => { saveSettings(); refreshEnv(); bump(); void reloadChatSafe(); };
  after();

  const undo = async () => {
    for (const d of done) {
      const cur = await targetRegex(d.to);
      if (cur) await writeTargetRegex(d.to, cur.filter((x) => !d.ids.includes(x.id)));
      if (!d.wasAllowed) allowTarget(d.to, false);
    }
    const list: Any[] = [...(re.getScriptsByType(GLOBAL) ?? [])];
    for (const r of removed) if (!list.some((x) => x.id === r.s.id)) list.splice(Math.min(r.index, list.length), 0, r.s);
    await re.saveScriptsByType(list, GLOBAL);
    after();
    toast('success', '已移回全局。');
  };
  const failed = moves.length - moved.size;
  const what = message ? message(removed.length) : removed.length === 1 ? `已把「${removed[0].s.scriptName || '(未命名正则)'}」移到「${done[0].to.label}」里。` : `已把 ${removed.length} 条正则移到各自的卡和预设里。`;
  let undone = false;
  toast(failed ? 'warning' : 'success', `${what}${failed ? `另有 ${failed} 条没移成，请再试一次。` : ''}点这里撤销。`, APP_NAME, {
    timeOut: 15000,
    extendedTimeOut: 8000,
    onclick: () => { if (!undone) { undone = true; void undo(); } },
  });
}

// --------------------------------------------------------------- overview ---

export interface Overview {
  cards: CardInfo[];
  byPreset: Map<string, CardInfo[]>;
  byWorld: Map<string, CardInfo[]>;
  /** 卡的美化：美化名 → 用它的卡 */
  byTheme: Map<string, CardInfo[]>;
  unusedWorlds: { name: string; global: boolean }[];
  orphans: OrphanRecord[];
}

export function buildOverview(): Overview {
  const chars = allCharacters();
  const deferSave = { dirty: false };
  const fast = buildFastLookup(deferSave);
  const cards = chars.map((ch) => buildCardInfo(ch, fast)).sort((a, b) => zhCompare(a.name, b.name));
  if (deferSave.dirty) saveSettings();
  const byPreset = new Map<string, CardInfo[]>();
  const byWorld = new Map<string, CardInfo[]>();
  const byTheme = new Map<string, CardInfo[]>();
  const profiles = settings().profiles;
  for (const c of cards) {
    const t = profiles[c.avatar]?.theme;
    if (t) byTheme.set(t, [...(byTheme.get(t) ?? []), c]);
    if (c.preset) byPreset.set(c.preset.name, [...(byPreset.get(c.preset.name) ?? []), c]);
    for (const w of [c.world.name, ...c.world.extra].filter(Boolean)) byWorld.set(w, [...(byWorld.get(w) ?? []), c]);
  }
  const selected = new Set<string>(loaded.worldInfo?.selected_world_info ?? []);
  const unusedWorlds = worldNames().filter((w) => !byWorld.has(w)).map((name) => ({ name, global: selected.has(name) }));
  const s = settings();
  const recordKeys: Record<string, { cardName: string }> = {};
  for (const [k, v] of Object.entries(s.cards)) recordKeys[k] = v;
  for (const [k, v] of Object.entries(s.profiles)) recordKeys[k] ??= v;
  const orphans = findOrphans(recordKeys, chars.map((c) => ({ avatar: c.avatar, name: c.name })));
  return { cards, byPreset, byWorld, byTheme, unusedWorlds, orphans };
}

/** Move a record (and profile) from an old avatar to a new one. */
export function relink(oldAvatar: string, newAvatar: string): void {
  const s = settings();
  const f = findChar(newAvatar);
  if (s.cards[oldAvatar]) { s.cards[newAvatar] = { ...s.cards[oldAvatar], cardName: f?.char?.name ?? s.cards[oldAvatar].cardName }; delete s.cards[oldAvatar]; markDeleted('cards', oldAvatar); s.cards[newAvatar].updatedAt = new Date().toISOString(); }
  if (s.profiles[oldAvatar]) { s.profiles[newAvatar] = { ...s.profiles[oldAvatar], updatedAt: new Date().toISOString() }; delete s.profiles[oldAvatar]; markDeleted('profiles', oldAvatar); }
  saveSettings();
  refreshEnv();
  bump();
}

export function dropRecord(avatar: string): void {
  const s = settings();
  delete s.cards[avatar];
  delete s.profiles[avatar];
  markDeleted('cards', avatar);
  markDeleted('profiles', avatar);
  saveSettings();
  refreshEnv();
  bump();
}

// ---------------------------------------------------------- export/import ---

export function exportArchive(): void {
  const s = settings();
  const file: ArchiveFile = {
    format: ARCHIVE_FORMAT, version: 1, exportedAt: new Date().toISOString(),
    cards: s.cards, profiles: s.profiles, regexOwners: s.regexOwners,
    presetInfo: s.presetInfo, pluginInfo: s.pluginInfo, worldSources: s.worldSources, themeInfo: s.themeInfo,
  };
  void saveFiles([new File([JSON.stringify(file, null, 2)], `StarMap-角色档案-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' })]);
}

export async function importArchive(text: string, mode: 'merge' | 'overwrite'): Promise<void> {
  const inc = parseArchive(text);
  const s = settings();
  if (mode === 'overwrite') {
    const ok = await confirmText('用文件里的档案替换现在的？', '现在所有的角色档案、记住的配套、正则归属，以及预设、世界书、插件和美化的来源，都会换成文件里的。现在的会被替换，不能撤销。想留一份的话，先点「导出」。', '覆盖');
    if (!ok) return;
  }
  s.cards = mergeRecords(s.cards, inc.cards, mode, (v) => v.updatedAt ?? '');
  s.profiles = mergeRecords(s.profiles, inc.profiles as Record<string, EnvProfile>, mode, (v) => v.updatedAt ?? v.savedAt ?? '');
  s.regexOwners = mergeRecords(s.regexOwners, inc.regexOwners, mode);
  s.presetInfo = mergeRecords(s.presetInfo, inc.presetInfo ?? {}, mode, (v) => v.updatedAt ?? '');
  s.pluginInfo = mergeRecords(s.pluginInfo, inc.pluginInfo ?? {}, mode, (v) => v.updatedAt ?? '');
  s.worldSources = mergeRecords(s.worldSources, inc.worldSources ?? {}, mode, (v) => v.updatedAt ?? '');
  s.themeInfo = mergeRecords(s.themeInfo, inc.themeInfo ?? {}, mode, (v) => v.updatedAt ?? '');
  saveSettings();
  // 覆盖导入：文件里的就是全部，直接写进工具箱自己的存档，不和旧的合并
  if (mode === 'overwrite') { s.deleted = {}; void syncStore(true); }
  refreshEnv();
  bump();
  toast('success', `已导入 ${Object.keys(inc.cards).length} 张卡的档案（${mode === 'merge' ? '合并' : '覆盖'}）。`, '角色档案');
}

// ---------------------------------------------------------------- watch ---

let lastAvatar: string | null = null;

export function installCardsWatch(): void {
  const c = ctx();
  for (const ev of new Set([c.eventTypes.CHARACTER_PAGE_LOADED,
    c.eventTypes.CHARACTER_DELETED, c.eventTypes.CHARACTER_RENAMED, c.eventTypes.CHARACTER_CREATED,
    c.eventTypes.CHARACTER_DUPLICATED, c.eventTypes.CHARACTER_DATA_IMPORTED])) {
    if (ev) c.eventSource.on(ev, () => {
      invalidateCharacterIndex();
      invalidateWorldOwners();
      bump();
    });
  }
  if (c.eventTypes.CHARACTER_EDITED) c.eventSource.on(c.eventTypes.CHARACTER_EDITED, (event: Any) => {
    const ch = event?.detail?.character;
    const current = ctx().characters?.[event?.detail?.id];
    if (ch?.avatar && current === ch) refreshCardWorld(ch);
    else invalidateWorldOwners();
    invalidateExtraBooks();
    bump();
  });
  c.eventSource.on(c.eventTypes.CHAT_CHANGED, () => {
    refreshCardWorld(currentCharacter());
    archiveTarget.value = null;
    bump();
    // 换卡时导入卡里的世界书、提示插件，由 autoapply.ts 做
    lastAvatar = String(currentCharacter()?.avatar ?? '') || null;
  });
  for (const ev of [c.eventTypes.SETTINGS_UPDATED, c.eventTypes.WORLDINFO_SETTINGS_UPDATED, c.eventTypes.OAI_PRESET_CHANGED_AFTER]) {
    if (ev) c.eventSource.on(ev, () => {
      if (ev !== c.eventTypes.OAI_PRESET_CHANGED_AFTER) {
        worldSetCache = null;
        invalidateExtraBooks();
        refreshCardWorld(currentCharacter());
      }
      bump();
    });
  }
  if (c.eventTypes.WORLDINFO_UPDATED) {
    c.eventSource.on(c.eventTypes.WORLDINFO_UPDATED, (worldName: unknown, worldData: unknown) => {
      worldSetCache = null;
      invalidateExtraBooks();
      refreshCardWorld(currentCharacter());
      if (typeof worldName === 'string' && worldName.trim()) {
        const counts = computeWorldBookCounts(worldData);
        if (counts) {
          worldCountsCache.set(worldName.trim(), counts);
          worldCountsTick.value++;
        } else {
          invalidateWorldBookCounts(worldName.trim());
        }
      } else {
        invalidateWorldBookCounts();
      }
      bump();
    });
  }
  // 酒馆确认删卡后仍可手动重联孤立档案，但新导入的同文件名卡不应沿用旧导演的发送目标。
  if (c.eventTypes.CHARACTER_DELETED) {
    c.eventSource.on(c.eventTypes.CHARACTER_DELETED, (event: Any) => {
      const avatar = event?.character?.avatar;
      if (typeof avatar !== 'string' || !settings().profiles[avatar]?.directorChoice) return;
      setCardDirectorChoice(avatar, '');
      bump();
    });
  }
  // 在酒馆里改卡名，卡的文件名（avatar）也会跟着改：把档案、绑定、正则归属搬到新名字上，不然全部悄悄脱钩
  if (c.eventTypes.CHARACTER_RENAMED) {
    c.eventSource.on(c.eventTypes.CHARACTER_RENAMED, (oldAvatar: unknown, newAvatar: unknown) => {
      if (typeof oldAvatar !== 'string' || typeof newAvatar !== 'string' || !oldAvatar || oldAvatar === newAvatar) return;
      if (lastAvatar === oldAvatar) lastAvatar = newAvatar;
      relink(oldAvatar, newAvatar);
    });
  }
}
