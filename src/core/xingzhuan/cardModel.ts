/**
 * 星撰 · 角色卡统一草稿模型、CCv2/CCv3 无损往返投影、世界书双向转换、正则离线试跑与三方冲突比对（纯逻辑层，零 DOM 依赖）。
 */

import { pocketMarker, readPocket, type PocketConfig } from './pocket';

export type XingZhuanModuleId = 'meta' | 'character' | 'worldbook' | 'rules' | 'greetings' | 'regex';

export type WorldEntryPosition =
  | 'before_char'
  | 'after_char'
  | 'an_top'
  | 'an_bottom'
  | 'at_depth'
  | 'em_top'
  | 'em_bottom';

export type WorldEntryRole = 'system' | 'user' | 'assistant';

export interface XingZhuanWorldEntry {
  id: string;
  uid: number;
  comment: string;
  content: string;
  enabled: boolean;
  /** 'always' = 常驻蓝灯；'keyword' = 关键词绿灯 */
  mode: 'always' | 'keyword';
  keys: string[];
  secondaryKeys: string[];
  /** 0=包含任一(AND ANY), 1=非全部(NOT ALL), 2=全不含(NOT ANY), 3=同时包含(AND ALL) */
  selectiveLogic: number;
  position: WorldEntryPosition;
  depth: number;
  role: WorldEntryRole;
  order: number;
  probability: number;
  /** 保留原条目未识别的扩展字段，往返导出不丢属性 */
  raw?: Record<string, unknown>;
}

export type HabitatDimensionKey =
  | 'basicCoords'
  | 'lifeStructure'
  | 'innerNature'
  | 'sceneBoundary'
  | 'clothingLogic';

export interface HabitatGuideState {
  characterName: string;
  /** 落点：写进主卡 description，或拆为本卡世界书常驻条目 */
  target: 'description' | 'worldbook';
  basicCoords: string;
  lifeStructure: string;
  innerNature: string;
  sceneBoundary: string;
  clothingLogic: string;
}

export type RuleModuleKey = 'style' | 'forbidden' | 'redlines' | 'pov' | 'format';

export interface XingZhuanRuleModule {
  id: RuleModuleKey;
  label: string;
  enabled: boolean;
  content: string;
  target: 'worldbook' | 'system_prompt';
  order: number;
}

export interface XingZhuanRegexRule {
  id: string;
  scriptName: string;
  findRegex: string;
  replaceString: string;
  trimStrings: string[];
  placement: number[];
  disabled: boolean;
  markdownOnly: boolean;
  promptOnly: boolean;
  runOnEdit: boolean;
  substituteRegex: number;
  minDepth: number | null;
  maxDepth: number | null;
  raw?: Record<string, unknown>;
}

export interface XingZhuanCardMeta {
  name: string;
  creator: string;
  creator_notes: string;
  tags: string[];
  character_version: string;
}

export interface XingZhuanCharacterFields {
  description: string;
  personality: string;
  scenario: string;
  mes_example: string;
  system_prompt: string;
  post_history_instructions: string;
}

export type TrackedCardFieldKey =
  | 'name'
  | 'creator'
  | 'creator_notes'
  | 'tags'
  | 'character_version'
  | 'description'
  | 'personality'
  | 'scenario'
  | 'mes_example'
  | 'system_prompt'
  | 'post_history_instructions'
  | 'first_mes'
  | 'alternate_greetings'
  | 'worldbook'
  | 'regex_scripts';

export const TRACKED_FIELD_LABELS: Record<TrackedCardFieldKey, string> = {
  name: '角色名称',
  creator: '作者署名',
  creator_notes: '作者备注',
  tags: '角色标签',
  character_version: '卡片版本',
  description: '角色描述 (description)',
  personality: '性格摘要 (personality)',
  scenario: '场景背景 (scenario)',
  mes_example: '对话示例 (mes_example)',
  system_prompt: '系统提示词 (system_prompt)',
  post_history_instructions: '历史后指令 (PHI)',
  first_mes: '主开场白',
  alternate_greetings: '备选开场白',
  worldbook: '本卡世界书',
  regex_scripts: '本卡绑定正则',
};

export type CardFieldFingerprints = Record<TrackedCardFieldKey, string>;

export interface XingZhuanDraft {
  pocket?: PocketConfig;
  workshop?: import('./workshop').WorkshopNotes;
  frontend?: {status:string;message:string;text:string};
  mvu?: import('./mvu').MvuDraft;
  draftId: string;
  /** 若来自酒馆已有角色卡，记录其 avatar 文件名（如 "Alice.png"）；新建或外部导入为 '' */
  sourceAvatar: string;
  sourceKind: 'blank' | 'tavern' | 'file';
  updatedAt: string;
  createdAt: string;
  /** IndexedDB 中封面图片 Blob 的存储键 */
  coverBlobKey: string;
  /** 用户是否在星撰中更换过封面图 */
  coverChanged: boolean;

  meta: XingZhuanCardMeta;
  character: XingZhuanCharacterFields;
  habitat: HabitatGuideState;
  worldbook: {
    bookName: string;
    /** 酒馆 `data.extensions.world` 绑定的外部世界书名称（为空代表仅卡内嵌书或未绑定） */
    boundWorldName: string;
    entries: XingZhuanWorldEntry[];
    rawBook?: Record<string, unknown>;
  };
  rules: XingZhuanRuleModule[];
  greetings: {
    firstMes: string;
    alternateGreetings: string[];
  };
  regexScripts: XingZhuanRegexRule[];

  /** 打开或导入瞬间的字段指纹基线（用于写回酒馆时做三方冲突检测） */
  baselineFingerprints: CardFieldFingerprints;
  /** 导入瞬间的自身指纹（用于判定某子块是否从未改动，从而 100% 原样直通导出） */
  importSelfFingerprints: CardFieldFingerprints;
  /** 完整保留导入时的原始 JSON 对象，未知扩展字段一个不丢 */
  rawOriginal?: Record<string, unknown>;
}

export function countGreetings({ firstMes, alternateGreetings }: XingZhuanDraft['greetings']): number {
  return [firstMes, ...alternateGreetings].filter(text => text.trim()).length;
}

type Obj = Record<string, unknown>;

function isPlainObj(v: unknown): v is Obj {
  return Boolean(v && typeof v === 'object' && !Array.isArray(v));
}

function deepClone<T>(val: T): T {
  if (val === undefined || val === null || typeof val !== 'object') return val;
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(val);
    } catch {
      /* fallback below */
    }
  }
  return JSON.parse(JSON.stringify(val)) as T;
}

