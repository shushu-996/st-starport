/**
 * 星绘 · 番外特典盲盒（StarPaint Bonus Gacha）核心纯逻辑（零 DOM 依赖，可独立单测）：
 * 1. 四大基础分类（画报映画 / 日常拾光 / 平行企划 AU / 私密典藏）+ 最多 8 个用户自定义子分类；
 * 2. 内置 24 套原创精修特典主题词（前端 CSPRNG 真随机抽签 + 近期冷却避重，仅将抽中的 1~3 套发给导演副 API，零词库膨胀 Token 浪费；毛绒变身类自带前端灵兽物种轮盘）；
 * 3. 三款 3D 交互盲盒外观（星夜鎏金礼盒 / 琉璃星愿扭蛋 / 火漆典藏信函），支持楼层密封掉落点击拆封揭晓；
 * 4. 按聊天记忆手动开盒勾选的参演人物与临时客串（含显式留空空镜记忆）；
 * 5. 纯词库勾选式导入导出（不覆盖玩家本地触发概率与开关，并无损兼容柏宝绘冬雪版特典词库备份 JSON）。
 */
import type { LibraryDuplicateStrategy, LibraryImportMode } from './directorModes';

export type BonusBuiltinCategoryId = 'editorial' | 'daily' | 'au' | 'intimate';
export type BonusCategoryId = BonusBuiltinCategoryId | (string & {});
export type BonusTriggerMode = 'off' | 'random' | 'always';
export type BonusBoxStyle = 'starlight' | 'capsule' | 'envelope';
export type BonusBoxThemePref = 'random' | BonusBoxStyle;

export const BONUS_BUILTIN_CATEGORY_IDS: readonly BonusBuiltinCategoryId[] = [
  'editorial',
  'daily',
  'au',
  'intimate',
];

export const MAX_CUSTOM_BONUS_CATEGORIES = 8;

export const BONUS_BUILTIN_CATEGORY_LABELS: Record<BonusBuiltinCategoryId, string> = {
  editorial: '画报映画',
  daily: '日常拾光',
  au: '平行企划 AU',
  intimate: '私密典藏',
};

export const BONUS_BOX_STYLE_LABELS: Record<BonusBoxThemePref, string> = {
  random: '每盒随机（三款轮换）',
  starlight: '星夜鎏金礼盒',
  capsule: '琉璃星愿扭蛋',
  envelope: '火漆典藏信函',
};

export interface BonusCustomCategory {
  id: string;
  name: string;
  /** 删除或跨库超出上限时回退的基础大类 */
  baseCategory: BonusBuiltinCategoryId;
  /** 是否受「随机盲盒池允许私密典藏」总开关保护 */
  isNsfw?: boolean;
}

export interface BonusCategoryMeta {
  id: BonusCategoryId;
  name: string;
  builtin: boolean;
  baseCategory: BonusBuiltinCategoryId;
  isNsfw: boolean;
  enabled: boolean;
}

export interface BonusThemePreset {
  id: string;
  name: string;
  category: BonusCategoryId;
  /** true = 按特典主题重塑穿搭/形态（锁死五官发型）；false = 保留当前剧情穿搭，仅按媒介重排镜头光影 */
  restyleOutfit: boolean;
  orientation: 'portrait' | 'landscape' | 'auto';
  enabled: boolean;
  /** 发给导演副 API 的视觉构图、光影材质与企划设定描述 */
  prompt: string;
  builtin?: boolean;
}

export interface BonusSettings {
  /** 自动伴随 AI 新楼层掉落盲盒策略：默认 off（不额外消耗生图点数，玩家按需开启或手动抽盒） */
  triggerMode: BonusTriggerMode;
  /** triggerMode === 'random' 时的每楼掉落概率（5 ~ 100，默认 25） */
  dropChance: number;
  /** 单次自动掉落张数（1 ~ 3，默认 1） */
  drawCount: number;
  /** 随机池是否允许抽中「私密典藏 / NSFW」分类词条（默认 false） */
  allowNsfwInRandom: boolean;
  /** 盲盒外观主题偏好 */
  boxTheme: BonusBoxThemePref;
  /** 生成完成后是否先以「密封盲盒」形态挂在楼层底部等待玩家点击拆封（默认 true） */
  defaultSealed: boolean;
  /** 是否在聊天 AI 楼层右上角显示「🎁 特典」快捷抽盒按钮（默认 true） */
  showFloorBtn: boolean;
  /** 禁用的分类 ID 列表（可一键暂停整个分类参与随机抽签） */
  disabledCategories: string[];
  /** 内置主题的用户自定义微调覆盖（key = 内置 theme.id） */
  builtinOverrides: Record<string, Partial<Omit<BonusThemePreset, 'id' | 'builtin'>>>;
  /** 用户自建子分类（上限 8 个） */
  customCategories: BonusCustomCategory[];
  /** 用户自建特典主题词条 */
  customThemes: BonusThemePreset[];
  /** 最近抽中过的主题 ID 队列（用于冷却防连抽重复，最多保留 10 条） */
  recentThemeIds: string[];
}

export interface BonusGuestCharacter {
  name: string;
  appearanceTags: string;
  outfitTags?: string;
}

export interface BonusCastMemoryRecord {
  selectedNames: string[];
  guestCast: BonusGuestCharacter[];
  explicitEmpty?: boolean;
  updatedAt: number;
}

const ANIMAL_MOTIF_ROULETTE: readonly string[] = [
  'fluffy snow leopard ears and thick spotted tail (雪豹耳尾)',
  'red fox ears and plush white-tipped tail (赤狐耳尾)',
  'soft lop rabbit ears and cotton puff tail (垂耳兔)',
  'tufted Maine Coon cat ears and long fluffy tail (缅因猫耳尾)',
  'arctic silver wolf ears and bushy tail (银狼耳尾)',
  'red panda rounded ears and striped ringed tail (小熊猫耳尾)',
  'ragdoll kitten ears and silky plume tail (布偶猫耳尾)',
  ' Shiba Inu perked ears and curled plush tail (柴犬耳尾)',
];

