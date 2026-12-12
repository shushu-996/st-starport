/**
 * 星绘 · 番外特典盲盒（StarPaint Bonus Gacha）核心纯逻辑（零 DOM 依赖，可独立单测）：
 * 1. 四大基础分类（画报媒介 / 趣味日常 / AU 变身 / 私密限定）+ 最多 8 个用户自定义子分类（总分类上限 12 个）；
 * 2. 完整接入冬雪版 32 套精雕内置特典盲盒词库（画报媒介 8 套 + 趣味日常 9 套 + AU 变身 8 套 + 私密限定 7 套），
 *    全部采用精细美术指导 + 单/多人差异化构图 + NAI 权重参考词感，严禁偏黄宽泛 warm colors、严禁生硬 split screen / white border、严禁商业商标；
 *    同时兼容旧版 `sp_bn_*` 内置微调键自动无损迁移至 `bn_*`；
 * 3. 前端 CSPRNG 真随机不放回抽签 + 三梯队近期冷却避重，仅将抽中的 1~3 套发给副 API（零词库膨胀 Token 浪费）；
 *    毛绒小动物变身自带 25 种萌宠物种前端轮盘 + 近期避重 + 按参演角色一对一分配物种；
 * 4. 支持「同轮并出（跟随正文副 API 一批输出 scenes + bonus）」与「单独再出一轮（可选独立专用副 API 渠道）」双轨调度，
 *    以及「结合本楼剧情氛围余韵 (`useStoryMood`)」开关；
 * 5. 三款真 3D 交互盲盒外观（白金典藏 3D 礼盒 / 绯红琉璃特典扭蛋 / 星夜金平糖 3D 魔盒）+ 轻柔合成风铃音效开关；
 * 6. 纯词库勾选式导入导出（永不覆盖玩家本地触发开关/概率/外观设置），双向无损兼容星港与柏宝绘冬雪版 `baibai-bonus-presets` v1/v2 JSON，
 *    内置分类防爆收口策略（收口归入单一合集分类 / 归回四大基础类 / 保留原分类）。
 */
import {
  normalizeCharacterFormMode,
  type CharacterFormMode,
} from './charRoster';
import type { LibraryDuplicateStrategy, LibraryImportMode } from './directorModes';

export type BonusBuiltinCategoryId = 'editorial' | 'daily' | 'au' | 'intimate';
export type BonusCategoryId = BonusBuiltinCategoryId | (string & {});
export type BonusTriggerMode = 'off' | 'random' | 'always';
export type BonusApiMode = 'same_round' | 'separate_round';
export type BonusBoxStyle = 'starlight' | 'capsule' | 'envelope';
export type BonusBoxThemePref = 'random' | BonusBoxStyle;
export type BonusImportCategoryStrategy = 'keep' | 'single' | 'base';

export const BONUS_BUILTIN_CATEGORY_IDS: readonly BonusBuiltinCategoryId[] = [
  'editorial',
  'daily',
  'au',
  'intimate',
];

export const MAX_CUSTOM_BONUS_CATEGORIES = 8;
export const MAX_TOTAL_BONUS_CATEGORIES = BONUS_BUILTIN_CATEGORY_IDS.length + MAX_CUSTOM_BONUS_CATEGORIES;

export const BONUS_BUILTIN_CATEGORY_LABELS: Record<BonusBuiltinCategoryId, string> = {
  editorial: '画报媒介',
  daily: '趣味日常',
  au: 'AU 变身',
  intimate: '私密限定',
};

export const BONUS_BOX_STYLE_LABELS: Record<BonusBoxThemePref, string> = {
  random: '每楼随机（三款 3D 轮换）',
  starlight: '白金典藏 3D 礼盒',
  capsule: '绯红琉璃特典扭蛋',
  envelope: '星夜金平糖 3D 魔盒',
};

export const BONUS_API_MODE_LABELS: Record<BonusApiMode, string> = {
  same_round: '跟随正文副 API 同轮并出（省一次请求）',
  separate_round: '单独再出一轮（独立轻量提示词，可指定专用副 API）',
};

export interface BonusCustomCategory {
  id: string;
  name: string;
  /** 删除或跨库超出上限时回退的基础大类 */
  baseCategory: BonusBuiltinCategoryId;
  /** 是否受「随机盲盒池允许私密限定」总开关保护 */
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
  /** 自动伴随 AI 新楼层掉落盲盒策略：默认 off（不额外消耗生图点数，玩家按需一键开启或手动抽盒） */
  triggerMode: BonusTriggerMode;
  /** 记住上次启用自动掉落时的档位（random 或 always），便于顶栏胶囊点一下即开、再点即关 */
  lastActiveTriggerMode: 'random' | 'always';
  /** triggerMode === 'random' 时的每楼掉落概率（5 ~ 100，默认 35） */
  dropChance: number;
  /** 单次生成张数（1 ~ 3，默认 1） */
  drawCount: number;
  /** 副 API 调度模式：same_round = 同轮顺带输出 bonus；separate_round = 独立请求一轮 */
  apiMode: BonusApiMode;
  /** 单独一轮 / 手动抽盒专用副 API 渠道 ID（空串 = 跟随当前星绘导演模型；支持副 API 渠道 ID / vault:xxx / auto-sub） */
  channelId: string;
  /** 抽盒时默认是否借用当楼剧情情绪余韵（关闭时完全独立于正剧低气压，纯拍快乐/唯美画集大片） */
  useStoryMood: boolean;
  /** 随机池是否允许抽中「私密限定 / NSFW」分类词条（默认 false） */
  allowNsfwInRandom: boolean;
  /** 盲盒 3D 外观皮肤偏好 */
  boxTheme: BonusBoxThemePref;
  /** 拆开 3D 盲盒瞬间是否播放轻柔 Web Audio 合成风铃音效（零外部音频文件，默认 true） */
  boxSfx: boolean;
  /** 生成完成后是否先以「3D 密封盲盒」形态挂在楼层底部等待玩家点击拆封（默认 true） */
  defaultSealed: boolean;
  /** 是否在聊天 AI 楼层操作栏显示「🎁」快捷抽盒按钮（默认 true） */
  showFloorBtn: boolean;
  /** 禁用的分类 ID 列表（可一键暂停整个分类参与随机抽签，保留组内单条勾选记忆） */
  disabledCategories: string[];
  /** 内置主题的用户自定义微调覆盖（key = 内置 theme.id，仅保存偏离出厂默认值的实质改动） */
  builtinOverrides: Record<string, Partial<Omit<BonusThemePreset, 'id' | 'builtin'>>>;
  /** 用户自建子分类（上限 8 个） */
  customCategories: BonusCustomCategory[];
  /** 用户自建特典主题词条 */
  customThemes: BonusThemePreset[];
  /** 最近抽中过的主题 ID 队列（用于冷却防连抽重复，最多保留 12 条） */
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

/** 旧版 `sp_bn_*` 内置主题 ID 到冬雪版 32 套 `bn_*` 标准 ID 的无损迁移映射表 */
const LEGACY_SP_TO_BN_ID_MAP: Readonly<Record<string, string>> = {
  sp_bn_ed_magazine: 'bn_magazine_cover',
  sp_bn_ed_polaroid: 'bn_runway_backstage',
  sp_bn_ed_photobooth: 'bn_purikura_4cut',
  sp_bn_ed_cinema: 'bn_cinema_still',
  sp_bn_ed_watercolor: 'bn_scrapbook',
  sp_bn_ed_tarot: 'bn_tarot_exlibris',
  sp_bn_dl_cafe: 'bn_cat_cafe_buried',
  sp_bn_dl_rain_umbrella: 'bn_rainy_transparent_umbrella',
  sp_bn_dl_winter_cocoa: 'bn_winter_love_song',
  sp_bn_dl_kitchen: 'bn_convenience_store_night',
  sp_bn_dl_fireworks: 'bn_carousel_night',
  sp_bn_dl_bookstore: 'bn_lazy_morning_pajamas',
  sp_bn_au_fluffy: 'bn_fluffy_animal',
  sp_bn_au_chibi_sticker: 'bn_chibi_merch_wall',
  sp_bn_au_cyber_agent: 'bn_cyber_poster',
  sp_bn_au_xianxia: 'bn_guofeng_xianxia',
  sp_bn_au_band_live: 'bn_superhero_cinema',
  sp_bn_au_magic_academy: 'bn_gothic_stained_glass',
  sp_bn_in_tipsy_night: 'bn_nsfw_midnight_silk',
  sp_bn_in_morning_shirt: 'bn_nsfw_morning_after',
  sp_bn_in_misty_mirror: 'bn_nsfw_steamy_bath',
  sp_bn_in_whisper_neck: 'bn_nsfw_neck_whisper',
  sp_bn_in_onsen_snow: 'bn_nsfw_rainy_car',
  sp_bn_in_velvet_gloves: 'bn_nsfw_ribbon_allure',
};

/**
 * 「毛绒变身·超级毛茸茸」专属前端随机动物物种池（25 种）+ 近期避重队列：
 * 前端 CSPRNG 按参演角色逐一分配不同萌宠物种，彻底打破同对角色反复变成同一种动物的惯性。
 */
export const FLUFFY_ANIMAL_SPECIES_POOL: readonly string[] = [
  '毛绒幼狼 / 小狼犬 (fluffy wolf cub)',
  '傲娇长毛猫 / 蓬松小猫 (fluffy long-haired cat)',
  '圆滚滚小熊猫 (fluffy red panda)',
  '垂耳软毛兔 (fluffy lop-eared bunny)',
  '小水獭 (cute fluffy sea otter)',
  '雪貂 / 白鼬 (fluffy stoat ferret)',
  '蓬松萨摩耶幼犬 (fluffy Samoyed puppy)',
  '赤狐 / 耳廓狐 (fluffy fennec fox)',
  '毛绒柴犬 (chubby Shiba Inu puppy)',
  '蓝眼布偶猫 (fluffy ragdoll kitten)',
  '雪豹幼崽 (fluffy snow leopard cub)',
  '软萌北极熊幼崽 (fluffy polar bear cub)',
  '短腿柯基幼犬 (fluffy corgi puppy)',
  '软糯羊驼 (fluffy baby alpaca)',
  '胖嘟嘟金丝仓鼠 (chubby golden hamster)',
  '绒毛龙猫 (fluffy chinchilla)',
  '呆萌小浣熊 (fluffy baby raccoon)',
  '圆滚滚小海豹 (fluffy harp seal pup)',
  '蓬松小猫头鹰 (fluffy baby owl)',
  '软萌棕熊幼崽 (fluffy brown bear cub)',
  '毛绒小刺猬 (cute fluffy hedgehog)',
  '短尾矮袋鼠 (smiling quokka)',
  '软绵绵小羊羔 (fluffy baby lamb)',
  '软萌水豚卡皮巴拉 (cute fluffy capybara)',
  '蓬松松鼠 (fluffy bushy-tailed squirrel)',
];

const recentFluffyAnimalHistory: string[] = [];
const RECENT_ANIMAL_CAP = 10;

export function clearRecentFluffyAnimalHistory(): void {
  recentFluffyAnimalHistory.length = 0;
}

function defaultCsprng(): number {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      return arr[0] / 4294967296;
    }
  } catch {
    /* fallback */
  }
  return Math.random();
}

function shuffleInPlace<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function rollFluffyAnimalSpecies(
  count: number,
  rng: () => number = defaultCsprng,
): string[] {
  const wanted = Math.max(1, Math.min(6, Math.floor(count) || 2));
  const recentSet = new Set(recentFluffyAnimalHistory);
  const fresh = shuffleInPlace(
    FLUFFY_ANIMAL_SPECIES_POOL.filter((s) => !recentSet.has(s)),
    rng,
  );
  const picked: string[] = [];
  for (const s of fresh) {
    if (picked.length >= wanted) break;
    picked.push(s);
  }
  if (picked.length < wanted) {
    const rest = shuffleInPlace(
      FLUFFY_ANIMAL_SPECIES_POOL.filter((s) => !picked.includes(s)),
      rng,
    );
    for (const s of rest) {
      if (picked.length >= wanted) break;
      picked.push(s);
    }
  }
  for (const s of picked) {
    const idx = recentFluffyAnimalHistory.indexOf(s);
    if (idx >= 0) recentFluffyAnimalHistory.splice(idx, 1);
    recentFluffyAnimalHistory.push(s);
  }
  while (recentFluffyAnimalHistory.length > RECENT_ANIMAL_CAP) {
    recentFluffyAnimalHistory.shift();
  }
  return picked;
}

/**
 * 32 套精雕内置特典盲盒词库（画报媒介 8 套 + 趣味日常 9 套 + AU 变身 8 套 + 私密限定 7 套）：
 */