function makeUid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `xz_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

const POS_NUM_TO_KEY: Record<number, WorldEntryPosition> = {
  0: 'before_char',
  1: 'after_char',
  2: 'an_top',
  3: 'an_bottom',
  4: 'at_depth',
  5: 'em_top',
  6: 'em_bottom',
};

const POS_KEY_TO_NUM: Record<WorldEntryPosition, number> = {
  before_char: 0,
  after_char: 1,
  an_top: 2,
  an_bottom: 3,
  at_depth: 4,
  em_top: 5,
  em_bottom: 6,
};

const ROLE_NUM_TO_KEY: Record<number, WorldEntryRole> = {
  0: 'system',
  1: 'user',
  2: 'assistant',
};

const ROLE_KEY_TO_NUM: Record<WorldEntryRole, number> = {
  system: 0,
  user: 1,
  assistant: 2,
};

export const HABITAT_DIMENSION_META: ReadonlyArray<{
  key: HabitatDimensionKey;
  tag: string;
  label: string;
  placeholder: string;
}> = [
  {
    key: 'basicCoords',
    tag: '基础坐标',
    label: '基础坐标',
    placeholder: '姓名、年龄、身份与当前所处的社会关系锚点（只写影响互动的硬事实）',
  },
  {
    key: 'lifeStructure',
    tag: '现实生活结构',
    label: '现实生活结构',
    placeholder: '离开主线剧情仍能自转的日常作息、生计来源、居住环境与固定社交圈',
  },
  {
    key: 'innerNature',
    tag: '内在性情',
    label: '内在性情',
    placeholder: '如何理解外界、真正在意什么、内心冲突时的长期倾向（避免堆砌性格形容词）',
  },
  {
    key: 'sceneBoundary',
    tag: '场景边界',
    label: '场景边界',
    placeholder: '在争执、高压、亲密或被试探等易失真情境下的真实分寸与底线反应',
  },
  {
    key: 'clothingLogic',
    tag: '穿衣逻辑',
    label: '穿衣逻辑',
    placeholder: '不同场合的穿衣选择习惯、材质偏好与外貌辨识细节，而非死板服装清单',
  },
];

export function createDefaultRules(): XingZhuanRuleModule[] {
  return [
    {
      id: 'style',
      label: '文风基调',
      enabled: false,
      content: '',
      target: 'worldbook',
      order: 90,
    },
    {
      id: 'forbidden',
      label: '禁词与去套路',
      enabled: false,
      content: '',
      target: 'worldbook',
      order: 91,
    },
    {
      id: 'redlines',
      label: '扮演红线',
      enabled: false,
      content: '',
      target: 'system_prompt',
      order: 92,
    },
    {
      id: 'pov',
      label: '视角与叙事距离',
      enabled: false,
      content: '',
      target: 'system_prompt',
      order: 93,
    },
    {
      id: 'format',
      label: '输出与排版规范',
      enabled: false,
      content: '',
      target: 'system_prompt',
      order: 94,
    },
  ];
}

export function createEmptyHabitat(characterName = ''): HabitatGuideState {
  return {
    characterName,
    target: 'description',
    basicCoords: '',
    lifeStructure: '',
    innerNature: '',
    sceneBoundary: '',
    clothingLogic: '',
  };
}

function toStringArray(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((x) => String(x ?? '').trim()).filter(Boolean);
  }
  if (typeof raw === 'string' && raw.trim()) {
    return raw
      .split(/[,，\n]+/)
      .map((x) => x.trim())
      .filter(Boolean);
  }
  return [];
}

function resolveEntryPosition(entry: Obj, ext: Obj): WorldEntryPosition {
  const numCandidate = ext.position ?? (typeof entry.position === 'number' ? entry.position : undefined);
  if (typeof numCandidate === 'number' && POS_NUM_TO_KEY[numCandidate]) {
    return POS_NUM_TO_KEY[numCandidate];
  }
  if (typeof entry.position === 'string') {
    if (entry.position === 'after_char' || entry.position === 'after_character') return 'after_char';
    if (entry.position === 'before_char' || entry.position === 'before_character') return 'before_char';
    if (entry.position in POS_KEY_TO_NUM) return entry.position as WorldEntryPosition;
  }
  return 'before_char';
}

function resolveEntryRole(entry: Obj, ext: Obj): WorldEntryRole {
  const raw = ext.role ?? entry.role;
  if (typeof raw === 'number' && ROLE_NUM_TO_KEY[raw]) return ROLE_NUM_TO_KEY[raw];
  if (raw === 'user' || raw === 'assistant' || raw === 'system') return raw;
  return 'system';
}

/**
 * 将 CCv3 `character_book.entries` 或酒馆独立世界书 `entries` 归一化为星撰条目列表。
 */
export function normalizeWorldEntries(rawEntries: unknown): XingZhuanWorldEntry[] {
  const list: Obj[] = Array.isArray(rawEntries)
    ? rawEntries.filter(isPlainObj)
    : isPlainObj(rawEntries)
      ? Object.values(rawEntries).filter(isPlainObj)
      : [];

  return list.map((item, idx) => {
    const ext = isPlainObj(item.extensions) ? item.extensions : {};
    const uid = Number.isFinite(Number(item.uid ?? item.id)) ? Number(item.uid ?? item.id) : idx;
    const enabled =
      typeof item.enabled === 'boolean'
        ? item.enabled
        : typeof item.disable === 'boolean'
          ? !item.disable
          : true;
    const constant = Boolean(item.constant);
    const keys = toStringArray(item.keys ?? item.key);
    const secondaryKeys = toStringArray(item.secondary_keys ?? item.keysecondary ?? item.keySecondary);
    const order = Number.isFinite(Number(item.insertion_order ?? item.order))
      ? Number(item.insertion_order ?? item.order)
      : 100;
    const depth = Number.isFinite(Number(ext.depth ?? item.depth)) ? Number(ext.depth ?? item.depth) : 4;
    const selectiveLogic = Number.isFinite(Number(ext.selectiveLogic ?? item.selectiveLogic))
      ? Number(ext.selectiveLogic ?? item.selectiveLogic)
      : 0;
    const probability = Number.isFinite(Number(ext.probability ?? item.probability))
      ? Number(ext.probability ?? item.probability)
      : 100;

    return {
      id: typeof item._xz_id === 'string' && item._xz_id ? item._xz_id : `we_${uid}_${idx}`,
      uid,
      comment: String(item.comment ?? item.name ?? ''),
      content: String(item.content ?? ''),
      enabled,
      mode: constant ? 'always' : 'keyword',
      keys,
      secondaryKeys,
      selectiveLogic,
      position: resolveEntryPosition(item, ext),
      depth,
      role: resolveEntryRole(item, ext),
      order,
      probability,
      raw: deepClone(item),
    };
  });
}

export function createBlankWorldEntry(uid = 0): XingZhuanWorldEntry {
  return {
    id: makeUid(),
    uid,
    comment: '',
    content: '',
    enabled: true,
    mode: 'keyword',
    keys: [],
    secondaryKeys: [],
    selectiveLogic: 0,
    position: 'before_char',
    depth: 4,
    role: 'system',
    order: 100,
    probability: 100,
  };
}

export function normalizeRegexRules(rawList: unknown): XingZhuanRegexRule[] {
  if (!Array.isArray(rawList)) return [];
  return rawList.filter(isPlainObj).map((r, idx) => {
    const isHelper = 'script_name' in r || 'find_regex' in r || ('enabled' in r && !('disabled' in r));
    const id = String(r.id ?? `rx_${idx}`);
    const scriptName = String(r.scriptName ?? r.script_name ?? `正则 #${idx + 1}`);
    const findRegex = String(r.findRegex ?? r.find_regex ?? '');
    const replaceString = String(r.replaceString ?? r.replace_string ?? '');
    const disabled = isHelper ? !r.enabled : Boolean(r.disabled);
    const placement = Array.isArray(r.placement)
      ? r.placement.map((n) => Number(n)).filter((n) => Number.isFinite(n))
      : [2];
    const trimStrings = Array.isArray(r.trimStrings) ? r.trimStrings.map((s) => String(s ?? '')) : [];
    const markdownOnly = isPlainObj(r.destination) ? Boolean(r.destination.display) : Boolean(r.markdownOnly);
    const promptOnly = isPlainObj(r.destination) ? Boolean(r.destination.prompt) : Boolean(r.promptOnly);

    return {
      id,
      scriptName,
      findRegex,
      replaceString,
      trimStrings,
      placement: placement.length ? placement : [2],
      disabled,
      markdownOnly,
      promptOnly,
      runOnEdit: r.runOnEdit !== undefined ? Boolean(r.runOnEdit) : true,
      substituteRegex: Number.isFinite(Number(r.substituteRegex)) ? Number(r.substituteRegex) : 0,
      minDepth: r.minDepth === null || r.minDepth === undefined ? null : Number(r.minDepth),
      maxDepth: r.maxDepth === null || r.maxDepth === undefined ? null : Number(r.maxDepth),
      raw: deepClone(r),
    };
  });
}