/**
 * 星绘原创精修 24 套番外特典主题基线（每大类 6 套，严禁生硬 split screen / white border 与偏黄滤镜词）：
 */
export const BUILTIN_BONUS_THEMES: readonly BonusThemePreset[] = [
  // ==================== 1. 画报映画 (editorial) ====================
  {
    id: 'sp_bn_ed_magazine',
    name: '时尚画报特辑封面',
    category: 'editorial',
    restyleOutfit: true,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'High-fashion magazine cover editorial shoot, tailored haute couture styling matching character temperament, crisp studio rim lighting, confident gaze into camera, shallow depth of field, subtle minimalist typography layout space, glossy editorial photography aesthetic.',
  },
  {
    id: 'sp_bn_ed_polaroid',
    name: '拍立得瞬彩纪念签',
    category: 'editorial',
    restyleOutfit: false,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'Candid instant film snapshot aesthetic, gentle direct flash lighting with soft natural vignette, spontaneous off-guard expression right after the current scene, tactile silver-halide color depth, intimate close-medium framing.',
  },
  {
    id: 'sp_bn_ed_photobooth',
    name: '人生四格连拍胶片',
    category: 'editorial',
    restyleOutfit: false,
    orientation: 'landscape',
    enabled: true,
    builtin: true,
    prompt:
      'Playful photobooth continuous 4-shot contact strip composition (multiple views, layered film strip aesthetic without harsh white grid), four distinct consecutive micro-expressions from shy smile to teasing wink and cheek-poke, soft studio booth flash.',
  },
  {
    id: 'sp_bn_ed_cinema',
    name: '电影宽银幕剧照',
    category: 'editorial',
    restyleOutfit: false,
    orientation: 'landscape',
    enabled: true,
    builtin: true,
    prompt:
      'Anamorphic 2.39:1 widescreen cinema still, dramatic chiaroscuro sidelight, subtle optical bokeh flare, atmospheric environmental storytelling, poised emotional tension captured mid-breath.',
  },
  {
    id: 'sp_bn_ed_watercolor',
    name: '透明水彩速写手札',
    category: 'editorial',
    restyleOutfit: false,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      'Delicate transparent watercolor and fountain-pen ink wash illustration on cold-pressed cotton paper, airy wet-on-wet pigment blooms, expressive fine ink contours, luminous breathing negative space.',
  },
  {
    id: 'sp_bn_ed_tarot',
    name: '星象塔罗鎏金牌面',
    category: 'editorial',
    restyleOutfit: true,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'Ornate celestial tarot card illustration, intricate gold-foil astronomical astrolabe filigree frame, symbolic ceremonial attire embroidered with constellations, symmetrical sacred geometry, deep midnight indigo and burnished gold contrast.',
  },

  // ==================== 2. 日常拾光 (daily) ====================
  {
    id: 'sp_bn_dl_cafe',
    name: '午后窗边咖啡馆',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      'Sun-dappled corner table at an artisan cafe, relaxed smart-casual knitwear or linen shirt, porcelain cup with rising steam and pastry plate, dappled afternoon sunlight through glass, warm candid eye contact across the table.',
  },
  {
    id: 'sp_bn_dl_rain_umbrella',
    name: '雨夜霓虹共伞',
    category: 'daily',
    restyleOutfit: false,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'Sharing a clear vinyl umbrella on a rain-slicked evening street, raindrops glistening on umbrella dome, shimmering city neon reflections on wet asphalt, shoulders pressed close to stay dry, quiet tender atmosphere.',
  },
  {
    id: 'sp_bn_dl_winter_cocoa',
    name: '初雪围巾与热可可',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'First snowfall at dusk, thick wool winter coat and shared chunky knit scarf, rosy cold-kissed cheeks and visible white breath, holding a steaming ceramic mug of hot cocoa, falling snowflakes caught in eyelashes.',
  },
  {
    id: 'sp_bn_dl_kitchen',
    name: '深夜厨房烟火气',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'landscape',
    enabled: true,
    builtin: true,
    prompt:
      'Cozy late-night home kitchen under pendant lamp light, rolled-up sleeves and casual home apron over loungewear, gentle steam rising from simmering pot, playful taste-testing moment full of domestic warmth.',
  },
  {
    id: 'sp_bn_dl_fireworks',
    name: '夏夜花火大会回眸',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'Summer night festival fireworks blooming across deep twilight sky, refined patterned yukata with subtle accessories, multicolored firework glow illuminating profile and eyes as they turn back to look at the viewer.',
  },
  {
    id: 'sp_bn_dl_bookstore',
    name: '旧书店木阶小憩',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      'Quiet afternoon in a towering wooden-shelf secondhand bookstore, dust motes dancing in slanting sunbeams, open hardcover book resting on lap, tranquil half-asleep expression leaning lightly against bookshelves.',
  },

  // ==================== 3. 平行企划 AU (au) ====================
  {
    id: 'sp_bn_au_fluffy',
    name: '毛绒幻兽耳尾变身',
    category: 'au',
    restyleOutfit: true,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'Kemonomimi plush animal-ear transformation AU! Keep innate facial features and hair color while adding expressive fluffy animal ears and matching plush tail, cozy oversized loungewear hoodie or ribbon collar, tactile soft fur strands, endearing ear-twitch reaction.',
  },
  {
    id: 'sp_bn_au_chibi_sticker',
    name: 'Q版手账贴纸大集合',
    category: 'au',
    restyleOutfit: false,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      'chibi, super deformed, adorable die-cut planner sticker sheet aesthetic, multiple expressive mini chibi poses (pouting, sparkling eyes, clinging, sipping drink) arranged organically on a clean pastel journal page with tiny doodle accents.',
  },
  {
    id: 'sp_bn_au_cyber_agent',
    name: '赛博霓虹夜行特工',
    category: 'au',
    restyleOutfit: true,
    orientation: 'landscape',
    enabled: true,
    builtin: true,
    prompt:
      'High-tech cyberpunk covert operative AU, sleek tactical techwear jacket with subtle cyan/magenta holographic HUD accents, rain-drenched futuristic skyline rooftop, cool composed action stance.',
  },
  {
    id: 'sp_bn_au_xianxia',
    name: '东方水墨仙侠谪仙',
    category: 'au',
    restyleOutfit: true,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'Ethereal Eastern fantasy xianxia AU, flowing layered silk hanfu robes fluttering in mountain mist, jade hairpin and translucent sword-qi luminescence, moonlit bamboo cliffside with drifting plum blossoms.',
  },
  {
    id: 'sp_bn_au_band_live',
    name: '地下摇滚乐队舞台 Live',
    category: 'au',
    restyleOutfit: true,
    orientation: 'landscape',
    enabled: true,
    builtin: true,
    prompt:
      'Livehouse rock band stage performance AU, edgy layered street-rock outfit with silver chain details and in-ear monitors, electric guitar or vintage stand microphone, dramatic concert stage spotlight beams and haze.',
  },
  {
    id: 'sp_bn_au_magic_academy',
    name: '西幻古典魔法学院',
    category: 'au',
    restyleOutfit: true,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'Gothic fantasy magic academy AU, tailored gold-trimmed scholar cloak and waistcoat, floating luminescent arcane runes and antique leather grimoire, stained-glass cathedral library light.',
  },

  // ==================== 4. 私密典藏 (intimate · 默认受 NSFW 随机开关保护) ====================
  {
    id: 'sp_bn_in_tipsy_night',
    name: '微醺夜色半解领口',
    category: 'intimate',
    restyleOutfit: true,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'Late-night lounge bar or dim bedroom after-drinks mood, loosened dress shirt collar with top buttons undone, subtle tipsy flush across cheekbones and ears, crystal glass in hand, lidded magnetic gaze at close range.',
  },
  {
    id: 'sp_bn_in_morning_shirt',
    name: '晨光凌乱男友衬衣',
    category: 'intimate',
    restyleOutfit: true,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'Early morning sunlight filtering through sheer curtains onto rumpled crisp white bedsheets, oversized unbuttoned dress shirt slipping slightly off one collarbone, sleepy tousled hair, soft intimate post-slumber closeness.',
  },
  {
    id: 'sp_bn_in_misty_mirror',
    name: '雾气浴室镜前擦发',
    category: 'intimate',
    restyleOutfit: true,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'Steamy bathroom mirror after a hot shower, damp hair dripping glistening water droplets onto collarbone, towel draped over shoulders or bathrobe loosely tied, soft condensation mist and warm diffused vanity glow.',
  },
  {
    id: 'sp_bn_in_whisper_neck',
    name: '耳畔低语呼吸张力',
    category: 'intimate',
    restyleOutfit: false,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'Extreme close-range emotional tension, lips hovering beside ear or jawline, trembling eyelashes, flushed earlobes, fingers gripping lapel or wrist, shallow depth of field focusing on micro-expression and breath distance.',
  },
  {
    id: 'sp_bn_in_onsen_snow',
    name: '雪夜露天私汤雾霭',
    category: 'intimate',
    restyleOutfit: true,
    orientation: 'landscape',
    enabled: true,
    builtin: true,
    prompt:
      'Private open-air wooden stone hot spring under quiet night snowfall, rising translucent thermal steam, wet hair pinned or brushed back, flushed dewy skin glistening under warm lantern reflection.',
  },
  {
    id: 'sp_bn_in_velvet_gloves',
    name: '丝绒暗室咬手套特写',
    category: 'intimate',
    restyleOutfit: true,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      'Moody velvet-draped parlor lighting, fitted dark formal vest and leather gloves, biting the tip of one glove to pull it off while holding unwavering sharp eye contact, intense restrained dominance and poise.',
  },
];

