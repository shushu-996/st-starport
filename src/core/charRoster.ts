/**
 * 星港 · 双层角色锁脸库（本聊天库 + 全局库）与硬性五官锚定纯逻辑（零 DOM 依赖，可独立单测）：
 * 1. 对齐柏宝绘 8 维分项外貌字段（同人标识 / 性别 / 头发 / 眼睛 / 肤色 / 体型 / 标志物 / 常驻着装）+ GPT 自然语言锁脸句 + 别名触发词 + 参考立绘图；
 * 2. 无损只读解析柏宝绘（全局库 + 本聊天库 + 楼层自动建档 `bbiCharChanges`）与智绘姬（`bananaCharacterPresets` 触发词 + 描述 + 参考图）；
 * 3. 本聊天优先覆盖全局库，全局锁定角色免疫 AI 自动覆写，同时无缝兼容现有单卡 `charAnchor` 与 `userAnchor`；
 * 4. 导演 `newCharacters` 首次出场自动建档解析 + 1-Click 全局人物扫描建档提示词；
 * 5. 多信号在场角色识别（导演指认 `presentCharacters` + 原文/锚点/摘要姓名与别名硬匹配）+ GPT 高权重自然语言锁脸肖像合成。
 */
import type { AppearanceAnchor } from '../st/st';
import { extractDirectorJsonValue } from './directorTransport';

export type CharRosterField = 'fandom' | 'sex' | 'hair' | 'eyes' | 'skin' | 'body' | 'extra' | 'outfit';

export const CHAR_ROSTER_FIELDS: readonly CharRosterField[] = [
  'fandom',
  'sex',
  'hair',
  'eyes',
  'skin',
  'body',
  'extra',
  'outfit',
];

export const CHAR_ROSTER_FIELD_LABELS: Record<CharRosterField, string> = {
  fandom: '同人角色标识',
  sex: '性别主体',
  hair: '发色与发型',
  eyes: '瞳色与眼型',
  skin: '肤色',
  body: '体型气质',
  extra: '标志特征',
  outfit: '常驻着装',
};

export interface RosterCharacterFields {
  fandom: string;
  sex: string;
  hair: string;
  eyes: string;
  skin: string;
  body: string;
  extra: string;
  outfit: string;
}

export type RosterEntrySource = 'manual' | 'ai' | 'baibai' | 'chatu8' | 'card';

/** 按楼层演进的角色穿搭与外貌增量快照（绑定具体聊天存档楼层，重绘早期楼层时自动回溯至 `<= targetFloor` 的状态） */
export interface CharacterFloorSnapshot {
  storyHash?: string;
  /** 生效起始消息楼层号（0-based `mesId`） */
  mesId: number;
  /** 自该楼层起生效的英文服装 Tag */
  outfit: string;
  /** 可选：自该楼层起发生的持久发型变化（如剪短发、束发造型变更） */
  hair?: string;
  /** 可选：自该楼层起新增的持久标志物（如眼罩、绷带） */
  extra?: string;
  /** 简明中文备注（如当楼分镜摘要） */
  note?: string;
  updatedAt: string;
}

export interface RosterCharacterEntry {
  id: string;
  /** 角色主名称（与正文中的人物真名一致） */
  name: string;
  /** 别名 / 称呼触发词（正文中只叫称呼或小名也能命中锁脸） */
  aliases: string[];
  /** 所属角色卡文件名（仅 `cardRoster` 按卡共用条目记录，便于同卡共享、换卡隔离） */
  cardAvatar?: string;
  /** 分项结构化五官与外貌特征 */
  fields: RosterCharacterFields;
  /** 兼容整串英文 Tag 兜底 */
  rawTags: string;
  /** GPT 高权重英文自然语言五官锁脸肖像句（留空时由引擎从分项字段自动合成） */
  nlLock: string;
  /** 可选：角色参考头像/立绘图片地址或 Data URL（供支持多模态的生图接口垫图锁脸） */
  refImage?: string;
  /** 可选：当前聊天存档挂载在该角色上的按楼层穿搭演进快照（升序） */
  floorSnapshots?: CharacterFloorSnapshot[];
  source?: RosterEntrySource;
  enabled: boolean;
  updatedAt: string;
}

export type CharacterFormMode =
  | 'normal'
  | 'outfit_hair'
  | 'age_shift'
  | 'chibi'
  | 'kemonomimi'
  | 'full_animal';

export interface SceneCharacterContinuity {
  /** 当前画面姿态，供下一张连续画面继承 */
  pose?: string;
  /** 与其他在场角色的相对位置与朝向，供下一张连续画面继承 */
  relativePosition?: string;
  /** 只对当前画面有效的临时动作，不写入角色长期档案 */
  temporaryAction?: string;
}

export interface SceneCharacterAppearance {
  negativeTags?: string;
  center?: { x: number; y: number };
  name: string;
  dynamicTags?: string;
  /** 该角色分区专属的英文自然语言动作/站位/局部描述句（NAI V4.5 / V5 开启自然语言时拼入 char_caption） */
  nl?: string;
  /** 当幕形态状态（常态 / 换装改发型 / 年龄变化 / Q版 / 半兽耳尾人外 / 完全兽化纯动物） */
  form?: CharacterFormMode;
  /** 连续画面状态，固定外观与服装仍由角色库和穿搭时间线负责 */
  continuity?: SceneCharacterContinuity;
}

export interface ResolvedSceneCharacter extends Pick<SceneCharacterAppearance, 'negativeTags' | 'center' | 'continuity'> {
  entry: RosterCharacterEntry;
  dynamicTags: string;
  nl?: string;
  form?: CharacterFormMode;
}

const GENERIC_NON_CHARACTER_NAMES = new Set([
  '路人', '路人甲', '路人乙', '众人', '人群', '旁白', '系统', '画外音', '未知', '神秘人',
  '男主', '女主', '主角', '配角', '男人', '女人', '少年', '少女', '背景', '空镜',
  'narrator', 'system', 'crowd', 'passerby', 'unknown', 'scenery', 'none',
]);

const COUNT_TAGS = new Set([
  'solo', '1girl', '1boy', '1other', '2girls', '2boys', '1girl 1boy', '1boy 1girl',
  'multiple girls', 'multiple boys', 'no humans',
]);

const META_STOPWORDS = new Set([
  'masterpiece', 'best quality', 'amazing quality', 'very aesthetic', 'absurdres', 'highres',
  'no text', 'rating:general', 'location', ...COUNT_TAGS,
]);

function stripMetaForNatural(raw: string): string {
  return splitCommaClean(raw)
    .map((t) =>
      t
        .replace(/^[-+]?\d*(?:\.\d+)?::/g, '')
        .replace(/::+$/g, '')
        .replace(/^[{[\s]+|[}\]\s]+$/g, '')
        .trim(),
    )
    .filter(
      (t) =>
        Boolean(t) &&
        !META_STOPWORDS.has(t.toLowerCase()) &&
        !/^(?:artist:|art\s+by\s+)/i.test(t) &&
        !/<lora:[^>]+>/i.test(t),
    )
    .join(', ');
}

export function emptyRosterFields(): RosterCharacterFields {
  return {
    fandom: '',
    sex: '',
    hair: '',
    eyes: '',
    skin: '',
    body: '',
    extra: '',
    outfit: '',
  };
}

function cleanSingleLine(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\r\n]+/g, ' ')
    .replace(/<\/?(?:bbi_image|tag|nl|size)\b[^>]*>/gi, '')
    .trim();
}