export function createBlankRegexRule(): XingZhuanRegexRule {
  return {
    id: makeUid(),
    scriptName: '新建正则',
    findRegex: '',
    replaceString: '',
    trimStrings: [],
    placement: [2],
    disabled: false,
    markdownOnly: true,
    promptOnly: false,
    runOnEdit: true,
    substituteRegex: 0,
    minDepth: null,
    maxDepth: null,
  };
}

export function regexRuleToNativePayload(rule: XingZhuanRegexRule): Obj {
  const base = rule.raw ? deepClone(rule.raw) : {};
  delete base.script_name;
  delete base.find_regex;
  delete base.replace_string;
  delete base.enabled;
  delete base.scope;
  return {
    ...base,
    id: rule.id,
    scriptName: rule.scriptName,
    findRegex: rule.findRegex,
    replaceString: rule.replaceString,
    trimStrings: [...rule.trimStrings],
    placement: [...rule.placement],
    disabled: rule.disabled,
    markdownOnly: rule.markdownOnly,
    promptOnly: rule.promptOnly,
    runOnEdit: rule.runOnEdit,
    substituteRegex: rule.substituteRegex,
    minDepth: rule.minDepth,
    maxDepth: rule.maxDepth,
  };
}

// ------------------------------------------------ 人物生境五维编译与解析 ---

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function compileHabitatBlock(habitat: HabitatGuideState, fallbackName = '角色'): string {
  const prefix = (habitat.characterName || fallbackName || '角色').trim();
  const blocks: string[] = [];
  for (const dim of HABITAT_DIMENSION_META) {
    const body = String(habitat[dim.key] ?? '').trim();
    if (!body) continue;
    const tagName = `${prefix}_${dim.tag}`;
    blocks.push(`<${tagName}>\n${body}\n</${tagName}>`);
  }
  return blocks.join('\n\n');
}

export function parseHabitatFromText(text: string, fallbackName = ''): Partial<HabitatGuideState> | null {
  if (!text) return null;
  const found: Partial<HabitatGuideState> = {};
  let matchedAny = false;
  for (const dim of HABITAT_DIMENSION_META) {
    const re = new RegExp(`<([^<>\\s]+?)_${escapeRegExp(dim.tag)}>\\s*([\\s\\S]*?)\\s*<\\/\\1_${escapeRegExp(dim.tag)}>`);
    const m = text.match(re);
    if (m) {
      matchedAny = true;
      if (!found.characterName && m[1]) found.characterName = m[1];
      found[dim.key] = m[2].trim();
    }
  }
  if (!matchedAny) return null;
  if (!found.characterName && fallbackName) found.characterName = fallbackName;
  return found;
}

const HABITAT_MARKER_START = '<!-- xz:habitat:start -->';
const HABITAT_MARKER_END = '<!-- xz:habitat:end -->';

function upsertManagedHabitatInDescription(description: string, compiled: string, charName: string): string {
  const cleanCompiled = compiled.trim();
  // 1. 已有明确边界标记时原位替换
  if (description.includes(HABITAT_MARKER_START) && description.includes(HABITAT_MARKER_END)) {
    const startIdx = description.indexOf(HABITAT_MARKER_START);
    const endIdx = description.indexOf(HABITAT_MARKER_END) + HABITAT_MARKER_END.length;
    const before = description.slice(0, startIdx).trimEnd();
    const after = description.slice(endIdx).trimStart();
    if (!cleanCompiled) {
      return [before, after].filter(Boolean).join('\n\n');
    }
    return [before, cleanCompiled, after].filter(Boolean).join('\n\n');
  }

  // 2. 剥离已有的 `<角色名_基础坐标>` 等同名标签块后再写入，防止重复叠加
  let stripped = description;
  for (const dim of HABITAT_DIMENSION_META) {
    const prefixPat = charName ? escapeRegExp(charName) : '[^<>\\s]+?';
    const re = new RegExp(`\\n*<${prefixPat}_${escapeRegExp(dim.tag)}>[\\s\\S]*?<\\/${prefixPat}_${escapeRegExp(dim.tag)}>\\n*`, 'g');
    stripped = stripped.replace(re, '\n\n');
  }
  stripped = stripped.replace(/\n{3,}/g, '\n\n').trim();
  if (!cleanCompiled) return stripped;
  return [stripped, cleanCompiled].filter(Boolean).join('\n\n');
}

/**
 * 将「人物生境五维引导面板」的内容写入作者选定的唯一落点（`description` 或 `worldbook` 常驻条目）。
 */
export function applyHabitatToDraft(draft: XingZhuanDraft): XingZhuanDraft {
  const charName = (draft.habitat.characterName || draft.meta.name || '角色').trim();
  const compiled = compileHabitatBlock({ ...draft.habitat, characterName: charName }, charName);
  const entryTitle = `[人物] ${charName}`;

  if (draft.habitat.target === 'description') {
    const nextDesc = upsertManagedHabitatInDescription(draft.character.description, compiled, charName);
    // 若先前选过 worldbook 落点产生过同名生境条目，切回 description 时不双写
    const filteredEntries = draft.worldbook.entries.filter(
      (e) => !(e.comment === entryTitle && parseHabitatFromText(e.content, charName)),
    );
    return {
      ...draft,
      character: { ...draft.character, description: nextDesc },
      worldbook: { ...draft.worldbook, entries: filteredEntries },
    };
  }

  // target === 'worldbook'
  const cleanedDesc = upsertManagedHabitatInDescription(draft.character.description, '', charName);
  const entries = [...draft.worldbook.entries];
  const idx = entries.findIndex((e) => e.comment === entryTitle);
  if (!compiled) {
    if (idx >= 0) entries.splice(idx, 1);
  } else if (idx >= 0) {
    entries[idx] = {
      ...entries[idx],
      content: compiled,
      enabled: true,
      mode: 'always',
      position: 'after_char',
    };
  } else {
    const nextUid = entries.reduce((max, e) => Math.max(max, e.uid), -1) + 1;
    entries.unshift({
      ...createBlankWorldEntry(nextUid),
      comment: entryTitle,
      content: compiled,
      enabled: true,
      mode: 'always',
      position: 'after_char',
      order: 10,
    });
  }

  return {
    ...draft,
    character: { ...draft.character, description: cleanedDesc },
    worldbook: { ...draft.worldbook, entries },
  };
}