export const BUILTIN_BONUS_THEMES: readonly BonusThemePreset[] = [
  /* ==================== 一、画报媒介 (editorial · 8 套) ==================== */
  {
    id: 'bn_magazine_cover',
    name: '前卫时尚·杂志封面',
    category: 'editorial',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【画报媒介 · 前卫时尚杂志封面】将角色拍成高定独立时尚杂志封面大片。采用错落非对称多视角叠压构图（主视觉全身或大半身定格 + 侧脸或局部眼神/手部特写小画框错位叠放，忌生硬对称并排两个半身像），配合极简超大背景英文排版视觉感（仅用 1-2 个抽象时尚词或留白，严禁堆砌长段乱码文字或真实商标）、高对比精致配色与轻度印刷纸张颗粒感；换上剪裁利落的高级时装并搭配精致金属发饰、叠戴耳饰与丝巾/手套等层次配饰，眼神富有镜头表现力。参考词感：((editorial fashion magazine cover)), ((asymmetrical layered composition)), inset detail close-up frame, crisp studio rim lighting, tailored haute couture silhouette, minimalist metallic hair clip, layered earrings and silk scarf, subtle print paper texture, bold negative space.',
  },
  {
    id: 'bn_scrapbook',
    name: '极繁主义·杂志剪贴簿',
    category: 'editorial',
    restyleOutfit: false,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【画报媒介 · 极繁主义手账剪贴簿】把角色做成精致华丽的杂志剪贴簿拼贴页。核心角色主体带有清晰的粗白贴纸描边，周围错落环绕纸胶带、邮票碎纸、蕾丝花边、干花书签、星月贴纸、小物拍立得切片与微妙纸张阴影，整体呈现繁复却主次分明的手账层次感，底纸为干净柔和的浅米/冷灰纸纹。参考词感：((maximalist collage scrapbook aesthetic)), 1.3::thick white sticker outline around subject::, layered washi tape, pressed dried flowers, vintage postage stamps, paper cutout shadows, charming editorial ephemera, lively dynamic pose, crisp paper grain.',
  },
  {
    id: 'bn_runway_backstage',
    name: '复古秀场·后台抓拍',
    category: 'editorial',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【画报媒介 · 复古时装周后台抓拍】直击秀场后台或 T 台谢幕瞬间的胶片纪实抓拍。换上质感考究的复古高定礼服/廓形外套，搭配复古丝绒宽发箍、架在头顶的复古墨镜、珍珠耳坠、缎面长手套与叠搭珠宝（严禁出现具体商业品牌商标文字）；带点漫不经心的回眸或整理衣领动作，采用 90 年代胶片直打闪光灯与轻微景深虚化，背景隐约有化妆镜灯光与衣架，冷暖光影层次克制通透不发黄。参考词感：((vintage fashion show backstage candid)), direct camera flash, 35mm film grain, tailored avant-garde couture outfit, velvet headband or vintage sunglasses resting on hair, pearl drop earrings and satin gloves, effortless candid glance over shoulder, dressing mirror lights bokeh, crisp cool-neutral white balance.',
  },
  {
    id: 'bn_cyber_poster',
    name: '赛博霓虹·映画海报',
    category: 'editorial',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【画报媒介 · 未来赛博映画海报】以经典科幻电影海报的排版张力呈现角色。采用双重曝光叠影与都市高楼雨夜剪影切分构图，清冷的青蓝、电光靛蓝与局部品红/琥珀霓虹高光形成电影级冷暖撞色（保持肤色自然通透不发黄）；角色换上未来感机能风长款风衣/高领暗纹战衣，搭配透明科技感护目镜或金属发夹/发光耳骨夹，细雨顺着发梢滑落，画面文字极度精简或全无。参考词感：((cinematic sci-fi movie poster composition)), 1.3::double exposure silhouette::, rain-slicked neon metropolis skyline, cyan and magenta rim lighting, dramatic atmospheric haze, futuristic sleek trench coat, translucent cyber visor goggles resting on forehead, metallic ear cuff, contemplative gaze, high-contrast film still.',
  },
  {
    id: 'bn_purikura_4cut',
    name: '拍立得四连拍 · 拍贴机',
    category: 'editorial',
    restyleOutfit: false,
    orientation: 'landscape',
    enabled: true,
    builtin: true,
    prompt:
      '【画报媒介 · 横幅拍贴机四连拍（务必横幅构图）】以横向四格并排或横幅 2×2 四格拍贴机连拍形式展示角色鲜活可爱的连续互动！四格各自有明显不同的表情、道具与小动作差分（例如：比耶 wink、戴上搞笑猫耳发箍/墨镜、凑近镜头捏脸鼓腮帮、笑场歪头互相靠肩），背景为清透浅色幕布配极简星星/爱心手绘涂鸦点缀，闪光灯柔和清透、洋溢真实生动的青春抓拍感。参考词感：((horizontal photo booth four-cut strip)), multiple views, 2x2 grid or four horizontal sequential frames, varied lively expressions across four shots, cute novelty hairband and playful glasses props, playful close-up poses, soft studio flash, clean pastel backdrop, cute doodle sparkles, crisp natural skin tone.',
  },
  {
    id: 'bn_cinema_still',
    name: '重庆森林·港风画报',
    category: 'editorial',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【画报媒介 · 重庆森林式 90 年代港风电影画报】把角色拍成王家卫《重庆森林》风格的经典 90 年代港片复古映画海报！强烈鲜明的港风胶片调色：冷冽翡翠青绿荧光灯与迷离霓虹绯红/洋红招牌光影交织（严禁发黄暗沉），带有标志性的慢快门抽帧动态拖影、浓郁复古 35mm 胶片粗颗粒与湿润迷蒙的潮气光泽；角色换上 90 年代复古港风穿搭（宽松卡其风衣配复古墨镜、花纹丝质衬衫或做旧牛仔外套），置身繁华迷离的深夜香港街头霓虹灯牌下、午夜快餐档玻璃窗倒影前或穿梭在虚化流动的人潮中，眼神疏离又暗藏暧昧心事，构图极具艺术电影海报张力与戏剧留白（严禁堆砌乱码文字）。参考词感：((1990s Hong Kong cinema poster aesthetic)), ((Wong Kar-wai Chungking Express film mood)), vivid emerald teal fluorescent lighting and neon crimson glow, subtle slow-shutter motion blur trails, heavy authentic 35mm film grain, vintage 90s trench coat or patterned retro shirt with tinted sunglasses, reflection on midnight snack bar glass and glowing Cantonese neon street bokeh, poetic longing glance, dramatic poster framing, crisp high-contrast color grading.',
  },
  {
    id: 'bn_tarot_exlibris',
    name: '烫金塔罗牌 · 藏书票',
    category: 'editorial',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【画报媒介 · 古典烫金塔罗牌/藏书票】把角色绘成一张华美精致的命运塔罗大阿卡那牌或典藏藏书票。角色换上充满神秘仪式感的星月刺绣长袍、垂坠披肩与华美头饰（星月金属发冠、蕾丝轻纱头巾或垂珠星辰额饰），手持象征意象（星盘、银钥匙、荆棘玫瑰、沙漏或圣杯），外围环绕新艺术运动风格的纤细金属雕花拱门边框、星象刻度与藤蔓纹饰，层次细密华贵。参考词感：((ornate tarot card illustration)), art nouveau filigree arch frame, celestial moon and stars motifs, intricate metallic gold-ink linework, ceremonial embroidered cloak and robe, delicate crescent crown or sheer starry veil headpiece, symbolic prop in hand, refined museum print aesthetic, crisp clean lineart.',
  },
  {
    id: 'bn_chibi_merch_wall',
    name: 'Q版谷美·周边展示',
    category: 'editorial',
    restyleOutfit: false,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【画报媒介 · Q 版谷美立牌与贴纸陈列】将角色变成一整套让人爱不释手的官方Q版谷美周边展示页！画面主体为带透明亚克力光泽边缘与底座的精致 Q 版角色立牌，周围错落点缀几枚不同表情（气鼓鼓、星星眼、打瞌睡、开心比心）的粗白边 Q 版模切贴纸与迷你金属挂件，背景为清爽干净的展示底纸。参考词感：((chibi acrylic standee and die-cut sticker sheet showcase)), 1.3::chibi::, glossy clear acrylic edge highlight, multiple cute chibi expressions with thick white sticker border, miniature charm accessories, clean studio product flatlay aesthetic, crisp pastel palette.',
  },

  /* ==================== 二、趣味日常 (daily · 9 套) ==================== */
  {
    id: 'bn_little_kid_oversized',
    name: '童年时光机 · 小小的我们',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【趣味日常 · 童年时光机】时光倒流，展现角色 5-7 岁小时候的真实童年模样！严格保留原角色的标志性发色、瞳色、发型神韵与性格反差（例如原本冷静沉稳的人小时候依然皱着小眉头故作小大人）；换上合身又可爱的精致童装（如背带短裤/水手领针织小毛衣/格纹小斗篷与短袜小皮鞋），搭配可爱小发卡或绒球围巾，手里抱着旧毛绒玩偶、拿着彩色棒棒糖或背着迷你小书包，在洒满阳光的童年院落或儿童房里软萌又怀旧。参考词感：((childhood flashback young kid version)), adorable 6-year-old child reimagining preserving original hair color eyes and personality, tailored cute children outfit with overalls or sailor knit sweater, cute hairpins or mini scarf, holding plush toy or lollipop, chubby soft cheeks, bright nostalgic afternoon sunlight, crisp storybook colors.',
  },
  {
    id: 'bn_winter_love_song',
    name: '冬日恋歌·多格连拍',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'portrait',
    enabled: true,
    builtin: true,
    prompt:
      '【趣味日常 · 冬日恋歌多格连贯竖图连拍（务必竖屏构图）】以竖屏上下错落的多格叙事连拍分镜（2~4 格流动自然的无硬白边连贯构图，避免呆板对半分与粗大外白框）展现冬日雪景里的浪漫日常，**每一格的动作、景别与构图必须截然不同**：例如雪中举着相机互相抓拍回眸、蹲在厚雪地里一起给戴围巾的小雪人装眼睛、伸手在蓬松积雪上画爱心或仰头接住飘落的雪花。角色换上层次丰富的冬日保暖穿搭：厚实的格纹羊绒围巾、毛领呢子大衣、毛绒耳罩或针织发带与保暖手套，鼻尖和双颊微微泛红，呼吸化作清透白雾。参考词感：((winter love song vertical multi-panel photo story)), multiple views, vertical sequential panels of distinct snowy moments, candid camera snapshot in falling snow, building a cute snowman with scarf together, drawing a heart in fresh snow with gloved hands, fluffy earmuffs or chunky plaid scarf, fur-trimmed wool coat and warm mittens, rosy cheeks, visible cold breath, crisp crystalline winter light.',
  },
  {
    id: 'bn_carousel_night',
    name: '游乐场旋转木马 · 梦幻夜场',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【趣味日常 · 游乐场夜场旋转木马】角色在华灯初上的游乐场里乘坐精致华丽的复古旋转木马！换上精致约会穿搭（软糯针织毛衣/呢大衣/围巾），头上戴着可爱的游乐园主题发箍（发光星月发箍/毛绒兽耳发箍），扶着金色立柱回眸浅笑或微微发愣，手里拿着蓬松棉花糖或透亮发光气球；背景是如梦似幻的旋转木马串灯焦外散景与夜空摩天轮，微风吹起碎发，浪漫又充满生活气。参考词感：((amusement park carousel at twilight)), riding ornate vintage wooden carousel horse, cute theme-park glowing headband, soft scarf and stylish autumn-winter date coat, glowing fairground string lights bokeh, Ferris wheel silhouette in deep indigo night sky, holding fluffy cotton candy, joyful genuine smile, wind-swept hair, crisp luminous highlights.',
  },
  {
    id: 'bn_chibi_haunted_house',
    name: 'Q 版鬼屋大冒险',
    category: 'daily',
    restyleOutfit: false,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【趣味日常 · Q 版鬼屋大冒险】角色化身超可爱的软萌 Q 版小人闯进游乐园鬼屋！若是多人则极致放大反差萌（有人吓得眼睛瞪圆、波浪嘴尖叫、死死抱住同伴胳膊或扯住衣角，另一人淡定举着手电筒照下巴或忍笑安抚）；若是单人则缩着脖子强装镇定举着小手电筒；周围漂浮着圆滚滚的呆萌布偶小幽灵、紫蓝色小灯笼和漫符汗滴，喜剧感十足。参考词感：((chibi haunted house comedy adventure)), 1.3::chibi::, hilarious contrasting reactions, panicked wavy mouth clinging to sleeve, calm flashlight beam, cute round cartoonish bedsheet ghosts floating around, comic sweatdrop and exclamation symbols, playful spooky indigo and violet glow.',
  },
  {
    id: 'bn_convenience_store_night',
    name: '日常烟火·深夜便利店',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【趣味日常 · 深夜便利店窗边】角色换上宽松自在的深夜外出叠穿私服（连帽卫衣配轻薄夹克外套、松垮围巾、随性碎发），坐在 24 小时便利店靠窗高脚凳上或站在亮灯玻璃门外。手里捧着冒着细微白气的关东煮纸杯、热牛奶或拆开一半的冰棍，窗外是微湿的安静街道与清冷路灯倒影，室内明亮通透的白炽灯光映出角色彻底卸下防备的温柔放松神态。参考词感：((late night convenience store window scene)), cozy layered oversized hoodie and casual jacket, soft scarf, relaxed natural hair, holding steaming oden cup or popsicle, sitting by glass counter, quiet rainy midnight street outside, clean crisp fluorescent interior light contrasting cool night blue outside, candid slice-of-life mood.',
  },
  {
    id: 'bn_rainy_transparent_umbrella',
    name: '日常烟火·雨天透明伞',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【趣味日常 · 雨天透明伞】细雨淅沥的傍晚街头，角色撑着一把挂满晶莹水珠的透明雨伞（若是双人则自然贴近肩并肩共撑一伞，微微倾斜伞面护住身旁人；单人则仰头轻接雨滴或安静回眸）。换上剪裁清爽的翻领风衣/针织雨天私服，搭配系带丝巾与精致耳饰，发丝微湿贴在颊边，空气清冽通透，湿润路面映出清冷碎光，氛围温柔心动。参考词感：((holding clear vinyl umbrella in gentle rain)), sparkling raindrops beading on transparent umbrella canopy, close shoulder-to-shoulder proximity, tailored trench coat with neck scarf and delicate earrings, damp windswept hair strands, glistening wet pavement reflections, cool misty blue twilight atmosphere, tender sidelong glance.',
  },
  {
    id: 'bn_cat_cafe_buried',
    name: '猫咪咖啡馆 · 被小猫埋没',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【趣味日常 · 被小猫淹没】角色在安静明亮的猫咪咖啡馆里被一群毛茸茸的小猫彻底包围“攻陷”！一只胖橘猫大喇喇趴在头顶发间或肩头，怀里窝着蓝眼布偶猫，膝盖和脚边还挤着踩奶的奶牛猫和三花小奶猫；角色穿着麻花针织毛衣配软糯毛绒发带，露出又无奈又宠溺（或高冷人设瞬间破防手足无措）的可爱反差表情，阳光透过木窗洒进温馨木质空间。参考词感：((buried under fluffy cats in cozy cat cafe)), adorable cats perched on head shoulder and lap, ginger tabby and ragdoll kittens pawing playfully, chunky cable-knit sweater, soft plush hairband, endearing flustered-yet-fond expression, bright airy sunlit cafe interior, fluffy fur details, clean crisp colors.',
  },
  {
    id: 'bn_lazy_morning_pajamas',
    name: '日常烟火·居家懒洋洋',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【趣味日常 · 居家懒洋洋俏皮互动】彻底脱离正剧紧绷感、充满烟火气与俏皮打闹的柔软居家清晨！采用富有临场感的微倾斜近景抓拍构图，拒绝呆板正坐端杯。角色穿着宽大柔软的格纹/条纹棉质睡衣配毛绒拖鞋，发顶翘起几撮睡乱呆毛、额前推着可爱动物睡眠眼罩或毛绒发带。**务必加入鲜活俏皮的居家互动细节**：若是多人，则一人裹紧格子毛毯赖床鼓腮帮/抱紧抱枕拒绝起床，另一人坏笑着凑近捏脸颊、戳额头或举着冒热气的猫咪陶瓷杯与刚烤好的吐司逗弄，沙发与床上散落着柔软抱枕和几根飘浮羽绒；若是单人，则半蜷在毛毯窝里伸大懒腰打哈欠、咬着吐司角或拿勺子戳奶泡做鬼脸，清晨清透阳光透过百叶窗洒下明亮光条，活泼治愈又有生活情趣。参考词感：((playful cozy lazy morning at home)), dynamic candid angle, lively teasing interaction, soft striped cotton pajamas, cute messy bedhead hair with ahoge, animal sleep mask pushed up on forehead, wrapped tightly in plaid blanket refusing to wake up while cheek being playfully pinched or teased with steaming cute mug and toast, tousled pillows and cozy living room clutter, crisp morning sunbeams through venetian blinds, bright cheerful intimate mood.',
  },
  {
    id: 'bn_claw_machine_battle',
    name: '日常烟火·抓娃娃大战',
    category: 'daily',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【趣味日常 · 抓娃娃机决战】电玩城五彩缤纷的抓娃娃机前上演一场严肃又好笑的胜负欲大战！角色换上轻松潮酷街拍私服（卫衣/牛仔夹克/针织叠穿，**不戴帽子、保留角色自然清晰的标志发型**），搭配挂脖头戴式耳机、斜挎帆布包与手腕挂饰；整个人凑近透明玻璃橱窗，神情极其认真专注地操控摇杆盯紧机械爪（若是双人则一人全神贯注操作、另一人在旁扒着玻璃急切指挥加油或怀里已经抱满战利品毛绒公仔）；玻璃反射出彩色霓虹灯球，动作生动充满抓拍乐趣。参考词感：((arcade claw machine battle candid)), stylish casual streetwear with headphones around neck and crossbody bag, no hat, natural recognizable hairstyle, leaning eagerly against glass UFO catcher cabinet, intensely focused competitive expression on joystick, piles of cute plushies inside illuminated machine, arms full of won stuffed toys, vibrant cool-toned arcade neon bokeh, lively slice-of-life humor.',
  },

  /* ==================== 三、AU 变身 (au · 8 套) ==================== */
  {
    id: 'bn_guofeng_xianxia',
    name: '古风仙侠 · 水墨丹青',
    category: 'au',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【AU 换装 · 古风仙侠水墨丹青】彻底换装进入东方古风仙侠世界！保留角色的核心五官、瞳色与标志发色（可将发型自然化为披散长发/束发造型），头戴精致古风头饰（白玉束发冠、垂珠步摇发簪、轻纱帷帽或飘逸长发带），换上层叠飘逸的刺绣广袖汉服、云肩轻纱大袖衫与玉佩禁步；置身竹林云海、飞檐楼阁或青绿山水之间，融合细腻工笔线稿与通透水墨青绿晕染意境。参考词感：((chinese xianxia ink-wash fantasy AU)), flowing layered embroidered hanfu with wide sleeves and ornate cloud collar, intricate jade hair crown or pearl-tassel hairpins and flowing silk hair ribbons, jade pendant, misty emerald mountains and drifting clouds, graceful floating posture, delicate gongbi lineart blended with translucent watercolor ink wash, ethereal cool mist.',
  },
  {
    id: 'bn_deepsea_mermaid',
    name: '深海人鱼 · 荧光海域',
    category: 'au',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【AU 变身 · 深海人鱼幻境】将角色变身为瑰丽梦幻的深海人鱼！严格保留角色的脸部辨识度、发色、瞳色与气质，发间缀以精巧的珍珠珊瑚头冠、贝壳水珠发链与微光半透明鳍耳，上身饰以星纱贝链与珍珠肩饰，下半身化为流光溢彩的半透明珍珠鳞片长尾与轻纱般的飘逸鱼鳍；整个人轻盈悬浮在蔚蓝深海中，发丝散开漂浮，周围游弋着发光水母、细碎气泡与穿透海面的丁达尔天光。参考词感：((ethereal deep-sea mermaid AU transformation)), 1.3::iridescent translucent fish tail with flowing gossamer fins::, shimmering pearlescent scales, delicate coral and pearl tiara headpiece with hanging pearl hair chains, finned ears, hair floating weightlessly underwater, bioluminescent jellyfish and rising bubbles, sunbeams piercing deep azure ocean water, luminous fantasy brushwork.',
  },
  {
    id: 'bn_fluffy_animal',
    name: '毛绒变身·超级毛茸茸',
    category: 'au',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【AU 变身 · 超级毛茸茸小动物化】将角色变成软乎乎、超高辨识度的毛绒小动物！请优先采用下方本轮前端随机抽签分配的动物物种进行变身，通过精准还原角色的瞳色、标志发色挑染/眼神神态，并搭配迷你小领结、小眼镜、小披风或精致缎带配饰来保留一眼认出的角色辨识度！若是多人则画成紧挨贴贴、互相蹭蹭或踩奶打闹的毛绒小动物组合，毛发蓬松柔软、治愈度爆表。参考词感：((adorable ultra-fluffy animal transformation AU)), characters reimagined as the assigned cute fluffy animal species, preserving original eye color signature accents and expressive personality, wearing miniature ribbon bow tiny scarf or cozy little cape for instant identity recognition, ultra-soft plush fur texture, sparkling expressive eyes, nestled on soft cushion or flower meadow, storybook watercolor polish.',
  },
  {
    id: 'bn_superhero_cinema',
    name: '都市超英 · 异能战甲映画',
    category: 'au',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【AU 换装 · 都市超英异能大片】将角色带入大银幕超级英雄电影宇宙！保留五官发色瞳色，换上剪裁利落、带金属质感纹理或能量光路的专属高定战甲与猎猎翻飞的披风，并搭配未来感头饰/半遮兜帽/流线战术护额或光影目镜（纯原创科幻超英美学，严禁任何现实商业英雄标志与文字）；立于狂风骤雨的摩天大楼边缘或凌空悬浮，掌心周身流转璀璨专属异能电光或星能粒子，低角度史诗仰拍张力拉满。参考词感：((epic superhero movie cinematic AU)), sleek custom tactical armor suit with luminous energy seams and sculpted shoulder guards, dramatic billowing hooded cape or sleek sci-fi visor headpiece, crackling superpower energy aura around hands, perched atop skyscraper in stormy night skyline, dynamic low-angle heroic framing, flying sparks and rain, crisp blockbuster lighting.',
  },
  {
    id: 'bn_fantasy_nonhuman',
    name: '幻想人外 · 圣翼与角冠',
    category: 'au',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【AU 变身 · 幻想人外秘境】为角色赋予绝美神圣或危险迷人的幻想人外形态！严格保留原貌神韵，依据角色气质增添华丽人外特征与头冠配饰（巨大展开的黑羽/白羽圣翼、晶莹龙角缠绕细金珠链、荆棘星冠/神殿金属额饰、尖长精灵耳或异色竖瞳），换上神殿轻纱、金属肩链与暗纹王冠礼服，置身废墟圣殿或星辉森林，神秘、非人与美学张力拉满。参考词感：((ethereal non-human fantasy AU)), majestic feathered wings or crystalline dragon horns draped with delicate gold chains, ornate celestial circlet or thorn crown headpiece, elongated elf ears or slitted glowing pupils, ceremonial fantasy attire with draped silk and metallic ornaments, ancient starlit temple ruins, floating luminous petals and embers, breathtaking dark-fairy-tale elegance.',
  },
  {
    id: 'bn_gothic_stained_glass',
    name: '哥特彩窗 · 暗夜贵族',
    category: 'au',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【AU 换装 · 哥特彩窗暗夜贵族】将角色置入华丽幽深的哥特教堂或古堡晚宴！保留原貌特征，换上繁复优雅的维多利亚/哥特贵族礼服（蕾丝立领、天鹅绒暗纹燕尾服或拖尾礼裙、缎面手套、银质胸针与红宝石配饰），头上搭配精致暗黑蕾丝小礼帽（带垂坠黑纱）、银质玫瑰发冠或丝绒蕾丝发带；背后是巨大的彩色玫瑰花窗倾泻下细碎彩光与丁达尔光束，深红玫瑰花瓣飘落，神秘贵气且极具艺术收藏感。参考词感：((gothic aristocrat cathedral AU)), intricate Victorian velvet and lace formal attire with lace gloves and silver filigree brooch, miniature gothic top hat with sheer black lace veil or silver thorn-rose headband, towering stained glass rose window behind casting jewel-toned light beams, drifting crimson rose petals, dramatic chiaroscuro lighting, aristocratic poised expression, fine detailed lineart.',
  },
  {
    id: 'bn_retro_romance',
    name: '复古浪漫 · 旧梦画报',
    category: 'au',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【AU 换装 · 复古浪漫旧梦画报】穿越到风情万种的旧上海洋房、法式老街与黄金年代复古画报！保留原貌，换上极具年代风华的复古造型（织锦丝绒旗袍配皮草披肩、剪裁挺括的复古长款毛呢大衣与马甲、蕾丝手套与金丝怀表），头戴经典复古帽子或发饰（法式网纱钟形帽 cloche hat、宽檐呢绒礼帽、丝绒发箍或珍珠发梳）；背景为西洋雕花石廊、复古有轨电车或阳光玻璃花房，画面呈典雅老画报色调与细腻胶片颗粒，清冷与柔情并存。参考词感：((vintage romantic old-world portrait AU)), exquisite retro silk velvet qipao with fur stole or tailored vintage wool overcoat with vest and pocket watch, classic French mesh-veil cloche hat or vintage felt fedora and pearl hair comb, lace gloves, ornate vintage stone colonnade and conservatory flowers, poetic nostalgic film lighting, refined classic poster elegance, delicate translucent brushwork.',
  },
  {
    id: 'bn_fairytale_teaparty',
    name: '童话茶会 · 梦游秘境',
    category: 'au',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【AU 换装 · 童话秘境下午茶】闯进瑰丽奇幻的爱丽丝式童话茶会世界！保留角色特征，换上充满童话礼服感的蝴蝶结荷叶边蓬裙或扑克骑士礼服，头戴歪斜可爱的茶会迷你小礼帽（装饰缎带、玫瑰花朵或迷你扑克牌）或大号蕾丝蝴蝶结发饰，搭配蕾丝短手套与金丝怀表；周围是漂浮在半空中的骨瓷茶杯、多层马卡龙甜点塔、发光钥匙与繁盛的玫瑰拱门迷宫，色彩梦幻明净、细节像精装童话绘本跨页插图。参考词感：((whimsical fairytale tea party AU)), ornate storybook wonderland attire with layered ribbons lace gloves and brass pocket watch, tilted miniature tea-party top hat adorned with rose and ribbons or oversized lace bow headpiece, floating porcelain teacups and playing cards, tiered macaron patisserie stand, lush blooming rose garden labyrinth, magical sparkling motes, rich detailed picture-book illustration aesthetic.',
  },

  /* ==================== 四、私密限定 (intimate · 7 套，默认受随机池 NSFW 开关保护) ==================== */
  {
    id: 'bn_nsfw_midnight_silk',
    name: '午夜丝绸 · 卧室微光',
    category: 'intimate',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【私密限定 · 午夜丝绸微光（NSFW 成人氛围）】在昏暗静谧的深夜卧室中展现极富情欲张力的私密瞬间。角色换上滑落肩头的真丝睡袍、半敞解扣的真丝衬衫或薄透蕾丝吊带睡衣，搭配精致细颈链/蕾丝发带或耳饰；凌乱丝绸床单间，冷清月光与一盏克制的床头微光勾勒出泛红微汗的锁骨、腰线与迷离或隐忍深邃的眼神（严格贴合角色自身攻受与性别气质，不刻意画娘），极富电影私密美感。参考词感：((sensual midnight bedroom portrait)), nsfw, suggestive, loose slipping silk robe or half-unbuttoned sheer dress shirt, delicate choker and subtle jewelry, rumpled satin bedsheets, glistening collarbone and subtle flush, half-closed intense gaze, moonlight and soft bedside rim light, shallow depth of field, refined artistic intimacy.',
  },
  {
    id: 'bn_nsfw_steamy_bath',
    name: '水汽氤氲 · 私密浴池',
    category: 'intimate',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【私密限定 · 深夜水汽浴池（NSFW 成人氛围）】水雾朦胧的私人石砌汤池或幽暗大理石浴室。角色半浸在澄澈温水中，湿透的发丝凌乱贴在颊侧与肩颈，晶莹水珠顺着锁骨与泛红肌肤滑落，发间可松松挽起配细发簪或湿润丝带；漂浮花瓣与袅袅白雾恰到好处地构筑若隐若现的诱惑构图，若是双人则贴近池边依偎对视，光影清透湿润不发黄。参考词感：((steamy private bathhouse intimacy)), nsfw, wet hair clinging to flushed cheeks and bare shoulders, sparkling water droplets on glistening skin, loosely pinned wet hair with delicate hairpin, drifting mist and translucent steam veil, floating petals on dark reflective water, moody cool-neutral bathroom rim lighting, intoxicating gaze.',
  },
  {
    id: 'bn_nsfw_ribbon_allure',
    name: '束缚美学 · 缎带与领带',
    category: 'intimate',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【私密限定 · 缎带与领带美学（NSFW 成人张力）】充满优雅危险气息的暗调束缚与拉扯艺术大片。角色身着半敞礼服衬衫、丝绒马甲或薄纱私服，真丝领带或暗红/墨黑丝绒缎带优雅轻缠在手腕、颈侧或半遮双眼（留出微红眼尾与微张双唇），搭配金属耳骨夹、手套或精致丝绒发带；高对比电影明暗光线突显微仰脖颈、锁骨线条与克制隐忍的呼吸张力。参考词感：((artistic silk ribbon and necktie allure)), nsfw, suggestive, crimson velvet ribbon or silk necktie loosely looped around wrists or neck, half-unbuttoned crisp dress shirt or sheer lace camisole, sheer lace blindfold slipped slightly, parted lips, bare collarbone and neck, dramatic chiaroscuro studio lighting, refined sensual tension.',
  },
  {
    id: 'bn_nsfw_lace_boudoir',
    name: '禁忌私服 · 蕾丝与袜带',
    category: 'intimate',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【私密限定 · 华丽蕾丝私房画报（NSFW 成人私服）】极尽精致审美的高定暗调私房写真。根据角色性别与气质换上华丽诱人的私密穿搭（如精致暗纹蕾丝内衣/吊带长筒袜/透肤蕾丝长袍，或剪裁极欲的敞怀湿衬衫/绑带束腰与透视蕾丝手套），头戴精致蕾丝发带、薄纱发饰或垂坠金属额链/choker；倚靠复古丝绒贵妃榻或落地窗纱间，构图高级艳丽而不流俗。参考词感：((high-fashion lace boudoir photoshoot)), nsfw, intricate dark lace lingerie or sheer lace-trimmed open shirt with garter belt and thigh-high stockings, delicate lace headband and velvet choker, sheer fingerless lace gloves, reclining gracefully on antique velvet chaise lounge, dappled sheer curtain light, crisp refined skin texture.',
  },
  {
    id: 'bn_nsfw_neck_whisper',
    name: '耳鬓厮磨 · 颈侧余温',
    category: 'intimate',
    restyleOutfit: false,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【私密限定 · 极近距离耳鬓厮磨（NSFW 亲密特写）】极具电影窒息感与心动拉扯的近景亲密特写！若是双人则构图极致贴近：一人指尖轻扣对方下颌、发丝或衣领，温热唇息落在颈侧、留下淡淡微红吻痕，另一人微仰脖颈、眼神失焦或咬唇隐忍；若是单人则为指尖轻抚唇畔与颈侧绯红印记的近景诱惑凝视；前景虚化、浅景深焦外柔和，微汗与呼吸感极强。参考词感：((intimate close-up neck whisper and kiss)), nsfw, suggestive, extreme close-up framing, fingers tangling in hair and tilting chin, warm breath against nape and collarbone, faint hickey mark on neck, parted lips, half-closed unfocused eyes, disheveled collar, shallow depth of field, sensual cinematic lighting.',
  },
  {
    id: 'bn_nsfw_morning_after',
    name: '事后晨光 · 凌乱余温',
    category: 'intimate',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【私密限定 · 清晨凌乱余温（NSFW 温柔事后）】大梦初醒般慵懒绵软的清晨私密时刻。清透的晨光透过纱帘与百叶窗斜斜洒在凌乱洁白的床单上，角色半裹着松滑的薄被或只披着宽大未系扣的睡衣衬衫，长发散乱铺在枕间（可配一枚滑落的丝带或眼罩），肌肤泛着温柔微红余韵，眼神惺忪带着刚醒的依恋与放松笑意，温柔且极富故事后劲。参考词感：((intimate morning-after sunlight in bed)), nsfw, suggestive, tousled hair spread across white pillows, loosely draped bedsheet exposing bare shoulder and collarbone, unbuttoned oversized shirt slipped off shoulder, lingering blush and soft sleepy fond gaze, crisp cool morning sunbeams through sheer curtains, tender peaceful aftermath atmosphere.',
  },
  {
    id: 'bn_nsfw_rainy_car',
    name: '雨夜车厢 · 雾气暗涌',
    category: 'intimate',
    restyleOutfit: true,
    orientation: 'auto',
    enabled: true,
    builtin: true,
    prompt:
      '【私密限定 · 雨夜私密车厢（NSFW 狭小空间张力）】暴雨倾盆的深夜，在停驻于无人的街角或滨海高架旁的私密车厢后座里展开令人心跳失控的近距离亲密纠缠。车窗玻璃蒙着厚重温热雾气与滚落雨滴，窗外城市清冷霓虹散景透进昏暗皮质车厢；角色换上散乱解扣的晚宴衬衫、半褪毛呢大衣或滑落肩带的暗色丝绒礼裙，扯松的领带、微乱发丝与微敞锁骨透着克制不住的隐秘呼吸，一只手抵在起雾的车窗上留下水痕（严格贴合角色自身攻受与性别气质，全性向适配）。参考词感：((sensual rainy night car backseat intimacy)), nsfw, suggestive, fogged-up rain-streaked car window with hand pressed against glass, cool city neon bokeh glowing through mist outside, dark leather interior, half-unbuttoned dress shirt with loosened necktie or slipped velvet evening strap, bare neck and collarbone, damp tousled hair, breathless close proximity, dramatic low-key cinematic lighting.',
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

export function normalizeBonusBoxStyle(raw: unknown): BonusBoxStyle {
  if (raw === 'capsule' || raw === 'gacha') return 'capsule';
  if (raw === 'envelope' || raw === 'orrery') return 'envelope';
  return 'starlight';
}

export function normalizeBonusBoxThemePref(raw: unknown): BonusBoxThemePref {
  if (raw === 'starlight' || raw === 'cube') return 'starlight';
  if (raw === 'capsule' || raw === 'gacha') return 'capsule';
  if (raw === 'envelope' || raw === 'orrery') return 'envelope';
  return 'random';
}

export function resolveBuiltinBonusId(rawId: string): string {
  const trimmed = String(rawId ?? '').trim();
  return LEGACY_SP_TO_BN_ID_MAP[trimmed] ?? trimmed;
}

/**
 * 剔除内置词条覆盖中与出厂默认值一致的冗余字段；若无实质差异则返回 null（避免开关过一次就永久标“已微调”）。
 */
export function pruneBuiltinBonusOverride(
  id: string,
  ov: Partial<Omit<BonusThemePreset, 'id' | 'builtin'>> | null | undefined,
): Partial<Omit<BonusThemePreset, 'id' | 'builtin'>> | null {
  if (!ov) return null;
  const resolvedId = resolveBuiltinBonusId(id);
  const base = BUILTIN_BONUS_THEMES.find((t) => t.id === resolvedId);
  if (!base) return null;
  const clean: Partial<Omit<BonusThemePreset, 'id' | 'builtin'>> = {};
  if (typeof ov.name === 'string' && ov.name.trim() && ov.name.trim() !== base.name) {
    clean.name = ov.name.trim();
  }
  if (typeof ov.category === 'string' && ov.category.trim()) {
    const normCat = normalizeLegacyBonusCategoryId(ov.category);
    if (normCat !== base.category) clean.category = normCat;
  }
  if (typeof ov.restyleOutfit === 'boolean' && ov.restyleOutfit !== base.restyleOutfit) {
    clean.restyleOutfit = ov.restyleOutfit;
  }
  if (
    (ov.orientation === 'portrait' || ov.orientation === 'landscape' || ov.orientation === 'auto') &&
    ov.orientation !== base.orientation
  ) {
    clean.orientation = ov.orientation;
  }
  if (typeof ov.enabled === 'boolean' && ov.enabled !== base.enabled) {
    clean.enabled = ov.enabled;
  }
  if (typeof ov.prompt === 'string' && ov.prompt.trim() && ov.prompt.trim() !== base.prompt) {
    clean.prompt = ov.prompt.trim();
  }
  return Object.keys(clean).length > 0 ? clean : null;
}

/**
 * 判断某内置词条的内容（名称/分类/换装/画幅/提示词）是否发生过实质修改；仅切换启用勾选不视为「已微调」。
 */
export function isBuiltinBonusEdited(
  cfg: Partial<BonusSettings> | null | undefined,
  id: string,
): boolean {
  const resolvedId = resolveBuiltinBonusId(id);
  const ov = cfg?.builtinOverrides?.[resolvedId] ?? cfg?.builtinOverrides?.[id];
  if (!ov) return false;
  const base = BUILTIN_BONUS_THEMES.find((t) => t.id === resolvedId);
  if (!base) return false;
  if (typeof ov.name === 'string' && ov.name.trim() && ov.name.trim() !== base.name) return true;
  if (ov.category && normalizeLegacyBonusCategoryId(ov.category) !== base.category) return true;
  if (typeof ov.restyleOutfit === 'boolean' && ov.restyleOutfit !== base.restyleOutfit) return true;
  if (ov.orientation && ov.orientation !== base.orientation) return true;
  if (typeof ov.prompt === 'string' && ov.prompt.trim() && ov.prompt.trim() !== base.prompt) return true;
  return false;
}

export function defaultBonusSettings(): BonusSettings {
  return {
    triggerMode: 'off',
    lastActiveTriggerMode: 'random',
    dropChance: 35,
    drawCount: 1,
    apiMode: 'same_round',
    channelId: '',
    useStoryMood: true,
    allowNsfwInRandom: false,
    boxTheme: 'random',
    boxSfx: true,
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

  const r = raw as Record<string, unknown>;
  const rawMode = r.triggerMode ?? r.mode;
  const triggerMode: BonusTriggerMode =
    rawMode === 'random' || rawMode === 'always' ? rawMode : 'off';
  const lastActiveTriggerMode: 'random' | 'always' =
    r.lastActiveTriggerMode === 'always' || triggerMode === 'always' ? 'always' : 'random';
  const rawChance = Number(r.dropChance ?? r.probability);
  const dropChance = Number.isFinite(rawChance) ? Math.max(5, Math.min(100, Math.round(rawChance))) : 35;
  const rawCount = Number(r.drawCount ?? r.countPerFloor);
  const drawCount = Number.isFinite(rawCount) ? Math.max(1, Math.min(20, Math.round(rawCount))) : 1;
  const apiMode: BonusApiMode = r.apiMode === 'separate_round' ? 'separate_round' : 'same_round';
  let channelId = typeof r.channelId === 'string' ? r.channelId.trim() : '';
  if (channelId.startsWith('acu:')) channelId = '';
  const useStoryMood = r.useStoryMood !== false;
  const boxTheme = normalizeBonusBoxThemePref(r.boxTheme);
  const boxSfx = r.boxSfx !== false;

  const customCategories: BonusCustomCategory[] = [];
  const catIds = new Set<string>(BONUS_BUILTIN_CATEGORY_IDS);
  const seenCatNames = new Set<string>(
    BONUS_BUILTIN_CATEGORY_IDS.map((k) => BONUS_BUILTIN_CATEGORY_LABELS[k].trim().toLowerCase()),
  );
  if (Array.isArray(raw.customCategories)) {
    for (const item of raw.customCategories) {
      if (!item || typeof item !== 'object') continue;
      if (customCategories.length >= MAX_CUSTOM_BONUS_CATEGORIES) break;
      const c = item as unknown as Record<string, unknown>;
      const name = String(c.name ?? '').trim().slice(0, 24);
      if (!name || seenCatNames.has(name.toLowerCase())) continue;
      let id = String(c.id ?? '').trim();
      if (!id || catIds.has(id)) {
        id = `sp_bncat_${Date.now().toString(36)}_${customCategories.length + 1}`;
      }
      catIds.add(id);
      seenCatNames.add(name.toLowerCase());
      const baseCat = normalizeBaseCategoryId(c.baseCategory);
      customCategories.push({
        id,
        name,
        baseCategory: baseCat,
        isNsfw: typeof c.isNsfw === 'boolean' ? c.isNsfw : baseCat === 'intimate',
      });
    }
  }

  const builtinIds = new Set(BUILTIN_BONUS_THEMES.map((t) => t.id));
  const builtinOverrides: BonusSettings['builtinOverrides'] = {};
  if (raw.builtinOverrides && typeof raw.builtinOverrides === 'object') {
    for (const [rawKey, ov] of Object.entries(raw.builtinOverrides)) {
      const id = resolveBuiltinBonusId(rawKey);
      if (!builtinIds.has(id) || !ov || typeof ov !== 'object') continue;
      const candidate: Partial<Omit<BonusThemePreset, 'id' | 'builtin'>> = {};
      if (typeof ov.name === 'string' && ov.name.trim()) candidate.name = ov.name.trim();
      if (typeof ov.prompt === 'string' && ov.prompt.trim()) candidate.prompt = ov.prompt.trim();
      if (typeof ov.enabled === 'boolean') candidate.enabled = ov.enabled;
      if (typeof ov.restyleOutfit === 'boolean') candidate.restyleOutfit = ov.restyleOutfit;
      if (ov.orientation === 'portrait' || ov.orientation === 'landscape' || ov.orientation === 'auto') {
        candidate.orientation = ov.orientation;
      }
      if (typeof ov.category === 'string' && ov.category.trim()) {
        const normCat = normalizeLegacyBonusCategoryId(ov.category);
        if (catIds.has(normCat)) candidate.category = normCat;
      }
      const pruned = pruneBuiltinBonusOverride(id, candidate);
      if (pruned) builtinOverrides[id] = pruned;
    }
  }

  const customSource = Array.isArray(raw.customThemes)
    ? raw.customThemes
    : Array.isArray((r as { customPresets?: unknown[] }).customPresets)
      ? ((r as { customPresets: BonusThemePreset[] }).customPresets)
      : [];
  const customThemes: BonusThemePreset[] = [];
  const usedThemeIds = new Set<string>(builtinIds);
  for (let i = 0; i < customSource.length; i++) {
    const item = customSource[i];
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
      name: name.slice(0, 48),
      category,
      restyleOutfit: t.restyleOutfit !== false,
      orientation: orient,
      enabled: t.enabled !== false,
      prompt,
      builtin: false,
    });
  }

  const disabledCategories = Array.isArray(raw.disabledCategories)
    ? [...new Set(raw.disabledCategories.map((x) => normalizeLegacyBonusCategoryId(x)).filter((x) => catIds.has(x)))]
    : [];

  const recentThemeIds = Array.isArray(raw.recentThemeIds)
    ? raw.recentThemeIds
        .filter((x): x is string => typeof x === 'string' && Boolean(x.trim()))
        .map((x) => resolveBuiltinBonusId(x))
        .slice(-12)
    : [];

  return {
    triggerMode,
    lastActiveTriggerMode,
    dropChance,
    drawCount,
    apiMode,
    channelId,
    useStoryMood,
    allowNsfwInRandom: Boolean(raw.allowNsfwInRandom),
    boxTheme,
    boxSfx,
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

export function getBonusCategoryLabel(
  cfg: Partial<BonusSettings> | null | undefined,
  categoryId: string,
  fallbackLabel?: string,
): string {
  const normCat = normalizeLegacyBonusCategoryId(categoryId);
  if (normCat in BONUS_BUILTIN_CATEGORY_LABELS) {
    return BONUS_BUILTIN_CATEGORY_LABELS[normCat as BonusBuiltinCategoryId];
  }
  const hit = normalizeBonusSettings(cfg).customCategories.find((c) => c.id === normCat);
  if (hit?.name) return hit.name;
  if (fallbackLabel?.trim()) return fallbackLabel.trim();
  return BONUS_BUILTIN_CATEGORY_LABELS.daily;
}

export function pickBonusBoxStyle(
  pref: BonusBoxThemePref = 'random',
  rng: () => number = defaultCsprng,
): BonusBoxStyle {
  const normPref = normalizeBonusBoxThemePref(pref);
  if (normPref === 'starlight' || normPref === 'capsule' || normPref === 'envelope') return normPref;
  const styles: readonly BonusBoxStyle[] = ['starlight', 'capsule', 'envelope'];
  return styles[Math.min(styles.length - 1, Math.floor(rng() * styles.length))];
}

/**
 * 分类与词库快捷批量维护工具（保持不可变纯函数，返回新 BonusSettings）：
 */
export function setSingleBonusThemeEnabled(
  cfg: Partial<BonusSettings> | null | undefined,
  theme: Pick<BonusThemePreset, 'id' | 'builtin' | 'category'>,
  enabled: boolean,
): BonusSettings {
  const norm = normalizeBonusSettings(cfg);
  const nextOverrides = { ...norm.builtinOverrides };
  let nextCustom = norm.customThemes;
  if (theme.builtin) {
    const resolvedId = resolveBuiltinBonusId(theme.id);
    const pruned = pruneBuiltinBonusOverride(resolvedId, {
      ...(nextOverrides[resolvedId] ?? {}),
      enabled,
    });
    if (pruned) nextOverrides[resolvedId] = pruned;
    else delete nextOverrides[resolvedId];
  } else {
    nextCustom = norm.customThemes.map((t) => (t.id === theme.id ? { ...t, enabled } : t));
  }
  const nextDisabled = enabled
    ? norm.disabledCategories.filter((id) => id !== theme.category)
    : norm.disabledCategories;
  return normalizeBonusSettings({
    ...norm,
    builtinOverrides: nextOverrides,
    customThemes: nextCustom,
    disabledCategories: nextDisabled,
  });
}

export function setCategoryAllBonusThemesEnabled(
  cfg: Partial<BonusSettings> | null | undefined,
  categoryId: string,
  enabled: boolean,
): BonusSettings {
  const norm = normalizeBonusSettings(cfg);
  const normCat = normalizeLegacyBonusCategoryId(categoryId);
  const themesInCat = listResolvedBonusThemes(norm).filter((t) => t.category === normCat);
  const nextOverrides = { ...norm.builtinOverrides };
  const customMap = new Map(norm.customThemes.map((t) => [t.id, { ...t }]));
  for (const t of themesInCat) {
    if (t.builtin) {
      const pruned = pruneBuiltinBonusOverride(t.id, { ...(nextOverrides[t.id] ?? {}), enabled });
      if (pruned) nextOverrides[t.id] = pruned;
      else delete nextOverrides[t.id];
    } else {
      const hit = customMap.get(t.id);
      if (hit) hit.enabled = enabled;
    }
  }
  const nextDisabled = enabled
    ? norm.disabledCategories.filter((id) => id !== normCat)
    : norm.disabledCategories;
  return normalizeBonusSettings({
    ...norm,
    builtinOverrides: nextOverrides,
    customThemes: [...customMap.values()],
    disabledCategories: nextDisabled,
  });
}

export function toggleBonusCategoryPoolEnabled(
  cfg: Partial<BonusSettings> | null | undefined,
  categoryId: string,
  forceEnabled?: boolean,
): BonusSettings {
  const norm = normalizeBonusSettings(cfg);
  const normCat = normalizeLegacyBonusCategoryId(categoryId);
  const currentlyOn = !norm.disabledCategories.includes(normCat);
  const nextOn = typeof forceEnabled === 'boolean' ? forceEnabled : !currentlyOn;
  if (nextOn) {
    const nextDisabled = norm.disabledCategories.filter((id) => id !== normCat);
    const inCat = listResolvedBonusThemes(norm).filter((t) => t.category === normCat);
    if (inCat.length > 0 && inCat.every((t) => !t.enabled)) {
      return setCategoryAllBonusThemesEnabled({ ...norm, disabledCategories: nextDisabled }, normCat, true);
    }
    return normalizeBonusSettings({ ...norm, disabledCategories: nextDisabled });
  }
  return normalizeBonusSettings({
    ...norm,
    disabledCategories: [...new Set([...norm.disabledCategories, normCat])],
  });
}

export function batchSetBonusThemesEnabled(
  cfg: Partial<BonusSettings> | null | undefined,
  themeIds: ReadonlySet<string>,
  enabled: boolean,
): BonusSettings {
  let cur = normalizeBonusSettings(cfg);
  const all = listResolvedBonusThemes(cur);
  for (const t of all) {
    if (themeIds.has(t.id)) {
      cur = setSingleBonusThemeEnabled(cur, t, enabled);
    }
  }
  return cur;
}

export function batchMoveBonusThemesToCategory(
  cfg: Partial<BonusSettings> | null | undefined,
  themeIds: ReadonlySet<string>,
  targetCategoryId: string,
): { next: BonusSettings; moved: number } {
  const norm = normalizeBonusSettings(cfg);
  const targetCat = normalizeLegacyBonusCategoryId(targetCategoryId);
  const validCats = new Set(listBonusCategories(norm).map((c) => c.id));
  if (!validCats.has(targetCat)) return { next: norm, moved: 0 };

  const builtinIds = new Set(BUILTIN_BONUS_THEMES.map((t) => t.id));
  const nextOverrides = { ...norm.builtinOverrides };
  let moved = 0;
  for (const id of themeIds) {
    if (builtinIds.has(id)) {
      const pruned = pruneBuiltinBonusOverride(id, {
        ...(nextOverrides[id] ?? {}),
        category: targetCat,
      });
      if (pruned) nextOverrides[id] = pruned;
      else delete nextOverrides[id];
      moved++;
    }
  }
  const nextCustom = norm.customThemes.map((t) => {
    if (!themeIds.has(t.id)) return t;
    moved++;
    return { ...t, category: targetCat };
  });

  return {
    next: normalizeBonusSettings({
      ...norm,
      builtinOverrides: nextOverrides,
      customThemes: nextCustom,
    }),
    moved,
  };
}

export function batchDeleteCustomBonusThemes(
  cfg: Partial<BonusSettings> | null | undefined,
  themeIds: ReadonlySet<string>,
): { next: BonusSettings; deleted: number } {
  const norm = normalizeBonusSettings(cfg);
  const nextCustom = norm.customThemes.filter((t) => !themeIds.has(t.id));
  return {
    next: normalizeBonusSettings({ ...norm, customThemes: nextCustom }),
    deleted: norm.customThemes.length - nextCustom.length,
  };
}

export function mergeCustomBonusCategoryInto(
  cfg: Partial<BonusSettings> | null | undefined,
  sourceCatId: string,
  targetCatId: string,
): { next: BonusSettings; moved: number } {
  const norm = normalizeBonusSettings(cfg);
  const targetCat = normalizeLegacyBonusCategoryId(targetCatId);
  if ((BONUS_BUILTIN_CATEGORY_IDS as readonly string[]).includes(sourceCatId) || sourceCatId === targetCat) {
    return { next: norm, moved: 0 };
  }
  const toMove = new Set(
    listResolvedBonusThemes(norm)
      .filter((t) => t.category === sourceCatId)
      .map((t) => t.id),
  );
  const movedRes = batchMoveBonusThemesToCategory(norm, toMove, targetCat);
  return {
    next: normalizeBonusSettings({
      ...movedRes.next,
      customCategories: movedRes.next.customCategories.filter((c) => c.id !== sourceCatId),
      disabledCategories: movedRes.next.disabledCategories.filter((d) => d !== sourceCatId),
    }),
    moved: movedRes.moved,
  };
}

export function resetBonusLibraryToBuiltinDefaults(
  cfg: Partial<BonusSettings> | null | undefined,
): BonusSettings {
  const norm = normalizeBonusSettings(cfg);
  return normalizeBonusSettings({
    ...norm,
    builtinOverrides: {},
    customCategories: [],
    customThemes: [],
    disabledCategories: [],
    recentThemeIds: [],
  });
}

/**
 * 前端防重复真随机抽签（三梯队避重：全新未抽池 -> 最久未抽冷却池 -> 剩余池兜底）：
 */
export function drawRandomBonusThemes(
  cfg: Partial<BonusSettings> | null | undefined,
  opts?: {
    count?: number;
    categoryFilter?: string;
    includeNsfwOverride?: boolean;
    excludeIds?: Iterable<string>;
    rng?: () => number;
  },
): BonusThemePreset[] {
  const norm = normalizeBonusSettings(cfg);
  const rng = opts?.rng ?? defaultCsprng;
  const count = Math.max(1, Math.min(20, Math.round(opts?.count ?? norm.drawCount)));
  const cats = listBonusCategories(norm);
  const catMap = new Map(cats.map((c) => [c.id, c]));
  const filterCat = opts?.categoryFilter ? normalizeLegacyBonusCategoryId(opts.categoryFilter) : '';
  const allowNsfw = opts?.includeNsfwOverride ?? (filterCat ? true : norm.allowNsfwInRandom);

  const allResolved = listResolvedBonusThemes(norm);
  let eligible = allResolved.filter((t) => {
    if (!t.enabled) return false;
    const cat = catMap.get(t.category);
    if (!cat) return false;
    if (filterCat) return t.category === filterCat;
    if (!cat.enabled) return false;
    if (cat.isNsfw && !allowNsfw) return false;
    return true;
  });

  if (eligible.length === 0) return [];

  const hardExclude = new Set<string>(opts?.excludeIds ?? []);
  const recentSet = new Set(norm.recentThemeIds);

  const picked: BonusThemePreset[] = [];
  const pickedIds = new Set<string>();
  const pushFrom = (list: BonusThemePreset[]) => {
    for (const item of list) {
      if (picked.length >= count) break;
      if (pickedIds.has(item.id)) continue;
      picked.push(item);
      pickedIds.add(item.id);
    }
  };

  // 第一梯队：既不在本楼排除里、也不在近期冷却里的全新主题
  pushFrom(shuffleInPlace(eligible.filter((t) => !hardExclude.has(t.id) && !recentSet.has(t.id)), rng));

  // 第二梯队：近期冷却中按最久未抽优先且不在本楼硬排除中的主题
  if (picked.length < count) {
    const cooled = eligible
      .filter((t) => !pickedIds.has(t.id) && !hardExclude.has(t.id))
      .sort((a, b) => norm.recentThemeIds.indexOf(a.id) - norm.recentThemeIds.indexOf(b.id));
    pushFrom(cooled);
  }

  // 第三梯队：池子极小时兜底补足
  if (picked.length < count) {
    pushFrom(shuffleInPlace(eligible.filter((t) => !pickedIds.has(t.id)), rng));
  }

  return picked;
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

const MULTI_PANEL_BONUS_THEME_RE =
  /(?:\b(?:[234]koma|multiple\s+panels?|multiple\s+views|comic\s+strip|comic\s+panels?|manga\s+page|photo\s*(?:strip|booth)|photobooth|4-shot|four-cut|contact\s+strip|purikura|sticker\s+sheet|collage|scrapbook|split\s+screen)\b|四格|多格|分格|连拍|拍贴机|大头贴|贴纸大集合|剪贴簿|手账拼贴|拼图)/i;

const LEAKED_COMIC_LAYOUT_TAG_PATTERNS: readonly RegExp[] = [
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*comic(?:\s+panels?|\s+strip|\s+page)?\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*manga(?:\s+panels?|\s+page)?\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*[234]koma\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*multiple\s+panels?\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*multiple\s+views\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*diagonal\s+split\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*asymmetrical\s+layout\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*(?:layered|overlapping|borderless)\s+panels?\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*panel\s+layout\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*split\s+screen\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*(?:chibi\s+inset|zoom\s+layer)\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*(?:screentones?|halftones?)\s*(?:::)?$/i,
];

/**
 * 判断某个番外特典主题本身是否明确请求了多格/四格连拍/贴纸集/剪贴簿拼贴版式：
 * - 单纯出现 `comic sweatdrop` 等单帧表情符号词不会误判为多格版式。
 */
export function isMultiPanelBonusTheme(
  theme: Pick<BonusThemePreset, 'id' | 'name' | 'prompt'> | null | undefined,
): boolean {
  if (!theme) return false;
  const resolvedId = resolveBuiltinBonusId(theme.id);
  if (
    resolvedId === 'bn_purikura_4cut' ||
    resolvedId === 'bn_scrapbook' ||
    resolvedId === 'bn_chibi_merch_wall' ||
    resolvedId === 'bn_winter_love_song'
  ) {
    return true;
  }
  const corpus = `${theme.name ?? ''} ${theme.prompt ?? ''}`;
  return MULTI_PANEL_BONUS_THEME_RE.test(corpus);
}

/**
 * 判断某套番外特典主题是否明确包含龙角/角冠/鹿角等人外造型设定（供生图引擎对该次番外放行人外角冠，不被纯人类防恶魔角规则拦截）。
 */
export function isHornedFantasyBonusTheme(
  theme: Pick<BonusThemePreset, 'id' | 'name' | 'prompt'> | null | undefined,
): boolean {
  if (!theme) return false;
  if (resolveBuiltinBonusId(theme.id) === 'bn_fantasy_nonhuman') return true;
  return /(?:\b(?:dragon\s+horns?|antlers?|horned|demon\s+horns?)\b|角冠|龙角|鹿角|羊角|人外)/i.test(
    `${theme.name ?? ''} ${theme.prompt ?? ''}`,
  );
}

/**
 * 判断某套番外特典主题是否为「完全小动物化 / 纯动物变身」（而非兽耳娘半兽化）：
 * 命中时默认将参演角色按 `full_animal` 形态裁剪，自动撤掉 `1girl/1boy` 人类主体词、人类发长与成人身材词，只继承瞳色、映射毛色与标志小配饰。
 */
export function isFullAnimalBonusTheme(
  theme: Pick<BonusThemePreset, 'id' | 'name' | 'prompt'> | null | undefined,
): boolean {
  if (!theme) return false;
  if (resolveBuiltinBonusId(theme.id) === 'bn_fluffy_animal') return true;
  const text = `${theme.name ?? ''} ${theme.prompt ?? ''}`;
  if (/兽耳|猫耳|狐耳|兔女郎|kemonomimi|animal[\s-]*ears?|cat[\s-]*ears?|fox[\s-]*ears?|bunny[\s-]*girl/i.test(text)) {
    return false;
  }
  return /(?:变成.*小动物|小动物化|完全兽化|纯动物形态|animal\s+transformation\s+AU|reimagined\s+as\s+the\s+assigned\s+cute\s+fluffy\s+animal)/i.test(
    text,
  );
}

/**
 * 为单帧番外特典卡剥离可能从正文漫剧/浮窗模式残留泄漏的多格排版词，同时保留 `comic sweatdrop` 等非版式情绪符号。
 */
export function stripLeakedDirectorComicTags(rawTags: string): string {
  if (!rawTags || !rawTags.trim()) return rawTags;
  const kept = rawTags
    .split(',')
    .map((part) => part.trim())
    .filter((part) => {
      if (!part) return false;
      const clean = part.replace(/^[\[{(\s]+|[\]})\s]+$/g, '').trim();
      return !LEAKED_COMIC_LAYOUT_TAG_PATTERNS.some((re) => re.test(clean));
    });
  return kept.length > 0 ? kept.join(', ') : rawTags.trim();
}

function buildFluffyAssignmentLine(
  theme: Pick<BonusThemePreset, 'id' | 'name' | 'prompt'>,
  actorNames: readonly string[],
  rng: () => number,
): string {
  const isFluffy =
    resolveBuiltinBonusId(theme.id) === 'bn_fluffy_animal' ||
    /kemonomimi|animal-ear|fluffy\s+animal|毛绒|兽耳|动物变身|小动物化/i.test(`${theme.name} ${theme.prompt}`);
  if (!isFluffy) return '';
  const cleanActors = actorNames.map((n) => n.trim()).filter(Boolean);
  const rollCount = Math.max(2, cleanActors.length);
  const rolled = rollFluffyAnimalSpecies(rollCount, rng);
  const mapping = cleanActors.length > 0
    ? cleanActors.map((n, i) => `${n} → ${rolled[i % rolled.length]}`).join('；')
    : rolled.slice(0, 2).map((s, i) => `角色${i + 1} → ${s}`).join('；');
  return `- 本轮随机灵兽物种指定（请严格按此分配变身，并保留角色原本发色、瞳色与标志神态辨识度）：**${mapping}**`;
}

/**
 * 轨道 B（单独再出一轮 / 楼层手动开盒）：组装喂给导演副 API 的 `<番外特典盲盒企划指令>`。
 */
export function buildBonusDirectorInstruction(params: {
  themes: readonly BonusThemePreset[];
  cfg?: Partial<BonusSettings> | null;
  selectedCastNames?: readonly string[];
  guestCast?: readonly BonusGuestCharacter[];
  explicitEmptyCast?: boolean;
  useStoryMood?: boolean;
  customNote?: string;
  rng?: () => number;
}): string {
  const {
    themes,
    cfg,
    selectedCastNames = [],
    guestCast = [],
    explicitEmptyCast = false,
    useStoryMood = true,
    customNote = '',
    rng = defaultCsprng,
  } = params;
  if (!themes.length) return '';

  const actorNames = [
    ...selectedCastNames.map((n) => n.trim()).filter(Boolean),
    ...guestCast.map((g) => g.name.trim()).filter(Boolean),
  ];

  const lines: string[] = [
    `<番外特典盲盒企划指令（最高优先级：本次必须严格生成 ${themes.length} 张特典卡，与下方主题一一对应）>`,
    useStoryMood
      ? '你现在处于「星绘 · 番外特典企划模式」：请借用当楼角色关系与情感余韵，严格按下方每个特典主题设计高审美画集典藏插画。'
      : '你现在处于「星绘 · 独立平行番外拍摄模式」：本次完全脱离正剧当楼紧张或沉重氛围，纯按下方每个特典主题自由演绎参演角色的鲜活互动与高审美大片！',
    '- 【挂载与画册题记】：所有特典卡的 `anchorText` 统一输出空字符串 `""`；`captionZh` 请写一句 10～22 字优雅有温度的中文画册短题记（如实体特典明信片底部的一句题词）。',
    '- 【独立单帧画幅隔离】：除非下方某个特典主题本身要求「四连拍 / 拍贴机 / 多格连拍 / 剪贴簿 / 贴纸陈列」，否则**严禁**套用漫画分格词（禁用 `comic, multiple panels, diagonal split, overlapping panels, split screen, white border`），严禁宽泛 `warm colors`（防发黄），严禁真实商业品牌商标。',
    '- 【高精权重写法】：英文 Tag 请采用精细短语结合适度 NAI 权重语法（如 `((...))`、`1.3::...::`），细腻刻画景别、互动细节、服装剪裁材质、层次配饰与通透光影。',
    '- 【角色库隔离铁律】：番外盲盒严禁自动生成或入库任何新角色档案（禁止输出 `newCharacters`，临时客串、童年版、毛绒小动物或背景生物一律只在本图提示词中一次性描绘）。',
  ];

  if (explicitEmptyCast) {
    lines.push('- 【出镜阵容（玩家指定纯空镜）】：本次不画任何人物（`cast: "scenery"`, `presentCharacters: []`），将特典主题演绎为纯粹意境空镜与静物特写。');
  } else if (actorNames.length > 0) {
    lines.push(
      `- 【玩家指定参演角色】：本次特典仅限【${actorNames.join('、')}】出镜（按角色与主控归属准确设置 \`cast\` 与 \`presentCharacters\`，未点名的旁人一律不入画）。`,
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
    const fluffyLine = buildFluffyAssignmentLine(t, actorNames, rng);
    const fullAnimal = isFullAnimalBonusTheme(t);
    const outfitRule = fullAnimal
      ? '【完全小动物化形态重写（form: "full_animal"）】：必须在 `presentCharacters` 每项标注 `"form": "full_animal"`！**严禁写入 `girl / boy` 人类性别词、人类长短发型或成人高矮胸围肌肉词**，直接将角色重写为指定毛绒小动物物种 + 由原发色转化的蓬松毛色 + 原瞳色 + 迷你小领结/小眼镜/丝带等标志小配饰！'
      : t.restyleOutfit
        ? '【需换装/形态变身】：锁死角色固有发色、瞳色与核心辨识度，**彻底剥离原常服**（若涉及人鱼/幼年/Q版等形态变化，同步在 `presentCharacters` 标注对应 `"form"` 并剔除不适配的原体态词），替换为本主题专属服饰或变身形态，并自然搭配耳饰、发饰、围巾、手套等层次细节（未明确要求戴帽子的题材请保留自然发型，勿无脑扣帽）！'
        : '【保留当下穿搭】：保留角色当前着装与核心形象，围绕本主题重构画报媒介、镜头构图与光影质感。';
    const orientRule =
      t.orientation === 'portrait'
        ? '强制竖屏构图 (`orientation: "portrait"`)'
        : t.orientation === 'landscape'
          ? '强制横屏构图 (`orientation: "landscape"`)'
          : '横竖构图按人数与画面自然择优 (`"portrait"` 或 `"landscape"`)';

    lines.push(
      `\n【第 ${idx + 1} 张特典主题 · [${catLabel}] ${t.name}】（${orientRule}）`,
      `- 穿搭铁律：${outfitRule}`,
      `- 视觉企划要求：${t.prompt}`,
      ...(fluffyLine ? [fluffyLine] : []),
    );
  });

  if (customNote.trim()) {
    lines.push(`\n- 【玩家附加微调许愿】：${customNote.trim()}`);
  }
  lines.push('</番外特典盲盒企划指令>');
  return lines.join('\n');
}

/**
 * 轨道 A（同轮并出）：附加到正文自动生图副 API 请求末尾的轻量同轮 `"bonus"` 指令。
 * 只发本次抽中的 1~3 套主题，与正文 `"scenes"` 作用域完全隔离；解析时宽容容错，绝不连累正文出图。
 */
export function buildSameRoundBonusInstruction(params: {
  themes: readonly BonusThemePreset[];
  cfg?: Partial<BonusSettings> | null;
  wantNaturalLanguage?: boolean;
  comicDirectorActive?: boolean;
  rng?: () => number;
}): string {
  const {
    themes,
    cfg,
    wantNaturalLanguage = false,
    comicDirectorActive = false,
    rng = defaultCsprng,
  } = params;
  if (!themes.length) return '';

  const sampleItems = themes.map((t) =>
    JSON.stringify({
      presetId: t.id,
      cast: 'char',
      orientation: t.orientation === 'landscape' ? 'landscape' : 'portrait',
      captionZh: '一句10~22字优雅克制的中文画册短题记',
      presentCharacters: [
        {
          name: '角色名',
          dynamicTags: 'girl/boy, 特典造型与层次配饰, 专属表情动作',
          ...(wantNaturalLanguage ? { nl: 'Concise vivid English sentence for this character.' } : {}),
        },
      ],
      interactionTags: 'medium shot, ((detailed editorial composition)), ...',
      sceneTags: 'detailed background, lighting and media texture, ...',
      ...(wantNaturalLanguage ? { nlSummary: 'Concise vivid English visual sentence of the bonus card.' } : {}),
    }),
  );

  const hasSingleFrame = themes.some((t) => !isMultiPanelBonusTheme(t));
  const comicScopeGuard =
    comicDirectorActive && hasSingleFrame
      ? '（作用域隔离硬约束：仅正文 `"scenes"` 执行漫画分镜；`"bonus"` 中凡未要求多格/拍贴机/剪贴簿的主题一律输出完整单幅画集插画，严禁向单幅 bonus 写入 `comic, multiple panels, diagonal split` 等分格词！）'
      : '';

  const lines: string[] = [
    `<同轮附加任务：画集特典盲盒（共 ${themes.length} 张，与正文 scenes 完全独立）>`,
    `请在本轮输出的同一个 JSON 对象中，除原有 \`"scenes"\` 数组之外，额外附带一个顶层 \`"bonus"\` 数组（恰好 ${themes.length} 项，按顺序一一对应下方抽中的特典主题）：`,
    `"bonus": [${sampleItems.join(', ')}]`,
    `1. 正文 \`"scenes"\` 必须 100% 遵守主系统指令与当前导演模式；\`"bonus"\` 则完全独立于正文导演模式，仅忠实演绎下方抽中的特典样式。${comicScopeGuard}`,
    '2. 标记为「需换装/形态变身」的特典必须锁定角色库核心辨识度，彻底剥离原常服换上特典造型（若为毛绒小动物化，必须在 `presentCharacters` 标注 `"form": "full_animal"`，禁写 `girl/boy` 与人类躯体发长词，只写动物物种 + 映射毛色 + 原瞳色 + 迷你配饰；未要求戴帽子的题材勿强行扣帽）；提示词严禁宽泛 `warm colors`、严禁 `split screen / white border`、严禁商业商标。',
    '3. 【角色库隔离铁律】：严禁因 `"bonus"` 番外（如小动物变身、童年版、平行企划或背景猫咪等）而在 `"newCharacters"` 中新建任何角色档案！',
  ];

  themes.forEach((t, idx) => {
    const catLabel = getBonusCategoryLabel(cfg, t.category);
    const fluffyLine = buildFluffyAssignmentLine(t, [], rng);
    const restyleTag = t.restyleOutfit ? '需换装/形态变身' : '保留原常服精修媒介';
    const orientHint =
      t.orientation === 'portrait'
        ? '固定竖屏("portrait")'
        : t.orientation === 'landscape'
          ? '固定横屏("landscape")'
          : '按构图择优("portrait"或"landscape")';
    lines.push(
      `\n特典 ${idx + 1}｜presetId="${t.id}"｜「${t.name}」[${catLabel}]｜${restyleTag}｜${orientHint}`,
      `企划指令：${t.prompt}`,
      ...(fluffyLine ? [fluffyLine] : []),
    );
  });

  lines.push('</同轮附加任务：画集特典盲盒>');
  return lines.join('\n');
}

export interface ParsedSameRoundBonusEntry {
  theme: BonusThemePreset;
  cast: 'char' | 'user' | 'both' | 'scenery';
  orientation?: 'portrait' | 'landscape';
  captionZh: string;
  charDynamicTags: string;
  userDynamicTags: string;
  interactionTags: string;
  sceneTags: string;
  nlSummary?: string;
  presentCharacters?: Array<{ name: string; dynamicTags: string; nl?: string; form?: CharacterFormMode }>;
}

function extractLooseJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = String(raw ?? '')
    .replace(/<think(?:ing)?\b[\s\S]*?<\/think(?:ing)?>/gi, '')
    .trim();
  const candidates: string[] = [];
  for (const m of cleaned.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)) {
    candidates.push(m[1].trim());
  }
  candidates.push(cleaned);
  for (let start = 0; start < cleaned.length; start++) {
    if (cleaned[start] !== '{') continue;
    let depth = 0;
    let quoted = false;
    let escaped = false;
    for (let i = start; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (quoted) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === '"') quoted = false;
        continue;
      }
      if (ch === '"') quoted = true;
      else if (ch === '{') depth++;
      else if (ch === '}' && --depth === 0) {
        candidates.push(cleaned.slice(start, i + 1));
        break;
      }
    }
  }
  for (const c of candidates) {
    try {
      const v: unknown = JSON.parse(c);
      if (v && typeof v === 'object' && !Array.isArray(v)) return v as Record<string, unknown>;
    } catch {
      /* try next */
    }
  }
  return null;
}