function splitCommaClean(raw: string): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.replace(/[，、；;\r\n]+/g, ',').split(',')) {
    const t = part.trim().replace(/^["'`]+|["'`]+$/g, '').trim();
    if (!t) continue;
    const low = t.toLowerCase();
    if (low === 'null' || low === 'undefined' || low === 'none' || low === 'n/a') continue;
    if (seen.has(low)) continue;
    seen.add(low);
    out.push(t);
  }
  return out;
}

export function normalizeRosterKeyName(name: string): string {
  return String(name ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

/** 根据角色名称生成稳定的全局存储键（保证同名人物在多标签页合并时对齐同一键） */
export function makeRosterEntryId(name: string): string {
  const norm = normalizeRosterKeyName(name);
  let h = 2166136261;
  for (let i = 0; i < norm.length; i++) {
    h ^= norm.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const safePrefix = norm
    .replace(/[^a-z0-9\u4e00-\u9fa5_-]+/gi, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 16);
  return `rc_${safePrefix ? `${safePrefix}_` : ''}${(h >>> 0).toString(36)}`;
}

export function parseAliasesInput(raw: unknown, selfName = ''): string[] {
  const selfNorm = normalizeRosterKeyName(selfName);
  const items: string[] = Array.isArray(raw)
    ? raw.map((x) => cleanSingleLine(x))
    : typeof raw === 'string'
      ? raw.split(/[|,，、/；;\r\n]+/).map((x) => x.trim())
      : [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const it of items) {
    if (!it) continue;
    const norm = normalizeRosterKeyName(it);
    if (!norm || norm === selfNorm || seen.has(norm)) continue;
    seen.add(norm);
    out.push(it);
  }
  return out;
}

export function normalizeSubjectSex(raw: unknown, fallback: '1girl' | '1boy' | '1other' = '1girl'): '1girl' | '1boy' | '1other' {
  const s = String(raw ?? '').trim().toLowerCase();
  if (!s) return fallback;
  if (s.includes('1other') || /\b(?:androgynous|non-binary)\b/.test(s)) return '1other';

  // 1) 精确标签直判
  if (s === '1girl' || s === 'girl' || s === 'female' || s === 'woman') return '1girl';
  if (s === '1boy' || s === 'boy' || s === 'male' || s === 'man') return '1boy';
  if (/\b1girl\b/.test(s) && !/\b1boy\b/.test(s)) return '1girl';
  if (/\b1boy\b/.test(s) && !/\b1girl\b/.test(s)) return '1boy';

  // 2) 中文人设描述优先识别明确自身性别声明（先剥离“男女/女友/男友/女主/男主/女儿/儿子”等关系词，防止“男，对女主偏执”被误判成女！）
  const zhCleaned = s.replace(/男女|女友|男友|前女友|前男友|女主|男主|女儿|儿子|女仆|侍女|男仆|女人味|男子气/g, ' ');
  const explicitZhFemale = /(?:性别\s*[：:是为]?\s*女|女性|少女|女孩|女生|千金|大小姐|女大学生|女高中生|美少女)/.test(zhCleaned);
  const explicitZhMale = /(?:性别\s*[：:是为]?\s*男|男性|少年|男孩|男生|青年|成男|少爷|公子|先生|大叔)/.test(zhCleaned);
  if (explicitZhFemale && !explicitZhMale) return '1girl';
  if (explicitZhMale && !explicitZhFemale) return '1boy';

  // 3) 英文词边界计数（注意先排除 female/woman，绝不让 male/man 误命中子串！）
  const femMatches = s.match(/\b(?:1girl|girl|girls|female|woman|women|lady|princess|queen|sister|mother|maiden|heroine|she|her)\b/g)?.length ?? 0;
  const maleMatches = s.match(/\b(?:1boy|boy|boys|male|man|men|guy|gentleman|prince|king|brother|father|handsome|he|him|his|(?!wo|hu)[a-z]+man)\b/g)?.length ?? 0;
  if (femMatches > maleMatches) return '1girl';
  if (maleMatches > femMatches) return '1boy';

  if (zhCleaned.includes('女') && !zhCleaned.includes('男')) return '1girl';
  if (zhCleaned.includes('男') && !zhCleaned.includes('女')) return '1boy';
  return fallback;
}

/**
 * 为英文头发描述补齐标准 Danbooru 原子长短词（例如 AI 常写 `"black short hair"`，补齐 `"short hair"` 避免 NAI 漏读发长导致长短发漂移）
 */
function reinforceHairLengthTags(hairRaw: string): string {
  const s = hairRaw.trim();
  if (!s) return '';
  const low = s.toLowerCase();
  const extras: string[] = [];
  if (/\bvery\s+long\b/.test(low) && !/\bvery\s+long\s+hair\b/.test(low)) {
    extras.push('very long hair');
  } else if (/\b(?:long|waist-length|hip-length|ankle-length)\b/.test(low) && !/\blong\s+hair\b/.test(low)) {
    extras.push('long hair');
  } else if (/\b(?:short|cropped|pixie)\b/.test(low) && !/\bshort\s+hair\b/.test(low)) {
    extras.push('short hair');
  } else if (/\b(?:medium|shoulder-length)\b/.test(low) && !/\bmedium\s+hair\b/.test(low)) {
    extras.push('medium hair');
  }
  return extras.length > 0 ? `${extras.join(', ')}, ${s}` : s;
}

/**
 * 清洗当楼动态 Tag 中与角色锁定发长相冲突的错误词（解决已锁长发却被导演动态词塞入 `short hair` 导致长发变短发的问题）
 */
export function stripConflictingLockedHairTags(dynamicRaw: string, lockedStaticRaw: string): string {
  if (!dynamicRaw.trim() || !lockedStaticRaw.trim()) return dynamicRaw;
  const lockLow = lockedStaticRaw.toLowerCase();
  const lockedLong = /\b(?:long\s+hair|very\s+long\s+hair|waist-length|hip-length|hime\s+cut|twintails)\b/.test(lockLow) && !/\bshort\s+hair\b/.test(lockLow);
  const lockedShort = /\b(?:short\s+hair|very\s+short\s+hair|shaved\s+head|bald|buzz\s+cut|crew\s+cut|pixie\s+cut)\b/.test(lockLow) && !/\blong\s+hair\b/.test(lockLow);
  if (!lockedLong && !lockedShort) return dynamicRaw;

  return splitCommaClean(dynamicRaw)
    .filter((tag) => {
      const t = tag.toLowerCase();
      if (lockedLong && /\b(?:short\s+hair|very\s+short\s+hair|bob\s+cut|pixie\s+cut|buzz\s+cut|crew\s+cut|shaved\s+head|bald)\b/.test(t)) {
        return false;
      }
      if (lockedShort && /\b(?:long\s+hair|very\s+long\s+hair|waist-length|hip-length|ankle-length|flowing\s+long\s+hair)\b/.test(t)) {
        return false;
      }
      return true;
    })
    .join(', ');
}

export function hasMeaningfulRosterVisuals(entry: Pick<RosterCharacterEntry, 'fields' | 'rawTags' | 'nlLock' | 'refImage'>): boolean {
  if (entry.nlLock?.trim() || entry.rawTags?.trim() || entry.refImage?.trim()) return true;
  for (const k of CHAR_ROSTER_FIELDS) {
    if (k === 'sex') continue;
    if (entry.fields[k]?.trim()) return true;
  }
  return false;
}

export function normalizeRosterEntry(raw: unknown, defaultSource: RosterEntrySource = 'manual'): RosterCharacterEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const name = cleanSingleLine(obj.name);
  if (!name) return null;

  const rawFields = obj.fields && typeof obj.fields === 'object' ? (obj.fields as Record<string, unknown>) : obj;
  const fields: RosterCharacterFields = {
    fandom: cleanSingleLine(rawFields.fandom),
    sex: cleanSingleLine(rawFields.sex || obj.subjectTag),
    hair: cleanSingleLine(rawFields.hair),
    eyes: cleanSingleLine(rawFields.eyes),
    skin: cleanSingleLine(rawFields.skin),
    body: cleanSingleLine(rawFields.body),
    extra: cleanSingleLine(rawFields.extra),
    outfit: cleanSingleLine(rawFields.outfit || obj.outfitTags),
  };

  const rawTags = splitCommaClean(cleanSingleLine(obj.rawTags ?? obj.raw ?? obj.tags))
    .filter((t) => !COUNT_TAGS.has(t.toLowerCase()))
    .join(', ');
  const nlLock = cleanSingleLine(obj.nlLock ?? obj.nl);
  const refImage = cleanSingleLine(obj.refImage) || undefined;
  const cardAvatar = cleanSingleLine(obj.cardAvatar) || undefined;

  if (!fields.sex) {
    fields.sex = normalizeSubjectSex(`${rawTags} ${nlLock}`, '1girl');
  }

  const src = obj.source;
  const source: RosterEntrySource =
    src === 'manual' || src === 'ai' || src === 'baibai' || src === 'chatu8' || src === 'card'
      ? src
      : defaultSource;

  const floorSnapshots = normalizeFloorSnapshots(obj.floorSnapshots);

  return {
    id: cleanSingleLine(obj.id) || makeRosterEntryId(name),
    name,
    aliases: parseAliasesInput(obj.aliases, name),
    ...(cardAvatar ? { cardAvatar } : {}),
    fields,
    rawTags,
    nlLock,
    ...(refImage ? { refImage } : {}),
    ...(floorSnapshots.length > 0 ? { floorSnapshots } : {}),
    source,
    enabled: obj.enabled !== false,
    updatedAt: typeof obj.updatedAt === 'string' && obj.updatedAt ? obj.updatedAt : new Date().toISOString(),
  };
}

const VALID_FORM_MODES = new Set<CharacterFormMode>([
  'normal',
  'outfit_hair',
  'age_shift',
  'chibi',
  'kemonomimi',
  'full_animal',
]);

export function normalizeCharacterFormMode(raw: unknown): CharacterFormMode | undefined {
  const s = cleanSingleLine(raw).toLowerCase();
  if (!s) return undefined;
  if (VALID_FORM_MODES.has(s as CharacterFormMode)) return s as CharacterFormMode;
  if (s === 'animal' || s === 'feral' || s === 'beast' || s === 'nonhuman_full') return 'full_animal';
  if (s === 'child' || s === 'kid' || s === 'young' || s === 'age' || s === 'loli' || s === 'shota') return 'age_shift';
  if (s === 'sd' || s === 'super_deformed') return 'chibi';
  if (s === 'half_animal' || s === 'anthro' || s === 'mermaid' || s === 'fantasy') return 'kemonomimi';
  if (s === 'outfit' || s === 'restyle' || s === 'hair_change' || s === 'disguise') return 'outfit_hair';
  return undefined;
}

const ADULT_PHYSIQUE_CONFLICT_RE =
  /\b(?:tall|very\s+tall|towering|muscular|toned|abs|pectorals|broad\s+shoulders|wide\s+hips|curvy|voluptuous|mature|mature\s+female|mature\s+male|milf|large\s+breasts|huge\s+breasts|gigantic\s+breasts|medium\s+breasts|small\s+breasts|flat\s+chest|long\s+legs|slender\s+legs|thick\s+thighs|stubble|beard|mustache|facial\s+hair)\b/i;

const LOWER_BODY_HUMAN_LEG_RE =
  /\b(?:tall|very\s+tall|long\s+legs|slender\s+legs|thick\s+thighs|wide\s+hips)\b/i;

const EXPLICIT_HAIRSTYLE_OVERRIDE_RE =
  /\b(?:hair\s+up|updo|hair\s+bun|single\s+bun|double\s+bun|braid|braided\s+hair|twin\s+braids|french\s+braid|ponytail|high\s+ponytail|low\s+ponytail|side\s+ponytail|twintails|low\s+twintails|half\s+updo|wig|bob\s+cut|pixie\s+cut|buzz\s+cut|crew\s+cut|shaved\s+head|bald|short\s+hair|very\s+short\s+hair|medium\s+hair|long\s+hair|very\s+long\s+hair)\b/i;

const HUMAN_OR_KEMONOMIMI_INDICATOR_RE =
  /\b(?:1?girls?|1?boys?|woman|women|man|men|female|male|lady|gentleman|kemonomimi|animal\s+ears|cat\s+ears|fox\s+ears|wolf\s+ears|dog\s+ears|rabbit\s+ears|bunny\s+ears|bear\s+ears|mouse\s+ears|horse\s+ears|deer\s+ears|finned\s+ears|cat\s+girl|cat\s+boy|fox\s+girl|fox\s+boy|wolf\s+girl|wolf\s+boy|bunny\s+girl|dog\s+girl|mermaid|merman|long\s+hair|short\s+hair|medium\s+hair|twintails|ponytail|braid|bangs|sweater|cardigan|blouse|skirt|jeans|trousers|slacks|pants|shorts|high\s+heels|blazer|school\s+uniform|uniform|suit|tuxedo|dress|gown|kimono|yukata|hanfu|cheongsam|qipao|hoodie|bikini|swimsuit|lingerie|bra|panties|(?:holding|hugging|carrying|petting|feeding|stroking|cuddling|cradling|playing\s+with)\s+(?:[a-z-]+\s+){0,4}(?:cat|kitten|puppy|dog|wolf|fox|bunny|rabbit|hamster|bird|owl|otter|panda|ferret|animal|pet)s?)\b/i;

const FUR_GARMENT_OR_PROP_NOISE_RE =
  /\b(?:faux\s+fur|(?:[a-z-]+\s+)?fur\s+(?:trim|trimmed|collar|coat|jacket|hood|hat|cap|cape|cloak|shawl|stole|muff|boots|gloves|lining|cuffs|hem|slippers)|(?:cat|fox|wolf|rabbit|bunny|bear|animal|dog|panda|owl)\s+(?:plush|plushie|doll|toy|mask|hairpin|ornament|print|pattern|slippers|hood|hat|mug))\b/gi;

const EXPLICIT_FULL_ANIMAL_TRANSFORM_RE =
  /\b(?:no\s+humans|animal\s+focus|feral|quadruped|full\s+animal|animal\s+form|(?:turned|transformed|reimagined|morphed|shapeshifted)\s+(?:into|as)\s+(?:a\s+|an\s+|the\s+)?(?:fluffy\s+|cute\s+|chubby\s+|little\s+|small\s+|baby\s+)?(?:cat|kitten|dog|puppy|wolf|wolf\s+cub|fox|fennec|red\s+panda|panda|bunny|rabbit|otter|sea\s+otter|ferret|stoat|samoyed|shiba|ragdoll|leopard|snow\s+leopard|bear|polar\s+bear|corgi|alpaca|hamster|chinchilla|raccoon|seal|owl|hedgehog|quokka|lamb|sheep|capybara|squirrel|bird|crow|raven|swan|dragon|snake|serpent|slime))\b/i;

const STANDALONE_ANIMAL_BODY_RE =
  /\b(?:wolf\s+cub|seal\s+pup|harp\s+seal|red\s+panda|sea\s+otter|snow\s+leopard\s+cub|polar\s+bear\s+cub|brown\s+bear\s+cub|baby\s+owl|baby\s+raccoon|baby\s+alpaca|baby\s+lamb|golden\s+hamster|shiba\s+inu(?:\s+puppy)?|samoyed\s+puppy|corgi\s+puppy|ragdoll\s+kitten|lop-eared\s+bunny|fennec\s+fox|four-legged|quadruped|furry\s+body|plush\s+fur|(?:white|black|silver|grey|gray|orange|brown|golden|red|pink|blue|cream)\s+fur|paws|whiskers|snout|muzzle|\b(?:kitten|puppy|hamster|chinchilla|capybara|hedgehog|quokka|ferret|stoat)\b)\b/i;

const AGE_SHIFT_SUBJECT_TAG_RE =
  /\b(?:loli|shota|toddler|young\s+child|small\s+child|little\s+girl|little\s+boy|child\s+version|kid\s+version|younger\s+version|age\s+regression|de-aged|aged\s+down|aged\s+up|elderly\s+man|elderly\s+woman)\b/i;

const HOLDING_OR_WITH_CHILD_RE =
  /\b(?:holding|carrying|hugging|cradling|comforting|patting|leading|with|beside|looking\s+at)\s+(?:[a-z-]+\s+){0,3}(?:young\s+child|small\s+child|little\s+girl|little\s+boy|toddler|child|kid)\b/gi;

const LOWER_BODY_NONHUMAN_RE =
  /\b(?:mermaid|merman|fish\s+tail|lamia|snake\s+tail|centaur|harpy)\b/i;

const HAIR_COLOR_WORD_RE =
  /\b(platinum\s+blonde|strawberry\s+blonde|dark\s+blue|light\s+blue|dark\s+brown|light\s+brown|dark\s+green|light\s+green|dark\s+purple|light\s+purple|silver|white|black|blonde|golden|red|crimson|pink|blue|cyan|aqua|green|purple|violet|lavender|brown|chestnut|auburn|orange|ginger|grey|gray)\b/i;

const HUMAN_EYE_MAKEUP_OR_SHAPE_RE =
  /\b(?:long\s+eyelashes|eyelashes|eyeshadow|eyeliner|mascara|makeup|tsurime|tareme)\b/i;

function extractPrimaryHairColorWord(hairRaw: string): string {
  const m = HAIR_COLOR_WORD_RE.exec(hairRaw);
  if (!m) return '';
  const c = m[1].toLowerCase().replace(/\s+/g, ' ');
  if (c.includes('blonde')) return 'golden';
  return c;
}

/**
 * 综合导演显式标注的 `form` 与当幕 `dynamicTags` 自动识别角色当前形态（零误判硬门控）：
 * - 绝不因毛领大衣（`white fur collar / fur trim`）、浅蓝睡裙（`baby blue / babydoll`）、怀抱宠物/小孩或常规重复写 `long hair / short hair` 而误触发形态裁剪；
 * - 原生兽耳/有翼角色在常态楼层保持 `normal`（不丢常服、不断穿搭时间线）；
 * - 常态下未显式标注 `form: "outfit_hair"`（且未戴 `wig`）时保持 `normal`，确保锁死长发防短发漂移护栏 100% 生效。
 */
export function detectCharacterFormMode(opts: {
  explicitForm?: CharacterFormMode;
  dynamicTags?: string;
  nl?: string;
  interactionTags?: string;
  baseEntry?: Pick<RosterCharacterEntry, 'fields' | 'rawTags' | 'nlLock'>;
}): CharacterFormMode {
  const dyn = String(opts.dynamicTags ?? '').trim();
  const nl = String(opts.nl ?? '').trim();
  const inter = String(opts.interactionTags ?? '').trim();
  const combined = `${dyn}, ${nl}`;

  if (opts.explicitForm && opts.explicitForm !== 'normal') {
    return opts.explicitForm;
  }

  // 1) 完全兽化 / 非人纯动物形态（先剔除 fur collar / fur trim / cat plushie 等服饰玩偶词，再排除人类衣着/兽耳娘/抱宠物）
  const dynWithoutFurGarments = dyn.replace(FUR_GARMENT_OR_PROP_NOISE_RE, ' ');
  if (
    EXPLICIT_FULL_ANIMAL_TRANSFORM_RE.test(combined) ||
    (STANDALONE_ANIMAL_BODY_RE.test(dynWithoutFurGarments) && !HUMAN_OR_KEMONOMIMI_INDICATOR_RE.test(combined))
  ) {
    return 'full_animal';
  }

  // 2) Q版化（排除漫画模式里仅局部小窗的 chibi inset）
  if (
    /\b(?:chibi|super\s+deformed)\b/i.test(dyn) ||
    (/\b(?:chibi|super\s+deformed)\b/i.test(inter) && !/\bchibi\s+inset\b/i.test(inter))
  ) {
    return 'chibi';
  }

  // 3) 年龄变化（仅检测该角色自身的 dynamicTags，彻底排除 baby blue / babydoll 及“牵着/抱着小女孩”等他人描述）
  const dynWithoutOtherChild = dyn.replace(HOLDING_OR_WITH_CHILD_RE, ' ');
  if (AGE_SHIFT_SUBJECT_TAG_RE.test(dynWithoutOtherChild)) {
    return 'age_shift';
  }

  // 4) 下肢异化类半人变身（人鱼 / 蛇尾 / 半人马：若角色卡原本并非人鱼，自动剥离冲突人类长腿词；原生兽耳/羽翼角色保持 normal 不丢常服）
  if (LOWER_BODY_NONHUMAN_RE.test(dyn)) {
    const baseCorpus = opts.baseEntry
      ? `${composeRosterStaticTags(opts.baseEntry)} ${opts.baseEntry.fields.outfit ?? ''} ${opts.baseEntry.nlLock ?? ''}`
      : '';
    if (!LOWER_BODY_NONHUMAN_RE.test(baseCorpus)) {
      return 'kemonomimi';
    }
  }

  // 5) 假发伪装（常规未标 form 的 short hair / long hair 一律保持 normal，交由锁长发护栏拦截模型幻觉）
  if (/\bwig\b/i.test(dyn)) {
    return 'outfit_hair';
  }

  return opts.explicitForm ?? 'normal';
}

/**
 * 按角色当幕真实形态智能裁剪角色库静态外貌 Tag（解决“固定人设整包硬塞”与变身/兽化/幼年/Q版/改发型冲突）：
 * - `normal`：完整保留全部静态锁脸特征；
 * - `outfit_hair`：若当幕已明确改写新发型（盘发/剪短/假发），仅保留原发色兜底，不硬塞旧发长与旧发型；
 * - `kemonomimi`：人鱼/蛇尾/半人马等下肢异化态自动剥离人类长腿身高词，保留五官发色瞳色；
 * - `age_shift` / `chibi`：保留五官发色瞳色与标志物，自动剥离 `tall / muscular / mature / large breasts` 等冲突成人躯体比例词；
 * - `full_animal`：完全剥离人类身份词、人类发长发型、人类肤色体型；仅保留可继承的瞳色、由原发色映射的毛色（若当幕未写毛色且非鳞羽物种）与眼镜/丝带/伤疤等小标志饰物。
 */
export function composeAdaptiveRosterStaticTags(
  entry: Pick<RosterCharacterEntry, 'fields' | 'rawTags'>,
  formMode: CharacterFormMode,
  dynamicTags = '',
): string {
  if (formMode === 'normal') {
    return composeRosterStaticTags(entry);
  }

  const dynLow = dynamicTags.toLowerCase();

  if (formMode === 'full_animal') {
    const inherited: string[] = [];
    const cleanAnimalEyes = splitCommaClean(entry.fields.eyes ?? '')
      .filter((t) => !HUMAN_EYE_MAKEUP_OR_SHAPE_RE.test(t))
      .join(', ');
    if (cleanAnimalEyes && !/\b(?:eyes?|heterochromia)\b/i.test(dynLow)) {
      inherited.push(cleanAnimalEyes);
    }
    const hairSource = `${entry.fields.hair ?? ''} ${entry.rawTags ?? ''}`;
    const colorWord = extractPrimaryHairColorWord(hairSource);
    const hasExplicitCoatColor = /\b(?:fur|feathers|plumage|scales)\b/i.test(dynLow);
    const isNonFurryCreature = /\b(?:owl|bird|crow|raven|swan|eagle|dragon|snake|serpent|lizard|fish|shark|dolphin|frog|turtle|slime|octopus|jellyfish)\b/i.test(
      dynLow,
    );
    if (colorWord && !hasExplicitCoatColor && !isNonFurryCreature) {
      inherited.push(`${colorWord} fur`);
    }
    if (/\bheterochromia\b/i.test(`${entry.fields.extra ?? ''}, ${entry.rawTags ?? ''}`) && !/\bheterochromia\b/i.test(dynLow)) {
      inherited.push('heterochromia');
    }
    // 注意：后端绝不向纯动物形态盲目硬塞 glasses / scar on chest / earrings / cape 等人类配饰，避免与场景中“掉落在地上的眼镜/外套”重复成两副，或诱发底模给动物长出人耳人胸！
    return splitCommaClean(inherited.join(', '))
      .filter((t) => !COUNT_TAGS.has(t.toLowerCase()))
      .join(', ');
  }

  const dynamicOverridesHair = EXPLICIT_HAIRSTYLE_OVERRIDE_RE.test(dynamicTags);
  const dynamicHasHairColor = splitCommaClean(dynamicTags).some(
    (t) => HAIR_COLOR_WORD_RE.test(t) && /\bhair\b/i.test(t) && !/\b(?:ribbon|ornament|clip|pin|band)\b/i.test(t),
  );
  const rawHair = entry.fields.hair?.trim() ?? '';
  let adaptedHair = '';
  if (rawHair) {
    if (dynamicOverridesHair) {
      const c = extractPrimaryHairColorWord(rawHair);
      adaptedHair = !dynamicHasHairColor && c ? `${c} hair` : '';
    } else {
      adaptedHair = reinforceHairLengthTags(rawHair);
    }
  }

  const stripAdultBody = formMode === 'age_shift' || formMode === 'chibi';
  const stripLowerLegs =
    formMode === 'kemonomimi' &&
    /\b(?:mermaid|merman|fish\s+tail|lamia|snake\s+tail|centaur|harpy)\b/i.test(dynamicTags);

  const filterTagByForm = (tag: string): boolean => {
    const low = tag.toLowerCase();
    if (COUNT_TAGS.has(low)) return false;
    if (stripAdultBody && ADULT_PHYSIQUE_CONFLICT_RE.test(tag)) return false;
    if (stripLowerLegs && LOWER_BODY_HUMAN_LEG_RE.test(tag)) return false;
    if (
      dynamicOverridesHair &&
      !/\b(?:ribbon|ornament|clip|pin|band|flower)\b/i.test(low) &&
      /\bhair\b|\b(?:hime\s+cut|twintails|ponytail|braid|bob\s+cut|pixie\s+cut)\b/i.test(low)
    ) {
      return false;
    }
    return true;
  };

  const parts: string[] = [];
  if (entry.fields.fandom?.trim()) parts.push(entry.fields.fandom.trim());
  if (adaptedHair) parts.push(adaptedHair);
  if (entry.fields.eyes?.trim()) parts.push(entry.fields.eyes.trim());
  if (entry.fields.skin?.trim()) parts.push(entry.fields.skin.trim());
  if (!stripAdultBody && entry.fields.body?.trim()) {
    const cleanBody = splitCommaClean(entry.fields.body).filter(filterTagByForm).join(', ');
    if (cleanBody) parts.push(cleanBody);
  }
  if (entry.fields.extra?.trim()) {
    const cleanExtra = splitCommaClean(entry.fields.extra).filter(filterTagByForm).join(', ');
    if (cleanExtra) parts.push(cleanExtra);
  }
  const filteredRaw = entry.rawTags
    ? splitCommaClean(entry.rawTags).filter(filterTagByForm).join(', ')
    : '';
  const merged = parts.length > 0
    ? [...parts, ...(filteredRaw ? [filteredRaw] : [])].join(', ')
    : filteredRaw;

  return splitCommaClean(merged)
    .filter((t) => !COUNT_TAGS.has(t.toLowerCase()))
    .join(', ');
}

/** 合成该角色的固定静态英文 Tag（不含人数词与服装，供 NovelAI / SD / ComfyUI 分区或底包使用） */
export function composeRosterStaticTags(entry: Pick<RosterCharacterEntry, 'fields' | 'rawTags'>): string {
  const parts = (['fandom', 'hair', 'eyes', 'skin', 'body', 'extra'] as const)
    .map((k) => {
      const val = entry.fields[k]?.trim() ?? '';
      return k === 'hair' ? reinforceHairLengthTags(val) : val;
    })
    .filter(Boolean);
  const merged = parts.length > 0
    ? [...parts, ...(entry.rawTags ? [entry.rawTags] : [])].join(', ')
    : entry.rawTags;
  return splitCommaClean(merged)
    .filter((t) => !COUNT_TAGS.has(t.toLowerCase()))
    .join(', ');
}

export function composeRosterSubjectTag(
  entry: Pick<RosterCharacterEntry, 'fields' | 'rawTags' | 'nlLock'>,
  fallback: '1girl' | '1boy' = '1girl',
): '1girl' | '1boy' | '1other' {
  return normalizeSubjectSex(entry.fields.sex || entry.rawTags || entry.nlLock, fallback);
}

/**
 * 为 GPT / image-2 / 对话生图合成高权重英文自然语言五官锁脸描述：
 * - 若已有 `nlLock`，仍自动核对分项中的 `hair`（发色发型）、`eyes`（瞳色眼型）、`extra`（泪痣/眼镜/疤痕等绝对标志物），缺漏项自动补齐；
 * - 若未手填 `nlLock`，将结构化字段转换为带明确语义标签的英文肖像锚点，远比裸 Danbooru Tag 更受 GPT 遵守。
 */
export function synthesizeNaturalFaceLock(
  entry: Pick<RosterCharacterEntry, 'name' | 'fields' | 'rawTags' | 'nlLock'>,
  opts?: {
    includeDefaultOutfit?: boolean;
    formMode?: CharacterFormMode;
    dynamicTags?: string;
  },
): string {
  const formMode = opts?.formMode ?? 'normal';
  const sexTag = composeRosterSubjectTag(entry);
  const genderWord = sexTag === '1boy' ? 'male' : sexTag === '1other' ? 'androgynous character' : 'female';

  const nl = entry.nlLock.trim();
  const hair = stripMetaForNatural(entry.fields.hair);
  const eyes = stripMetaForNatural(entry.fields.eyes);
  const skin = stripMetaForNatural(entry.fields.skin);
  const body = stripMetaForNatural(entry.fields.body);
  const extra = stripMetaForNatural(entry.fields.extra);
  const fandom = stripMetaForNatural(entry.fields.fandom);
  const allowOutfit =
    opts?.includeDefaultOutfit !== false &&
    (formMode === 'normal' || formMode === 'chibi');
  const outfit = allowOutfit ? stripMetaForNatural(entry.fields.outfit) : '';
  const cleanRaw = stripMetaForNatural(entry.rawTags);

  if (formMode === 'full_animal') {
    const colorWord = extractPrimaryHairColorWord(`${hair} ${cleanRaw}`);
    const cleanEyes = splitCommaClean(eyes)
      .filter((t) => !HUMAN_EYE_MAKEUP_OR_SHAPE_RE.test(t))
      .join(', ');
    const cues = [
      cleanEyes ? `eye color: ${cleanEyes}` : '',
      colorWord ? `coat/fur palette inspired by original ${colorWord} hair` : '',
    ].filter(Boolean);
    return cues.length > 0
      ? `Transformed non-human animal form (do NOT draw a human body; inherit ${cues.join('; ')})`
      : 'Transformed non-human animal form (do NOT draw a human body)';
  }

  const stripAdultProportions = formMode === 'age_shift' || formMode === 'chibi';
  const dynamicOverridesHair = EXPLICIT_HAIRSTYLE_OVERRIDE_RE.test(opts?.dynamicTags ?? '');
  const hairForLock = dynamicOverridesHair
    ? (extractPrimaryHairColorWord(hair) ? `${extractPrimaryHairColorWord(hair)} hair color (styled as described in current scene)` : '')
    : hair;

  if (nl && !stripAdultProportions && !dynamicOverridesHair) {
    const lowNl = nl.toLowerCase();
    const supplements: string[] = [];
    if (hair && !splitCommaClean(hair).some((t) => lowNl.includes(t.toLowerCase()))) {
      supplements.push(`hair: ${hair}`);
    }
    if (eyes && !splitCommaClean(eyes).some((t) => lowNl.includes(t.toLowerCase()))) {
      supplements.push(`eyes: ${eyes}`);
    }
    if (extra && !splitCommaClean(extra).some((t) => lowNl.includes(t.toLowerCase()))) {
      supplements.push(`distinguishing marks: ${extra}`);
    }
    if (outfit && !splitCommaClean(outfit).some((t) => lowNl.includes(t.toLowerCase()))) {
      supplements.push(`default attire: ${outfit}`);
    }
    const baseSentence = nl.endsWith('.') ? nl.slice(0, -1) : nl;
    return supplements.length > 0 ? `${baseSentence} (${supplements.join('; ')})` : baseSentence;
  }

  const labeled: string[] = [
    formMode === 'age_shift'
      ? `${genderWord} (age-shifted / childhood proportions as specified in current scene)`
      : formMode === 'chibi'
        ? `${genderWord} (stylized super-deformed chibi proportions)`
        : genderWord,
  ];
  if (fandom) labeled.push(`character identity: ${fandom}`);
  if (hairForLock) labeled.push(`hair: ${hairForLock}`);
  if (eyes) labeled.push(`eyes: ${eyes}`);
  if (skin) labeled.push(`skin tone: ${skin}`);
  if (!stripAdultProportions && body) labeled.push(`build/physique: ${body}`);
  if (extra) {
    const filteredExtra = stripAdultProportions
      ? splitCommaClean(extra).filter((t) => !ADULT_PHYSIQUE_CONFLICT_RE.test(t)).join(', ')
      : extra;
    if (filteredExtra) labeled.push(`signature facial/body marks: ${filteredExtra}`);
  }
  const filteredRaw = stripAdultProportions
    ? splitCommaClean(cleanRaw).filter((t) => !ADULT_PHYSIQUE_CONFLICT_RE.test(t)).join(', ')
    : cleanRaw;
  if (!hairForLock && !eyes && !body && !extra && filteredRaw) {
    labeled.push(`appearance traits: ${filteredRaw}`);
  } else if (filteredRaw) {
    const covered = new Set(
      splitCommaClean([fandom, hair, eyes, skin, body, extra].join(', ')).map((x) => x.toLowerCase()),
    );
    const remain = splitCommaClean(filteredRaw).filter((t) => !covered.has(t.toLowerCase()));
    if (remain.length > 0) labeled.push(`additional traits: ${remain.join(', ')}`);
  }
  if (outfit) labeled.push(`default attire (unless overridden by current scene): ${outfit}`);

  return labeled.join('; ');
}

/** 将旧版单槽 `AppearanceAnchor` 粗略拆分进结构化字段，便于直接升级进 GPT 锁脸引擎 */
export function anchorToRosterEntry(
  anchor: AppearanceAnchor | null | undefined,
  role: 'char' | 'user',
  fallbackName: string,
): RosterCharacterEntry | null {
  if (!anchor || anchor.enabled === false) return null;
  const rawTags = splitCommaClean(anchor.tags ?? '')
    .filter((t) => !COUNT_TAGS.has(t.toLowerCase()));
  const outfit = splitCommaClean(anchor.outfitTags ?? '').join(', ');
  if (rawTags.length === 0 && !outfit) return null;

  const hairParts: string[] = [];
  const eyeParts: string[] = [];
  const skinParts: string[] = [];
  const bodyParts: string[] = [];
  const extraParts: string[] = [];

  for (const t of rawTags) {
    const low = t.toLowerCase();
    if (META_STOPWORDS.has(low) || /^(?:artist:|art\s+by\s+)/i.test(t)) continue;
    if (/\b(?:hair|bangs|twintails|ponytail|braid|ahoge|bun|bob cut|hime cut|sidelocks)\b/.test(low)) {
      hairParts.push(t);
    } else if (/\b(?:eyes|pupils|eyelashes|tsurime|tareme|heterochromia|eyebrows)\b/.test(low)) {
      eyeParts.push(t);
    } else if (/\bskin\b|\bpale\b|\btan\b/.test(low)) {
      skinParts.push(t);
    } else if (/\b(?:tall|short|petite|slender|slim|muscular|curvy|breasts|build|broad shoulders|mature|young)\b/.test(low)) {
      bodyParts.push(t);
    } else {
      extraParts.push(t);
    }
  }

  const name = cleanSingleLine(anchor.name) || cleanSingleLine(fallbackName) || (role === 'user' ? 'User' : '角色');
  return {
    id: makeRosterEntryId(name),
    name,
    aliases: [],
    fields: {
      fandom: '',
      sex: normalizeSubjectSex(anchor.subjectTag, role === 'user' ? '1boy' : '1girl'),
      hair: hairParts.join(', '),
      eyes: eyeParts.join(', '),
      skin: skinParts.join(', '),
      body: bodyParts.join(', '),
      extra: extraParts.join(', '),
      outfit,
    },
    rawTags: rawTags.join(', '),
    nlLock: '',
    source: 'card',
    enabled: true,
    updatedAt: anchor.updatedAt || new Date().toISOString(),
  };
}

/**
 * 无损读取柏宝绘 (`baibai_image_char_global` / `chatMetadata.baibai_image_char_tags` / 消息流 `extra.bbiCharChanges`) 角色档案。
 */
export function extractBaiBaiRosterEntries(
  rawStore: unknown,
  chatMessages?: unknown[],
  maxMesId?: number,
): RosterCharacterEntry[] {
  const byName = new Map<string, RosterCharacterEntry>();
  const arr = Array.isArray(rawStore)
    ? rawStore
    : rawStore && typeof rawStore === 'object' && Array.isArray((rawStore as Record<string, unknown>).entries)
      ? ((rawStore as Record<string, unknown>).entries as unknown[])
      : [];

  for (const item of arr) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const normalized = normalizeRosterEntry(
      {
        name: obj.name,
        fields: obj.fields,
        raw: obj.raw ?? obj.tag,
        nl: obj.nl,
        source: 'baibai',
      },
      'baibai',
    );
    if (normalized && hasMeaningfulRosterVisuals(normalized)) {
      byName.set(normalizeRosterKeyName(normalized.name), normalized);
    }
  }

  // 重放柏宝绘存在各楼层 `extra.bbiCharChanges` 中的自动建档与永久变化记录（指定 maxMesId 时仅重放到目标楼层为止，防未来衣服穿越）
  if (Array.isArray(chatMessages)) {
    const upperBound = typeof maxMesId === 'number' && maxMesId >= 0
      ? Math.min(chatMessages.length, maxMesId + 1)
      : chatMessages.length;
    for (let floorIdx = 0; floorIdx < upperBound; floorIdx++) {
      const m = chatMessages[floorIdx];
      if (!m || typeof m !== 'object') continue;
      const msg = m as Record<string, unknown>;
      const swipeId = typeof msg.swipe_id === 'number' ? msg.swipe_id : 0;
      const delta = (msg.extra as Record<string, unknown> | undefined)?.bbiCharChanges as Record<string, unknown> | undefined;
      if (!delta || (typeof delta.swipe === 'number' && delta.swipe !== swipeId) || !Array.isArray(delta.ops)) {
        continue;
      }
      for (const rawOp of delta.ops) {
        if (!rawOp || typeof rawOp !== 'object') continue;
        const op = rawOp as Record<string, unknown>;
        if (op.kind === 'new') {
          const created = normalizeRosterEntry(
            {
              name: op.name,
              fields: op.fields,
              raw: op.raw,
              nl: op.nl,
              source: 'baibai',
            },
            'baibai',
          );
          if (created && hasMeaningfulRosterVisuals(created)) {
            byName.set(normalizeRosterKeyName(created.name), created);
          }
        } else if (op.kind === 'set') {
          const targetKey = normalizeRosterKeyName(String(op.name ?? ''));
          const existing = byName.get(targetKey);
          const field = String(op.field ?? '');
          const val = cleanSingleLine(op.value);
          if (!existing || !val) continue;
          if (field === 'raw') existing.rawTags = val;
          else if (field === 'nl') existing.nlLock = val;
          else if ((CHAR_ROSTER_FIELDS as readonly string[]).includes(field)) {
            existing.fields[field as CharRosterField] = val;
          }
        }
      }
    }
  }

  return [...byName.values()];
}

/**
 * 无损读取智绘姬 (`st-chatu8`) 的 `bananaCharacterPresets`（触发词 + 描述文本 + 参考立绘图像或 `imageId`）。
 */
export function extractChatu8RosterEntries(chatu8Root: unknown): {
  entries: RosterCharacterEntry[];
  pendingImageIds: Record<string, string>;
} {
  const entries: RosterCharacterEntry[] = [];
  const pendingImageIds: Record<string, string> = {};
  if (!chatu8Root || typeof chatu8Root !== 'object') return { entries, pendingImageIds };

  const presets = (chatu8Root as Record<string, unknown>).bananaCharacterPresets;
  if (!presets || typeof presets !== 'object') return { entries, pendingImageIds };

  for (const [presetName, rawVal] of Object.entries(presets as Record<string, unknown>)) {
    if (!rawVal || typeof rawVal !== 'object') continue;
    const val = rawVal as Record<string, unknown>;
    const rawTriggers = cleanSingleLine(val.triggers);
    // 跳过智绘姬自带的未编辑示例模板「默认: 触发词1|触发词2」
    if (presetName === '默认' && (!rawTriggers || rawTriggers === '触发词1|触发词2')) continue;

    const triggerParts = rawTriggers
      .split('|')
      .map((s) => s.trim())
      .filter((s) => Boolean(s) && !/^触发词\d+$/.test(s));

    const mainName = cleanSingleLine(presetName !== '默认' ? presetName : triggerParts[0] || '');
    if (!mainName) continue;

    const conv = val.conversation && typeof val.conversation === 'object'
      ? (val.conversation as Record<string, unknown>)
      : null;
    const userTurn = conv?.user && typeof conv.user === 'object' ? (conv.user as Record<string, unknown>) : null;
    const modelTurn = conv?.model && typeof conv.model === 'object' ? (conv.model as Record<string, unknown>) : null;

    const userText = cleanSingleLine(userTurn?.text);
    const directImg = cleanSingleLine(userTurn?.image) || cleanSingleLine(modelTurn?.image);
    const imgId = cleanSingleLine(userTurn?.imageId) || cleanSingleLine(modelTurn?.imageId);

    const entryId = makeRosterEntryId(mainName);
    const entry: RosterCharacterEntry = {
      id: entryId,
      name: mainName,
      aliases: parseAliasesInput(triggerParts, mainName),
      fields: {
        ...emptyRosterFields(),
        sex: normalizeSubjectSex(userText, '1girl'),
      },
      rawTags: '',
      nlLock: userText,
      ...(directImg ? { refImage: directImg } : {}),
      source: 'chatu8',
      enabled: true,
      updatedAt: new Date().toISOString(),
    };

    if (hasMeaningfulRosterVisuals(entry) || imgId) {
      entries.push(entry);
      if (!directImg && imgId) {
        pendingImageIds[entryId] = imgId;
      }
    }
  }

  return { entries, pendingImageIds };
}

/** 造出按角色卡分桶的 `cardRoster` 存储键（保证同卡所有聊天存档共享，换卡自动隔离） */
export function makeCardRosterKey(cardAvatar: string, nameOrId: string): string {
  const id = nameOrId.startsWith('rc_') ? nameOrId : makeRosterEntryId(nameOrId);
  return `${String(cardAvatar || '').trim()}::${id}`;
}

/**
 * 合并当前角色卡与聊天的完整生效角色锁脸名册：
 * 优先级：本聊天临时覆盖 (`chatEntries`) > 本角色卡共用锁脸库 (`cardEntries`) > 柏宝绘本聊天建档 (`baibaiChatEntries`) > 全局角色库 (`globalEntries`) > 单槽底包。
 * 同时处理：
 * - 「直接用角色卡封面锁脸」(`useCardAvatarRef` + `cardAvatarUrl`)：自动挂接卡面原图到目标角色（即使未手填文字特征也能作为参考图生效）；
 * - 「按需开启 User 锁脸」(`enableUserLock`)：为 `false` 时不注入 User 固定脸，为 `true` 时锁定 User 五官并可选附带 User 头像垫图 (`useUserAvatarRef`)。
 */
export function mergeEffectiveRoster(opts: {
  chatEntries?: RosterCharacterEntry[];
  cardEntries?: RosterCharacterEntry[];
  baibaiChatEntries?: RosterCharacterEntry[];
  globalEntries?: RosterCharacterEntry[];
  charAnchor?: AppearanceAnchor | null;
  charName?: string;
  userAnchor?: AppearanceAnchor | null;
  userName?: string;
  /** 是否按需启用 User 锁脸（未传时兼容旧调用默认为 true；面板开关关闭时传 false 即可不锁 User） */
  enableUserLock?: boolean;
  /** 是否直接用当前角色卡封面原图作为主角锁脸参考图 */
  useCardAvatarRef?: boolean;
  cardAvatarUrl?: string;
  cardAvatarMatchName?: string;
  /** 开启 User 锁脸时，是否同时直接用当前穿戴的 User 头像作为锁脸参考图 */
  useUserAvatarRef?: boolean;
  userAvatarUrl?: string;
  includeDisabled?: boolean;
}): {
  entries: RosterCharacterEntry[];
  lockedGlobalNames: Set<string>;
} {
  const seenNames = new Set<string>();
  const localOverrideNames = new Set<string>();
  const lockedGlobalNames = new Set<string>();
  const merged: RosterCharacterEntry[] = [];
  const allowUser = opts.enableUserLock !== false;
  const userNorm = normalizeRosterKeyName(opts.userName || '');

  const register = (entry: RosterCharacterEntry | null, tier: 'chat' | 'card' | 'baibaiChat' | 'global' | 'fallback') => {
    if (!entry) return;
    const key = normalizeRosterKeyName(entry.name);
    if (!key) return;
    // 旧版单槽 fallbackUser 受 enableUserLock 开关控制；用户在全局库或本卡库手动建档的角色卡直接由该卡片自身的 enabled 开关控制！
    if (tier === 'fallback' && !allowUser && userNorm && key === userNorm) return;
    if (tier === 'chat' || tier === 'card') localOverrideNames.add(key);
    if (seenNames.has(key)) return;
    seenNames.add(key);
    if (tier === 'global' && !localOverrideNames.has(key)) {
      lockedGlobalNames.add(key);
    }
    if (!opts.includeDisabled && entry.enabled === false) return;
    if (!opts.includeDisabled && !hasMeaningfulRosterVisuals(entry)) return;
    merged.push({ ...entry, fields: { ...entry.fields } });
  };

  for (const e of opts.chatEntries ?? []) register(e, 'chat');
  for (const e of opts.cardEntries ?? []) register(e, 'card');
  for (const e of opts.baibaiChatEntries ?? []) register(e, 'baibaiChat');
  for (const e of opts.globalEntries ?? []) register(e, 'global');

  const fallbackChar = anchorToRosterEntry(opts.charAnchor, 'char', opts.charName || '角色');
  register(fallbackChar, 'fallback');
  if (allowUser) {
    const fallbackUser = anchorToRosterEntry(opts.userAnchor, 'user', opts.userName || 'User');
    register(fallbackUser, 'fallback');
  }

  // 1) 直接用角色卡封面原图锁脸（免上传直连 `/characters/<avatar>`）
  const cardCoverUrl = cleanSingleLine(opts.cardAvatarUrl);
  if (opts.useCardAvatarRef && cardCoverUrl) {
    const targetName = cleanSingleLine(opts.cardAvatarMatchName) || cleanSingleLine(opts.charName);
    const targetNorm = normalizeRosterKeyName(targetName);
    if (targetName && targetNorm) {
      const hit = merged.find(
        (e) =>
          normalizeRosterKeyName(e.name) === targetNorm ||
          e.aliases.some((al) => normalizeRosterKeyName(al) === targetNorm),
      );
      if (hit) {
        if (!hit.refImage) hit.refImage = cardCoverUrl;
      } else if (!looksLikeBookOrCardTitle(targetName) || cleanSingleLine(opts.cardAvatarMatchName)) {
        merged.unshift({
          id: makeRosterEntryId(targetName),
          name: targetName,
          aliases: [],
          fields: {
            ...emptyRosterFields(),
            sex: normalizeSubjectSex(opts.charAnchor?.subjectTag, '1girl'),
          },
          rawTags: '',
          nlLock: '',
          refImage: cardCoverUrl,
          source: 'card',
          enabled: true,
          updatedAt: new Date().toISOString(),
        });
      }
    }
  }

  // 2) 开启 User 锁脸且勾选「直接用 User 头像垫图」时，自动挂接当前 User 头像
  const uCoverUrl = cleanSingleLine(opts.userAvatarUrl);
  if (allowUser && opts.useUserAvatarRef && uCoverUrl && opts.userName?.trim()) {
    const uName = opts.userName.trim();
    const hitUser = merged.find(
      (e) =>
        normalizeRosterKeyName(e.name) === userNorm ||
        e.aliases.some((al) => normalizeRosterKeyName(al) === userNorm),
    );
    if (hitUser) {
      if (!hitUser.refImage) hitUser.refImage = uCoverUrl;
    } else {
      merged.push({
        id: makeRosterEntryId(uName),
        name: uName,
        aliases: [],
        fields: {
          ...emptyRosterFields(),
          sex: normalizeSubjectSex(opts.userAnchor?.subjectTag, '1boy'),
        },
        rawTags: '',
        nlLock: '',
        refImage: uCoverUrl,
        source: 'card',
        enabled: true,
        updatedAt: new Date().toISOString(),
      });
    }
  }

  return { entries: merged, lockedGlobalNames };
}

/** 渲染给 AI 导演阅读的【角色固定外貌锁脸库】提示文本 */
export function formatRosterForDirectorPrompt(
  entries: RosterCharacterEntry[],
  lockedGlobalNames?: ReadonlySet<string>,
): string {
  if (!entries.length) {
    return '【角色固定外貌锁脸库】（当前尚无已建档角色；若正文中出现具名人物，请在顶层 newCharacters 中为其提取固定发色发型、瞳色眼型与外貌锚点建档）';
  }
  const lines = entries.map((e) => {
    const key = normalizeRosterKeyName(e.name);
    const isLocked = Boolean(lockedGlobalNames?.has(key));
    const aliasText = e.aliases.length > 0 ? `（别名/称呼: ${e.aliases.join(' / ')}）` : '';
    const lockBadge = isLocked ? ' [全局锁定]' : '';
    const details: string[] = [];
    for (const f of CHAR_ROSTER_FIELDS) {
      const val = e.fields[f]?.trim();
      if (val) details.push(`${CHAR_ROSTER_FIELD_LABELS[f]}=${val}`);
    }
    if (!details.length && e.rawTags.trim()) details.push(`外貌Tag=${e.rawTags.trim()}`);
    if (e.nlLock.trim()) details.push(`锁脸肖像=${e.nlLock.trim()}`);
    return `- ${e.name}${aliasText}${lockBadge}：${details.join('；') || '已建档'}`;
  });
  return [
    '【角色固定外貌锁脸库（铁律：凡是下方已建档角色出镜，nlSummary 与提示词中的发色、发型、瞳色、体型、泪痣/眼镜等标志特征必须 100% 严格照搬库内设定，绝不允许换色或随机发挥！）】',
    ...lines,
  ].join('\n');
}

/** 判断一个名字是否像作品书名/世界书名而非具体人名（例如 `高位禁锢_精修世界书_全205章`） */
export function looksLikeBookOrCardTitle(name: string): boolean {
  const s = String(name ?? '').trim();
  if (!s) return true;
  if (s.length > 18) return true;
  if (/[_｜|《》【】〔〕]/.test(s)) return true;
  if (/(?:世界书|精修|全\d+章|模拟器|修罗场|群像|合集|版|v\d+\.\d+)/i.test(s)) return true;
  return false;
}

/**
 * 从 AI 导演返回的根 JSON 中提取本楼首次登场的新建档角色（兼容 `newCharacters: [...]` 与柏宝绘式 `changes: [{kind:"new"}]`）。
 * 自动过滤：空白无特征项、通用路人统称、书名/卡名误判、以及已在角色库或全局锁定库中的同名角色。
 */
export function parseDirectorNewCharacters(
  rawTextOrObj: unknown,
  opts?: {
    existingEntries?: RosterCharacterEntry[];
    lockedGlobalNames?: ReadonlySet<string>;
    cardTitleToIgnore?: string;
  },
): RosterCharacterEntry[] {
  let rootObj: Record<string, unknown> | null = null;
  if (typeof rawTextOrObj === 'string') {
    const extracted = extractDirectorJsonValue(rawTextOrObj);
    if (extracted.found && extracted.value && typeof extracted.value === 'object' && !Array.isArray(extracted.value)) {
      rootObj = extracted.value as Record<string, unknown>;
    }
  } else if (rawTextOrObj && typeof rawTextOrObj === 'object' && !Array.isArray(rawTextOrObj)) {
    rootObj = rawTextOrObj as Record<string, unknown>;
  }
  if (!rootObj) return [];

  const knownKeys = new Set<string>();
  for (const e of opts?.existingEntries ?? []) {
    knownKeys.add(normalizeRosterKeyName(e.name));
    for (const al of e.aliases) knownKeys.add(normalizeRosterKeyName(al));
  }
  for (const k of opts?.lockedGlobalNames ?? []) {
    knownKeys.add(normalizeRosterKeyName(k));
  }

  const cardTitleNorm = opts?.cardTitleToIgnore && looksLikeBookOrCardTitle(opts.cardTitleToIgnore)
    ? normalizeRosterKeyName(opts.cardTitleToIgnore)
    : '';

  const rawList: unknown[] = [];
  if (Array.isArray(rootObj.newCharacters)) rawList.push(...rootObj.newCharacters);
  if (Array.isArray(rootObj.new_characters)) rawList.push(...rootObj.new_characters);
  if (Array.isArray(rootObj.changes)) {
    for (const ch of rootObj.changes) {
      if (ch && typeof ch === 'object' && ((ch as Record<string, unknown>).kind === 'new' || (ch as Record<string, unknown>).field === 'new')) {
        rawList.push(ch);
      }
    }
  }

  const out: RosterCharacterEntry[] = [];
  for (const rawItem of rawList) {
    const entry = normalizeRosterEntry(rawItem, 'ai');
    if (!entry) continue;
    const key = normalizeRosterKeyName(entry.name);
    if (!key || GENERIC_NON_CHARACTER_NAMES.has(key) || GENERIC_NON_CHARACTER_NAMES.has(entry.name)) continue;
    if (cardTitleNorm && key === cardTitleNorm) continue;
    if (looksLikeBookOrCardTitle(entry.name)) continue;
    if (knownKeys.has(key)) continue;
    // 自动建档要求至少提取出了发色/瞳色/自然语言锁脸句/有效外貌 Tag 之一，避免写入空壳
    if (!entry.fields.hair && !entry.fields.eyes && !entry.nlLock && !entry.rawTags) continue;
    knownKeys.add(key);
    out.push(entry);
  }
  return out;
}

/** 归一化单个分镜里的 `presentCharacters` 字段（同时兼容字符串数组与对象数组） */
export function normalizePresentCharacters(raw: unknown): SceneCharacterAppearance[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: SceneCharacterAppearance[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const name = cleanSingleLine(item);
      const k = normalizeRosterKeyName(name);
      if (!name || seen.has(k) || GENERIC_NON_CHARACTER_NAMES.has(k)) continue;
      seen.add(k);
      out.push({ name });
    } else if (item && typeof item === 'object') {
      const obj = item as Record<string, unknown>;
      const name = cleanSingleLine(obj.name ?? obj.character);
      const k = normalizeRosterKeyName(name);
      if (!name || seen.has(k) || GENERIC_NON_CHARACTER_NAMES.has(k)) continue;
      seen.add(k);
      const dyn = cleanSingleLine(obj.dynamicTags ?? obj.dynamic ?? obj.tags ?? obj.tag ?? obj.attire);
      const nl = cleanSingleLine(obj.nl ?? obj.nlSummary);
      const form = normalizeCharacterFormMode(obj.form ?? obj.formMode ?? obj.morphState);
      const rawContinuity = obj.continuity;
      const continuity = rawContinuity && typeof rawContinuity === 'object'
        ? rawContinuity as Record<string, unknown>
        : undefined;
      const pose = cleanSingleLine(continuity?.pose);
      const relativePosition = cleanSingleLine(continuity?.relativePosition ?? continuity?.relative ?? continuity?.position);
      const temporaryAction = cleanSingleLine(continuity?.temporaryAction ?? continuity?.action);
      const entryObj: SceneCharacterAppearance = { name };
      if (dyn) entryObj.dynamicTags = dyn;
      if (typeof obj.negativeTags === 'string' && obj.negativeTags.trim()) entryObj.negativeTags = cleanSingleLine(obj.negativeTags);
      if (obj.center && typeof obj.center === 'object') {
        const { x, y } = obj.center as Record<string, unknown>;
        if (typeof x === 'number' && typeof y === 'number' && x >= 0 && x <= 1 && y >= 0 && y <= 1) entryObj.center = { x, y };
      }
      if (nl) entryObj.nl = nl;
      if (form) entryObj.form = form;
      if (pose || relativePosition || temporaryAction) {
        entryObj.continuity = {
          ...(pose ? { pose } : {}),
          ...(relativePosition ? { relativePosition } : {}),
          ...(temporaryAction ? { temporaryAction } : {}),
        };
      }
      out.push(entryObj);
    }
  }
  return out;
}

function findEntryByNameOrAlias(roster: RosterCharacterEntry[], queryName: string): RosterCharacterEntry | null {
  const q = normalizeRosterKeyName(queryName);
  if (!q) return null;
  for (const e of roster) {
    if (normalizeRosterKeyName(e.name) === q) return e;
  }
  for (const e of roster) {
    if (e.aliases.some((al) => normalizeRosterKeyName(al) === q)) return e;
  }
  return null;
}

/**
 * 确定性识别某张分镜实际出镜的所有已建档人物（最多取前 4 人，按剧情主次排序）：
 * 1. `cast === 'scenery'` 纯空镜强制返回空数组；
 * 2. 优先匹配导演明确指认的 `presentCharacters`（按名字或别名命中角色锁脸库）；
 * 3. 再扫描本张画面的 `anchorText`、所属自然段原文、`captionZh` 与 `nlSummary` 中出现的角色名/别名（长词优先防短名误伤）；
 * 4. 最后结合 `cast`（`char` / `user` / `both`）回退绑定主角或 User，确保单人特写即使正文中只写代词“他/她”也能稳稳锁脸！
 */
export function resolveSceneCharacters(opts: {
  cast: 'char' | 'user' | 'both' | 'scenery';
  presentCharacters?: SceneCharacterAppearance[];
  charDynamicTags?: string;
  userDynamicTags?: string;
  anchorText?: string;
  paragraphText?: string;
  captionZh?: string;
  nlSummary?: string;
  roster: RosterCharacterEntry[];
  charName?: string;
  userName?: string;
}): ResolvedSceneCharacter[] {
  if (opts.cast === 'scenery' || !opts.roster.length) return [];

  const activeRoster = opts.roster.filter((e) => e.enabled !== false && hasMeaningfulRosterVisuals(e));
  if (!activeRoster.length) return [];

  const picked = new Map<string, ResolvedSceneCharacter>();
  const userNorm = normalizeRosterKeyName(opts.userName || '');
  const charNorm = normalizeRosterKeyName(opts.charName || '');

  const isUserEntryFn = (entry: RosterCharacterEntry): boolean =>
    Boolean(userNorm && (normalizeRosterKeyName(entry.name) === userNorm || entry.aliases.some((a) => normalizeRosterKeyName(a) === userNorm)));

  let assignedPrimaryCharDyn = false;
  const fallbackDynamicFor = (entry: RosterCharacterEntry): string => {
    const key = normalizeRosterKeyName(entry.name);
    if (isUserEntryFn(entry)) return String(opts.userDynamicTags ?? '').trim();
    if (!assignedPrimaryCharDyn || (charNorm && key === charNorm)) {
      assignedPrimaryCharDyn = true;
      return String(opts.charDynamicTags ?? '').trim();
    }
    return '';
  };

  const explicitPresent = opts.presentCharacters ?? [];
  const presentMentionsUser = explicitPresent.some((pc) => {
    const k = normalizeRosterKeyName(pc.name);
    return (userNorm && (k === userNorm || k.includes(userNorm))) || k === 'user' || k === '玩家' || k === '你';
  });

  // 1) 导演显式指认的 `presentCharacters`
  for (const pc of explicitPresent) {
    const hit = findEntryByNameOrAlias(activeRoster, pc.name);
    if (!hit) continue;
    if (picked.has(hit.id)) continue;
    const dyn = pc.dynamicTags?.trim() || fallbackDynamicFor(hit);
    if (!isUserEntryFn(hit) && pc.dynamicTags?.trim()) assignedPrimaryCharDyn = true;
    const cleanNl = pc.nl?.trim();
    picked.set(hit.id, {
      entry: hit,
      dynamicTags: dyn,
      ...(pc.negativeTags ? { negativeTags: pc.negativeTags } : {}),
      ...(pc.center ? { center: pc.center } : {}),
      ...(cleanNl ? { nl: cleanNl } : {}),
      ...(pc.form ? { form: pc.form } : {}),
      ...(pc.continuity ? { continuity: pc.continuity } : {}),
    });
  }

  // 2) 原句与画面摘要文本中的角色名/别名确定性扫描：
  //    注意：若导演已明确给出 `presentCharacters` 出镜名单，绝不再去整段 `paragraphText` 里乱抓仅在对话里被顺嘴提到的场外 NPC（防止 1男1女 对手戏把场外短发男配抓进来变成双男）！
  const scanCorpus = (
    explicitPresent.length > 0
      ? [opts.anchorText, opts.captionZh]
      : [opts.anchorText, opts.paragraphText, opts.captionZh, opts.nlSummary]
  )
    .filter(Boolean)
    .join('\n')
    .toLowerCase();

  // 若导演明确指认了 User 与某角色双人同框（如 presentCharacters=[男主, 女主User]），且男主已命中锁库而 User 未入库，不再扫描塞入无关场外第三人抢占 User 位置
  const skipExtraNpcScan = explicitPresent.length >= 2 && presentMentionsUser && picked.size >= explicitPresent.length - 1;

  if (scanCorpus && !skipExtraNpcScan) {
    const candidates: Array<{ token: string; entry: RosterCharacterEntry }> = [];
    for (const e of activeRoster) {
      for (const tok of [e.name, ...e.aliases]) {
        const cleanTok = tok.trim().toLowerCase();
        // 中文 >= 2 字或英文 >= 3 字母才参与自动文本扫描，防单字误匹配
        const isCjk = /[\u4e00-\u9fa5]/.test(cleanTok);
        if ((isCjk && cleanTok.length >= 2) || (!isCjk && cleanTok.length >= 3)) {
          candidates.push({ token: cleanTok, entry: e });
        }
      }
    }
    candidates.sort((a, b) => b.token.length - a.token.length);

    for (const { token, entry } of candidates) {
      if (picked.has(entry.id)) continue;
      // 若导演明确判定只画玩家 (`cast === 'user'`)，文本扫描不再强塞非玩家角色；同理 `cast === 'char'` 且未在 presentCharacters 点名玩家时不强塞玩家
      const isUserEntry = isUserEntryFn(entry);
      if (opts.cast === 'user' && !isUserEntry) continue;
      if (opts.cast === 'char' && isUserEntry && !explicitPresent.length) continue;

      if (scanCorpus.includes(token)) {
        picked.set(entry.id, { entry, dynamicTags: fallbackDynamicFor(entry) });
      }
    }
  }

  // 3) 代词楼层保底：若正文只写“他低头看过来”而没提名字，按 cast 绑定主角 / User（若已由名字匹配出 >=2 位在场角色，不再强行塞入未点名的 User，防止双男主对手戏误闯入 User）
  if ((opts.cast === 'char' && picked.size === 0) || (opts.cast === 'both' && picked.size < 2)) {
    const hasNonUser = [...picked.values()].some(
      (x) => !userNorm || normalizeRosterKeyName(x.entry.name) !== userNorm,
    );
    if (!hasNonUser) {
      const mainChar = (opts.charName ? findEntryByNameOrAlias(activeRoster, opts.charName) : null)
        ?? (activeRoster.filter((e) => !userNorm || normalizeRosterKeyName(e.name) !== userNorm).length === 1
          ? activeRoster.find((e) => !userNorm || normalizeRosterKeyName(e.name) !== userNorm) ?? null
          : null);
      if (mainChar && !picked.has(mainChar.id)) {
        picked.set(mainChar.id, { entry: mainChar, dynamicTags: String(opts.charDynamicTags ?? '').trim() });
      }
    }
  }

  if (opts.cast === 'user' || (opts.cast === 'both' && picked.size < 2)) {
    const userEntry = opts.userName ? findEntryByNameOrAlias(activeRoster, opts.userName) : null;
    if (userEntry && !picked.has(userEntry.id)) {
      picked.set(userEntry.id, { entry: userEntry, dynamicTags: String(opts.userDynamicTags ?? '').trim() });
    }
  }

  return [...picked.values()].slice(0, 4);
}

// ------------------------------------------------ 一键扫描全卡/世界书/近期聊天建立角色锁脸库 ---

export function buildRosterAutoExtractPrompt(opts: {
  cardName: string;
  cardDesc: string;
  worldInfoText?: string;
  bookMemoryText?: string;
  recentChatText?: string;
  userName?: string;
  userDesc?: string;
  existingNames?: string[];
}): { system: string; user: string } {
  const existingHint = opts.existingNames && opts.existingNames.length > 0
    ? `当前库内已有角色（若设定中有更完整准确的五官细节可一并补全返回）：${opts.existingNames.join('、')}`
    : '';

  const system = [
    '你是视觉小说与角色插画的「人物外貌档案建档师」。',
    '请阅读下方提供的角色卡设定、世界书人物设定、实时角色快照、User 人设与近期聊天正文，把本作品中所有具名主要人物（含单卡主角、群像卡多位男女主、重要配角，以及有外貌描写的玩家 User）逐一提取为【固定五官锁脸档案】。',
    '硬性规则：',
    '1. 只为真实具名人物建档（填写人物真实姓名，切勿把作品书名/世界书名/“路人”当成角色名）。',
    '2. 分项字段（sex / hair / eyes / skin / body / extra / outfit）统一用简洁准确的英文绘画短语（逗号分隔）：',
    '   - sex: "1girl" 或 "1boy" 或 "1other"',
    '   - hair（必填核心锚点）: 必须同时写明发色 + 长度/发型/刘海（如 "short jet-black hair, parted bangs" 或 "long wavy silver hair, sidelocks"）',
    '   - eyes（必填核心锚点）: 必须写明瞳色 + 眼型气质（如 "narrow dark grey eyes, sharp gaze" 或 "bright golden eyes, long eyelashes"）',
    '   - skin: 肤色（如 "pale skin", "fair skin", "tan skin"，未提及可留空）',
    '   - body: 身高体型与年龄感（如 "tall slender young man, broad shoulders" 或 "petite curvy girl"）',
    '   - extra: 设定明确写有的长期固定面部/身体特征（如泪痣 "small mole under left eye"、眉骨旧疤等；未提及的细节一律留空，不脑补，只提取真实物理外观，忽略性格与修辞描写）',
    '   - outfit: 常驻代表性基础穿搭（英文短语；若常换装可只写代表风格或留空）',
    '3. nlLock（GPT 锁脸核心句，必填）：用 1 句高度具象的英文自然语言肖像描述把该人物的性别年龄感、发色发型、瞳色眼型、肤色体型与面部标志物完整串起来（供 GPT / image-2 锁死同一张脸，切勿写具体场景动作）。',
    '4. aliases：提取正文中对该人物常用的称呼/小名/姓氏简称（如 ["某称呼"]，没有则填 []）。',
    '5. 严格只输出如下 JSON 对象，不要输出任何额外解释：',
    '{',
    '  "characters": [',
    '    {',
    '      "name": "人物姓名",',
    '      "aliases": ["常用称呼1"],',
    '      "sex": "1boy",',
    '      "hair": "short black hair, messy bangs",',
    '      "eyes": "cold dark grey eyes, narrow eyes",',
    '      "skin": "pale skin",',
    '      "body": "tall slender man, broad shoulders",',
    '      "extra": "tiny mole under right eye",',
    '      "outfit": "dark outer garment, white inner top",',
    '      "nlLock": "A tall, pale-skinned young man with messy short jet-black hair, narrow cold dark-grey eyes, broad shoulders, and a tiny mole under his right eye."',
    '    }',
    '  ]',
    '}',
  ].join('\n');

  const blocks: string[] = [];
  if (opts.cardName) blocks.push(`角色卡标题：${opts.cardName}`);
  if (existingHint) blocks.push(existingHint);
  if (opts.cardDesc.trim()) blocks.push(`<角色卡主设定>\n${opts.cardDesc.trim().slice(0, 4500)}\n</角色卡主设定>`);
  if (opts.worldInfoText?.trim()) blocks.push(`<关联世界书人物与背景设定>\n${opts.worldInfoText.trim().slice(0, 6500)}\n</关联世界书人物与背景设定>`);
  if (opts.bookMemoryText?.trim()) blocks.push(`<柏宝书实时人物档案>\n${opts.bookMemoryText.trim().slice(0, 2000)}\n</柏宝书实时人物档案>`);
  if (opts.userName || opts.userDesc?.trim()) {
    blocks.push(`<玩家 User 人设（姓名：${opts.userName || 'User'}）>\n${(opts.userDesc || '未填详细外貌，若正文中提及外貌可按正文提取，否则可跳过').trim().slice(0, 1800)}\n</玩家 User 人设>`);
  }
  if (opts.recentChatText?.trim()) blocks.push(`<近期剧情正文节选>\n${opts.recentChatText.trim().slice(-3500)}\n</近期剧情正文节选>`);

  return {
    system,
    user: `${blocks.join('\n\n')}\n\n请直接输出包含全部具名人物锁脸档案的 JSON 对象：`,
  };
}

export function parseRosterAutoExtractResponse(rawText: string, cardTitleToIgnore?: string): RosterCharacterEntry[] {
  const extracted = extractDirectorJsonValue(rawText);
  if (!extracted.found) {
    throw new Error('模型未返回可识别的人物建档 JSON');
  }
  const parsed: unknown = extracted.value;

  const rawItems: unknown[] = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).characters)
      ? ((parsed as Record<string, unknown>).characters as unknown[])
      : [];

  const cardNorm = cardTitleToIgnore && looksLikeBookOrCardTitle(cardTitleToIgnore)
    ? normalizeRosterKeyName(cardTitleToIgnore)
    : '';
  const seen = new Set<string>();
  const out: RosterCharacterEntry[] = [];

  for (const item of rawItems) {
    const entry = normalizeRosterEntry(item, 'ai');
    if (!entry || !hasMeaningfulRosterVisuals(entry)) continue;
    const key = normalizeRosterKeyName(entry.name);
    if (!key || seen.has(key) || GENERIC_NON_CHARACTER_NAMES.has(key)) continue;
    if (cardNorm && key === cardNorm) continue;
    seen.add(key);
    out.push(entry);
  }
  return out;
}