// ------------------------------------------------ 创作规则编译与剥离 ---

function ruleEntryTitle(rule: Pick<XingZhuanRuleModule, 'label'>): string {
  return `[规则] ${rule.label}`;
}

function stripManagedRuleBlocksFromSystemPrompt(sysPrompt: string, rules: readonly XingZhuanRuleModule[]): string {
  let out = String(sysPrompt ?? '');
  for (const r of rules) {
    const header = `[创作规则·${escapeRegExp(r.label)}]`;
    const re = new RegExp(`\\n*${header}\\n[\\s\\S]*?(?=\\n\\[创作规则·|$)`, 'g');
    out = out.replace(re, '');
  }
  return out.replace(/\n{3,}/g, '\n\n').trim();
}

function compileEffectiveSystemPrompt(baseSysPrompt: string, rules: readonly XingZhuanRuleModule[]): string {
  const cleanBase = stripManagedRuleBlocksFromSystemPrompt(baseSysPrompt, rules);
  const activeBlocks = rules
    .filter((r) => r.enabled && r.target === 'system_prompt' && r.content.trim())
    .sort((a, b) => a.order - b.order)
    .map((r) => `[创作规则·${r.label}]\n${r.content.trim()}`);
  return [cleanBase, ...activeBlocks].filter(Boolean).join('\n\n');
}

export function compileEffectiveWorldEntries(
  entries: readonly XingZhuanWorldEntry[],
  rules: readonly XingZhuanRuleModule[],
): XingZhuanWorldEntry[] {
  const managedTitles = new Set(rules.map((r) => ruleEntryTitle(r)));
  const baseEntries = entries.filter((e) => !managedTitles.has(e.comment.trim()));
  let maxUid = baseEntries.reduce((m, e) => Math.max(m, e.uid), -1);

  const ruleEntries: XingZhuanWorldEntry[] = rules
    .filter((r) => r.enabled && r.target === 'worldbook' && r.content.trim())
    .sort((a, b) => a.order - b.order)
    .map((r) => {
      const prev = entries.find((e) => e.comment.trim() === ruleEntryTitle(r));
      const uid = prev ? prev.uid : ++maxUid;
      return {
        ...(prev ?? createBlankWorldEntry(uid)),
        uid,
        comment: ruleEntryTitle(r),
        content: r.content.trim(),
        enabled: true,
        mode: 'always' as const,
        position: 'after_char' as const,
        order: r.order,
      };
    });

  return [...baseEntries, ...ruleEntries];
}

// ------------------------------------------------ 字段指纹与三方冲突检测 ---

function fnv1aHash(str: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `${str.length}:${(h >>> 0).toString(16).padStart(8, '0')}`;
}

function serializeWorldEntriesCanonical(entries: readonly XingZhuanWorldEntry[]): string {
  return JSON.stringify(
    entries.map((e) => ({
      uid: e.uid,
      comment: e.comment,
      content: e.content,
      enabled: e.enabled,
      mode: e.mode,
      keys: e.keys,
      secondaryKeys: e.secondaryKeys,
      selectiveLogic: e.selectiveLogic,
      position: e.position,
      depth: e.depth,
      role: e.role,
      order: e.order,
      probability: e.probability,
    })),
  );
}

function serializeRegexCanonical(rules: readonly XingZhuanRegexRule[]): string {
  return JSON.stringify(
    rules.map((r) => ({
      id: r.id,
      scriptName: r.scriptName,
      findRegex: r.findRegex,
      replaceString: r.replaceString,
      trimStrings: r.trimStrings,
      placement: r.placement,
      disabled: r.disabled,
      markdownOnly: r.markdownOnly,
      promptOnly: r.promptOnly,
      runOnEdit: r.runOnEdit,
      substituteRegex: r.substituteRegex,
      minDepth: r.minDepth,
      maxDepth: r.maxDepth,
    })),
  );
}

export function computeDraftFingerprints(draft: Pick<
  XingZhuanDraft,
  'meta' | 'character' | 'worldbook' | 'rules' | 'greetings' | 'regexScripts'
>): CardFieldFingerprints {
  const effectiveSys = compileEffectiveSystemPrompt(draft.character.system_prompt, draft.rules);
  const effectiveWorld = compileEffectiveWorldEntries(draft.worldbook.entries, draft.rules);
  return {
    name: fnv1aHash(draft.meta.name),
    creator: fnv1aHash(draft.meta.creator),
    creator_notes: fnv1aHash(draft.meta.creator_notes),
    tags: fnv1aHash(JSON.stringify(draft.meta.tags)),
    character_version: fnv1aHash(draft.meta.character_version),
    description: fnv1aHash(draft.character.description),
    personality: fnv1aHash(draft.character.personality),
    scenario: fnv1aHash(draft.character.scenario),
    mes_example: fnv1aHash(draft.character.mes_example),
    system_prompt: fnv1aHash(effectiveSys),
    post_history_instructions: fnv1aHash(draft.character.post_history_instructions),
    first_mes: fnv1aHash(draft.greetings.firstMes),
    alternate_greetings: fnv1aHash(JSON.stringify(draft.greetings.alternateGreetings)),
    worldbook: fnv1aHash(`${draft.worldbook.bookName}|${serializeWorldEntriesCanonical(effectiveWorld)}`),
    regex_scripts: fnv1aHash(serializeRegexCanonical(draft.regexScripts)),
  };
}

export interface FieldConflictItem {
  field: TrackedCardFieldKey;
  label: string;
  localSummary: string;
  remoteSummary: string;
}

export interface ThreeWayDiffReport {
  localChangedFields: TrackedCardFieldKey[];
  remoteOnlyChangedFields: TrackedCardFieldKey[];
  conflicts: FieldConflictItem[];
}

function summarizeFieldPreview(draft: XingZhuanDraft, field: TrackedCardFieldKey): string {
  switch (field) {
    case 'name':
      return draft.meta.name || '(空)';
    case 'creator':
      return draft.meta.creator || '(空)';
    case 'creator_notes':
      return draft.meta.creator_notes.slice(0, 80) || '(空)';
    case 'tags':
      return draft.meta.tags.join(', ') || '(无标签)';
    case 'character_version':
      return draft.meta.character_version || '(空)';
    case 'description':
      return `${draft.character.description.length} 字 · ${draft.character.description.slice(0, 60)}`;
    case 'personality':
      return draft.character.personality.slice(0, 80) || '(空)';
    case 'scenario':
      return draft.character.scenario.slice(0, 80) || '(空)';
    case 'mes_example':
      return `${draft.character.mes_example.length} 字`;
    case 'system_prompt':
      return compileEffectiveSystemPrompt(draft.character.system_prompt, draft.rules).slice(0, 80) || '(空)';
    case 'post_history_instructions':
      return draft.character.post_history_instructions.slice(0, 80) || '(空)';
    case 'first_mes':
      return `${draft.greetings.firstMes.length} 字 · ${draft.greetings.firstMes.slice(0, 60)}`;
    case 'alternate_greetings':
      return `共 ${draft.greetings.alternateGreetings.length} 条备选开场白`;
    case 'worldbook':
      return `共 ${compileEffectiveWorldEntries(draft.worldbook.entries, draft.rules).length} 条世界书条目`;
    case 'regex_scripts':
      return `共 ${draft.regexScripts.length} 条本卡正则`;
  }
}