function normalizeLegacyBonusCategoryId(raw: unknown): BonusCategoryId {
  const s = String(raw ?? '').trim();
  if (!s) return 'daily';
  if (s === 'nsfw' || s === 'intimate') return 'intimate';
  if (s === 'editorial' || s === 'daily' || s === 'au') return s;
  return s;
}

function normalizeBaseCategoryId(raw: unknown): BonusBuiltinCategoryId {
  const s = String(raw ?? '').trim();
  if (s === 'nsfw' || s === 'intimate') return 'intimate';
  if (s === 'editorial' || s === 'au') return s;
  return 'daily';
}

export function defaultBonusSettings(): BonusSettings {
  return {
    triggerMode: 'off',
    dropChance: 25,
    drawCount: 1,
    allowNsfwInRandom: false,
    boxTheme: 'random',
    defaultSealed: true,
    showFloorBtn: true,
    disabledCategories: [],
    builtinOverrides: {},
    customCategories: [],
    customThemes: [],
    recentThemeIds: [],
  };
}

export function normalizeBonusSettings(raw?: Partial<BonusSettings> | null): BonusSettings {
  const base = defaultBonusSettings();
  if (!raw || typeof raw !== 'object') return base;

  const triggerMode: BonusTriggerMode =
    raw.triggerMode === 'random' || raw.triggerMode === 'always' ? raw.triggerMode : 'off';
  const rawChance = Number(raw.dropChance);
  const dropChance = Number.isFinite(rawChance) ? Math.max(5, Math.min(100, Math.round(rawChance))) : 25;
  const rawCount = Number(raw.drawCount);
  const drawCount = Number.isFinite(rawCount) ? Math.max(1, Math.min(3, Math.round(rawCount))) : 1;
  const boxTheme: BonusBoxThemePref =
    raw.boxTheme === 'starlight' || raw.boxTheme === 'capsule' || raw.boxTheme === 'envelope'
      ? raw.boxTheme
      : 'random';

  const customCategories: BonusCustomCategory[] = [];
  const catIds = new Set<string>(BONUS_BUILTIN_CATEGORY_IDS);
  if (Array.isArray(raw.customCategories)) {
    for (const item of raw.customCategories) {
      if (!item || typeof item !== 'object') continue;
      if (customCategories.length >= MAX_CUSTOM_BONUS_CATEGORIES) break;
      const c = item as unknown as Record<string, unknown>;
      const id = String(c.id ?? '').trim();
      const name = String(c.name ?? '').trim();
      if (!id || !name || catIds.has(id)) continue;
      catIds.add(id);
      customCategories.push({
        id,
        name: name.slice(0, 24),
        baseCategory: normalizeBaseCategoryId(c.baseCategory),
        isNsfw: Boolean(c.isNsfw),
      });
    }
  }

  const builtinIds = new Set(BUILTIN_BONUS_THEMES.map((t) => t.id));
  const builtinOverrides: BonusSettings['builtinOverrides'] = {};
  if (raw.builtinOverrides && typeof raw.builtinOverrides === 'object') {
    for (const [id, ov] of Object.entries(raw.builtinOverrides)) {
      if (!builtinIds.has(id) || !ov || typeof ov !== 'object') continue;
      const cleanOv: Partial<Omit<BonusThemePreset, 'id' | 'builtin'>> = {};
      if (typeof ov.name === 'string' && ov.name.trim()) cleanOv.name = ov.name.trim();
      if (typeof ov.prompt === 'string' && ov.prompt.trim()) cleanOv.prompt = ov.prompt.trim();
      if (typeof ov.enabled === 'boolean') cleanOv.enabled = ov.enabled;
      if (typeof ov.restyleOutfit === 'boolean') cleanOv.restyleOutfit = ov.restyleOutfit;
      if (ov.orientation === 'portrait' || ov.orientation === 'landscape' || ov.orientation === 'auto') {
        cleanOv.orientation = ov.orientation;
      }
      if (typeof ov.category === 'string' && ov.category.trim()) {
        const normCat = normalizeLegacyBonusCategoryId(ov.category);
        if (catIds.has(normCat)) cleanOv.category = normCat;
      }
      if (Object.keys(cleanOv).length > 0) builtinOverrides[id] = cleanOv;
    }
  }

  const customThemes: BonusThemePreset[] = [];
  const usedThemeIds = new Set<string>(builtinIds);
  if (Array.isArray(raw.customThemes)) {
    for (let i = 0; i < raw.customThemes.length; i++) {
      const item = raw.customThemes[i];
      if (!item || typeof item !== 'object') continue;
      const t = item as unknown as Record<string, unknown>;
      const name = String(t.name ?? '').trim();
      const prompt = String(t.prompt ?? '').trim();
      if (!name || !prompt) continue;
      const rawId = String(t.id ?? '').trim();
      const id = rawId && !usedThemeIds.has(rawId)
        ? rawId
        : `sp_bn_custom_${Date.now().toString(36)}_${i}`;
      usedThemeIds.add(id);
      const normCat = normalizeLegacyBonusCategoryId(t.category);
      const category = catIds.has(normCat) ? normCat : 'daily';
      const orient =
        t.orientation === 'portrait' || t.orientation === 'landscape' ? t.orientation : 'auto';
      customThemes.push({
        id,
        name: name.slice(0, 40),
        category,
        restyleOutfit: t.restyleOutfit !== false,
        orientation: orient,
        enabled: t.enabled !== false,
        prompt,
        builtin: false,
      });
    }
  }

  const disabledCategories = Array.isArray(raw.disabledCategories)
    ? [...new Set(raw.disabledCategories.map((x) => normalizeLegacyBonusCategoryId(x)).filter((x) => catIds.has(x)))]
    : [];

  const recentThemeIds = Array.isArray(raw.recentThemeIds)
    ? raw.recentThemeIds.filter((x): x is string => typeof x === 'string' && Boolean(x.trim())).slice(-10)
    : [];

  return {
    triggerMode,
    dropChance,
    drawCount,
    allowNsfwInRandom: Boolean(raw.allowNsfwInRandom),
    boxTheme,
    defaultSealed: raw.defaultSealed !== false,
    showFloorBtn: raw.showFloorBtn !== false,
    disabledCategories,
    builtinOverrides,
    customCategories,
    customThemes,
    recentThemeIds,
  };
}