// ------------------------------------------------ 导图建角色命名推断 · 搜索过滤 · 角色包互通导入导出 ---

const GENERIC_IMAGE_FILENAME_RE = /^(?:img|image|illust|pic|photo|screenshot|screen|download|untitled|output|sample|nai|comfyui|sd|temp|file|avatar|card|cover|微信图片|截图|图片|未命名)(?:[-_\s#@.]*\d+)*$/i;

/**
 * 从导入的图片文件名中智能推断候选角色姓名：
 * - 自动剥离扩展名、尾随日期时间戳与常见无意义前缀（如 `illust_20261205_...`、`微信图片_2026...` 返回空串供玩家手填）；
 * - 若文件名形如 `陆沉_西装立绘.png` 或 `苏晚 (常服).webp`，保留有意义的主体名。
 */
export function inferCharacterNameFromFileName(fileName: string): string {
  const noExt = String(fileName ?? '')
    .trim()
    .replace(/\.[a-z0-9]{2,6}$/i, '')
    .trim();
  if (!noExt || GENERIC_IMAGE_FILENAME_RE.test(noExt)) return '';
  if (/^[0-9a-f-]{12,}$/i.test(noExt) || /^\d+$/.test(noExt)) return '';

  const cleaned = noExt
    .replace(/[-_@\s]+\d{6,}(?:[-_]\d+)*$/g, '')
    .replace(/\s*\(\d+\)\s*$/g, '')
    .trim();
  if (!cleaned || GENERIC_IMAGE_FILENAME_RE.test(cleaned)) return '';
  if (looksLikeBookOrCardTitle(cleaned)) return '';
  return cleaned.slice(0, 32);
}

/** 角色库即时搜索匹配（支持按姓名、别名、分项特征词、整串 Tag 与自然语言描述过滤） */
export function matchRosterEntrySearch(entry: RosterCharacterEntry, query: string): boolean {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return true;
  if (entry.name.toLowerCase().includes(q)) return true;
  if (entry.aliases.some((a) => a.toLowerCase().includes(q))) return true;
  if (entry.rawTags.toLowerCase().includes(q)) return true;
  if (entry.nlLock.toLowerCase().includes(q)) return true;
  for (const k of CHAR_ROSTER_FIELDS) {
    if ((entry.fields[k] || '').toLowerCase().includes(q)) return true;
  }
  return false;
}

/** 导出角色库为标准可分享 JSON（保留分项外貌、触发词别名与参考图） */
export function buildRosterJsonExport(entries: RosterCharacterEntry[], scope = 'roster'): string {
  return JSON.stringify(
    {
      format: 'starmap-char-roster',
      version: 1,
      scope,
      exportedAt: new Date().toISOString(),
      characters: entries,
    },
    null,
    2,
  );
}

/**
 * 解析外部导入的角色库 JSON 文件，同时无损兼容：
 * 1. 星港标准角色包 `{ format: 'starmap-char-roster', characters: [...] }`；
 * 2. 柏宝绘 (`ST-BaiBai-Image`) 导出的角色数组 `[...]` 或 `{ entries: [...] }`；
 * 3. 智绘姬 (`st-chatu8`) 的 `{ bananaCharacterPresets: {...} }` 或预设字典。
 */
export function parseRosterJsonImport(rawText: string): RosterCharacterEntry[] {
  let json: unknown;
  try {
    json = JSON.parse(String(rawText ?? '').trim());
  } catch {
    throw new Error('所选文件不是有效的 JSON 格式');
  }
  if (!json || typeof json !== 'object') {
    throw new Error('角色库 JSON 内容为空');
  }

  // 1) 数组或 { characters / entries }
  if (Array.isArray(json)) {
    const out: RosterCharacterEntry[] = [];
    for (const item of json) {
      const e = normalizeRosterEntry(item, 'manual');
      if (e && hasMeaningfulRosterVisuals(e)) out.push(e);
    }
    return out;
  }

  const root = json as Record<string, unknown>;
  if (Array.isArray(root.characters) || Array.isArray(root.entries)) {
    const arr = (Array.isArray(root.characters) ? root.characters : root.entries) as unknown[];
    const out: RosterCharacterEntry[] = [];
    for (const item of arr) {
      const e = normalizeRosterEntry(item, 'manual');
      if (e && hasMeaningfulRosterVisuals(e)) out.push(e);
    }
    return out;
  }

  // 2) 智绘姬 bananaCharacterPresets（包裹在根下或直接为字典）
  if (root.bananaCharacterPresets && typeof root.bananaCharacterPresets === 'object') {
    return extractChatu8RosterEntries(root).entries;
  }
  const vals = Object.values(root);
  if (vals.length > 0 && vals.some((v) => v && typeof v === 'object' && ('triggers' in (v as object) || 'conversation' in (v as object)))) {
    return extractChatu8RosterEntries({ bananaCharacterPresets: root }).entries;
  }

  // 3) 单条角色对象
  const single = normalizeRosterEntry(root, 'manual');
  if (single && hasMeaningfulRosterVisuals(single)) return [single];

  return [];
}

// ------------------------------------------------ 按楼层演进的角色外貌时间线快照 ---

export const MAX_FLOOR_SNAPSHOTS_PER_CHAR = 24;

export function normalizeFloorSnapshots(raw: unknown): CharacterFloorSnapshot[] {
  if (!Array.isArray(raw)) return [];
  const byFloor = new Map<number, CharacterFloorSnapshot>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const mesId = Number(o.mesId);
    if (!Number.isInteger(mesId) || mesId < 0) continue;
    const outfit = splitCommaClean(cleanSingleLine(o.outfit ?? o.outfitTags)).join(', ');
    const hair = splitCommaClean(cleanSingleLine(o.hair)).join(', ') || undefined;
    const extra = splitCommaClean(cleanSingleLine(o.extra)).join(', ') || undefined;
    const note = cleanSingleLine(o.note ?? o.stateSummary) || undefined;
    if (!outfit && !hair && !extra) continue;
    byFloor.set(mesId, {
      mesId,
      ...(typeof o.storyHash === 'string' ? {storyHash:o.storyHash} : {}),
      outfit,
      ...(hair ? { hair } : {}),
      ...(extra ? { extra } : {}),
      ...(note ? { note: note.slice(0, 48) } : {}),
      updatedAt: typeof o.updatedAt === 'string' && o.updatedAt ? o.updatedAt : new Date().toISOString(),
    });
  }
  return [...byFloor.values()]
    .sort((a, b) => a.mesId - b.mesId)
    .slice(-MAX_FLOOR_SNAPSHOTS_PER_CHAR);
}

/**
 * 向聊天时间线字典写入某角色在 `mesId` 楼的穿搭/外貌变化快照：
 * - 同楼层重复记录原地更新；
 * - 若与紧邻的前序快照穿搭/发型完全一致（无实际变化），自动去重不堆垃圾记录；
 * - 单角色最多保留最近 24 条变化节点。
 */
export function recordFloorSnapshotInTimeline(
  timelineMap: Record<string, CharacterFloorSnapshot[]> | undefined,
  charName: string,
  snap: Omit<CharacterFloorSnapshot, 'updatedAt'> & { updatedAt?: string },
  maxPerChar = MAX_FLOOR_SNAPSHOTS_PER_CHAR,
): { next: Record<string, CharacterFloorSnapshot[]>; changed: boolean } {
  const key = normalizeRosterKeyName(charName);
  const base = timelineMap && typeof timelineMap === 'object' ? timelineMap : {};
  if (!key || !Number.isInteger(snap.mesId) || snap.mesId < 0) {
    return { next: { ...base }, changed: false };
  }
  const cleanOutfit = splitCommaClean(cleanSingleLine(snap.outfit)).join(', ');
  const cleanHair = splitCommaClean(cleanSingleLine(snap.hair)).join(', ') || undefined;
  const cleanExtra = splitCommaClean(cleanSingleLine(snap.extra)).join(', ') || undefined;
  const cleanNote = cleanSingleLine(snap.note) || undefined;
  if (!cleanOutfit && !cleanHair && !cleanExtra) {
    return { next: { ...base }, changed: false };
  }

  const prevList = normalizeFloorSnapshots(base[key]);
  const withoutSameFloor = prevList.filter((s) => s.mesId !== snap.mesId);
  const immediatePrev = [...withoutSameFloor].reverse().find((s) => s.mesId < snap.mesId);
  if (
    immediatePrev &&
    immediatePrev.outfit.toLowerCase() === cleanOutfit.toLowerCase() &&
    (immediatePrev.hair || '').toLowerCase() === (cleanHair || '').toLowerCase() &&
    (immediatePrev.extra || '').toLowerCase() === (cleanExtra || '').toLowerCase()
  ) {
    return { next: { ...base }, changed: false };
  }

  const record: CharacterFloorSnapshot = {
    mesId: snap.mesId,
    ...(snap.storyHash ? {storyHash:snap.storyHash} : {}),
    outfit: cleanOutfit,
    ...(cleanHair ? { hair: cleanHair } : {}),
    ...(cleanExtra ? { extra: cleanExtra } : {}),
    ...(cleanNote ? { note: cleanNote.slice(0, 48) } : {}),
    updatedAt: snap.updatedAt || new Date().toISOString(),
  };
  const merged = [...withoutSameFloor, record]
    .sort((a, b) => a.mesId - b.mesId)
    .slice(-Math.max(1, maxPerChar));

  return {
    next: { ...base, [key]: merged },
    changed: true,
  };
}

/**
 * 当用户删除消息或回退分支导致最大楼层号缩小时，自动清理 `mesId > maxValidMesId` 的未来悬空快照。
 */
export function pruneTimelineSnapshotsAfterFloor(
  timelineMap: Record<string, CharacterFloorSnapshot[]> | undefined,
  maxValidMesId: number,
): { next: Record<string, CharacterFloorSnapshot[]>; prunedCount: number } {
  if (!timelineMap || typeof timelineMap !== 'object') return { next: {}, prunedCount: 0 };
  const next: Record<string, CharacterFloorSnapshot[]> = {};
  let prunedCount = 0;
  for (const [k, rawArr] of Object.entries(timelineMap)) {
    const snaps = normalizeFloorSnapshots(rawArr);
    const kept = maxValidMesId < 0 ? [] : snaps.filter((s) => s.mesId <= maxValidMesId);
    prunedCount += snaps.length - kept.length;
    if (kept.length > 0) next[k] = kept;
  }
  return { next, prunedCount };
}

/**
 * 按目标楼层号 `targetMesId` 解析角色名册的当时外貌与穿搭：
 * - 若传入 `targetMesId`（如重绘第 #5 楼），仅采用 `mesId <= 5` 的最近一次快照覆盖 `fields.outfit` / `hair` / `extra`，绝不把第 #25 楼的新衣服泄漏回第 #5 楼；
 * - 若第 #5 楼之前从未换装，则自动保持角色卡片初始常驻 `fields.outfit`；
 * - 未传 `targetMesId` 时，采用最新一条时间线快照作为当前最新楼状态，并在 `entry.floorSnapshots` 上附带完整时间线供面板检视。
 */
export function resolveRosterForTargetFloor(
  entries: RosterCharacterEntry[],
  targetMesId?: number,
  timelineMap?: Record<string, CharacterFloorSnapshot[]>,
): RosterCharacterEntry[] {
  const hasMap = Boolean(timelineMap && typeof timelineMap === 'object' && Object.keys(timelineMap).length > 0);
  return entries.map((entry) => {
    const keyCandidates = [
      normalizeRosterKeyName(entry.name),
      ...entry.aliases.map((a) => normalizeRosterKeyName(a)),
    ].filter(Boolean);

    const combinedRaw: CharacterFloorSnapshot[] = [...(entry.floorSnapshots ?? [])];
    if (hasMap && timelineMap) {
      for (const k of keyCandidates) {
        if (Array.isArray(timelineMap[k])) {
          combinedRaw.push(...timelineMap[k]);
        }
      }
    }
    const allSnaps = normalizeFloorSnapshots(combinedRaw);
    if (allSnaps.length === 0) {
      return entry;
    }

    const activeSnap = typeof targetMesId === 'number' && targetMesId >= 0
      ? [...allSnaps].reverse().find((s) => s.mesId <= targetMesId)
      : allSnaps[allSnaps.length - 1];

    if (!activeSnap) {
      return {
        ...entry,
        fields: { ...entry.fields },
        floorSnapshots: allSnaps,
      };
    }

    return {
      ...entry,
      fields: {
        ...entry.fields,
        ...(activeSnap.outfit ? { outfit: activeSnap.outfit } : {}),
        ...(activeSnap.hair ? { hair: activeSnap.hair } : {}),
        ...(activeSnap.extra ? { extra: activeSnap.extra } : {}),
      },
      floorSnapshots: allSnaps,
    };
  });
}

const GARMENT_NOUN_RE =
  /\b(?:dress|gown|skirt|miniskirt|shirt|t-shirt|blouse|jacket|coat|overcoat|trench\s+coat|suit|tuxedo|blazer|hoodie|sweater|cardigan|pullover|vest|waistcoat|uniform|sailor\s+collar|serafuku|kimono|yukata|hanfu|cheongsam|qipao|robe|bathrobe|cloak|cape|armor|armour|apron|pajamas|pyjamas|nightgown|negligee|lingerie|bikini|swimsuit|swimwear|bodysuit|leotard|jumpsuit|overalls|shorts|pants|trousers|slacks|jeans|leggings|sweatpants|windbreaker|parka|tank\s+top|crop\s+top|camisole|halterneck|sundress|wedding\s+dress)\b/i;

const TEMPORARY_INTIMATE_GARMENT_RE =
  /\b(?:bathrobe|towel|lingerie|negligee|underwear|panties|bra|boxers|briefs)\b/i;

const NON_GARMENT_ACTION_RE =
  /\b(?:looking|smiling|smile|grin|laughing|blush|crying|tears|frown|angry|sad|sitting|standing|lying|kneeling|walking|running|holding|hugging|kissing|reaching|grabbing|leaning|upper\s+body|close-up|medium\s+shot|full\s+body|wide\s+shot|cowboy\s+shot|from\s+above|from\s+below|from\s+behind|from\s+side|pov|head\s+out\s+of\s+frame|faceless|source#|target#|mutual#|unbuttoned|unzipped|open\s+clothes|clothes\s+aside|panties\s+aside|lifted|pulled\s+down|pulled\s+up|disheveled|torn)\b/i;

/** 从单人当楼 `dynamicTags` 中提取纯服饰词（剔除表情、视线、景别、解扣/掀起临时状态词） */
export function extractClothingTagsFromDynamic(dynamicRaw: string): string {
  if (!dynamicRaw || /\b(?:head\s+out\s+of\s+frame|faceless)\b/i.test(dynamicRaw)) return '';
  const garments: string[] = [];
  for (const tag of splitCommaClean(dynamicRaw)) {
    if (NON_GARMENT_ACTION_RE.test(tag)) continue;
    if (GARMENT_NOUN_RE.test(tag)) {
      garments.push(tag);
    }
  }
  return garments.join(', ');
}

/** 判断新提取的服装是否仅是已有常驻整套穿搭的「半身/特写裁剪子集」（防止 close-up 只写上衣就把角色的下装从时间线里永久抹掉） */
function isSubsetOfExistingOutfit(detectedOutfit: string, existingOutfit: string): boolean {
  const existingNorm = existingOutfit.trim().toLowerCase();
  if (!existingNorm) return false;
  const detectedParts = splitCommaClean(detectedOutfit).map((s) => s.toLowerCase());
  if (detectedParts.length === 0) return true;
  return detectedParts.every((part) => existingNorm.includes(part));
}

/**
 * 从某楼导演返回结果与分镜计划中自动采集本楼角色的新穿搭快照（仅在检测到明确新服装且与该楼前序生效穿搭不同时产出增量）。
 */
export function extractDirectorFloorSnapshots(
  rawTextOrObj: unknown,
  plans: ReadonlyArray<{ captionZh?: string; presentCharacters?: SceneCharacterAppearance[]; interactionTags?: string }>,
  resolvedRosterAtFloor: RosterCharacterEntry[],
  mesId: number,
  lockedGlobalNames?: ReadonlySet<string>,
): Array<{ name: string; snap: Omit<CharacterFloorSnapshot, 'updatedAt'> }> {
  if (!Number.isInteger(mesId) || mesId < 0 || !resolvedRosterAtFloor.length) return [];
  const updates = new Map<string, { name: string; snap: Omit<CharacterFloorSnapshot, 'updatedAt'> }>();
  const isLockedGlobal = (entry: RosterCharacterEntry): boolean =>
    Boolean(
      lockedGlobalNames &&
        (lockedGlobalNames.has(entry.name) ||
          lockedGlobalNames.has(normalizeRosterKeyName(entry.name))),
    );

  // 1) 兼容显式 changes / outfitChanges 指令（对齐柏宝绘永久变化回写，全局锁定档案免疫修改）
  let rootObj: Record<string, unknown> | null = null;
  if (typeof rawTextOrObj === 'string') {
    const stripped = rawTextOrObj
      .replace(/<(?:think|thinking|thought|reasoning)\b[^>]*>[\s\S]*?<\/(?:think|thinking|thought|reasoning)>/gi, '')
      .replace(/```(?:json)?/gi, '')
      .trim();
    const i = stripped.indexOf('{');
    const j = stripped.lastIndexOf('}');
    if (i !== -1 && j > i) {
      try {
        const parsed = JSON.parse(stripped.slice(i, j + 1));
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          rootObj = parsed as Record<string, unknown>;
        }
      } catch { /* ignore */ }
    }
  } else if (rawTextOrObj && typeof rawTextOrObj === 'object' && !Array.isArray(rawTextOrObj)) {
    rootObj = rawTextOrObj as Record<string, unknown>;
  }

  const rawChanges = Array.isArray(rootObj?.outfitChanges)
    ? rootObj!.outfitChanges
    : Array.isArray(rootObj?.changes)
      ? rootObj!.changes
      : [];
  const explicitOutfitChangedIds = new Set<string>();
  for (const rawCh of rawChanges) {
    if (!rawCh || typeof rawCh !== 'object') continue;
    const ch = rawCh as Record<string, unknown>;
    if (ch.kind === 'new' || ch.field === 'new') continue;
    const hit = findEntryByNameOrAlias(resolvedRosterAtFloor, String(ch.name ?? ''));
    if (!hit || isLockedGlobal(hit)) continue;
    const field = String(ch.field ?? 'outfit');
    const val = splitCommaClean(cleanSingleLine(ch.outfit ?? ch.value)).join(', ');
    if (!val) continue;
    const prevUpdate = updates.get(hit.id)?.snap;
    const note = cleanSingleLine(ch.note ?? ch.reason) || prevUpdate?.note || undefined;
    if (field === 'outfit' && val.toLowerCase() !== hit.fields.outfit.trim().toLowerCase()) {
      explicitOutfitChangedIds.add(hit.id);
      updates.set(hit.id, {
        name: hit.name,
        snap: { mesId, outfit: val, ...(prevUpdate?.hair ? { hair: prevUpdate.hair } : {}), ...(prevUpdate?.extra ? { extra: prevUpdate.extra } : {}), note },
      });
    } else if (field === 'hair' && val.toLowerCase() !== hit.fields.hair.trim().toLowerCase()) {
      // 防污染硬护栏：拒绝把临时湿发/凌乱/风吹/盘发（wet/messy/disheveled/windblown/updo/bun）写进跨楼永久发式快照；且若新剪短发漏写了原发色则自动补回原主发色！
      if (/\b(?:wet|soaked|damp|messy|disheveled|windblown|floating|sweaty|hair\s+up|updo|bun|wig)\b/i.test(val)) {
        continue;
      }
      const origColor = extractPrimaryHairColorWord(hit.fields.hair);
      const nextHasColor = HAIR_COLOR_WORD_RE.test(val);
      const safeHairVal = !nextHasColor && origColor ? `${origColor} hair, ${val}` : val;
      updates.set(hit.id, {
        name: hit.name,
        snap: { mesId, outfit: prevUpdate?.outfit ?? hit.fields.outfit, hair: safeHairVal, ...(prevUpdate?.extra ? { extra: prevUpdate.extra } : {}), note },
      });
    } else if (field === 'extra' && val.toLowerCase() !== hit.fields.extra.trim().toLowerCase()) {
      updates.set(hit.id, {
        name: hit.name,
        snap: { mesId, outfit: prevUpdate?.outfit ?? hit.fields.outfit, ...(prevUpdate?.hair ? { hair: prevUpdate.hair } : {}), extra: val, note },
      });
    }
  }

  // 2) 从本楼分镜 `presentCharacters[].dynamicTags` 中提取明确换装词（跳过兽化/幼年/Q版/人外等临时变形，防止临时变身服饰覆盖主线人形常服！）
  for (const plan of plans) {
    for (const pc of plan.presentCharacters ?? []) {
      const hit = findEntryByNameOrAlias(resolvedRosterAtFloor, pc.name);
      if (!hit || explicitOutfitChangedIds.has(hit.id) || isLockedGlobal(hit)) continue;
      const detectedForm = detectCharacterFormMode({
        explicitForm: pc.form,
        dynamicTags: pc.dynamicTags,
        nl: pc.nl,
        interactionTags: plan.interactionTags,
      });
      if (
        detectedForm === 'full_animal' ||
        detectedForm === 'age_shift' ||
        detectedForm === 'chibi' ||
        detectedForm === 'kemonomimi'
      ) {
        continue;
      }
      const detectedOutfit = extractClothingTagsFromDynamic(pc.dynamicTags ?? '');
      if (!detectedOutfit) continue;
      if (detectedOutfit.toLowerCase() === hit.fields.outfit.trim().toLowerCase()) continue;
      if (isSubsetOfExistingOutfit(detectedOutfit, hit.fields.outfit)) continue;
      const onlyTemporaryIntimate = splitCommaClean(detectedOutfit).every((t) => TEMPORARY_INTIMATE_GARMENT_RE.test(t));
      if (onlyTemporaryIntimate && hit.fields.outfit.trim()) continue;
      const prevSnap = updates.get(hit.id)?.snap;
      explicitOutfitChangedIds.add(hit.id);
      updates.set(hit.id, {
        name: hit.name,
        snap: {
          mesId,
          outfit: detectedOutfit,
          ...(prevSnap?.hair ? { hair: prevSnap.hair } : {}),
          ...(prevSnap?.extra ? { extra: prevSnap.extra } : {}),
          note: prevSnap?.note || (plan.captionZh ? cleanSingleLine(plan.captionZh).slice(0, 36) : undefined),
        },
      });
    }
  }

  return [...updates.values()];
}