/**
 * 写回酒馆前的三方比对：
 * - baseline：在星撰中打开该卡时的指纹；
 * - localDraft：当前星撰草稿；
 * - remoteDraft：写回瞬间从酒馆重新拉取的最新卡状态。
 */
export function detectThreeWayConflicts(
  baseline: CardFieldFingerprints,
  localDraft: XingZhuanDraft,
  remoteDraft: XingZhuanDraft,
): ThreeWayDiffReport {
  const localFp = computeDraftFingerprints(localDraft);
  const remoteFp = computeDraftFingerprints(remoteDraft);

  const localChangedFields: TrackedCardFieldKey[] = [];
  const remoteOnlyChangedFields: TrackedCardFieldKey[] = [];
  const conflicts: FieldConflictItem[] = [];

  for (const key of Object.keys(TRACKED_FIELD_LABELS) as TrackedCardFieldKey[]) {
    const baseVal = baseline[key];
    const locVal = localFp[key];
    const remVal = remoteFp[key];

    const localChanged = locVal !== baseVal;
    const remoteChanged = remVal !== baseVal;

    if (localChanged) {
      localChangedFields.push(key);
      if (remoteChanged && locVal !== remVal) {
        conflicts.push({
          field: key,
          label: TRACKED_FIELD_LABELS[key],
          localSummary: summarizeFieldPreview(localDraft, key),
          remoteSummary: summarizeFieldPreview(remoteDraft, key),
        });
      }
    } else if (remoteChanged) {
      remoteOnlyChangedFields.push(key);
    }
  }

  return { localChangedFields, remoteOnlyChangedFields, conflicts };
}

// ------------------------------------------------ 新建与导入归一化 ---

export function createBlankCardDraft(name = '未命名角色', nowIso = new Date().toISOString()): XingZhuanDraft {
  const draftId = makeUid();
  const base = {
    meta: {
      name,
      creator: '',
      creator_notes: '',
      tags: [],
      character_version: '1.0',
    },
    character: {
      description: '',
      personality: '',
      scenario: '',
      mes_example: '',
      system_prompt: '',
      post_history_instructions: '',
    },
    habitat: createEmptyHabitat(name),
    worldbook: {
      bookName: name ? `${name}的世界书` : '',
      boundWorldName: '',
      entries: [],
    },
    rules: createDefaultRules(),
    greetings: {
      firstMes: '',
      alternateGreetings: [],
    },
    regexScripts: [],
  };
  const fp = computeDraftFingerprints(base);
  return {
    draftId,
    sourceAvatar: '',
    sourceKind: 'blank',
    createdAt: nowIso,
    updatedAt: nowIso,
    coverBlobKey: `xz_cover:${draftId}`,
    coverChanged: false,
    ...base,
    baselineFingerprints: fp,
    importSelfFingerprints: fp,
  };
}

/**
 * 将任意 CCv2 / CCv3 JSON 或酒馆内存角色对象无损归一化为星撰草稿。
 */
export function normalizeCardToDraft(
  rawCard: unknown,
  opts: {
    draftId?: string;
    sourceAvatar?: string;
    sourceKind?: 'tavern' | 'file';
    externalWorldInfo?: { name: string; data: unknown };
    nowIso?: string;
  } = {},
): XingZhuanDraft {
  const nowIso = opts.nowIso ?? new Date().toISOString();
  const root = isPlainObj(rawCard) ? deepClone(rawCard) : {};
  const d = isPlainObj(root.data) ? root.data : {};
  const ext = isPlainObj(d.extensions) ? d.extensions : isPlainObj(root.extensions) ? root.extensions : {};

  const name = String(d.name ?? root.name ?? '未命名角色');
  const creator = String(d.creator ?? root.creator ?? '');
  const creator_notes = String(d.creator_notes ?? root.creator_notes ?? root.creatorcomment ?? '');
  const tags = Array.isArray(d.tags)
    ? d.tags.map((t) => String(t ?? '')).filter(Boolean)
    : Array.isArray(root.tags)
      ? root.tags.map((t) => String(t ?? '')).filter(Boolean)
      : [];
  const character_version = String(d.character_version ?? root.character_version ?? '');

  const description = String(d.description ?? root.description ?? '');
  const personality = String(d.personality ?? root.personality ?? '');
  const scenario = String(d.scenario ?? root.scenario ?? '');
  const mes_example = String(d.mes_example ?? root.mes_example ?? '');
  const rawSystemPrompt = String(d.system_prompt ?? root.system_prompt ?? '');
  const post_history_instructions = String(
    d.post_history_instructions ?? root.post_history_instructions ?? '',
  );

  const firstMes = String(d.first_mes ?? root.first_mes ?? '');
  const rawAlts = d.alternate_greetings ?? root.alternate_greetings;
  const alternateGreetings = Array.isArray(rawAlts) ? rawAlts.map((x) => String(x ?? '')) : [];

  const rawBook = isPlainObj(d.character_book)
    ? d.character_book
    : isPlainObj(root.character_book)
      ? root.character_book
      : undefined;
  const boundWorldName = String(ext.world ?? '').trim();

  let entries: XingZhuanWorldEntry[] = [];
  let bookName = String(rawBook?.name ?? boundWorldName ?? '');

  if (opts.externalWorldInfo && isPlainObj(opts.externalWorldInfo.data)) {
    bookName = opts.externalWorldInfo.name || bookName;
    entries = normalizeWorldEntries((opts.externalWorldInfo.data as Obj).entries);
  } else if (rawBook) {
    entries = normalizeWorldEntries(rawBook.entries);
  }

  // 自动识别已有的 `[规则] xxx` 条目或 `[创作规则·xxx]` 段落以同步开关（仅匹配内置 5 类规则标题，绝不误吞普通世界书条目）
  const rules = createDefaultRules();
  const remainingEntries: XingZhuanWorldEntry[] = [];
  for (const entry of entries) {
    const matchedRule = rules.find((r) => entry.comment.trim() === ruleEntryTitle(r));
    if (matchedRule && entry.mode === 'always') {
      matchedRule.enabled = entry.enabled;
      matchedRule.content = entry.content;
      matchedRule.target = 'worldbook';
      matchedRule.order = entry.order;
    } else {
      remainingEntries.push(entry);
    }
  }

  let cleanSystemPrompt = rawSystemPrompt;
  for (const r of rules) {
    const header = `[创作规则·${escapeRegExp(r.label)}]`;
    const re = new RegExp(`${header}\\n([\\s\\S]*?)(?=\\n\\[创作规则·|$)`);
    const m = cleanSystemPrompt.match(re);
    if (m) {
      r.enabled = true;
      r.target = 'system_prompt';
      r.content = m[1].trim();
    }
  }
  cleanSystemPrompt = stripManagedRuleBlocksFromSystemPrompt(cleanSystemPrompt, rules);

  const parsedHabitat = parseHabitatFromText(description, name);
  const habitat: HabitatGuideState = {
    ...createEmptyHabitat(name),
    ...(parsedHabitat ?? {}),
  };

  const regexScripts = normalizeRegexRules(ext.regex_scripts);
  const draftId = opts.draftId ?? makeUid();

  const coreParts = {
    meta: { name, creator, creator_notes, tags, character_version },
    character: {
      description,
      personality,
      scenario,
      mes_example,
      system_prompt: cleanSystemPrompt,
      post_history_instructions,
    },
    habitat,
    worldbook: {
      bookName,
      boundWorldName,
      entries: remainingEntries,
      ...(rawBook ? { rawBook: deepClone(rawBook) } : {}),
    },
    rules,
    greetings: { firstMes, alternateGreetings },
    regexScripts,
  };

  const packed = ext.xz_mvu_v1;
  const workbench = isPlainObj(packed) && typeof packed.schema === 'string' && typeof packed.initial === 'string'
    && typeof packed.rules === 'string' && typeof packed.status === 'string' ? {
      mvu:{schema:packed.schema,initial:packed.initial,rules:packed.rules,patch:''},
      frontend:{status:packed.status,message:'',text:''},
    } : {};
  const fp = computeDraftFingerprints(coreParts);

  return {
    draftId,
    sourceAvatar: opts.sourceAvatar ?? '',
    sourceKind: opts.sourceKind ?? 'file',
    createdAt: nowIso,
    updatedAt: nowIso,
    coverBlobKey: `xz_cover:${draftId}`,
    coverChanged: false,
    ...coreParts,
    ...workbench,
    pocket: readPocket(ext[pocketMarker]),
    baselineFingerprints: fp,
    importSelfFingerprints: fp,
    rawOriginal: root,
  };
}