export function listBonusCategories(cfg?: Partial<BonusSettings> | null): BonusCategoryMeta[] {
  const norm = normalizeBonusSettings(cfg);
  const disabled = new Set(norm.disabledCategories);
  const builtins: BonusCategoryMeta[] = BONUS_BUILTIN_CATEGORY_IDS.map((id) => ({
    id,
    name: BONUS_BUILTIN_CATEGORY_LABELS[id],
    builtin: true,
    baseCategory: id,
    isNsfw: id === 'intimate',
    enabled: !disabled.has(id),
  }));
  const customs: BonusCategoryMeta[] = norm.customCategories.map((c) => ({
    id: c.id,
    name: c.name,
    builtin: false,
    baseCategory: c.baseCategory,
    isNsfw: Boolean(c.isNsfw) || c.baseCategory === 'intimate',
    enabled: !disabled.has(c.id),
  }));
  return [...builtins, ...customs];
}

export function listResolvedBonusThemes(cfg?: Partial<BonusSettings> | null): BonusThemePreset[] {
  const norm = normalizeBonusSettings(cfg);
  const catIds = new Set<string>([
    ...BONUS_BUILTIN_CATEGORY_IDS,
    ...norm.customCategories.map((c) => c.id),
  ]);
  const builtins = BUILTIN_BONUS_THEMES.map((b) => {
    const ov = norm.builtinOverrides[b.id];
    const merged: BonusThemePreset = ov ? { ...b, ...ov, id: b.id, builtin: true } : { ...b };
    if (!catIds.has(merged.category)) merged.category = b.category;
    return merged;
  });
  return [...builtins, ...norm.customThemes];
}