/**
 * 宽容解析同轮副 API 返回 JSON 中的顶层 `"bonus"` 数组：
 * - 即使副 API 漏写 `"bonus"` 或格式残缺，也静默返回 `[]`，100% 不影响正文 `"scenes"` 出图。
 */
export function parseSameRoundBonusEntries(
  rawDirector: string,
  rolledThemes: readonly BonusThemePreset[],
  opts?: { wantNaturalLanguage?: boolean },
): ParsedSameRoundBonusEntry[] {
  if (!rolledThemes.length) return [];
  const obj = extractLooseJsonObject(rawDirector);
  if (!obj || !Array.isArray(obj.bonus) || obj.bonus.length === 0) return [];

  const themeMap = new Map(rolledThemes.map((t) => [t.id, t]));
  const usedIds = new Set<string>();
  const out: ParsedSameRoundBonusEntry[] = [];

  for (let i = 0; i < obj.bonus.length && out.length < rolledThemes.length; i++) {
    const rawItem = obj.bonus[i];
    if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) continue;
    const item = rawItem as Record<string, unknown>;

    const reqId = typeof item.presetId === 'string' ? item.presetId.trim() : '';
    let theme = reqId && !usedIds.has(reqId) ? themeMap.get(reqId) : undefined;
    if (!theme) {
      theme =
        (rolledThemes[i] && !usedIds.has(rolledThemes[i].id) ? rolledThemes[i] : undefined) ??
        rolledThemes.find((t) => !usedIds.has(t.id)) ??
        rolledThemes[0];
    }
    usedIds.add(theme.id);

    const rawInter = typeof item.interactionTags === 'string' ? item.interactionTags.trim() : '';
    const rawScene = typeof item.sceneTags === 'string'
      ? item.sceneTags.trim()
      : typeof item.tag === 'string'
        ? item.tag.trim()
        : typeof item.prompt === 'string'
          ? item.prompt.trim()
          : '';
    if (!rawInter && !rawScene) continue;

    const singleFrame = !isMultiPanelBonusTheme(theme);
    const interactionTags = singleFrame
      ? stripLeakedDirectorComicTags(rawInter || 'medium shot')
      : rawInter || 'medium shot';
    const sceneTags = singleFrame ? stripLeakedDirectorComicTags(rawScene) : rawScene;

    const rawCast = String(item.cast ?? '').trim().toLowerCase();
    const cast: 'char' | 'user' | 'both' | 'scenery' =
      rawCast === 'user' || rawCast === 'both' || rawCast === 'scenery' ? rawCast : 'char';

    const rawOrient = String(item.orientation ?? item.size ?? '').trim().toLowerCase();
    const orientation: 'portrait' | 'landscape' | undefined =
      theme.orientation === 'portrait' || theme.orientation === 'landscape'
        ? theme.orientation
        : rawOrient === 'landscape'
          ? 'landscape'
          : rawOrient === 'portrait'
            ? 'portrait'
            : undefined;

    const captionZh = String(item.captionZh ?? item.note ?? item.title ?? `✦ ${theme.name}`)
      .replace(/[\r\n]+/g, ' ')
      .trim()
      .slice(0, 60) || `✦ ${theme.name}`;

    const rawChars = Array.isArray(item.presentCharacters)
      ? item.presentCharacters
      : Array.isArray(item.characters)
        ? item.characters
        : [];
    const presentCharacters: Array<{ name: string; dynamicTags: string; nl?: string; form?: CharacterFormMode }> = [];
    const defaultForm: CharacterFormMode | undefined = isFullAnimalBonusTheme(theme) ? 'full_animal' : undefined;
    for (const rc of rawChars.slice(0, 8)) {
      if (!rc || typeof rc !== 'object') continue;
      const cObj = rc as Record<string, unknown>;
      const name = String(cObj.name ?? '').trim();
      const dynamicTags = String(cObj.dynamicTags ?? cObj.tag ?? cObj.prompt ?? '').trim();
      const nl = opts?.wantNaturalLanguage === false ? '' : String(cObj.nl ?? '').trim();
      const form = normalizeCharacterFormMode(cObj.form ?? cObj.formMode) ?? defaultForm;
      if (name) {
        presentCharacters.push({
          name,
          dynamicTags,
          ...(nl ? { nl } : {}),
          ...(form ? { form } : {}),
        });
      }
    }

    const nlSummary =
      opts?.wantNaturalLanguage === false
        ? undefined
        : String(item.nlSummary ?? item.nl ?? '').trim() || undefined;

    out.push({
      theme,
      cast: presentCharacters.length >= 2 && cast === 'char' ? 'both' : cast,
      ...(orientation ? { orientation } : {}),
      captionZh,
      charDynamicTags: String(item.charDynamicTags ?? presentCharacters[0]?.dynamicTags ?? '').trim(),
      userDynamicTags: String(item.userDynamicTags ?? '').trim(),
      interactionTags,
      sceneTags,
      ...(nlSummary ? { nlSummary } : {}),
      ...(presentCharacters.length > 0 ? { presentCharacters } : {}),
    });
  }

  return out;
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
  } catch {
    /* fallback */
  }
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
  } catch {
    /* ignore quota */
  }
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
 * 纯词库勾选式备份导入与导出（100% 双向兼容星港与冬雪版 baibai-bonus-presets v1/v2 JSON + 分类防爆收口阀）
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
  /** 备份包中显式勾选导出但内容与内置完全一致的内置主题 ID（导入时仍可在列表展示并自动启用，避免显示 0 条） */
  includedBuiltinIds?: string[];
}