// ------------------------------------------------ 世界书双向序列化与无损导出投影 ---

export function worldEntryToCharacterBookEntry(entry: XingZhuanWorldEntry): Obj {
  const base = entry.raw ? deepClone(entry.raw) : {};
  const baseExt = isPlainObj(base.extensions) ? deepClone(base.extensions) : {};

  const optionalExt: Obj = {};
  if (baseExt.sticky !== undefined || base.sticky !== undefined) {
    optionalExt.sticky = baseExt.sticky ?? base.sticky ?? null;
  }
  if (baseExt.cooldown !== undefined || base.cooldown !== undefined) {
    optionalExt.cooldown = baseExt.cooldown ?? base.cooldown ?? null;
  }
  if (baseExt.delay !== undefined || base.delay !== undefined) {
    optionalExt.delay = baseExt.delay ?? base.delay ?? null;
  }
  if (baseExt.scan_depth !== undefined || base.scanDepth !== undefined) {
    optionalExt.scan_depth = baseExt.scan_depth ?? base.scanDepth ?? null;
  }
  if (baseExt.case_sensitive !== undefined || base.caseSensitive !== undefined) {
    optionalExt.case_sensitive = baseExt.case_sensitive ?? base.caseSensitive ?? null;
  }
  if (baseExt.match_whole_words !== undefined || base.matchWholeWords !== undefined) {
    optionalExt.match_whole_words = baseExt.match_whole_words ?? base.matchWholeWords ?? null;
  }
  if (baseExt.use_group_scoring !== undefined || base.useGroupScoring !== undefined) {
    optionalExt.use_group_scoring = baseExt.use_group_scoring ?? base.useGroupScoring ?? null;
  }
  if (baseExt.group !== undefined || base.group !== undefined) {
    optionalExt.group = String(baseExt.group ?? base.group ?? '');
  }
  if (baseExt.group_override !== undefined || base.groupOverride !== undefined) {
    optionalExt.group_override = Boolean(baseExt.group_override ?? base.groupOverride ?? false);
  }
  if (baseExt.group_weight !== undefined || base.groupWeight !== undefined) {
    const gw = Number(baseExt.group_weight ?? base.groupWeight);
    optionalExt.group_weight = Number.isFinite(gw) ? gw : 100;
  }
  if (baseExt.automation_id !== undefined || base.automationId !== undefined) {
    optionalExt.automation_id = String(baseExt.automation_id ?? base.automationId ?? '');
  }
  if (baseExt.vectorized !== undefined || base.vectorized !== undefined) {
    optionalExt.vectorized = Boolean(baseExt.vectorized ?? base.vectorized ?? false);
  }
  if (baseExt.display_index !== undefined || base.displayIndex !== undefined) {
    optionalExt.display_index = Number(baseExt.display_index ?? base.displayIndex ?? 0);
  }

  const nextExtensions: Obj = {
    ...baseExt,
    ...optionalExt,
    position: POS_KEY_TO_NUM[entry.position] ?? 0,
    depth: entry.depth,
    role: ROLE_KEY_TO_NUM[entry.role] ?? 0,
    selectiveLogic: entry.selectiveLogic,
    probability: entry.probability,
    useProbability: entry.probability < 100 || Boolean(baseExt.useProbability ?? base.useProbability ?? true),
    exclude_recursion: Boolean(baseExt.exclude_recursion ?? base.excludeRecursion ?? false),
    prevent_recursion: Boolean(baseExt.prevent_recursion ?? base.preventRecursion ?? false),
    delay_until_recursion: baseExt.delay_until_recursion ?? base.delayUntilRecursion ?? false,
  };

  delete base._xz_id;
  delete base.uid;
  delete base.disable;
  delete base.key;
  delete base.keysecondary;
  delete base.keySecondary;
  delete base.order;
  delete base.addMemo;
  delete base.displayIndex;
  delete base.excludeRecursion;
  delete base.preventRecursion;
  delete base.delayUntilRecursion;
  delete base.useProbability;
  delete base.selectiveLogic;
  delete base.probability;
  delete base.depth;
  delete base.role;
  delete base.sticky;
  delete base.cooldown;
  delete base.delay;
  delete base.scanDepth;
  delete base.caseSensitive;
  delete base.matchWholeWords;
  delete base.useGroupScoring;
  delete base.group;
  delete base.groupOverride;
  delete base.groupWeight;
  delete base.automationId;
  delete base.vectorized;

  const ccv3Pos = entry.position === 'after_char' ? 'after_char' : 'before_char';

  return {
    ...base,
    id: entry.uid,
    keys: [...entry.keys],
    secondary_keys: [...entry.secondaryKeys],
    comment: entry.comment,
    content: entry.content,
    constant: entry.mode === 'always',
    selective: entry.secondaryKeys.length > 0 || Boolean(base.selective ?? true),
    insertion_order: entry.order,
    enabled: entry.enabled,
    position: ccv3Pos,
    use_regex: Boolean(base.use_regex ?? false),
    extensions: nextExtensions,
  };
}

/**
 * 转换为酒馆原生独立世界书 `world_info` JSON 结构（写回 `saveWorldInfo` 时字段 100% 对齐酒馆原生面板）。
 */