export function getBonusCategoryLabel(cfg: Partial<BonusSettings> | null | undefined, categoryId: string): string {
  const normCat = normalizeLegacyBonusCategoryId(categoryId);
  if (normCat in BONUS_BUILTIN_CATEGORY_LABELS) {
    return BONUS_BUILTIN_CATEGORY_LABELS[normCat as BonusBuiltinCategoryId];
  }
  const hit = normalizeBonusSettings(cfg).customCategories.find((c) => c.id === normCat);
  return hit?.name ?? BONUS_BUILTIN_CATEGORY_LABELS.daily;
}

function defaultCsprng(): number {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      return arr[0] / 4294967296;
    }
  } catch { /* fallback */ }
  return Math.random();
}

export function pickBonusBoxStyle(
  pref: BonusBoxThemePref = 'random',
  rng: () => number = defaultCsprng,
): BonusBoxStyle {
  if (pref === 'starlight' || pref === 'capsule' || pref === 'envelope') return pref;
  const styles: readonly BonusBoxStyle[] = ['starlight', 'capsule', 'envelope'];
  return styles[Math.min(styles.length - 1, Math.floor(rng() * styles.length))];
}

/**
 * 前端防重复真随机抽签（只抽出本次需要的 1~3 套特典词条，避免整本词库塞进副 API 上下文）：
 */
export function drawRandomBonusThemes(
  cfg: Partial<BonusSettings> | null | undefined,
  opts?: {
    count?: number;
    categoryFilter?: string;
    includeNsfwOverride?: boolean;
    rng?: () => number;
  },
): BonusThemePreset[] {
  const norm = normalizeBonusSettings(cfg);
  const rng = opts?.rng ?? defaultCsprng;
  const count = Math.max(1, Math.min(3, Math.round(opts?.count ?? norm.drawCount)));
  const cats = listBonusCategories(norm);
  const catMap = new Map(cats.map((c) => [c.id, c]));
  const allowNsfw = opts?.includeNsfwOverride ?? norm.allowNsfwInRandom;
  const filterCat = opts?.categoryFilter ? normalizeLegacyBonusCategoryId(opts.categoryFilter) : '';

  const eligible = listResolvedBonusThemes(norm).filter((t) => {
    if (!t.enabled) return false;
    const cat = catMap.get(t.category);
    if (!cat) return false;
    if (filterCat) return t.category === filterCat;
    if (!cat.enabled) return false;
    if (cat.isNsfw && !allowNsfw) return false;
    return true;
  });

  if (eligible.length === 0) return [];

  const recentSet = new Set(norm.recentThemeIds);
  const freshPool = eligible.filter((t) => !recentSet.has(t.id));
  const pool = [...(freshPool.length >= count ? freshPool : eligible)];

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

export function shouldTriggerAutoBonusOnFloor(
  cfg: Partial<BonusSettings> | null | undefined,
  rng: () => number = defaultCsprng,
): boolean {
  const norm = normalizeBonusSettings(cfg);
  if (norm.triggerMode === 'off') return false;
  if (norm.triggerMode === 'always') return true;
  return rng() * 100 < norm.dropChance;
}

/**
 * 组装喂给导演副 API 的 `<番外特典盲盒企划指令>` 附加段：
 * - 严格按抽中/指定的 `themes` 数量一一输出对应张数的 `scenes`；
 * - 抽中毛绒动物耳尾类主题时，自动由前端轮盘抽选灵兽物种，防止同一对角色永远只变成同一种动物；
 * - 强制 `anchorText: ""` 使特典盲盒安静挂载在当楼末尾典藏席位，不打断正文段落阅读流。
 */
export function buildBonusDirectorInstruction(params: {
  themes: readonly BonusThemePreset[];
  cfg?: Partial<BonusSettings> | null;
  selectedCastNames?: readonly string[];
  guestCast?: readonly BonusGuestCharacter[];
  explicitEmptyCast?: boolean;
  customNote?: string;
  rng?: () => number;
}): string {
  const {
    themes,
    cfg,
    selectedCastNames = [],
    guestCast = [],
    explicitEmptyCast = false,
    customNote = '',
    rng = defaultCsprng,
  } = params;
  if (!themes.length) return '';

  const lines: string[] = [
    `<番外特典盲盒企划指令（最高优先级：本次必须严格生成 ${themes.length} 张特典卡，与下方主题一一对应）>`,
    '你现在处于「星绘 · 番外特典企划模式」：请结合当楼角色情感余韵，为每个特典主题设计一张高审美番外典藏插画。',
    '- 【挂载规则】：所有特典卡的 `anchorText` 字段请统一输出空字符串 `""`；`captionZh` 写一句简短有温度的中文特典纪念签（如「✦ 番外拾光 · 初雪热可可」）。',
  ];

  if (explicitEmptyCast) {
    lines.push('- 【出镜阵容（玩家指定纯空镜）】：本次不画任何人物（`cast: "scenery"`, `presentCharacters: []`），将特典主题演绎为纯粹意境空镜与静物特写。');
  } else if (selectedCastNames.length > 0 || guestCast.length > 0) {
    const names = [
      ...selectedCastNames.map((n) => n.trim()).filter(Boolean),
      ...guestCast.map((g) => g.name.trim()).filter(Boolean),
    ];
    lines.push(
      `- 【玩家指定参演角色】：本次特典仅限【${names.join('、')}】出镜（按角色与主控归属准确设置 \`cast\` 与 \`presentCharacters\`，未点名的旁人一律不入画）。`,
    );
    for (const g of guestCast) {
      if (!g.name.trim()) continue;
      lines.push(
        `  · 临时客串「${g.name.trim()}」外貌特征：${g.appearanceTags.trim() || '自然贴合剧情'}${
          g.outfitTags?.trim() ? ` ｜ 服饰参考：${g.outfitTags.trim()}` : ''
        }`,
      );
    }
  } else {
    lines.push('- 【出镜阵容】：优先围绕本楼核心互动的主角/玩家主控构图（1～2 人最佳，突出人物张力与互动细节）。');
  }

  themes.forEach((t, idx) => {
    const catLabel = getBonusCategoryLabel(cfg, t.category);
    const isAnimalTheme = /kemonomimi|animal-ear|毛绒|兽耳|动物变身/i.test(`${t.name} ${t.prompt}`);
    const animalPick = isAnimalTheme
      ? ANIMAL_MOTIF_ROULETTE[Math.min(ANIMAL_MOTIF_ROULETTE.length - 1, Math.floor(rng() * ANIMAL_MOTIF_ROULETTE.length))]
      : '';
    const outfitRule = t.restyleOutfit
      ? '【换装/平行企划】：100% 锁死角色固有发色、瞳色、脸型泪痣等天生骨相五官，但**必须褪去原剧情旧衣服**，按本主题为其量身换穿贴合企划的新服饰/配饰！'
      : '【保留当下穿搭】：保留角色在当前楼层的真实服装与状态，仅按本主题重构摄影媒介、机位构图与光影氛围。';
    const orientRule =
      t.orientation === 'portrait'
        ? '强制竖构图 (`orientation: "portrait"`)'
        : t.orientation === 'landscape'
          ? '强制横构图 (`orientation: "landscape"`)'
          : '横竖构图按画面自然择优';

    lines.push(
      `\n【第 ${idx + 1} 张特典主题 · [${catLabel}] ${t.name}】（${orientRule}）`,
      `- 穿搭铁律：${outfitRule}`,
      `- 视觉企划要求：${t.prompt}`,
      ...(animalPick ? [`- 本轮随机灵兽物种指定：优先采用 **${animalPick}**（双人同框可搭配互补物种耳尾，严禁覆盖人物原本发色与瞳色）。`] : []),
    );
  });

  if (customNote.trim()) {
    lines.push(`\n- 【玩家附加微调许愿】：${customNote.trim()}`);
  }
  lines.push('</番外特典盲盒企划指令>');
  return lines.join('\n');
}

/* ============================================================================
 * 按聊天记忆手动开盒参演人物（BonusCastMemory）
 * ========================================================================== */

const CAST_MEM_STORAGE_KEY = 'stm_bonus_cast_memory_v1';
const MAX_CAST_MEM_CHATS = 60;
let castMemoryFallback: Record<string, BonusCastMemoryRecord> = {};

function readCastMemStore(): Record<string, BonusCastMemoryRecord> {
  try {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      const raw = window.localStorage.getItem(CAST_MEM_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed as Record<string, BonusCastMemoryRecord>;
        }
      }
    }
  } catch { /* fallback */ }
  return { ...castMemoryFallback };
}