export function hasIncomingCustomBonusCategories(data: ParsedBonusLibraryBackup | null | undefined): boolean {
  if (!data) return false;
  if (data.customCategories.length > 0) return true;
  if (data.customThemes.some((t) => !(BONUS_BUILTIN_CATEGORY_IDS as readonly string[]).includes(t.category))) {
    return true;
  }
  for (const ov of Object.values(data.builtinOverrides)) {
    if (ov?.category && !(BONUS_BUILTIN_CATEGORY_IDS as readonly string[]).includes(ov.category)) return true;
  }
  return false;
}

export function suggestBonusImportCategoryName(fileName?: string): string {
  if (!fileName?.trim()) return '导入特典合集';
  const clean = fileName
    .replace(/\.json$/i, '')
    .replace(/^(?:星绘|星港|柏宝绘)[_-\s]*/i, '')
    .replace(/^(?:番外特典盲盒|画集特典)(?:词库)?[_-\s]*/i, '')
    .replace(/[_-\s]*20\d{2}[-_.]?\d{2}[-_.]?\d{2}$/i, '')
    .trim()
    .slice(0, 20);
  return clean || '导入特典合集';
}

export function listBonusBackupSelectableItems(
  data: Pick<BonusSettings, 'customCategories' | 'customThemes' | 'builtinOverrides'> & {
    includedBuiltinIds?: readonly string[];
  },
  opts?: { includeAllBuiltins?: boolean },
): BonusBackupSelectableItem[] {
  const catMap = new Map((data.customCategories ?? []).map((c) => [c.id, c.name]));
  const resolveCatName = (rawCat: string): string => {
    const norm = normalizeLegacyBonusCategoryId(rawCat);
    if (norm in BONUS_BUILTIN_CATEGORY_LABELS) {
      return BONUS_BUILTIN_CATEGORY_LABELS[norm as BonusBuiltinCategoryId];
    }
    return catMap.get(norm) ?? BONUS_BUILTIN_CATEGORY_LABELS.daily;
  };
  const includedSet = new Set((data.includedBuiltinIds ?? []).map((id) => resolveBuiltinBonusId(id)));
  const out: BonusBackupSelectableItem[] = [];
  for (const t of data.customThemes ?? []) {
    out.push({
      key: `ct:${t.id}`,
      categoryLabel: resolveCatName(t.category),
      label: t.name,
      detail: `${t.restyleOutfit ? '换装/AU' : '保留穿搭'} · ${t.prompt.slice(0, 48)}${t.prompt.length > 48 ? '…' : ''}`,
      builtin: false,
    });
  }
  for (const b of BUILTIN_BONUS_THEMES) {
    const ov = data.builtinOverrides?.[b.id];
    const hasOv = Boolean(ov && Object.keys(ov).length > 0);
    if (hasOv) {
      out.push({
        key: `bo:${b.id}`,
        categoryLabel: resolveCatName(ov!.category ?? b.category),
        label: `${ov!.name ?? b.name}（内置微调）`,
        detail: `${(ov!.restyleOutfit ?? b.restyleOutfit) ? '换装/AU' : '保留穿搭'} · ${(ov!.prompt ?? b.prompt).slice(0, 48)}…`,
        builtin: true,
      });
    } else if (includedSet.has(b.id) || opts?.includeAllBuiltins) {
      out.push({
        key: `bo:${b.id}`,
        categoryLabel: resolveCatName(b.category),
        label: b.name,
        detail: `${b.restyleOutfit ? '换装/AU' : '保留穿搭'} · ${b.prompt.slice(0, 48)}${b.prompt.length > 48 ? '…' : ''}`,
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
  const builtinById = new Map(BUILTIN_BONUS_THEMES.map((b) => [b.id, b]));
  if (!selectedKeys) {
    for (const [id, ov] of Object.entries(norm.builtinOverrides)) {
      if (ov && Object.keys(ov).length > 0) builtinOverrides[id] = ov;
    }
  } else {
    for (const key of selectedKeys) {
      if (!key.startsWith('bo:')) continue;
      const id = resolveBuiltinBonusId(key.slice(3));
      const base = builtinById.get(id);
      if (!base) continue;
      const ov = norm.builtinOverrides[id];
      if (ov && Object.keys(ov).length > 0) {
        builtinOverrides[id] = ov;
      } else {
        // 与冬雪版 serializeBonusBackup 对齐：玩家显式勾选导出原版内置主题时写出完整快照，供跨端分享与启用
        builtinOverrides[id] = {
          name: base.name,
          category: base.category,
          restyleOutfit: base.restyleOutfit,
          orientation: base.orientation,
          enabled: base.enabled,
          prompt: base.prompt,
        };
      }
    }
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
      type: 'baibai-bonus-presets',
      version: 2,
      exportedAt: new Date().toISOString(),
      customCategories,
      customThemes,
      builtinOverrides,
      library: {
        customCategories,
        customPresets: customThemes,
        builtinOverrides,
      },
    },
    null,
    2,
  );
}

function stripJsonCodeFence(rawText: string): string {
  const trimmed = String(rawText ?? '').trim();
  const fenced = /^```(?:json|jsonc)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return fenced ? fenced[1].trim() : trimmed;
}

function resolveCategoryByNameOrId(
  rawCat: unknown,
  catIds: ReadonlySet<string>,
  customCategories: readonly BonusCustomCategory[],
): string {
  const str = String(rawCat ?? '').trim();
  if (!str) return 'daily';
  const norm = normalizeLegacyBonusCategoryId(str);
  if (catIds.has(norm)) return norm;
  const low = str.toLowerCase();
  for (const bid of BONUS_BUILTIN_CATEGORY_IDS) {
    if (BONUS_BUILTIN_CATEGORY_LABELS[bid].toLowerCase() === low) return bid;
  }
  const hitCustom = customCategories.find((c) => c.name.trim().toLowerCase() === low);
  if (hitCustom) return hitCustom.id;
  return 'daily';
}

export function parseBonusLibraryBackup(jsonText: string): ParsedBonusLibraryBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripJsonCodeFence(jsonText));
  } catch {
    throw new Error('特典词库内容不是有效的 JSON 格式');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('特典词库 JSON 结构无效');
  }

  // 支持直接传入纯词条数组：[{ name, prompt, category?, restyleOutfit?, orientation? }, ...]
  if (Array.isArray(parsed)) {
    const arrThemes: BonusThemePreset[] = [];
    const builtinIds = new Set(BUILTIN_BONUS_THEMES.map((t) => t.id));
    const usedIds = new Set<string>(builtinIds);
    for (let i = 0; i < parsed.length; i++) {
      const item = parsed[i];
      if (!item || typeof item !== 'object') continue;
      const t = item as Record<string, unknown>;
      const name = String(t.name ?? t.title ?? '').trim();
      const prompt = String(t.prompt ?? t.content ?? t.description ?? '').trim();
      if (!name || !prompt) continue;
      const rawId = String(t.id ?? '').trim();
      const id = rawId && !usedIds.has(rawId) ? rawId : `sp_bn_imp_${i + 1}`;
      usedIds.add(id);
      const category = resolveCategoryByNameOrId(t.category, new Set(BONUS_BUILTIN_CATEGORY_IDS), []);
      const orient =
        t.orientation === 'portrait' || t.orientation === 'landscape' ? t.orientation : 'auto';
      arrThemes.push({
        id,
        name: name.slice(0, 48),
        category,
        restyleOutfit: t.restyleOutfit !== false,
        orientation: orient,
        enabled: t.enabled !== false,
        prompt,
        builtin: false,
      });
    }
    if (arrThemes.length === 0) {
      throw new Error('JSON 数组中未识别到包含 name 与 prompt 的番外特典词条');
    }
    return { customCategories: [], customThemes: arrThemes, builtinOverrides: {} };
  }

  const root = parsed as Record<string, unknown>;
  const asObj = (v: unknown): Record<string, unknown> | null =>
    v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;

  // 依次兼容：
  // 1) 冬雪版 v2 `root.library`
  // 2) 冬雪版整包设置 `root.autoTag.bonus`
  // 3) 星港整包设置 `root.illust.bonus` / `root.data.bonus` / `root.bonus`
  // 4) 冬雪版 v1 `root.settings`
  // 5) 顶层直铺结构或单条 `{ name, prompt }` 主题对象
  const autoTagBonus = asObj(asObj(root.autoTag)?.bonus);
  const illustBonus = asObj(asObj(root.illust)?.bonus);
  const dataBonus = asObj(asObj(root.data)?.bonus);
  const src: Record<string, unknown> =
    asObj(root.library) ??
    autoTagBonus ??
    illustBonus ??
    dataBonus ??
    asObj(root.bonus) ??
    asObj(root.settings) ??
    root;

  const singleInlineTheme =
    typeof src.name === 'string' &&
    src.name.trim() &&
    typeof src.prompt === 'string' &&
    src.prompt.trim() &&
    !('first_mes' in root) &&
    !('prompts' in root) &&
    !('prefixTags' in root)
      ? [src]
      : null;

  const rawThemes = Array.isArray(src.customThemes)
    ? src.customThemes
    : Array.isArray(src.customPresets)
      ? src.customPresets
      : Array.isArray(src.presets)
        ? src.presets
        : Array.isArray(src.themes)
          ? src.themes
          : Array.isArray(src.items)
            ? src.items
            : singleInlineTheme;
  const rawOverrides =
    src.builtinOverrides && typeof src.builtinOverrides === 'object' && !Array.isArray(src.builtinOverrides)
      ? (src.builtinOverrides as Record<string, Partial<Omit<BonusThemePreset, 'id' | 'builtin'>>>)
      : null;
  const rawCats = Array.isArray(src.customCategories) ? src.customCategories : [];

  if (!rawThemes && !rawOverrides && rawCats.length === 0) {
    throw new Error('未在文件中识别到番外特典词条（支持星绘词库、柏宝绘冬雪版词库/整包设置，以及含 name + prompt 的 JSON）');
  }

  // 解析阶段允许超过 8 个原包自定义分类（上限 128），由 applyBonusLibrarySelectiveImport 的分类防爆策略统一收口！
  const customCategories: BonusCustomCategory[] = [];
  const catIds = new Set<string>(BONUS_BUILTIN_CATEGORY_IDS);
  const seenNames = new Set<string>(
    BONUS_BUILTIN_CATEGORY_IDS.map((k) => BONUS_BUILTIN_CATEGORY_LABELS[k].trim().toLowerCase()),
  );
  for (const item of rawCats) {
    if (!item || typeof item !== 'object' || customCategories.length >= 128) continue;
    const c = item as Record<string, unknown>;
    const name = String(c.name ?? '').trim().slice(0, 24);
    if (!name || seenNames.has(name.toLowerCase())) continue;
    let id = String(c.id ?? '').trim();
    if (!id || catIds.has(id)) id = `sp_bncat_imp_${customCategories.length + 1}`;
    catIds.add(id);
    seenNames.add(name.toLowerCase());
    const baseCat = normalizeBaseCategoryId(c.baseCategory);
    customCategories.push({
      id,
      name,
      baseCategory: baseCat,
      isNsfw: typeof c.isNsfw === 'boolean' ? c.isNsfw : baseCat === 'intimate',
    });
  }

  const builtinIds = new Set(BUILTIN_BONUS_THEMES.map((t) => t.id));
  const builtinOverrides: BonusSettings['builtinOverrides'] = {};
  const includedBuiltinIds: string[] = [];
  const promotedUnknownBuiltins: Record<string, unknown>[] = [];
  if (rawOverrides) {
    for (const [rawKey, ov] of Object.entries(rawOverrides)) {
      if (!ov || typeof ov !== 'object') continue;
      const id = resolveBuiltinBonusId(rawKey);
      if (!builtinIds.has(id)) {
        // 若第三方改版在 builtinOverrides 里新增了本地不存在的内置 ID 且带有完整 name + prompt，自动升格为自定义词条绝不丢数据！
        if (typeof ov.name === 'string' && ov.name.trim() && typeof ov.prompt === 'string' && ov.prompt.trim()) {
          promotedUnknownBuiltins.push({ id: rawKey, ...ov });
        }
        continue;
      }
      const cleanOv: Partial<Omit<BonusThemePreset, 'id' | 'builtin'>> = {};
      if (typeof ov.name === 'string' && ov.name.trim()) cleanOv.name = ov.name.trim();
      if (typeof ov.prompt === 'string' && ov.prompt.trim()) cleanOv.prompt = ov.prompt.trim();
      if (typeof ov.enabled === 'boolean') cleanOv.enabled = ov.enabled;
      if (typeof ov.restyleOutfit === 'boolean') cleanOv.restyleOutfit = ov.restyleOutfit;
      if (ov.orientation === 'portrait' || ov.orientation === 'landscape' || ov.orientation === 'auto') {
        cleanOv.orientation = ov.orientation;
      }
      if (typeof ov.category === 'string' && ov.category.trim()) {
        cleanOv.category = resolveCategoryByNameOrId(ov.category, catIds, customCategories);
      }
      const pruned = pruneBuiltinBonusOverride(id, cleanOv);
      if (pruned) {
        builtinOverrides[id] = pruned;
      } else {
        includedBuiltinIds.push(id);
      }
    }
  }

  const customThemes: BonusThemePreset[] = [];
  const usedIds = new Set<string>(builtinIds);
  const combinedRawThemes = [...(rawThemes ?? []), ...promotedUnknownBuiltins];
  for (let i = 0; i < combinedRawThemes.length; i++) {
    const item = combinedRawThemes[i];
    if (!item || typeof item !== 'object') continue;
    const t = item as Record<string, unknown>;
    const name = String(t.name ?? t.title ?? '').trim();
    const prompt = String(t.prompt ?? t.content ?? t.description ?? '').trim();
    if (!name || !prompt) continue;
    const rawId = String(t.id ?? '').trim();
    const id = rawId && !usedIds.has(rawId) ? rawId : `sp_bn_imp_${i + 1}`;
    usedIds.add(id);
    const category = resolveCategoryByNameOrId(t.category, catIds, customCategories);
    const orient =
      t.orientation === 'portrait' || t.orientation === 'landscape' ? t.orientation : 'auto';
    customThemes.push({
      id,
      name: name.slice(0, 48),
      category,
      restyleOutfit: t.restyleOutfit !== false,
      orientation: orient,
      enabled: t.enabled !== false,
      prompt,
      builtin: false,
    });
  }

  return {
    customCategories,
    customThemes,
    builtinOverrides,
    ...(includedBuiltinIds.length > 0 ? { includedBuiltinIds: [...new Set(includedBuiltinIds)] } : {}),
  };
}

export function applyBonusLibrarySelectiveImport(
  current: Partial<BonusSettings> | null | undefined,
  incoming: ParsedBonusLibraryBackup,
  opts?: {
    selectedKeys?: ReadonlySet<string>;
    mode?: LibraryImportMode;
    dupStrategy?: LibraryDuplicateStrategy;
    categoryStrategy?: BonusImportCategoryStrategy;
    singleCategoryName?: string;
    singleCategoryBase?: BonusBuiltinCategoryId;
    singleCategoryIsNsfw?: boolean;
  },
): {
  next: BonusSettings;
  added: number;
  overwritten: number;
  skipped: number;
  createdCategories: number;
  overflowToBaseCount: number;
} {
  const cur = normalizeBonusSettings(current);
  const mode = opts?.mode ?? 'merge';
  const dupStrategy = opts?.dupStrategy ?? 'overwrite';
  const categoryStrategy: BonusImportCategoryStrategy = opts?.categoryStrategy ?? 'keep';
  const selected = opts?.selectedKeys;
  const pick = (k: string) => !selected || selected.has(k);

  const nextCustomCategories: BonusCustomCategory[] =
    mode === 'replace' ? [] : cur.customCategories.map((c) => ({ ...c }));
  const nextCustomThemes: BonusThemePreset[] =
    mode === 'replace' ? [] : cur.customThemes.map((t) => ({ ...t }));
  const nextBuiltinOverrides: BonusSettings['builtinOverrides'] =
    mode === 'replace' ? {} : { ...cur.builtinOverrides };

  let createdCategories = 0;
  let overflowToBaseCount = 0;
  const incomingCatMap = new Map(incoming.customCategories.map((c) => [c.id, c]));
  const catRemap = new Map<string, BonusCategoryId>();
  const overflowedCats = new Set<string>();

  const ensureLocalCategory = (spec: {
    name: string;
    baseCategory: BonusBuiltinCategoryId;
    isNsfw?: boolean;
    preferredId?: string;
  }): BonusCategoryId | null => {
    const cleanName = spec.name.trim().slice(0, 24);
    if (!cleanName) return null;
    for (const bid of BONUS_BUILTIN_CATEGORY_IDS) {
      if (BONUS_BUILTIN_CATEGORY_LABELS[bid].toLowerCase() === cleanName.toLowerCase()) return bid;
    }
    const sameName = nextCustomCategories.find(
      (c) => c.name.trim().toLowerCase() === cleanName.toLowerCase(),
    );
    if (sameName) return sameName.id;
    if (nextCustomCategories.length >= MAX_CUSTOM_BONUS_CATEGORIES) return null;
    const usedCatIds = new Set<string>([
      ...BONUS_BUILTIN_CATEGORY_IDS,
      ...nextCustomCategories.map((c) => c.id),
    ]);
    const newCatId =
      spec.preferredId && !usedCatIds.has(spec.preferredId)
        ? spec.preferredId
        : `sp_bncat_${Date.now().toString(36)}_${nextCustomCategories.length + 1}`;
    nextCustomCategories.push({
      id: newCatId,
      name: cleanName,
      baseCategory: spec.baseCategory,
      isNsfw: spec.isNsfw,
    });
    createdCategories++;
    return newCatId;
  };

  let singleTargetCat: BonusCategoryId | null = null;
  if (categoryStrategy === 'single') {
    const baseFallback = opts?.singleCategoryBase ?? 'daily';
    const created = ensureLocalCategory({
      name: opts?.singleCategoryName?.trim() || '导入特典合集',
      baseCategory: baseFallback,
      isNsfw: opts?.singleCategoryIsNsfw,
    });
    if (created) {
      singleTargetCat = created;
    } else {
      singleTargetCat = baseFallback;
      overflowToBaseCount++;
    }
  }

  const resolveCategory = (rawCat: string, fallback: BonusBuiltinCategoryId = 'daily'): BonusCategoryId => {
    const normCat = normalizeLegacyBonusCategoryId(rawCat);
    const incMeta = incomingCatMap.get(normCat);
    const baseFallback: BonusBuiltinCategoryId = (BONUS_BUILTIN_CATEGORY_IDS as readonly string[]).includes(normCat)
      ? (normCat as BonusBuiltinCategoryId)
      : incMeta?.baseCategory ?? fallback;

    if (categoryStrategy === 'single') return singleTargetCat ?? baseFallback;
    if (categoryStrategy === 'base') return baseFallback;

    if ((BONUS_BUILTIN_CATEGORY_IDS as readonly string[]).includes(normCat)) return normCat;
    const mapped = catRemap.get(normCat);
    if (mapped) return mapped;

    if (incMeta) {
      const created = ensureLocalCategory({
        name: incMeta.name,
        baseCategory: incMeta.baseCategory,
        isNsfw: incMeta.isNsfw,
        preferredId: incMeta.id,
      });
      if (created) {
        catRemap.set(normCat, created);
        return created;
      }
      if (!overflowedCats.has(normCat)) {
        overflowedCats.add(normCat);
        overflowToBaseCount++;
      }
      catRemap.set(normCat, incMeta.baseCategory);
      return incMeta.baseCategory;
    }

    if (nextCustomCategories.some((c) => c.id === normCat)) return normCat;
    return baseFallback;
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

  for (const [rawId, ov] of Object.entries(incoming.builtinOverrides)) {
    const id = resolveBuiltinBonusId(rawId);
    if (!ov || !Object.keys(ov).length || (!pick(`bo:${id}`) && !pick(`bo:${rawId}`))) continue;
    const base = BUILTIN_BONUS_THEMES.find((b) => b.id === id);
    if (!base) continue;
    const mappedOv = { ...ov };
    if (mappedOv.category) {
      mappedOv.category = resolveCategory(mappedOv.category, normalizeBaseCategoryId(base.category));
    }
    const pruned = pruneBuiltinBonusOverride(id, mappedOv);
    if (!pruned) continue;
    const hasLocal = Boolean(nextBuiltinOverrides[id] && Object.keys(nextBuiltinOverrides[id]).length);
    if (mode === 'merge' && hasLocal) {
      if (dupStrategy === 'skip' || dupStrategy === 'copy') {
        skipped++;
      } else {
        nextBuiltinOverrides[id] = pruned;
        overwritten++;
      }
    } else {
      nextBuiltinOverrides[id] = pruned;
      added++;
    }
  }

  for (const rawId of incoming.includedBuiltinIds ?? []) {
    const id = resolveBuiltinBonusId(rawId);
    if (!pick(`bo:${id}`) && !pick(`bo:${rawId}`)) continue;
    const base = BUILTIN_BONUS_THEMES.find((b) => b.id === id);
    if (!base) continue;
    // 若本地此前禁用或改写了该内置词条，按合并策略恢复为原版并确保启用
    const localOv = nextBuiltinOverrides[id];
    if (localOv && Object.keys(localOv).length > 0) {
      if (mode === 'merge' && (dupStrategy === 'skip' || dupStrategy === 'copy')) {
        skipped++;
      } else {
        delete nextBuiltinOverrides[id];
        overwritten++;
      }
    } else {
      overwritten++;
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
    overflowToBaseCount,
  };
}