export function draftWorldbookToStWorldInfo(
  draft: Pick<XingZhuanDraft, 'worldbook' | 'rules'>,
  existingWorldData?: unknown,
): Obj {
  const baseBook = isPlainObj(existingWorldData) ? deepClone(existingWorldData) : {};
  const effective = compileEffectiveWorldEntries(draft.worldbook.entries, draft.rules);
  const entriesObj: Record<string, Obj> = {};

  effective.forEach((entry, index) => {
    const raw = entry.raw ? deepClone(entry.raw) : {};
    const rawExt = isPlainObj(raw.extensions) ? raw.extensions : {};
    delete raw.keys;
    delete raw.secondary_keys;
    delete raw.insertion_order;
    delete raw.enabled;
    delete raw.id;

    const rawDelayUntil =
      raw.delayUntilRecursion ?? rawExt.delay_until_recursion ?? rawExt.delayUntilRecursion ?? false;
    const rawGroupWeight = Number(raw.groupWeight ?? rawExt.group_weight ?? rawExt.groupWeight);

    const uid = Number.isFinite(entry.uid) ? entry.uid : index;
    entriesObj[String(uid)] = {
      uid,
      key: [...entry.keys],
      keysecondary: [...entry.secondaryKeys],
      comment: entry.comment,
      content: entry.content,
      constant: entry.mode === 'always',
      vectorized: Boolean(raw.vectorized ?? rawExt.vectorized ?? false),
      selective: entry.secondaryKeys.length > 0 || Boolean(raw.selective ?? true),
      selectiveLogic: entry.selectiveLogic,
      addMemo:
        raw.addMemo !== undefined
          ? Boolean(raw.addMemo)
          : rawExt.addMemo !== undefined
            ? Boolean(rawExt.addMemo)
            : true,
      order: entry.order,
      position: POS_KEY_TO_NUM[entry.position] ?? 0,
      disable: !entry.enabled,
      excludeRecursion: Boolean(raw.excludeRecursion ?? rawExt.exclude_recursion ?? rawExt.excludeRecursion ?? false),
      preventRecursion: Boolean(raw.preventRecursion ?? rawExt.prevent_recursion ?? rawExt.preventRecursion ?? false),
      delayUntilRecursion: typeof rawDelayUntil === 'number' ? rawDelayUntil : Boolean(rawDelayUntil),
      probability: entry.probability,
      useProbability: entry.probability < 100 || Boolean(raw.useProbability ?? rawExt.useProbability ?? true),
      depth: entry.depth,
      group: String(raw.group ?? rawExt.group ?? ''),
      groupOverride: Boolean(raw.groupOverride ?? rawExt.group_override ?? rawExt.groupOverride ?? false),
      groupWeight: Number.isFinite(rawGroupWeight) ? rawGroupWeight : 100,
      scanDepth: raw.scanDepth ?? rawExt.scan_depth ?? rawExt.scanDepth ?? null,
      caseSensitive: raw.caseSensitive ?? rawExt.case_sensitive ?? rawExt.caseSensitive ?? null,
      matchWholeWords: raw.matchWholeWords ?? rawExt.match_whole_words ?? rawExt.matchWholeWords ?? null,
      useGroupScoring: raw.useGroupScoring ?? rawExt.use_group_scoring ?? rawExt.useGroupScoring ?? null,
      automationId: String(raw.automationId ?? rawExt.automation_id ?? rawExt.automationId ?? ''),
      role: ROLE_KEY_TO_NUM[entry.role] ?? 0,
      sticky: Number(raw.sticky ?? rawExt.sticky ?? 0),
      cooldown: Number(raw.cooldown ?? rawExt.cooldown ?? 0),
      delay: Number(raw.delay ?? rawExt.delay ?? 0),
      displayIndex: index,
    };
  });

  return {
    ...baseBook,
    entries: entriesObj,
  };
}

/**
 * 将星撰草稿无损投影为角色卡 JSON：
 * - 若导入后未修改任何字段，100% 保持原文件所有字段、类型与未知扩展键完全一致；
 * - 对修改过的模块，仅原位更新对应字段，所有未知顶层键、`data.*`、`data.extensions.*`、`character_book.*` 均完整保留。
 */