function writeCastMemStore(store: Record<string, BonusCastMemoryRecord>): void {
  const entries = Object.entries(store);
  let trimmed = store;
  if (entries.length > MAX_CAST_MEM_CHATS) {
    entries.sort((a, b) => (b[1]?.updatedAt ?? 0) - (a[1]?.updatedAt ?? 0));
    trimmed = Object.fromEntries(entries.slice(0, MAX_CAST_MEM_CHATS));
  }
  castMemoryFallback = { ...trimmed };
  try {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      window.localStorage.setItem(CAST_MEM_STORAGE_KEY, JSON.stringify(trimmed));
    }
  } catch { /* ignore quota */ }
}

export function loadBonusCastMemory(chatKey: string): BonusCastMemoryRecord | null {
  const k = String(chatKey ?? '').trim();
  if (!k) return null;
  const hit = readCastMemStore()[k];
  if (!hit || typeof hit !== 'object') return null;
  const selectedNames = Array.isArray(hit.selectedNames)
    ? hit.selectedNames.filter((x): x is string => typeof x === 'string' && Boolean(x.trim()))
    : [];
  const guestCast: BonusGuestCharacter[] = Array.isArray(hit.guestCast)
    ? hit.guestCast
        .filter((g): g is BonusGuestCharacter => Boolean(g && typeof g === 'object' && typeof g.name === 'string' && g.name.trim()))
        .map((g) => ({
          name: g.name.trim(),
          appearanceTags: String(g.appearanceTags ?? '').trim(),
          ...(typeof g.outfitTags === 'string' && g.outfitTags.trim() ? { outfitTags: g.outfitTags.trim() } : {}),
        }))
    : [];
  return {
    selectedNames,
    guestCast,
    explicitEmpty: Boolean(hit.explicitEmpty),
    updatedAt: Number(hit.updatedAt) || 0,
  };
}

export function saveBonusCastMemory(
  chatKey: string,
  selectedNames: readonly string[],
  guestCast: readonly BonusGuestCharacter[],
): void {
  const k = String(chatKey ?? '').trim();
  if (!k) return;
  const cleanNames = [...new Set(selectedNames.map((n) => n.trim()).filter(Boolean))];
  const cleanGuests = guestCast
    .filter((g) => g.name.trim())
    .map((g) => ({
      name: g.name.trim(),
      appearanceTags: g.appearanceTags.trim(),
      ...(g.outfitTags?.trim() ? { outfitTags: g.outfitTags.trim() } : {}),
    }));
  const store = readCastMemStore();
  store[k] = {
    selectedNames: cleanNames,
    guestCast: cleanGuests,
    explicitEmpty: cleanNames.length === 0 && cleanGuests.length === 0,
    updatedAt: Date.now(),
  };
  writeCastMemStore(store);
}

export function resolveInitialBonusCast(params: {
  chatKey: string;
  availableNames: readonly string[];
  floorText: string;
}): {
  selectedNames: string[];
  guestCast: BonusGuestCharacter[];
  explicitEmpty: boolean;
  fromMemory: boolean;
} {
  const { chatKey, availableNames, floorText } = params;
  const availSet = new Set(availableNames);
  const mem = loadBonusCastMemory(chatKey);
  if (mem) {
    const validSelected = mem.selectedNames.filter((n) => availSet.has(n));
    if (validSelected.length > 0 || mem.guestCast.length > 0 || mem.explicitEmpty) {
      return {
        selectedNames: validSelected,
        guestCast: mem.guestCast,
        explicitEmpty: Boolean(mem.explicitEmpty),
        fromMemory: true,
      };
    }
  }
  const matched = availableNames.filter((name) => name && floorText.includes(name));
  const fallback = matched.length > 0 ? matched.slice(0, 2) : availableNames.slice(0, Math.min(2, availableNames.length));
  return {
    selectedNames: [...fallback],
    guestCast: [],
    explicitEmpty: false,
    fromMemory: false,
  };
}

/* ============================================================================
 * 纯词库勾选式备份导入与导出（兼容星港与柏宝绘冬雪版 BonusLibraryBackup JSON）
 * ========================================================================== */

export interface BonusBackupSelectableItem {
  key: string;
  categoryLabel: string;
  label: string;
  detail: string;
  builtin: boolean;
}

export interface ParsedBonusLibraryBackup {
  customCategories: BonusCustomCategory[];
  customThemes: BonusThemePreset[];
  builtinOverrides: Record<string, Partial<Omit<BonusThemePreset, 'id' | 'builtin'>>>;
}

export function listBonusBackupSelectableItems(
  data: Pick<BonusSettings, 'customCategories' | 'customThemes' | 'builtinOverrides'>,
): BonusBackupSelectableItem[] {
  const norm = normalizeBonusSettings(data);
  const out: BonusBackupSelectableItem[] = [];
  for (const t of norm.customThemes) {
    out.push({
      key: `ct:${t.id}`,
      categoryLabel: getBonusCategoryLabel(norm, t.category),
      label: t.name,
      detail: `${t.restyleOutfit ? '换装/AU' : '保留穿搭'} · ${t.prompt.slice(0, 48)}${t.prompt.length > 48 ? '…' : ''}`,
      builtin: false,
    });
  }
  for (const b of BUILTIN_BONUS_THEMES) {
    const ov = norm.builtinOverrides[b.id];
    if (ov && Object.keys(ov).length > 0) {
      out.push({
        key: `bo:${b.id}`,
        categoryLabel: getBonusCategoryLabel(norm, ov.category ?? b.category),
        label: `${ov.name ?? b.name}（内置微调）`,
        detail: `内置主题自定义微调`,
        builtin: true,
      });
    }
  }
  return out;
}

export function serializeBonusLibraryBackup(
  cfg: Partial<BonusSettings> | null | undefined,
  selectedKeys?: ReadonlySet<string>,
): string {
  const norm = normalizeBonusSettings(cfg);
  const pick = (k: string) => !selectedKeys || selectedKeys.has(k);
  const customThemes = norm.customThemes.filter((t) => pick(`ct:${t.id}`));
  const builtinOverrides: BonusSettings['builtinOverrides'] = {};
  for (const [id, ov] of Object.entries(norm.builtinOverrides)) {
    if (pick(`bo:${id}`)) builtinOverrides[id] = ov;
  }
  const referencedCatIds = new Set<string>([
    ...customThemes.map((t) => t.category),
    ...Object.values(builtinOverrides)
      .map((ov) => ov.category)
      .filter((c): c is string => typeof c === 'string'),
  ]);
  const customCategories = selectedKeys
    ? norm.customCategories.filter((c) => referencedCatIds.has(c.id))
    : norm.customCategories;

  return JSON.stringify(
    {
      format: 'starport-bonus-library',
      version: 1,
      exportedAt: new Date().toISOString(),
      customCategories,
      customThemes,
      builtinOverrides,
    },
    null,
    2,
  );
}

export function parseBonusLibraryBackup(jsonText: string): ParsedBonusLibraryBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(String(jsonText ?? '').trim());
  } catch {
    throw new Error('特典词库文件不是有效的 JSON 格式');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('特典词库 JSON 结构无效');
  }
  const root = parsed as Record<string, unknown>;
  const src =
    root.bonus && typeof root.bonus === 'object' ? (root.bonus as Record<string, unknown>) : root;

  const rawThemes = Array.isArray(src.customThemes)
    ? src.customThemes
    : Array.isArray(src.customPresets)
      ? src.customPresets
      : Array.isArray(src.presets)
        ? src.presets
        : null;
  const rawOverrides =
    src.builtinOverrides && typeof src.builtinOverrides === 'object'
      ? (src.builtinOverrides as Record<string, Partial<Omit<BonusThemePreset, 'id' | 'builtin'>>>)
      : {};
  const rawCats = Array.isArray(src.customCategories) ? (src.customCategories as BonusCustomCategory[]) : [];

  if (!rawThemes && Object.keys(rawOverrides).length === 0 && rawCats.length === 0) {
    throw new Error('未在文件中识别到番外特典盲盒词条（支持星港与柏宝绘冬雪版特典词库 JSON）');
  }

  const norm = normalizeBonusSettings({
    customCategories: rawCats,
    customThemes: (rawThemes ?? []) as BonusThemePreset[],
    builtinOverrides: rawOverrides,
  });
  return {
    customCategories: norm.customCategories,
    customThemes: norm.customThemes,
    builtinOverrides: norm.builtinOverrides,
  };
}