export function projectDraftToCardJson(
  draft: XingZhuanDraft,
  opts: {
    forceCcv3?: boolean;
    touchTimestamp?: boolean;
  } = {},
): Record<string, unknown> {
  const currentFp = computeDraftFingerprints(draft);
  const importedFp = draft.importSelfFingerprints;
  const hasOriginal = isPlainObj(draft.rawOriginal) && Object.keys(draft.rawOriginal).length > 0;

  const allUnchanged =
    hasOriginal &&
    (Object.keys(TRACKED_FIELD_LABELS) as TrackedCardFieldKey[]).every(
      (k) => currentFp[k] === importedFp[k],
    );

  if (allUnchanged && !opts.forceCcv3 && !opts.touchTimestamp) {
    return deepClone(draft.rawOriginal!);
  }

  const out: Obj = hasOriginal ? deepClone(draft.rawOriginal!) : {};
  const hadDataWrapper = isPlainObj(out.data) || !hasOriginal || opts.forceCcv3;
  const data: Obj = isPlainObj(out.data) ? out.data : {};

  if (!hasOriginal || opts.forceCcv3) {
    out.spec = 'chara_card_v3';
    out.spec_version = '3.0';
  }

  const effectiveSystemPrompt = compileEffectiveSystemPrompt(draft.character.system_prompt, draft.rules);
  const effectiveWorldEntries = compileEffectiveWorldEntries(draft.worldbook.entries, draft.rules);

  const setScalar = (dataKey: string, val: unknown, legacyRootKeys: string[] = [dataKey]) => {
    if (hadDataWrapper) {
      data[dataKey] = val;
    }
    for (const rk of legacyRootKeys) {
      if (!hadDataWrapper || rk in out || !hasOriginal) {
        if (rk === dataKey || rk in out) {
          out[rk] = val;
        }
      }
    }
  };

  if (!hasOriginal || currentFp.name !== importedFp.name || opts.forceCcv3) {
    setScalar('name', draft.meta.name);
  }
  if (!hasOriginal || currentFp.creator !== importedFp.creator || opts.forceCcv3) {
    setScalar('creator', draft.meta.creator);
  }
  if (!hasOriginal || currentFp.creator_notes !== importedFp.creator_notes || opts.forceCcv3) {
    setScalar('creator_notes', draft.meta.creator_notes, ['creator_notes', 'creatorcomment']);
  }
  if (!hasOriginal || currentFp.tags !== importedFp.tags || opts.forceCcv3) {
    setScalar('tags', [...draft.meta.tags]);
  }
  if (!hasOriginal || currentFp.character_version !== importedFp.character_version || opts.forceCcv3) {
    setScalar('character_version', draft.meta.character_version);
  }

  if (!hasOriginal || currentFp.description !== importedFp.description || opts.forceCcv3) {
    setScalar('description', draft.character.description);
  }
  if (!hasOriginal || currentFp.personality !== importedFp.personality || opts.forceCcv3) {
    setScalar('personality', draft.character.personality);
  }
  if (!hasOriginal || currentFp.scenario !== importedFp.scenario || opts.forceCcv3) {
    setScalar('scenario', draft.character.scenario);
  }
  if (!hasOriginal || currentFp.mes_example !== importedFp.mes_example || opts.forceCcv3) {
    setScalar('mes_example', draft.character.mes_example);
  }
  if (!hasOriginal || currentFp.system_prompt !== importedFp.system_prompt || opts.forceCcv3) {
    setScalar('system_prompt', effectiveSystemPrompt);
  }
  if (
    !hasOriginal ||
    currentFp.post_history_instructions !== importedFp.post_history_instructions ||
    opts.forceCcv3
  ) {
    setScalar('post_history_instructions', draft.character.post_history_instructions);
  }

  if (!hasOriginal || currentFp.first_mes !== importedFp.first_mes || opts.forceCcv3) {
    setScalar('first_mes', draft.greetings.firstMes);
  }
  if (!hasOriginal || currentFp.alternate_greetings !== importedFp.alternate_greetings || opts.forceCcv3) {
    setScalar('alternate_greetings', [...draft.greetings.alternateGreetings]);
  }

  // 世界书：若发生修改，或原本绑定外部书而现需打包导出自包含单卡
  if (!hasOriginal || currentFp.worldbook !== importedFp.worldbook) {
    if (effectiveWorldEntries.length > 0 || draft.worldbook.rawBook || draft.worldbook.bookName) {
      const bookBase: Obj = draft.worldbook.rawBook ? deepClone(draft.worldbook.rawBook) : {};
      bookBase.name = draft.worldbook.bookName || `${draft.meta.name}的世界书`;
      bookBase.entries = effectiveWorldEntries.map(worldEntryToCharacterBookEntry);
      if (hadDataWrapper) data.character_book = bookBase;
      else out.character_book = bookBase;
    } else if (hadDataWrapper) {
      data.character_book = undefined;
      delete data.character_book;
    }
  } else if (
    effectiveWorldEntries.length > 0 &&
    hadDataWrapper &&
    !data.character_book
  ) {
    // 原卡仅通过外部世界书加载（character_book 为空），导出时自动打包进 character_book 保证单文件自包含
    data.character_book = {
      name: draft.worldbook.bookName || `${draft.meta.name}的世界书`,
      entries: effectiveWorldEntries.map(worldEntryToCharacterBookEntry),
    };
  }

  // 正则：仅在改动过或新建时写入 extensions.regex_scripts，严禁覆盖 extensions 下其他兄弟字段
  const extObj: Obj = isPlainObj(data.extensions)
    ? data.extensions
    : isPlainObj(out.extensions)
      ? out.extensions
      : {};
  if (!hasOriginal || currentFp.regex_scripts !== importedFp.regex_scripts) {
    if (draft.regexScripts.length > 0 || Array.isArray(extObj.regex_scripts)) {
      extObj.regex_scripts = draft.regexScripts.map(regexRuleToNativePayload);
    }
  }
  if (draft.worldbook.boundWorldName && !('world' in extObj)) {
    extObj.world = draft.worldbook.boundWorldName;
  }
  if (Object.keys(extObj).length > 0 || !hasOriginal) {
    if (hadDataWrapper) data.extensions = extObj;
    else out.extensions = extObj;
  }

  if (opts.touchTimestamp) {
    const nowSec = Math.floor(Date.now() / 1000);
    if (hadDataWrapper) {
      if (!data.creation_date) data.creation_date = nowSec;
      data.modification_date = nowSec;
    }
  }

  if (hadDataWrapper) {
    out.data = data;
  }

  return out;
}

// ------------------------------------------------ 本卡正则解析与离线试跑 ---

export function parseStRegexString(rawPattern: string): { regex: RegExp | null; error?: string } {
  const trimmed = String(rawPattern ?? '').trim();
  if (!trimmed) {
    return { regex: null, error: '正则表达式为空' };
  }
  const slashMatch = trimmed.match(/^\/([\s\S]+)\/([dgimsuvy]*)$/);
  try {
    if (slashMatch) {
      const flags = slashMatch[2].includes('g') ? slashMatch[2] : `${slashMatch[2]}g`;
      return { regex: new RegExp(slashMatch[1], flags) };
    }
    return { regex: new RegExp(trimmed, 'g') };
  } catch (err) {
    return { regex: null, error: (err as Error)?.message ?? '正则表达式语法错误' };
  }
}

export interface RegexPreviewStep {
  id: string;
  scriptName: string;
  matched: boolean;
  matchCount: number;
  afterText: string;
  error?: string;
}

export interface OfflineRegexPreviewResult {
  output: string;
  steps: RegexPreviewStep[];
}

/**
 * 离线试跑单条或多条本卡正则（支持 `{{char}}` / `{{user}}` 宏代入与 `trimStrings` 裁剪）。
 */
export function runOfflineRegexPreview(
  rules: readonly XingZhuanRegexRule[],
  sampleInput: string,
  opts: {
    charName?: string;
    userName?: string;
    includeDisabled?: boolean;
  } = {},
): OfflineRegexPreviewResult {
  let current = String(sampleInput ?? '');
  const steps: RegexPreviewStep[] = [];
  const charName = opts.charName || '角色';
  const userName = opts.userName || '玩家';

  for (const rule of rules) {
    if (rule.disabled && !opts.includeDisabled) continue;

    let patternText = rule.findRegex;
    if (rule.substituteRegex === 1) {
      patternText = patternText
        .replace(/\{\{char\}\}/gi, charName)
        .replace(/\{\{user\}\}/gi, userName);
    } else if (rule.substituteRegex === 2) {
      patternText = patternText
        .replace(/\{\{char\}\}/gi, escapeRegExp(charName))
        .replace(/\{\{user\}\}/gi, escapeRegExp(userName));
    }

    const parsed = parseStRegexString(patternText);
    if (!parsed.regex) {
      steps.push({
        id: rule.id,
        scriptName: rule.scriptName,
        matched: false,
        matchCount: 0,
        afterText: current,
        error: parsed.error,
      });
      continue;
    }

    let matchCount = 0;
    const next = current.replace(parsed.regex, (...args) => {
      matchCount++;
      let matchedFull = String(args[0] ?? '');
      for (const trimStr of rule.trimStrings) {
        if (trimStr) matchedFull = matchedFull.split(trimStr).join('');
      }
      // 支持 {{match}} 占位符及标准 $1..$9 分组替换
      let rep = rule.replaceString
        .replace(/\{\{match\}\}/gi, matchedFull)
        .replace(/\{\{char\}\}/gi, charName)
        .replace(/\{\{user\}\}/gi, userName);

      // 标准分组替换 $1 ~ $9
      const groupCount = args.length - 3;
      for (let g = 1; g <= groupCount; g++) {
        const val = args[g] === undefined ? '' : String(args[g]);
        rep = rep.split(`$${g}`).join(val);
      }
      rep = rep.split('$&').join(matchedFull);
      return rep;
    });

    current = next;
    steps.push({
      id: rule.id,
      scriptName: rule.scriptName,
      matched: matchCount > 0,
      matchCount,
      afterText: current,
    });
  }

  return { output: current, steps };
}

/** 过滤导出文件名中的非法字符 */
export function sanitizeCardFileName(name: string, fallback = 'character-card'): string {
  const cleaned = String(name ?? '')
    .replace(/[<>:"/\\|?*\x00-\x1f]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[.\s]+|[.\s]+$/g, '');
  return cleaned || fallback;
}