export function applyBonusLibrarySelectiveImport(
  current: Partial<BonusSettings> | null | undefined,
  incoming: ParsedBonusLibraryBackup,
  opts?: {
    selectedKeys?: ReadonlySet<string>;
    mode?: LibraryImportMode;
    dupStrategy?: LibraryDuplicateStrategy;
  },
): {
  next: BonusSettings;
  added: number;
  overwritten: number;
  skipped: number;
  createdCategories: number;
} {
  const cur = normalizeBonusSettings(current);
  const mode = opts?.mode ?? 'merge';
  const dupStrategy = opts?.dupStrategy ?? 'overwrite';
  const selected = opts?.selectedKeys;
  const pick = (k: string) => !selected || selected.has(k);

  const nextCustomCategories: BonusCustomCategory[] =
    mode === 'replace' ? [] : cur.customCategories.map((c) => ({ ...c }));
  const nextCustomThemes: BonusThemePreset[] =
    mode === 'replace' ? [] : cur.customThemes.map((t) => ({ ...t }));
  const nextBuiltinOverrides: BonusSettings['builtinOverrides'] =
    mode === 'replace' ? {} : { ...cur.builtinOverrides };

  let createdCategories = 0;
  const incomingCatMap = new Map(incoming.customCategories.map((c) => [c.id, c]));
  const catRemap = new Map<string, BonusCategoryId>();

  const resolveCategory = (rawCat: string, fallback: BonusBuiltinCategoryId = 'daily'): BonusCategoryId => {
    const normCat = normalizeLegacyBonusCategoryId(rawCat);
    if ((BONUS_BUILTIN_CATEGORY_IDS as readonly string[]).includes(normCat)) return normCat;
    const mapped = catRemap.get(normCat);
    if (mapped) return mapped;

    const incMeta = incomingCatMap.get(normCat);
    if (incMeta) {
      const sameName = nextCustomCategories.find(
        (c) => c.name.trim().toLowerCase() === incMeta.name.trim().toLowerCase(),
      );
      if (sameName) {
        catRemap.set(normCat, sameName.id);
        return sameName.id;
      }
      if (nextCustomCategories.length < MAX_CUSTOM_BONUS_CATEGORIES) {
        const usedCatIds = new Set<string>([
          ...BONUS_BUILTIN_CATEGORY_IDS,
          ...nextCustomCategories.map((c) => c.id),
        ]);
        const newCatId = !usedCatIds.has(incMeta.id)
          ? incMeta.id
          : `sp_bncat_${Date.now().toString(36)}_${nextCustomCategories.length}`;
        nextCustomCategories.push({
          id: newCatId,
          name: incMeta.name,
          baseCategory: incMeta.baseCategory,
          isNsfw: incMeta.isNsfw,
        });
        createdCategories++;
        catRemap.set(normCat, newCatId);
        return newCatId;
      }
      catRemap.set(normCat, incMeta.baseCategory);
      return incMeta.baseCategory;
    }

    if (nextCustomCategories.some((c) => c.id === normCat)) return normCat;
    return fallback;
  };

  let added = 0;
  let overwritten = 0;
  let skipped = 0;

  const usedIds = new Set<string>([
    ...BUILTIN_BONUS_THEMES.map((b) => b.id),
    ...nextCustomThemes.map((t) => t.id),
  ]);
  const usedNames = new Set<string>(nextCustomThemes.map((t) => t.name.trim().toLowerCase()));
  const uniqueCopyName = (rawName: string): string => {
    const base = `${rawName} 副本`;
    if (!usedNames.has(base.toLowerCase())) return base;
    let n = 2;
    while (usedNames.has(`${base} ${n}`.toLowerCase())) n++;
    return `${base} ${n}`;
  };

  for (let i = 0; i < incoming.customThemes.length; i++) {
    const item = incoming.customThemes[i];
    if (!pick(`ct:${item.id}`)) continue;
    const cleanName = item.name.trim();
    const targetCat = resolveCategory(item.category, 'daily');
    const existing =
      mode === 'merge'
        ? nextCustomThemes.find((t) => t.name.trim().toLowerCase() === cleanName.toLowerCase())
        : undefined;

    if (existing) {
      if (dupStrategy === 'skip') {
        skipped++;
        continue;
      }
      if (dupStrategy === 'overwrite') {
        existing.category = targetCat;
        existing.restyleOutfit = item.restyleOutfit;
        existing.orientation = item.orientation;
        existing.enabled = item.enabled;
        existing.prompt = item.prompt;
        overwritten++;
        continue;
      }
      const copyName = uniqueCopyName(cleanName);
      let copyId = `sp_bn_custom_${Date.now().toString(36)}_${i}_${Math.random().toString(36).slice(2, 5)}`;
      while (usedIds.has(copyId)) {
        copyId = `sp_bn_custom_${Date.now().toString(36)}_${i}_${Math.random().toString(36).slice(2, 5)}`;
      }
      usedIds.add(copyId);
      usedNames.add(copyName.toLowerCase());
      nextCustomThemes.push({
        ...item,
        id: copyId,
        name: copyName,
        category: targetCat,
        builtin: false,
      });
      added++;
      continue;
    }

    const nextId = !usedIds.has(item.id)
      ? item.id
      : `sp_bn_custom_${Date.now().toString(36)}_${i}_${Math.random().toString(36).slice(2, 5)}`;
    usedIds.add(nextId);
    usedNames.add(cleanName.toLowerCase());
    nextCustomThemes.push({
      ...item,
      id: nextId,
      name: cleanName,
      category: targetCat,
      builtin: false,
    });
    added++;
  }

  for (const [id, ov] of Object.entries(incoming.builtinOverrides)) {
    if (!ov || !Object.keys(ov).length || !pick(`bo:${id}`)) continue;
    const mappedOv = { ...ov };
    if (mappedOv.category) {
      mappedOv.category = resolveCategory(mappedOv.category, 'daily');
    }
    const hasLocal = Boolean(nextBuiltinOverrides[id] && Object.keys(nextBuiltinOverrides[id]).length);
    if (mode === 'merge' && hasLocal) {
      if (dupStrategy === 'skip' || dupStrategy === 'copy') {
        skipped++;
      } else {
        nextBuiltinOverrides[id] = mappedOv;
        overwritten++;
      }
    } else {
      nextBuiltinOverrides[id] = mappedOv;
      added++;
    }
  }

  return {
    next: normalizeBonusSettings({
      ...cur,
      customCategories: nextCustomCategories,
      customThemes: nextCustomThemes,
      builtinOverrides: nextBuiltinOverrides,
    }),
    added,
    overwritten,
    skipped,
    createdCategories,
  };
}
