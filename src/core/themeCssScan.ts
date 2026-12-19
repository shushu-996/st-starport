import { legacyPortrait } from '../look/legacyPaper';
import { series, isSeries, crop, normalizeLabels, type Series, type Crop, type Labels } from './portraitSeries';
export interface ScannedCssImage {
  url: string;
  selector: string;
  label: string;
  propName?: string;
}

export interface ScannedDecorText {
  selector: string;
  origText: string;
  label: string;
}

export type TextDecoStyle = 'none' | 'marker' | 'dashed' | 'wavy' | 'mist';

export interface TypographyConfig {
  readingColors?: Record<string, import('./readingPalette').ReadingPatch>;
  fontSize: number;      // 0 = unset
  menuFontSize?: number; // Paper themes, 0 = follow the reading size
  // Legacy records supplied one pair to both layouts. Keep that pair for
  // compact screens and snapshot it for desktop on the first size edit.
  desktopFontSize?: number;
  desktopMenuFontSize?: number;
  lineHeight: number;    // 0 = unset, unitless multiplier
  paraGap: number;       // -1 = unset, em
  letterSpacing: number; // -99 = unset, px
  fontFamily: string;
  scope: 'chat' | 'all';
  /** 首行缩进 2 字符（同时覆盖 <p> 与单换行 <br> 软分段） */
  firstLineIndent?: boolean;
  boldBody?: boolean;
  /** Horizontal insets as percentages of the message body. Missing = theme layout. */
  bodyLeft?: number;
  bodyRight?: number;
  bodyAlign?: 'left' | 'center' | 'right';
  /** 微信读书级中文两端对齐 */
  justifyText?: boolean;
  /** 将中文斜体（*心理/旁白*）转为端正正体防发虚 */
  uprightItalics?: boolean;
  /** 对话引号（“…”）重点装饰款式 */
  quoteDeco?: TextDecoStyle;
  /** 旁白/内心（*…*）重点装饰款式 */
  emDeco?: TextDecoStyle;
  /** 独立覆盖正文色（空串跟随当前主题） */
  customBodyColor?: string;
  /** 独立覆盖引号对话色（空串跟随当前主题） */
  customQuoteColor?: string;
  /** 独立覆盖内心旁白色（空串跟随当前主题） */
  customEmColor?: string;
}

export interface TextStyleRecipe {
  id: string;
  tone: 'dark' | 'light';
  label: string;
  desc: string;
  patch: Pick<TypographyConfig, 'customBodyColor' | 'customQuoteColor' | 'quoteDeco' | 'customEmColor' | 'emDeco' | 'uprightItalics'>;
}

export const TEXT_STYLE_RECIPES: TextStyleRecipe[] = [
  {
    id: 'night_gold',
    tone: 'dark',
    label: '静夜暖金',
    desc: '深底经典：柔霜白正文 · 暖杏金对话 · 月影灰内心',
    patch: { customBodyColor: '#ece8df', customQuoteColor: '#e2caa5', quoteDeco: 'none', customEmColor: '#9da3ae', emDeco: 'none', uprightItalics: false },
  },
  {
    id: 'night_glow',
    tone: 'dark',
    label: '暗夜流萤',
    desc: '深底清冷：柔霜白正文 · 雾霭蓝荧光笔对话 · 浅檀紫细虚线正体内心',
    patch: { customBodyColor: '#ece8df', customQuoteColor: '#9db4c4', quoteDeco: 'marker', customEmColor: '#b8aac9', emDeco: 'dashed', uprightItalics: true },
  },
  {
    id: 'night_rose',
    tone: 'dark',
    label: '晚樱微醺',
    desc: '深底温柔：柔霜白正文 · 干枯玫瑰细虚线对话 · 月影灰正体内心',
    patch: { customBodyColor: '#ece8df', customQuoteColor: '#cfa5a5', quoteDeco: 'dashed', customEmColor: '#9da3ae', emDeco: 'none', uprightItalics: true },
  },
  {
    id: 'night_sage',
    tone: 'dark',
    label: '竹影清霜',
    desc: '深底护眼：柔霜白正文 · 鼠尾草荧光笔对话 · 燕麦米正体内心',
    patch: { customBodyColor: '#ece8df', customQuoteColor: '#a5bda8', quoteDeco: 'marker', customEmColor: '#c8b89d', emDeco: 'none', uprightItalics: true },
  },
  {
    id: 'dream_sky',
    tone: 'light',
    label: '晴空梦幻',
    desc: '浅底通透：浓墨正文 · 晴空雾蓝荧光笔对话 · 松烟灰正体内心',
    patch: { customBodyColor: '#262422', customQuoteColor: '#3d6082', quoteDeco: 'marker', customEmColor: '#6b655e', emDeco: 'none', uprightItalics: true },
  },
  {
    id: 'summer_sage',
    tone: 'light',
    label: '草木盛夏',
    desc: '清新书页：浓墨正文 · 草木灰绿半截荧光笔对话 · 松烟灰正体内心',
    patch: { customBodyColor: '#262422', customQuoteColor: '#5d6b54', quoteDeco: 'marker', customEmColor: '#6b655e', emDeco: 'none', uprightItalics: true },
  },
  {
    id: 'rain_book',
    tone: 'light',
    label: '雨夜书卷',
    desc: '文艺纸书：浓墨正文 · 晴空雾蓝细虚线对话 · 松烟灰正体内心',
    patch: { customBodyColor: '#262422', customQuoteColor: '#3d6082', quoteDeco: 'dashed', customEmColor: '#6b655e', emDeco: 'none', uprightItalics: true },
  },
  {
    id: 'sakura_note',
    tone: 'light',
    label: '樱雾手账',
    desc: '温柔手账：浓墨正文 · 豆沙胭脂柔雾底框对话 · 暮山紫细虚线内心',
    patch: { customBodyColor: '#262422', customQuoteColor: '#845659', quoteDeco: 'mist', customEmColor: '#635975', emDeco: 'dashed', uprightItalics: true },
  },
];

export interface SlicedCloudFontPreset {
  id: string;
  name: string;
  family: string;
  url: string;
  desc: string;
}

export const INSTANT_SLICED_FONTS: SlicedCloudFontPreset[] = [
  {
    id: 'stm_zeo_huiwen',
    name: '汇文明朝体（分片秒开）',
    family: 'Huiwen-mincho',
    url: 'https://fontsapi.zeoseven.com/256/main/result.css',
    desc: '复古铅印书卷感，按当前屏显汉字分片加载（仅数 KB）',
  },
  {
    id: 'stm_zeo_serif',
    name: '思源屏显宋体（分片秒开）',
    family: 'Noto Serif CJK',
    url: 'https://fontsapi.zeoseven.com/285/main/result.css',
    desc: '温润清晰小说正文字体，补齐手机缺失宋体',
  },
  {
    id: 'stm_zeo_wenkai',
    name: '霞鹜文楷（分片秒开）',
    family: 'LXGW WenKai',
    url: 'https://fontsapi.zeoseven.com/292/main/result.css',
    desc: '手写书信与古风仙侠绝配，零整包等待',
  },
];

// Manual values can exceed the convenient drag range without rounding to a slider step.
export const readingFields = {
  fontSize:      { label: '正文字号', unit: 'px', min: 12, max: 96, rangeMin: 11,   rangeMax: 48, step: 0.5 },
  menuFontSize:  { label: '菜单字号', unit: 'px', min: 12, max: 24, rangeMin: 11.5, rangeMax: 24, step: 0.5 },
  lineHeight:    { label: '行间距',   unit: '倍', min: 1,  max: 8,  rangeMin: 0.95, rangeMax: 4,  step: 0.05 },
  paraGap:       { label: '段落间距', unit: 'em', min: 0,  max: 12, rangeMin: -0.1, rangeMax: 6,  step: 0.1 },
  letterSpacing: { label: '字间距',   unit: 'px', min: -4, max: 32, rangeMin: -4.1, rangeMax: 8,  step: 0.1 },
} as const;
export type ReadingField = keyof typeof readingFields;

export function readingControlSpec(field: ReadingField, compact: boolean) {
  const spec = readingFields[field];
  return field === 'menuFontSize' && !compact ? { ...spec, max: 32, rangeMax: 32 } : spec;
}

export function parseReadingValue(field: ReadingField, input: string, compact = true): number | undefined {
  const text = input.trim().normalize('NFKC').replace(/[,。]/g, '.').replace('−', '-');
  if (!text) return DEFAULT_TYPOGRAPHY[field];
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return;
  const value = Number(text);
  const { min, max } = readingControlSpec(field, compact);
  return value >= min && value <= max ? value : undefined;
}

export const DEFAULT_TYPOGRAPHY: TypographyConfig = {
  fontSize: 0,
  menuFontSize: 0,
  lineHeight: 0,
  paraGap: -1,
  letterSpacing: -99,
  fontFamily: '',
  scope: 'chat',
  firstLineIndent: false,
  boldBody: false,
  justifyText: false,
  uprightItalics: false,
  quoteDeco: 'none',
  emDeco: 'none',
  customBodyColor: '',
  customQuoteColor: '',
  customEmColor: '',
};

export function typographyForLayout(cfg: TypographyConfig, compact: boolean): TypographyConfig {
  if (compact) return cfg;
  return {
    ...cfg,
    fontSize: cfg.desktopFontSize ?? cfg.fontSize,
    menuFontSize: cfg.desktopMenuFontSize ?? cfg.menuFontSize ?? 0,
  };
}

export function updateLayoutTypography(cfg: TypographyConfig, patch: Partial<TypographyConfig>, compact: boolean): TypographyConfig {
  const { fontSize, menuFontSize, ...shared } = patch;
  if (fontSize === undefined && menuFontSize === undefined) return { ...cfg, ...shared };
  const desktop = typographyForLayout(cfg, false);
  const target = compact ? cfg : desktop;
  const updated = {
    fontSize: fontSize ?? target.fontSize,
    menuFontSize: menuFontSize ?? target.menuFontSize ?? 0,
  };
  const wide = compact ? desktop : updated;
  return {
    ...cfg, ...shared,
    ...(compact ? updated : {}),
    desktopFontSize: wide.fontSize,
    desktopMenuFontSize: wide.menuFontSize,
  };
}

export function resetLayoutTypography(cfg: TypographyConfig, compact: boolean): TypographyConfig {
  const other = typographyForLayout(cfg, !compact);
  return updateLayoutTypography({ ...DEFAULT_TYPOGRAPHY, scope: cfg.scope },
    { fontSize: other.fontSize, menuFontSize: other.menuFontSize }, !compact);
}

export type BigAvatarMode = Series | 'off' | 'poster' | 'polaroid' | 'side-portrait' | 'banner' | 'top-center' | 'top-left';

export interface BigAvatarConfig {
  alwaysSmall: boolean;
  /** 仅存用户选过的小头像款式。未选择时由当前主题决定，off 是明确选择跟随主题。 */
  smallMode?: BigAvatarMode;
  /** Per-theme override. Never replace the regular portrait preferences. */
  paperPortrait?: string;
  mode: BigAvatarMode;
  labels: Labels;
  characterCrop: Crop;
  userCrop: Crop;
  showDate: boolean;
  ticketTheme: boolean;
  /** 头像尺寸（px，52..180，用于 top-center / top-left / side-portrait / polaroid） */
  size: number;
  /** 横幅/全画幅卡头高度（px，80..620，用于 banner） */
  bannerHeight: number;
  /** 杂志三联海报高度（px，220..520，用于 poster） */
  posterHeight: number;
  /** 杂志三联海报封面标题（默认 "Tavern."，留空隐藏） */
  posterTitle: string;
  /** 杂志三联海报标题不透明度（10..100 %，默认 38 半透明防挡画面） */
  posterTitleOpacity: number;
  /** 竖图脸部上下对焦百分比（0..100，默认 20 对准眼睛与脸部防切头） */
  focusY: number;
  /** 头像圆角比例（0..50 %：50=正圆，22=超椭圆，12=圆角卡，0=直角） */
  radius: number;
  /** 横幅卡片外框圆角（px，0..28，用于 banner） */
  bannerRadius: number;
  /** 消息图层底部的低透明度角色头像暗纹（0..30 %，侧边渐隐立绘默认 12%） */
  watermarkOpacity: number;
  /** 是否为每条消息套上微光圆角卡片框（侧边融卡与宽幅卡头默认开启，其余版式可自由开关） */
  cardFrame: boolean;
  /** 是否开启细腻描边与轻柔阴影 */
  frameGlow: boolean;
  /** 兼容旧版配置，所有聊天头像均按需加载原图，与大头像版式独立 */
  hiResExternal: boolean;
  /** 使用外部第三方美化时，是否自动检测「大相框内缩成 50px 小方块」并自动切换长方形档位及 100% 铺满相框 */
  autoFitExternal: boolean;
  /** 使用外部第三方美化时的手动头像尺寸缩放百分比（50..220 %，默认 100 表示原始/自动铺满） */
  externalScale: number;
}

export const DEFAULT_BIG_AVATAR: BigAvatarConfig = {
  alwaysSmall: false,
  mode: 'off',
  labels: normalizeLabels(),
  characterCrop: crop(),
  userCrop: crop(),
  showDate: false,
  ticketTheme: true,
  size: 96,
  bannerHeight: 320,
  posterHeight: 360,
  posterTitle: 'Tavern.',
  posterTitleOpacity: 38,
  focusY: 20,
  radius: 50,
  bannerRadius: 16,
  watermarkOpacity: 0,
  cardFrame: false,
  frameGlow: true,
  hiResExternal: true,
  autoFitExternal: true,
  externalScale: 100,
};

const VALID_BIG_AVATAR_MODES = new Set<BigAvatarMode>([...Object.keys(series) as Series[], 'off', 'poster', 'polaroid', 'side-portrait', 'banner', 'top-center', 'top-left']);

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return Math.max(min, Math.min(max, n));
}

export function activeAvatarMode(cfg: BigAvatarConfig): BigAvatarMode {
  return cfg.alwaysSmall ? cfg.smallMode ?? cfg.mode : cfg.mode;
}

export function avatarForTheme(cfg: BigAvatarConfig, portrait: string): BigAvatarConfig {
  // Resolve the default at display time only. A saved choice (including
  // "off") takes precedence, even if it matches the previous default.
  if (portrait && (cfg.paperPortrait === portrait || (cfg.alwaysSmall && cfg.smallMode === undefined))) {
    return {...cfg, mode:'top-left', smallMode:'top-left', alwaysSmall:true, paperPortrait:portrait};
  }
  return {...cfg, mode:activeAvatarMode(cfg), paperPortrait:undefined};
}

export function normalizeBigAvatarConfig(raw?: Partial<BigAvatarConfig> | null): BigAvatarConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_BIG_AVATAR };
  const mode = VALID_BIG_AVATAR_MODES.has(raw.mode as BigAvatarMode) ? (raw.mode as BigAvatarMode) : 'off';
  return {
    mode,
    alwaysSmall: raw.alwaysSmall === true,
    ...((typeof raw.paperPortrait === 'string' && /^[a-z][a-z0-9-]{0,47}$/.test(raw.paperPortrait))
      ? {paperPortrait:raw.paperPortrait} : legacyPortrait(raw) ? {paperPortrait:legacyPortrait(raw)} : {}),
    ...(raw.smallMode && VALID_BIG_AVATAR_MODES.has(raw.smallMode)
      ? { smallMode: raw.smallMode } : {}),
    labels: normalizeLabels({ ...(!raw.labels && mode === 'polaroid' && raw.posterTitle ? { note: raw.posterTitle } : {}), ...raw.labels }),
    characterCrop: crop(raw.characterCrop),
    userCrop: crop(raw.userCrop),
    showDate: raw.showDate === true,
    ticketTheme: raw.ticketTheme !== false,
    size: Math.round(clampNum(raw.size, 52, 180, DEFAULT_BIG_AVATAR.size)),
    bannerHeight: Math.round(clampNum(raw.bannerHeight, 80, 620, DEFAULT_BIG_AVATAR.bannerHeight)),
    posterHeight: Math.round(clampNum(raw.posterHeight, 220, 520, DEFAULT_BIG_AVATAR.posterHeight)),
    posterTitle: typeof raw.posterTitle === 'string' ? raw.posterTitle.slice(0, 40) : DEFAULT_BIG_AVATAR.posterTitle,
    posterTitleOpacity: Math.round(clampNum(raw.posterTitleOpacity, 10, 100, DEFAULT_BIG_AVATAR.posterTitleOpacity)),
    focusY: Math.round(clampNum(raw.focusY, 0, 100, DEFAULT_BIG_AVATAR.focusY)),
    radius: Math.round(clampNum(raw.radius, 0, 50, DEFAULT_BIG_AVATAR.radius)),
    bannerRadius: Math.round(clampNum(raw.bannerRadius, 0, 28, DEFAULT_BIG_AVATAR.bannerRadius)),
    watermarkOpacity: Math.round(clampNum(raw.watermarkOpacity, 0, 30, DEFAULT_BIG_AVATAR.watermarkOpacity)),
    cardFrame: typeof raw.cardFrame === 'boolean' ? raw.cardFrame : mode === 'banner',
    frameGlow: typeof raw.frameGlow === 'boolean' ? raw.frameGlow : DEFAULT_BIG_AVATAR.frameGlow,
    hiResExternal: true,
    autoFitExternal: typeof raw.autoFitExternal === 'boolean' ? raw.autoFitExternal : DEFAULT_BIG_AVATAR.autoFitExternal,
    externalScale: Math.round(clampNum(raw.externalScale, 50, 220, DEFAULT_BIG_AVATAR.externalScale)),
  };
}

/**
 * 检测第三方主题 CSS 是否包含大头美化特征：
 * - `needsBigAvatarsClass`: 主题 CSS 里写了 `.big-avatars` 选择器（酒馆切换主题 JSON 不会自动切 `avatar_style=1`，不帮开就会导致头像缩成 50px 小方块）；
 * - `stylesAvatarContainer`: 主题 CSS 直接改写了 `.mesAvatarWrapper` 或 `.mes .avatar` 的尺寸/旋转相框。
 */
export function detectExternalBigAvatarHints(rawCss: string): {
  needsBigAvatarsClass: boolean;
  stylesAvatarContainer: boolean;
} {
  const clean = String(rawCss ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
  if (!clean.trim()) return { needsBigAvatarsClass: false, stylesAvatarContainer: false };
  const needsBigAvatarsClass = /\.big-avatars\b/.test(clean);
  const stylesAvatarContainer =
    /\.mesAvatarWrapper\s*\{[^}]*\b(?:width|height|aspect-ratio|transform|clip-path|mask-image)\s*:/i.test(clean) ||
    /(?:\.mes\b[^{]*\.avatar|\.mesAvatarWrapper\s+>\s*\.avatar)\s*\{[^}]*\b(?:width|height|aspect-ratio|transform)\s*:/i.test(clean);
  return { needsBigAvatarsClass, stylesAvatarContainer };
}

export type ExternalAvatarFitAction = 'none' | 'fill-avatar' | 'fill-wrapper';

/**
 * 根据真实 DOM 测量值判断第三方主题是否出现了「相框很大（如拍立得框 200×200），但里面头像缩成 50×50 小方块」的失配：
 * - `'fill-wrapper'`：`.mesAvatarWrapper` 被主题做成了大相框，但里面的 `.avatar` 和 `img` 卡在默认 50×50；
 * - `'fill-avatar'`：`.avatar` 已经是主题大尺寸，但里面的 `img` 被酒馆默认 `50×50` / `90×135` 锁小了；
 * - `'none'`：普通小头像主题，或尺寸已经严丝合缝，不做多余干预。
 */
export function classifyAvatarFrameMismatch(box: {
  wrapW: number;
  wrapH: number;
  avW: number;
  avH: number;
  imgW: number;
  imgH: number;
  wrapHasFrameStyle: boolean;
}): ExternalAvatarFitAction {
  const { wrapW, wrapH, avW, avH, imgW, imgH, wrapHasFrameStyle } = box;

  // 情况 1：.mesAvatarWrapper 本身是明显的大相框（宽、高均 >= 88px 且非整列无限拉高），但内部 .avatar 远小于相框
  if (
    wrapW >= 88 &&
    wrapH >= 88 &&
    wrapH <= 720 &&
    wrapHasFrameStyle &&
    avW > 0 &&
    avH > 0 &&
    (avW < wrapW * 0.78 || avH < wrapH * 0.78)
  ) {
    return 'fill-wrapper';
  }

  // 情况 2：.avatar 容器本身已放大（>= 80px），但内部 <img> 仍被酒馆默认 var(--avatar-base-width) 锁在 50px 等小尺寸
  if (
    avW >= 80 &&
    avH >= 80 &&
    imgW > 0 &&
    imgH > 0 &&
    (imgW < avW * 0.85 || imgH < avH * 0.85)
  ) {
    return 'fill-avatar';
  }

  return 'none';
}

/**
 * 生成外部第三方主题（`mode === 'off'` 且非星港内置外观）专用的自适应铺满与手动缩放/对焦样式。
 */
export function buildExternalAvatarAssistCss(rawCfg: BigAvatarConfig, externalThemeActive: boolean): string {
  if (!externalThemeActive) return '';
  const cfg = normalizeBigAvatarConfig(rawCfg);
  if (cfg.mode !== 'off') return '';

  const rules: string[] = [];
  const M = 'html body #chat .mes:not(.smallSysMes):not([type]:not([type=""]))';
  const scaleFactor = Number((cfg.externalScale / 100).toFixed(3));

  if (cfg.autoFitExternal) {
    rules.push(
      /* 当检测到 .mesAvatarWrapper 是拍立得/大相框而内部 .avatar 缩在左上角时，自动 100% 铺满相框内膛 */
      `${M} .mesAvatarWrapper.stm-ext-fill-wrapper > .avatar { width: 100% !important; height: 100% !important; max-width: none !important; max-height: none !important; margin: 0 !important; padding: 0 !important; flex: 0 0 auto !important; border-radius: inherit !important; overflow: hidden !important; display: block !important; }`,
      `${M} .mesAvatarWrapper.stm-ext-fill-wrapper > .avatar > img { width: 100% !important; height: 100% !important; max-width: none !important; max-height: none !important; margin: 0 !important; object-fit: cover !important; object-position: 50% ${cfg.focusY}% !important; border: none !important; box-shadow: none !important; border-radius: inherit !important; display: block !important; }`,
      /* 当 .avatar 自身已是大框而内部 img 缩在左上角时，仅让 img 100% 铺满 .avatar */
      `${M} .mesAvatarWrapper .avatar.stm-ext-fill-avatar > img { width: 100% !important; height: 100% !important; max-width: none !important; max-height: none !important; margin: 0 !important; object-fit: cover !important; object-position: 50% ${cfg.focusY}% !important; border-radius: inherit !important; display: block !important; }`,
    );
  }

  // 对所有大头态或自定义对焦，同步竖图上下对焦防切额头
  if (cfg.autoFitExternal || cfg.focusY !== 50) {
    rules.push(
      `html body.big-avatars #chat .mes:not(.smallSysMes) .mesAvatarWrapper .avatar img { object-position: 50% ${cfg.focusY}% !important; }`,
    );
  }

  // 手动缩放滑块（50% ~ 220%）：同时缩放酒馆原生基准变量与相框内图像比例
  if (cfg.externalScale !== 100) {
    const basePx = Math.round(50 * scaleFactor);
    rules.push(
      `html body #chat { --avatar-base-width: ${basePx}px !important; --avatar-base-height: ${basePx}px !important; }`,
      `${M} .mesAvatarWrapper.stm-ext-fill-wrapper > .avatar > img, ${M} .mesAvatarWrapper .avatar.stm-ext-fill-avatar > img { transform: scale(${scaleFactor}) !important; transform-origin: 50% ${cfg.focusY}% !important; }`,
    );
  }

  return rules.join('\n');
}

/**
 * 将酒馆默认的 96×144 压缩缩略图地址（/thumbnail?type=avatar|persona&file=...）
 * 解析为无损原图路径（/characters/... 或 /User Avatars/...），放大时不发糊。
 */
export function resolveHighResAvatarUrl(src: string): string | null {
  if (!src || !src.includes('thumbnail?')) return null;
  try {
    const u = new URL(src, 'https://st.local');
    if (!u.pathname.endsWith('/thumbnail') && u.pathname !== 'thumbnail') return null;
    const type = u.searchParams.get('type');
    const file = u.searchParams.get('file');
    if (!file) return null;
    const prefix = u.pathname.slice(0, Math.max(0, u.pathname.length - '/thumbnail'.length));
    const t = u.searchParams.get('t');
    const suffix = t ? `?t=${encodeURIComponent(t)}` : '';
    const encFile = file.split('/').map((seg) => encodeURIComponent(seg)).join('/');
    if (type === 'avatar') return `${prefix}/characters/${encFile}${suffix}`;
    if (type === 'persona') return `${prefix}/User Avatars/${encFile}${suffix}`;
    return null;
  } catch {
    return null;
  }
}

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function findSelectorBefore(css: string, bracePos: number): string {
  let i = bracePos - 1;
  while (i >= 0 && css[i] !== '}' && css[i] !== '{' && css[i] !== ';') i--;
  return css.slice(i + 1, bracePos).replace(/\s+/g, ' ').trim();
}

function friendlySelectorLabel(sel: string, propName = ''): string {
  const s = `${sel} ${propName}`.toLowerCase();
  if ((s.includes('#chat') && s.includes('mes')) || s.includes('bubble')) return '聊天气泡 / 消息区';
  if (s.includes('avatar') || (s.includes('frame') && !s.includes('bg'))) return '头像框装饰';
  if (s.includes('send_form') || s.includes('send_textarea') || s.includes('input')) return '底部输入栏';
  if (s.includes('top-bar') || s.includes('top-settings') || s.includes('header')) return '顶部栏装饰';
  if (s.includes('qr') || s.includes('quick')) return '快捷回复栏';
  if (s.includes('sticker') || s.includes('stamp') || s.includes('corner') || s.includes('ornament')) return '贴纸 / 装饰角标';
  if (s.includes('#chat')) return '聊天主视窗';
  if (s.includes('body') || s.includes('bg') || s.includes('back') || s.includes('wall') || s.includes('paper') || s.includes('cover')) return '全局背景层';
  const cleanSel = sel.trim();
  if ((cleanSel === ':root' || cleanSel === 'html') && propName.startsWith('--')) return '主题变量插图';
  if (cleanSel === ':root' || cleanSel === 'html') return '全局主题插图';
  return cleanSel.length > 42 ? `${cleanSel.slice(0, 42)}…` : (cleanSel || '全局样式');
}

/**
 * 将酒馆相对资源路径（如 backgrounds/room (night).jpg）安全编码为可直接拼入 CSS url(...) 的路径，
 * 兼容无引号 url(...)、单双引号以及已含 %20 的路径（不重复二次编码）。
 */
export function encodeCssAssetUrl(rawPath: string): string {
  const trimmed = String(rawPath ?? '').trim();
  if (!trimmed || /^(?:blob:|data:|https?:)/i.test(trimmed)) return trimmed;
  const qIdx = trimmed.indexOf('?');
  const pathname = qIdx >= 0 ? trimmed.slice(0, qIdx) : trimmed;
  const query = qIdx >= 0 ? trimmed.slice(qIdx) : '';
  const encoded = pathname
    .split('/')
    .map((seg) => {
      if (!seg) return '';
      let decoded = seg;
      try { decoded = decodeURIComponent(seg); } catch { /* keep raw */ }
      return encodeURIComponent(decoded).replace(/[()']/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
    })
    .join('/');
  return `${encoded}${query}`;
}

export function scanCssImages(rawCss: string): ScannedCssImage[] {
  const clean = stripComments(String(rawCss ?? ''));
  const seen = new Set<string>();
  const out: ScannedCssImage[] = [];

  const re = /url\(\s*(?:"([^"]+)"|'([^']+)'|([^)"'\s]+))\s*\)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(clean)) !== null) {
    const u = (m[1] || m[2] || m[3] || '').trim();
    if (!u || seen.has(u)) continue;
    // 跳过字体文件与内联极小矢量图标
    if (/\.(?:woff2?|ttf|otf|eot)(?:[?#]|$)/i.test(u)) continue;
    if (/^data:application\/font/i.test(u) || /^data:font\//i.test(u)) continue;
    if (/^data:image\/svg\+xml/i.test(u) && u.length < 400) continue;

    const braceIdx = clean.lastIndexOf('{', m.index);
    const selector = braceIdx >= 0 ? findSelectorBefore(clean, braceIdx) : ':root';
    if (/@font-face/i.test(selector)) continue;

    const declStart = Math.max(braceIdx >= 0 ? braceIdx + 1 : 0, clean.lastIndexOf(';', m.index) + 1);
    const declHead = clean.slice(declStart, m.index);
    const propMatch = declHead.match(/([-\w]+)\s*:/);
    const propName = propMatch ? propMatch[1].trim() : '';

    seen.add(u);
    out.push({
      url: u,
      selector,
      label: friendlySelectorLabel(selector, propName),
      ...(propName ? { propName } : {}),
    });
  }
  return out;
}

function unescapeCssText(str: string): string {
  return str
    .replace(/\\n|\\a\s?/gi, '\n')
    .replace(/\\(["'\\])/g, '$1');
}

export function escapeCssString(str: string): string {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, '\\A ');
}

function isMeaningfulDecorString(val: string): boolean {
  const t = val.trim();
  if (!t || t.length < 1) return false;
  // 排除纯私有区图标码点（FontAwesome \fxxx）或单个无意义空白/符号
  if (/^(?:\\[0-9a-fA-F]{4}\s*)+$/.test(t)) return false;
  for (const ch of t) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 0xe000 && code <= 0xf8ff) return false;
  }
  return true;
}

export function scanCssDecorTexts(rawCss: string): ScannedDecorText[] {
  const clean = stripComments(String(rawCss ?? ''));
  const seenSel = new Set<string>();
  const out: ScannedDecorText[] = [];

  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  let bm: RegExpExecArray | null;
  while ((bm = blockRe.exec(clean)) !== null) {
    const selector = bm[1].replace(/\s+/g, ' ').trim();
    const body = bm[2];
    if (!selector || selector.startsWith('@') || seenSel.has(selector)) continue;

    const cm = body.match(/(?:^|;)\s*content\s*:\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)')/i);
    if (!cm) continue;
    const rawStr = cm[1] ?? cm[2] ?? '';
    if (!isMeaningfulDecorString(rawStr)) continue;
    const origText = unescapeCssText(rawStr);
    if (!origText.trim()) continue;

    seenSel.add(selector);
    out.push({
      selector,
      origText,
      label: friendlySelectorLabel(selector),
    });
  }
  return out;
}

function hslToHex(h: number, s: number, l: number): string {
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const hex = (x: number) => Math.round(x * 255).toString(16).padStart(2, '0');
  return `#${hex(f(0))}${hex(f(8))}${hex(f(4))}`;
}

function hexToHue(hex: string): number {
  const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return 215;
  const r = parseInt(m[1].slice(0, 2), 16) / 255;
  const g = parseInt(m[1].slice(2, 4), 16) / 255;
  const b = parseInt(m[1].slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 215;
  const d = max - min;
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return Math.round(h);
}

export interface HarmonyPalette {
  blurTint: string;
  chatTint: string;
  mainText: string;
  italicsText: string;
  quoteText: string;
}

export function generateHarmonyPalette(seedHex: string, mode: 'light' | 'dark'): HarmonyPalette {
  const h = hexToHue(seedHex);
  const quoteHue = (h + 24) % 360;
  if (mode === 'light') {
    return {
      blurTint: hslToHex(h, 22, 95),
      chatTint: hslToHex(h, 18, 97),
      mainText: hslToHex(h, 24, 18),
      italicsText: hslToHex(h, 18, 44),
      quoteText: hslToHex(quoteHue, 52, 34),
    };
  }
  return {
    blurTint: hslToHex(h, 24, 11),
    chatTint: hslToHex(h, 20, 14),
    mainText: hslToHex(h, 18, 90),
    italicsText: hslToHex(h, 16, 65),
    quoteText: hslToHex(quoteHue, 58, 74),
  };
}

function buildTextDecoDecl(style: TextDecoStyle | undefined): string {
  if (!style || style === 'none') return '';
  if (style === 'marker') {
    return 'background-color: transparent !important; background-image: linear-gradient(to top, color-mix(in srgb, currentColor 25%, transparent) 0% 44%, transparent 44%) !important; -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important; padding-inline: 2px !important; border-radius: 2px !important; text-decoration: none !important;';
  }
  if (style === 'mist') {
    return 'background-color: color-mix(in srgb, currentColor 15%, transparent) !important; background-image: none !important; -webkit-box-decoration-break: clone !important; box-decoration-break: clone !important; padding: 1px 4px !important; border-radius: 4px !important; text-decoration: none !important;';
  }
  return `background-color: transparent !important; background-image: none !important; text-decoration-line: underline !important; text-decoration-style: ${style} !important; text-decoration-thickness: 1px !important; text-underline-offset: ${style === 'wavy' ? '3px' : '4px'} !important; text-decoration-skip-ink: none !important; text-decoration-color: color-mix(in srgb, currentColor 62%, transparent) !important;`;
}

export const bodyPresets = [
  { label: '偏左', left: 0, right: 10 },
  { label: '居中', left: 2, right: 2 },
  { label: '偏右', left: 10, right: 0 },
  { label: '满屏', left: 0, right: 0 },
] as const;

export function bodyInsets(cfg: TypographyConfig) {
  const valid = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 25;
  if (!valid(cfg.bodyLeft) || !valid(cfg.bodyRight)) return null;
  return { left: cfg.bodyLeft, right: cfg.bodyRight };
}

export function buildTypographyCss(cfg: TypographyConfig): string {
  const rules: string[] = [];
  // Restrict the override to the actual reading column. Do not move the
  // avatar, editor, system notices, or apply insets twice to streamed text.
  const reading = 'html :is(body,#sheld) #chat > .mes:not(.smallSysMes):not([is_system="true"]) > .mes_block:not(:has(> .stn-edit-bar)) > :is(.mes_text,.TH-streaming):not(:has(> .edit_textarea))';
  // Important rules in a layer beat unlayered theme !important shorthands,
  // even when the host installs a third-party stylesheet after StarPort.
  const layout: string[] = [];
  const insets = bodyInsets(cfg);
  if (insets) {
    const { left, right } = insets;
    const balance = left === right && left > 0 ? `clamp(-${left}%,var(--stn-scroll-shift,0px),${right}%)` : '0px';
    layout.push(`${reading} {
      box-sizing: border-box !important; min-width: 0 !important; max-width: 100% !important; width: 100% !important;
      margin-inline: 0 !important; padding-left: calc(${left}% + ${balance}) !important; padding-right: calc(${right}% - ${balance}) !important;
      overflow-wrap: anywhere;
    }`);
    layout.push(`${reading} > p:not([class],[style]), ${reading}.TH-streaming > div:not([class]),
      ${reading}.TH-streaming > div:not([class]) > p:not([class],[style]) {
      box-sizing: border-box !important; max-width: 100% !important; width: 100% !important;
      margin-inline: 0 !important; padding-inline: 0 !important;
    }`);
  }
  if (cfg.fontFamily.trim()) {
    const fam = cfg.fontFamily.replace(/[;{}]/g, '').trim();
    const stack = `"${fam}", system-ui, -apple-system, "PingFang SC", sans-serif`;
    // The paper theme uses its own font shorthands, including in portalled menus.
    rules.push(`html[data-stn-template="paper"] { --stn-chat-family: ${stack};${cfg.scope === 'all' ? ' --stn-ui-family: ' + stack + ';' : ''} }`);
    if (cfg.scope === 'all') {
      rules.push(`body, #chat .mes_text, #chat .mes_text :not(:is(pre, code, kbd, samp, .fa, .fas, .far, .fab, .fa-solid, .fa-regular, .fa-brands, i[class*="fa-"])), #send_textarea { font-family: ${stack} !important; }`);
    } else {
      rules.push(`#chat .mes_text, #chat .mes_text :not(:is(pre, code, kbd, samp, .fa, .fas, .far, .fab, .fa-solid, .fa-regular, .fa-brands, i[class*="fa-"])), #send_textarea { font-family: ${stack} !important; }`);
    }
  }
  // The shell and portalled menus are siblings of #chat. Share only the
  // two size tokens, never the message's line height or paragraph spacing.
  const menuSize = cfg.menuFontSize ?? 0;
  const paperSizes: string[] = [];
  if (cfg.fontSize >= readingFields.fontSize.min) paperSizes.push(`--stn-reading-size: ${cfg.fontSize}px;`);
  if (menuSize >= readingFields.menuFontSize.min) paperSizes.push(`--stn-menu-size: ${menuSize}px;`);
  if (paperSizes.length) rules.push(`html[data-stn-template="paper"] { ${paperSizes.join(' ')} }`);
  const typoDecls: string[] = [];
  if (cfg.fontSize >= readingFields.fontSize.min) typoDecls.push(`font-size: ${cfg.fontSize}px !important;`);
  if (cfg.lineHeight >= readingFields.lineHeight.min) typoDecls.push(`line-height: ${cfg.lineHeight} !important;`);
  if (cfg.letterSpacing >= readingFields.letterSpacing.min) typoDecls.push(`letter-spacing: ${cfg.letterSpacing}px !important;`);
  if (typoDecls.length) {
    // A host may hide .mes_text and display its live copy instead. Expose
    // explicit values to themes which set their own font shorthand, too.
    const body = ':is(.mes_text, .TH-streaming, .TH-streaming > div)';
    const props = typoDecls.map(decl => '--stn-chat-' + decl);
    rules.push(`#chat { ${props.join(' ')} }`);
    rules.push(`#chat ${body}, #chat ${body} :is(p, li) { ${typoDecls.join(' ')} }`);
  }
  if (cfg.fontSize >= readingFields.fontSize.min) {
    const fold = '#chat .mes:not(.smallSysMes) details:is(.mes_reasoning_details, .custom-stn-think)';
    const content = `${fold} > :is(.mes_reasoning, .custom-stn-think-body)`;
    rules.push(`${fold} > summary :is(.stm-fold-text, .stm-fold-value, .mes_reasoning_header_title, .custom-stn-think-legacy), ${content}, ${content} > :is(p, li) { font-size: var(--stn-chat-font-size) !important; }`);
  }
  if (cfg.boldBody) {
    const text = '#chat .mes:not(.smallSysMes) .mes_block > :is(.mes_text, .TH-streaming, .TH-streaming > div)';
    rules.push('#chat { --stn-chat-font-weight: 700 !important; }');
    rules.push(`${text}, ${text} :is(p, li, q, em, span):not([class], [style*="font-weight"], pre *, code *, kbd *, samp *, details *, button *, table *, svg *, .stm-illust-mount *) { font-weight: 700 !important; }`);
    rules.push(`${text} :where(pre, code, kbd, samp, details, table, .stm-illust-mount) { font-weight: 400; }`);
  }
  if (cfg.paraGap >= 0) {
    const paragraphs = '#chat :is(.mes_text, .TH-streaming, .TH-streaming > div) p';
    rules.push(`${paragraphs} + p { margin-top: ${cfg.paraGap}em !important; }`);
    rules.push(`${paragraphs} { margin-bottom: ${cfg.paraGap}em !important; }`);
  }
  const align = cfg.justifyText ? 'justify' : cfg.bodyAlign;
  const centeredOrRight = align === 'center' || align === 'right';
  if (cfg.firstLineIndent && !centeredOrRight) {
    rules.push(
      `#chat .mes:not(.smallSysMes) .mes_text p:not(:is(blockquote p, details p, li p, td p, th p, .stm-illust-mount p)) { text-indent: 2em !important; }`,
      `#chat .mes:not(.smallSysMes) .mes_text .stm-br-indent { display: inline-block !important; width: 2em !important; height: 0 !important; line-height: 0 !important; user-select: none !important; -webkit-user-select: none !important; pointer-events: none !important; }`,
    );
  }
  if (align === 'justify' || align === 'left' || align === 'center' || align === 'right') {
    const plain = ':not([align],[style*="text-align"])';
    // A two-character indent would push the first line off the chosen axis.
    if (centeredOrRight) layout.push(`${reading} .stm-br-indent { display:none !important; }`);
    layout.push(`${reading}${plain}, ${reading}.TH-streaming > div${plain},
      ${reading} p${plain}:not(:is(blockquote p, details p, td p, th p, li p, .stm-illust-mount p, [align] p, [style*="text-align"] p)) {
        text-align: ${align} !important;${align === 'justify' ? ' text-justify: inter-ideograph;' : centeredOrRight ? ' text-indent: 0 !important;' : ''}
      }`);
  }
  if (layout.length) rules.push(`@layer stnReading { ${layout.join('\n')} }`);
  if (cfg.uprightItalics) {
    rules.push(
      `#chat .mes:not(.smallSysMes) .mes_text :is(em, i):not(q *):not([class*="fa-"]):not(.fa):not(.fas):not(.far):not(.fab) { font-style: normal !important; }`,
    );
  }
  // Keep streamed and completed prose in sync, including paper packages with !important ink.
  const prose = '#chat .mes:not(.smallSysMes) :is(.mes_text,.TH-streaming,.TH-streaming > div)';
  const plain = ':not([style*="color"],pre *,code *,details *,button *,svg *,table *,.stm-illust-mount *)';
  // Expose only validated reading inks. Paper themes can tint the chat
  // without sampling computed paragraph styles or touching user content.
  for (const [name, ink] of [['body',cfg.customBodyColor],['quote',cfg.customQuoteColor]] as const) {
    if (ink && /^#[0-9a-f]{6}$/i.test(ink))
      rules.push(`html[data-stn-template="paper"] { --stn-reading-${name}: ${ink}; }`);
  }
  const colors: string[] = [];
  for (const [selector, color] of [
    [prose + plain + ', ' + prose + ' > :is(p,ul,ol)' + plain, cfg.customBodyColor],
    [prose + ' q' + plain, cfg.customQuoteColor],
    [prose + ' :is(em,i):not(q *,[class*="fa-"],.fa,.fas,.far,.fab)' + plain, cfg.customEmColor],
  ] as const) {
    if (color && /^#[0-9a-f]{6}$/i.test(color)) {
      colors.push(selector + ' { color: ' + color + ' !important; -webkit-text-fill-color: currentColor !important; }');
    }
  }
  if (colors.length) rules.push('@layer stnReading { ' + colors.join('\n') + ' }');
  const qDeco = buildTextDecoDecl(cfg.quoteDeco);
  if (qDeco) {
    rules.push(`#chat .mes:not(.smallSysMes) .mes_text q:not([style*="background"]) { ${qDeco} }`);
  }
  const eDeco = buildTextDecoDecl(cfg.emDeco);
  if (eDeco) {
    rules.push(`#chat .mes:not(.smallSysMes) .mes_text :is(em, i):not(q *):not([class*="fa-"]):not(.fa):not(.fas):not(.far):not(.fab):not([style*="background"]) { ${eDeco} }`);
  }
  return rules.join('\n');
}

export function buildBigAvatarCss(rawCfg: BigAvatarConfig, compact = false, portrait?: string): string {
  const cfg = normalizeBigAvatarConfig(rawCfg);
  const design = cfg.mode;
  if (compact) { cfg.mode='top-left'; cfg.size=44; cfg.cardFrame=false; cfg.watermarkOpacity=0; }
  if (cfg.mode === 'off') return '';

  /* 仅排除真正的系统小字条（.smallSysMes）或带明确系统类型（narrator/comment 等）的节点；
     酒馆 /hide 隐藏的历史剧情与 User 楼层（is_system="true" type=""）照常享有大头排版与悬浮菜单 */
  const S = ':not(.smallSysMes):not([type]:not([type=""]))';
  const scope = isSeries(cfg.mode) ? '' : compact ? '[data-stm-small-avatar]' : ':not([data-stm-small-avatar])';
  const M = `html body #chat .mes${scope}${S}:not([hidden]):not([style*="display: none"]):not([style*="display:none"])`;
  if (isSeries(cfg.mode)) {
    const card = `${M}:has(> .stm-portrait)`;
    return `
      ${card} { display:flex!important;flex-direction:column!important;align-items:stretch!important;position:relative;flex-shrink:0!important;
        background:var(--page-paper,var(--stm-portrait-paper,var(--stnd-bg2,var(--SmartThemeBlurTintColor))))!important;
        border-radius:14px!important;padding:0 0 12px!important;margin-bottom:14px!important; }
      ${card} > .mesAvatarWrapper, ${card} .ch_name .name_text, ${card} .ch_name :is(.timestamp,.mesIDDisplay,.tokenCounterDisplay) {display:none!important}
      ${card} > .mes_block {width:100%!important;min-width:0!important;padding:0 5%!important;box-sizing:border-box}
      ${card} .ch_name {min-height:0!important;margin:0!important;display:flex;justify-content:space-between}
      ${card} .ch_name .mes_buttons {margin-inline-start:auto}
      ${card} .stn-mes-usage[data-extra=""] {display:none!important}
      ${card} .stn-mes-usage[data-extra] {font-size:0!important;margin:0!important}
      ${card} .stn-mes-usage[data-extra]:not([data-extra=""])::after {content:attr(data-extra);font-size:11.5px}
      /* Keep the expanded actions in normal flow, including the last floor's relocated controls.
         Never leave a composited blur surface behind when a mobile browser scrolls the chat. */
      ${card} :is(.mes_buttons,.extraMesButtons,.stn-mes-actions,.ch_name) {
        backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important;
        overflow:visible!important;transition:none!important;transform:none!important;
      }
      ${card} .extraMesButtons {
        position:static!important;inset:auto!important;float:none!important;flex-wrap:wrap!important;
        width:auto!important;max-width:100%!important;min-width:0!important;height:auto!important;
        background:none!important;box-shadow:none!important;border:0!important;touch-action:pan-y!important;
      }
      ${card} .extraMesButtons::before, ${card} .extraMesButtons::after {content:none!important}
      ${card} .extraMesButtons > div {filter:none!important}
      ${card} .mes_buttons:has(.extraMesButtons.visible) {opacity:1!important;flex-wrap:wrap!important;min-width:0}
      ${card} .extraMesButtons.visible {flex:1 1 100%!important;order:99!important}
      ${card} .ch_name:has(.extraMesButtons.visible) {flex-wrap:wrap!important}
      ${card} .stn-mes-actions:has(.extraMesButtons.visible) {flex-wrap:wrap!important}
      ${card} > .stm-portrait {border:0!important;box-shadow:none!important;display:block;width:100%;min-width:0;touch-action:pan-y;cursor:pointer;user-select:none}
      ${card} > .stm-portrait[data-size="small"] {max-width:480px;margin-inline:auto}
    `;
  }
  const glowDecl = cfg.frameGlow
    ? 'border: 2px solid color-mix(in srgb, var(--stnd-accent, var(--SmartThemeQuoteColor, #7aa2f7)) 42%, rgba(255, 255, 255, 0.55)) !important; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22), 0 0 0 3px color-mix(in srgb, var(--stnd-accent, var(--SmartThemeQuoteColor, #7aa2f7)) 12%, transparent) !important;'
    : 'border: 1px solid var(--stnd-hairline, var(--SmartThemeBorderColor, rgba(128, 128, 140, 0.22))) !important; box-shadow: none !important;';

  const rules: string[] = [
    /* 保障大头立绘/宽幅画卷区的纵向触控滑动丝滑直通 #chat，不被巨幅 img 拖拽/长按手势拦截 */
    'html body #chat { touch-action: pan-y; -webkit-overflow-scrolling: touch; }',
    /* 关键：#chat 是纵向 flex 容器，必须锁死 flex-shrink: 0 防止消息高度被压缩成细横条 */
    `${M} { flex: 0 0 auto !important; position: relative !important; }`,
    `${M} .mesAvatarWrapper, ${M} .mesAvatarWrapper .avatar, ${M} .mesAvatarWrapper .avatar img { touch-action: pan-y !important; -webkit-user-drag: none !important; user-select: none !important; -webkit-touch-callout: none !important; }`,
    /* 高清原图铺满防拉伸 + 竖版立绘脸部精准对焦防切头 */
    `${M} .mesAvatarWrapper .avatar img { width: 100% !important; height: 100% !important; max-width: none !important; max-height: none !important; object-fit: cover !important; object-position: 50% ${cfg.focusY}% !important; display: block !important; border: none !important; box-shadow: none !important; }`,
    /* 去除酒馆原生最后一条消息头像下方预留的空白高垫层 */
    `${M}.last_mes .mesAvatarWrapper { padding-bottom: 0 !important; }`,
    /* 楼层号、时间、计时、Token 统一归拢在名字下方一行 */
    `${M} .ch_name .alignItemsBaseline { display: flex !important; flex-wrap: wrap !important; align-items: baseline !important; gap: 2px 8px !important; min-width: 0 !important; }`,
    `${M} .stn-mes-meta { flex: 1 1 100% !important; display: flex !important; flex-wrap: wrap !important; align-items: baseline !important; gap: 0 8px !important; min-width: 0 !important; margin-top: 2px !important; }`,
    `${M} .stn-mes-meta > * { margin: 0 !important; padding: 0 !important; font-size: 11.5px !important; line-height: 1.35 !important; font-weight: 400 !important; white-space: nowrap !important; opacity: 0.72; }`,
    `${M} .stn-mes-meta > :empty { display: none !important; }`,
    `${M} .mesAvatarWrapper > :is(.mesIDDisplay, .mes_timer, .tokenCounterDisplay, .stn-mes-usage) { display: none !important; }`,
  ];

  /* 侧边立绘直接融入酒馆原生楼层底框，彻底抛弃嵌套卡片外框（避免「楼层框里又套一层卡片框」） */
  const useCardSurface = cfg.mode === 'banner' || (cfg.cardFrame && cfg.mode !== 'side-portrait');
  const cardR = cfg.mode === 'banner' ? cfg.bannerRadius : 16;

  if (useCardSurface && cfg.mode !== 'banner') {
    rules.push(
      `${M} { padding: 14px 16px 14px 16px !important; margin-bottom: 14px !important; border-radius: ${cardR}px !important; background-color: var(--stnd-bg1, var(--SmartThemeBlurTintColor, rgba(24, 26, 34, 0.72))) !important; background-image: linear-gradient(155deg, rgba(255, 255, 255, 0.055) 0%, rgba(255, 255, 255, 0) 48%) !important; border: 1px solid var(--stnd-hairline, var(--SmartThemeBorderColor, rgba(160, 175, 205, 0.16))) !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 6px 20px rgba(0, 0, 0, 0.14) !important; }`,
      `html.stn-look body #chat .mes[is_user="true"]${S}:not([hidden]):not([style*="display: none"]):not([style*="display:none"]) { background-color: color-mix(in srgb, var(--stnd-accent) 7%, var(--stnd-bg1)) !important; }`,
    );
  }

  /* 图层底部低透明度角色立绘暗纹（使用 --stm-mes-avatar 柔和径向羽化叠在右下底层，严格贴合卡片右下圆角不外溢） */
  if (cfg.watermarkOpacity > 0) {
    const wmAlpha = (cfg.watermarkOpacity / 100).toFixed(3);
    const wmBottomR = useCardSurface ? `0 0 ${cardR}px 0` : '0';
    rules.push(
      `${M} > .mesAvatarWrapper, ${M} > .mes_block { position: relative; z-index: 1; }`,
      `${M}::after { content: "" !important; position: absolute !important; right: 0 !important; bottom: 0 !important; width: min(56%, 248px) !important; height: 100% !important; max-height: 280px !important; border-radius: ${wmBottomR} !important; background-image: var(--stm-mes-avatar) !important; background-repeat: no-repeat !important; background-size: cover !important; background-position: 50% ${cfg.focusY}% !important; opacity: ${wmAlpha} !important; pointer-events: none !important; z-index: 0 !important; filter: saturate(0.92); -webkit-mask-image: radial-gradient(ellipse 88% 86% at 84% 86%, #000 10%, rgba(0, 0, 0, 0.46) 52%, transparent 92%) !important; mask-image: radial-gradient(ellipse 88% 86% at 84% 86%, #000 10%, rgba(0, 0, 0, 0.46) 52%, transparent 92%) !important; }`,
    );
  }

  /* 必须显式重置酒馆原生 .mes_buttons { overflow-x: hidden }（CSS 规范会将 overflow-y 计算为 auto，导致绝对定位的 .extraMesButtons 被困在 36×36 甚至 2×2 的迷你纵向滚动缝里） */
  const absHeaderBtnsBase = 'left: auto !important; bottom: auto !important; width: auto !important; max-width: none !important; min-width: 0 !important; height: auto !important; max-height: none !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; transform: none !important; display: inline-flex !important; flex-wrap: nowrap !important; align-items: center !important; justify-content: flex-end !important; overflow: visible !important; overflow-x: visible !important; overflow-y: visible !important; contain: none !important; clip-path: none !important; transition: opacity 0.15s ease !important; z-index: 12 !important;';
  rules.push(
    `${M}:has(.extraMesButtons.visible), ${M} > .mes_block:has(.extraMesButtons.visible), ${M} > .mes_block > .ch_name:has(.extraMesButtons.visible) { overflow: visible !important; z-index: 35 !important; }`,
    `${M} > .mes_block > .ch_name > .mes_buttons:has(> .extraMesButtons.visible) { overflow: visible !important; z-index: 35 !important; opacity: 1 !important; }`,
    `${M} > .mes_block > .ch_name > .mes_buttons > .extraMesButtons { position: absolute !important; top: calc(100% + 4px) !important; right: 0 !important; left: auto !important; bottom: auto !important; flex: 0 0 auto !important; order: 0 !important; width: max-content !important; min-width: 0 !important; max-width: min(calc(100vw - 32px), 328px) !important; height: auto !important; max-height: none !important; min-height: 0 !important; margin: 0 !important; transform: none !important; flex-direction: row !important; flex-wrap: wrap !important; align-items: center !important; justify-content: flex-end !important; gap: 4px !important; padding: 6px 8px !important; border-radius: 12px !important; overflow: visible !important; overflow-x: visible !important; overflow-y: visible !important; contain: none !important; clip-path: none !important; transition: opacity 0.15s ease !important; touch-action: manipulation !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; background-color: var(--SmartThemeFastUIBGColor, #1e2029) !important; background-image: linear-gradient(var(--stnd-bg1, rgba(30, 32, 41, 0.96)), var(--stnd-bg1, rgba(30, 32, 41, 0.96))) !important; border: 1px solid var(--stnd-line, rgba(160, 175, 205, 0.28)) !important; box-shadow: 0 10px 28px rgba(0, 0, 0, 0.32) !important; z-index: 36 !important; }`,
    `html.stn-look body #chat .mes${S}:not([hidden]):not([style*="display: none"]):not([style*="display:none"]) > .mes_block > .ch_name > .mes_buttons > .extraMesButtons { background: var(--stnd-bg2) !important; }`,
    `${M}:is(:not([bookmark_link]), [bookmark_link=""]) > .mes_block > .ch_name > .mes_buttons:not(:has(> :is(.stm-mes-illust-btn, .mes_button:not(.extraMesButtonsHint):not(.mes_bookmark)))) > .extraMesButtons { top: 0 !important; }`,
    `${M} > .mes_block > .ch_name > .mes_buttons > .extraMesButtons > div { box-sizing: border-box !important; width: 34px !important; height: 34px !important; min-width: 34px !important; padding: 0 !important; margin: 0 !important; border-radius: 8px !important; font-size: 15px !important; line-height: 34px !important; text-align: center !important; opacity: 0.86 !important; filter: none !important; }`,
    `${M} > .mes_block > .ch_name > .mes_buttons > .extraMesButtons > div:hover, ${M} > .mes_block > .ch_name > .mes_buttons > .extraMesButtons > div:active { opacity: 1 !important; background: rgba(128, 138, 160, 0.18) !important; }`,
  );

  if (cfg.mode === 'poster') {
    const stageW = Math.round(cfg.posterHeight * 0.78);
    const title = cfg.posterTitle.trim();
    const titleAlpha = (cfg.posterTitleOpacity / 100).toFixed(2);
    const strokeAlpha = Math.min(0.72, (cfg.posterTitleOpacity / 100) * 1.25).toFixed(2);
    const subAlpha = Math.min(0.75, (cfg.posterTitleOpacity / 100) * 1.05).toFixed(2);
    rules.push(
      `${M} { display: flex; flex-direction: column !important; align-items: stretch !important; padding-top: 20px !important; }`,
      `html body:not(.stn-compact) #chat .mes.last_mes${S}, html body:not(.stn-mes-layout) #chat .mes.last_mes${S} { padding-bottom: 30px !important; }`,
      `${M} > .mesAvatarWrapper, ${M} .ch_name > .mesAvatarWrapper { align-self: center !important; position: relative !important; display: block !important; width: ${stageW}px !important; max-width: 92% !important; height: ${cfg.posterHeight}px !important; padding: 0 !important; margin: 4px auto 14px auto !important; flex: 0 0 auto !important; overflow: visible !important; }`,
      `${M} .mesAvatarWrapper .avatar { width: 100% !important; height: 100% !important; margin: 0 !important; border-radius: 0 !important; border: none !important; box-shadow: none !important; overflow: hidden !important; -webkit-mask-image: linear-gradient(#000, #000), linear-gradient(#000, #000), linear-gradient(#000, #000) !important; -webkit-mask-repeat: no-repeat, no-repeat, no-repeat !important; -webkit-mask-size: 28.5% 62%, 37% 100%, 28.5% 58% !important; -webkit-mask-position: 0% 68%, 50% 0%, 100% 33% !important; mask-image: linear-gradient(#000, #000), linear-gradient(#000, #000), linear-gradient(#000, #000) !important; mask-repeat: no-repeat, no-repeat, no-repeat !important; mask-size: 28.5% 62%, 37% 100%, 28.5% 58% !important; mask-position: 0% 68%, 50% 0%, 100% 33% !important; }`,
      `${M} .mesAvatarWrapper .avatar img { border-radius: 0 !important; }`,
      ...(title
        ? [
            /* 下移至三联画幅中下部 74% 处避开立绘五官，并采用半透明微描边玻璃质感 */
            `${M} .mesAvatarWrapper::before { content: "${escapeCssString(cfg.labels.subtitle)}" !important; position: absolute !important; left: 50% !important; top: 65% !important; transform: translateX(-50%) !important; font-size: 9px !important; font-weight: 600 !important; letter-spacing: 0.18em !important; color: rgba(255, 255, 255, ${subAlpha}) !important; text-shadow: 0 2px 10px rgba(0, 0, 0, 0.45) !important; pointer-events: none !important; white-space: nowrap !important; z-index: 3 !important; }`,
            `${M} .mesAvatarWrapper::after { content: "${escapeCssString(title)}" !important; position: absolute !important; left: 50% !important; top: 74% !important; transform: translate(-50%, -50%) !important; font-family: Georgia, "Times New Roman", "Songti SC", serif !important; font-weight: 800 !important; font-size: clamp(30px, 8vw, 46px) !important; line-height: 1 !important; letter-spacing: -0.02em !important; color: rgba(255, 255, 255, ${titleAlpha}) !important; -webkit-text-stroke: 0.8px rgba(255, 255, 255, ${strokeAlpha}); text-shadow: 0 4px 18px rgba(0, 0, 0, 0.28) !important; pointer-events: none !important; white-space: nowrap !important; z-index: 3 !important; }`,
          ]
        : []),
      `${M} > .mes_block { width: 100% !important; padding-left: 0 !important; min-width: 0 !important; }`,
      `${M} > .mes_block > .ch_name { display: flex !important; justify-content: center !important; align-items: center !important; text-align: center !important; margin-bottom: 12px !important; min-height: 0 !important; }`,
      `${M} > .mes_block > .ch_name > .flex-container { flex: 0 1 auto !important; justify-content: center !important; }`,
      `${M} > .mes_block > .ch_name .alignItemsBaseline, ${M} > .mes_block > .ch_name .stn-mes-meta { justify-content: center !important; }`,
      `${M} > .mes_block > .ch_name .name_text { font-size: 16px !important; font-weight: 700 !important; letter-spacing: 0.03em; }`,
      `${M} > .mes_block > .ch_name > .mes_buttons { position: absolute !important; top: 10px !important; right: 10px !important; ${absHeaderBtnsBase} }`,
    );
  } else if (cfg.mode === 'polaroid') {
    /* 图三同款「拍立得手账便签贴」：
       左侧微倾 3.4° 白边拍立得相纸（顶部附半透明胶带贴饰）+ 右侧叠压手账便签卡（含英文花体眉题、角色名与括号统计项），正文 clear:both 在拼贴下方 100% 满宽铺开 */
    const pw = Math.max(92, Math.round(cfg.size * 1.18));
    const ph = Math.round(pw * 1.32);
    const noteOverlap = Math.max(68, pw - 14);
    const decoTitle = cfg.labels.note;
    rules.push(
      `${M} { display: flow-root !important; padding-top: 18px !important; }`,
      `html body:not(.stn-compact) #chat .mes.last_mes${S}, html body:not(.stn-mes-layout) #chat .mes.last_mes${S} { padding-bottom: 30px !important; }`,
      `${M} > .mesAvatarWrapper, ${M} .ch_name > .mesAvatarWrapper { float: left !important; position: relative !important; z-index: 3 !important; display: block !important; width: ${pw}px !important; height: ${ph}px !important; padding: 6px 6px 20px 6px !important; margin: 2px 0 14px 4px !important; box-sizing: border-box !important; background: #f7f4ee !important; border-radius: 3px !important; box-shadow: 0 10px 26px rgba(0, 0, 0, 0.34), 0 1px 3px rgba(0, 0, 0, 0.18) !important; transform: rotate(-3.4deg) !important; overflow: visible !important; }`,
      `${M} > .mesAvatarWrapper::before { content: "" !important; position: absolute !important; top: -7px !important; left: 26% !important; width: 44% !important; height: 14px !important; background: rgba(235, 228, 212, 0.58) !important; border: 1px solid rgba(255, 255, 255, 0.35) !important; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12) !important; transform: rotate(2.5deg) !important; pointer-events: none !important; z-index: 4 !important; }`,
      `${M}:has(.stn-edit-bar) > .mesAvatarWrapper { float: none !important; transform: none !important; margin: 0 0 10px 0 !important; }`,
      `${M} .mesAvatarWrapper .avatar { width: 100% !important; height: 100% !important; margin: 0 !important; border-radius: 1.5px !important; overflow: hidden !important; border: 1px solid rgba(0, 0, 0, 0.08) !important; box-shadow: none !important; }`,
      `${M} .mesAvatarWrapper .avatar img { border-radius: 1.5px !important; }`,
      `${M} > .mes_block { display: block !important; width: auto !important; min-width: 0 !important; padding-left: 0 !important; overflow: visible !important; }`,
      `${M} > .mes_block > .ch_name { position: relative !important; z-index: 6 !important; display: flex !important; flex-direction: column !important; justify-content: center !important; align-items: flex-start !important; min-height: ${Math.max(84, ph - 16)}px !important; margin: 8px 0 14px ${noteOverlap}px !important; padding: 14px 16px 12px 26px !important; box-sizing: border-box !important; border-radius: 4px 10px 10px 4px !important; background: color-mix(in srgb, var(--stnd-bg2, var(--SmartThemeBlurTintColor, #252834)) 88%, rgba(255, 252, 245, 0.14)) !important; border: 1px solid var(--stnd-hairline, rgba(180, 185, 200, 0.2)) !important; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.16) !important; }`,
      `${M} > .mes_block > .ch_name::before { content: "${escapeCssString(decoTitle)}" !important; display: block !important; font-family: Georgia, "Times New Roman", cursive, serif !important; font-style: italic !important; font-weight: 700 !important; font-size: clamp(16px, 3.8vw, 22px) !important; letter-spacing: 0.04em !important; opacity: 0.46 !important; margin-bottom: 4px !important; line-height: 1.1 !important; pointer-events: none !important; }`,
      `${M} > .mes_block > .ch_name .name_text { font-family: "Songti SC", "Noto Serif SC", Georgia, serif !important; font-size: 16.5px !important; font-weight: 700 !important; letter-spacing: 0.06em !important; }`,
      `${M} > .mes_block > .ch_name .stn-mes-meta { margin-top: 6px !important; gap: 4px 10px !important; }`,
      `${M} > .mes_block > .ch_name .stn-mes-meta > :not(:empty)::before { content: "「"; opacity: 0.65; }`,
      `${M} > .mes_block > .ch_name .stn-mes-meta > :not(:empty)::after { content: "」"; opacity: 0.65; }`,
      `${M} > .mes_block > .ch_name > .mes_buttons { position: absolute !important; top: 8px !important; right: 8px !important; ${absHeaderBtnsBase} }`,
      `${M} > .mes_block > .mes_text, ${M} > .mes_block > .mes_reasoning_details { clear: both !important; padding-top: 4px !important; }`,
      `${M} .stn-mes-actions { clear: both !important; padding-top: 4px; }`,
      `@media (max-width: 640px) { ${M} > .mesAvatarWrapper, ${M} .ch_name > .mesAvatarWrapper { width: min(${pw}px, 36vw) !important; height: calc(min(${pw}px, 36vw) * 1.32) !important; padding: 5px 5px 16px 5px !important; } ${M} > .mes_block > .ch_name { margin-left: calc(min(${pw}px, 36vw) - 12px) !important; min-height: calc(min(${pw}px, 36vw) * 1.2) !important; padding: 10px 10px 10px 20px !important; } }`,
    );
  } else if (cfg.mode === 'top-center') {
    rules.push(
      `${M} { display: flex; flex-direction: column !important; align-items: stretch !important; padding-top: 18px !important; }`,
      `html body:not(.stn-compact) #chat .mes.last_mes${S}, html body:not(.stn-mes-layout) #chat .mes.last_mes${S} { padding-bottom: 30px !important; }`,
      `${M} > .mesAvatarWrapper, ${M} .ch_name > .mesAvatarWrapper { align-self: center !important; display: flex !important; justify-content: center !important; align-items: center !important; padding: 0 !important; margin: 0 0 10px 0 !important; width: auto !important; flex: 0 0 auto !important; }`,
      `${M} .mesAvatarWrapper .avatar { width: ${cfg.size}px !important; height: ${cfg.size}px !important; flex: 0 0 auto !important; margin: 0 !important; border-radius: ${cfg.radius}% !important; overflow: hidden !important; ${glowDecl} }`,
      `${M} .mesAvatarWrapper .avatar img { border-radius: ${cfg.radius}% !important; }`,
      `${M} > .mes_block { width: 100% !important; padding-left: 0 !important; min-width: 0 !important; }`,
      `${M} > .mes_block > .ch_name { display: flex !important; justify-content: center !important; align-items: center !important; text-align: center !important; margin-bottom: 10px !important; min-height: 0 !important; }`,
      `${M} > .mes_block > .ch_name > .flex-container { flex: 0 1 auto !important; justify-content: center !important; }`,
      `${M} > .mes_block > .ch_name .alignItemsBaseline, ${M} > .mes_block > .ch_name .stn-mes-meta { justify-content: center !important; }`,
      `${M} > .mes_block > .ch_name .name_text { font-size: 15.5px !important; font-weight: 700 !important; }`,
      `${M} > .mes_block > .ch_name > .mes_buttons { position: absolute !important; top: 10px !important; right: 10px !important; ${absHeaderBtnsBase} }`,
    );
  } else if (cfg.mode === 'top-left') {
    rules.push(
      `${M} { display: flex; flex-direction: column !important; align-items: stretch !important; }`,
      `html body:not(.stn-compact) #chat .mes.last_mes${S}, html body:not(.stn-mes-layout) #chat .mes.last_mes${S} { padding-bottom: 30px !important; }`,
      `${M} > .mes_block { width: 100% !important; padding-left: 0 !important; min-width: 0 !important; overflow: visible !important; }`,
      `${M} .ch_name { position: relative !important; z-index: 10 !important; display: flex !important; align-items: center !important; flex-wrap: nowrap !important; gap: 8px 14px !important; margin-bottom: 10px !important; min-height: ${cfg.size}px !important; }`,
      `${M} > .mes_block > .ch_name > .mes_buttons { position: relative !important; top: auto !important; right: auto !important; ${absHeaderBtnsBase} margin-left: auto !important; flex-shrink: 0 !important; }`,
      `${M} .mesAvatarWrapper { display: flex !important; padding: 0 !important; margin: 0 !important; flex: 0 0 auto !important; width: auto !important; }`,
      `${M} .mesAvatarWrapper .avatar { width: ${cfg.size}px !important; height: ${cfg.size}px !important; flex: 0 0 auto !important; margin: 0 !important; border-radius: ${cfg.radius}% !important; overflow: hidden !important; ${glowDecl} }`,
      `${M} .mesAvatarWrapper .avatar img { border-radius: ${cfg.radius}% !important; }`,
      `${M} .ch_name .name_text { font-size: 15.5px !important; font-weight: 700 !important; }`,
    );
  } else if (cfg.mode === 'banner') {
    /* 图二同款「全画幅/宽幅大卡头」：支持拉高至 620px 竖幅大画幅，底部奶油长缓渐隐 + 居中衬线署名 + 疏朗字距时间线 + 月相分割饰线 */
    const overlap = Math.min(54, Math.max(24, Math.round(cfg.bannerHeight * 0.16)));
    const topR = `${cfg.bannerRadius}px ${cfg.bannerRadius}px 0 0`;
    rules.push(
      `${M} { display: flex; flex-direction: column !important; align-items: stretch !important; padding: 0 16px 14px 16px !important; margin-bottom: 14px !important; border-radius: ${cfg.bannerRadius}px !important; overflow: visible !important; background-color: var(--stnd-bg1, var(--SmartThemeBlurTintColor, rgba(24, 25, 32, 0.72))); border: 1px solid var(--stnd-hairline, var(--SmartThemeBorderColor, rgba(128, 128, 140, 0.16))) !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 8px 24px rgba(0, 0, 0, 0.16); }`,
      `html.stn-look body #chat .mes[is_user="true"]${S}:not([hidden]):not([style*="display: none"]):not([style*="display:none"]) { background-color: color-mix(in srgb, var(--stnd-accent) 7%, var(--stnd-bg1)) !important; }`,
      `html body:not(.stn-compact) #chat .mes.last_mes${S}, html body:not(.stn-mes-layout) #chat .mes.last_mes${S} { padding-bottom: 32px !important; }`,
      `${M} > .mesAvatarWrapper, ${M} .ch_name > .mesAvatarWrapper { display: block !important; width: calc(100% + 32px) !important; height: ${cfg.bannerHeight}px !important; margin: 0 -16px !important; padding: 0 !important; flex: 0 0 auto !important; position: relative !important; border-radius: ${topR} !important; overflow: hidden !important; }`,
      `${M} .mesAvatarWrapper .avatar { width: 100% !important; height: 100% !important; margin: 0 !important; border-radius: ${topR} !important; border: none !important; box-shadow: none !important; -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 50%, rgba(0, 0, 0, 0.84) 64%, rgba(0, 0, 0, 0.54) 77%, rgba(0, 0, 0, 0.22) 89%, transparent 100%) !important; mask-image: linear-gradient(to bottom, #000 0%, #000 50%, rgba(0, 0, 0, 0.84) 64%, rgba(0, 0, 0, 0.54) 77%, rgba(0, 0, 0, 0.22) 89%, transparent 100%) !important; }`,
      `${M} .mesAvatarWrapper .avatar img { border-radius: ${topR} !important; }`,
      `${M} > .mes_block { width: 100% !important; padding-left: 0 !important; min-width: 0 !important; margin-top: -${overlap}px !important; position: relative !important; z-index: 2 !important; overflow: visible !important; }`,
      `${M} > .mes_block > .ch_name { position: relative !important; z-index: 10 !important; display: flex !important; flex-direction: column !important; justify-content: center !important; align-items: center !important; text-align: center !important; margin-bottom: 12px !important; padding-bottom: 2px !important; }`,
      `${M} > .mes_block > .ch_name > .flex-container { flex: 0 1 auto !important; justify-content: center !important; }`,
      `${M} > .mes_block > .ch_name .alignItemsBaseline, ${M} > .mes_block > .ch_name .stn-mes-meta { justify-content: center !important; }`,
      `${M} > .mes_block > .ch_name .name_text { font-family: "Songti SC", "Noto Serif SC", Georgia, serif !important; font-size: 18px !important; font-weight: 600 !important; letter-spacing: 0.12em !important; text-shadow: 0 1px 10px rgba(0, 0, 0, 0.2); }`,
      `${M} > .mes_block > .ch_name .stn-mes-meta { letter-spacing: 0.1em !important; margin-top: 4px !important; }`,
      `${M} > .mes_block > .ch_name::after { content: "${escapeCssString(cfg.labels.ornament)}" !important; display: block !important; width: 100% !important; text-align: center !important; font-size: 10px !important; letter-spacing: 0.22em !important; opacity: 0.42 !important; margin-top: 5px !important; pointer-events: none !important; }`,
      `${M} > .mes_block > .ch_name > .mes_buttons { position: absolute !important; right: 0 !important; top: 0 !important; ${absHeaderBtnsBase} }`,
      `@media (max-width: 700px) { ${M} { padding: 0 12px 10px 12px !important; } ${M} > .mesAvatarWrapper, ${M} .ch_name > .mesAvatarWrapper { width: calc(100% + 24px) !important; margin: 0 -12px !important; } }`,
    );
  } else if (cfg.mode === 'side-portrait') {
    /* 单栏贴边无框「侧边渐隐立绘」：
       1. 采用 display: flow-root + float: left 单栏环绕（不再拆成左右两栏，长文过立绘后自动 100% 铺满本楼层宽度）；
       2. 隐藏酒馆 .mes 首子元素 .for_checkbox 空占位块，立绘零缝隙严丝合缝贴紧本楼层左上边角并继承左上圆角；
       3. 彻底抛弃额外嵌套卡片框与头像框，五官区高清通透，右沿与下沿多阶丝滑渐隐消失进本楼层底色。 */
    const w = Math.max(88, Math.round(cfg.size * 1.24));
    const h = Math.round(w * 1.5);
    const maskRight = 'linear-gradient(to right, #000 0%, #000 54%, rgba(0, 0, 0, 0.82) 68%, rgba(0, 0, 0, 0.46) 81%, rgba(0, 0, 0, 0.16) 91%, transparent 100%)';
    const maskDown = 'linear-gradient(to bottom, #000 0%, #000 48%, rgba(0, 0, 0, 0.82) 63%, rgba(0, 0, 0, 0.46) 77%, rgba(0, 0, 0, 0.16) 90%, transparent 100%)';
    rules.push(
      `${M} { display: flow-root !important; padding: 12px 14px 12px 14px !important; }`,
      `html body:not(.stn-compact) #chat .mes.last_mes${S}, html body:not(.stn-mes-layout) #chat .mes.last_mes${S} { padding-bottom: 28px !important; }`,
      `${M} > .for_checkbox { display: none !important; }`,
      `${M} > input.del_checkbox[style*="grid"], ${M} > input.del_checkbox[style*="block"] { float: left !important; margin: 2px 10px 4px 0 !important; position: relative !important; z-index: 5 !important; }`,
      `${M} > .mesAvatarWrapper, ${M} .ch_name > .mesAvatarWrapper { float: left !important; position: relative !important; display: block !important; width: ${w}px !important; height: ${h}px !important; padding: 0 !important; margin: -12px 14px 4px -14px !important; border: none !important; box-shadow: none !important; background: transparent !important; border-radius: 0 !important; border-top-left-radius: inherit !important; overflow: hidden !important; z-index: 1 !important; }`,
      `${M}:has(.stn-edit-bar) > .mesAvatarWrapper { float: none !important; margin: 0 0 8px 0 !important; }`,
      `${M} .mesAvatarWrapper .avatar { width: 100% !important; height: 100% !important; margin: 0 !important; padding: 0 !important; border-radius: 0 !important; border-top-left-radius: inherit !important; border: none !important; box-shadow: none !important; background: transparent !important; overflow: hidden !important; -webkit-mask-image: ${maskRight}, ${maskDown} !important; -webkit-mask-composite: source-in !important; mask-image: ${maskRight}, ${maskDown} !important; mask-composite: intersect !important; }`,
      `${M} .mesAvatarWrapper .avatar img { border-radius: 0 !important; border-top-left-radius: inherit !important; }`,
      `${M} > .mes_block { display: block !important; width: auto !important; min-width: 0 !important; padding-left: 0 !important; overflow: visible !important; overflow-x: visible !important; overflow-y: visible !important; }`,
      `${M} > .mes_block > .ch_name { position: relative !important; z-index: 10 !important; align-items: center !important; flex-wrap: nowrap !important; margin-bottom: 6px !important; }`,
      `${M} > .mes_block > .ch_name > .mes_buttons { position: relative !important; top: auto !important; right: auto !important; ${absHeaderBtnsBase} margin-left: auto !important; flex-shrink: 0 !important; }`,
      `${M} > .mes_block > .ch_name .name_text { font-size: 15.5px !important; font-weight: 700 !important; }`,
      `${M} > .mes_block > .mes_text { display: block !important; overflow: visible !important; }`,
      `${M} .stn-mes-actions { clear: both !important; padding-top: 4px; }`,
      `@media (max-width: 640px) { ${M} { padding: 10px 12px 10px 12px !important; } ${M} > .mesAvatarWrapper, ${M} .ch_name > .mesAvatarWrapper { width: min(${w}px, 34vw) !important; height: calc(min(${w}px, 34vw) * 1.48) !important; margin: -10px 12px 4px -12px !important; } }`,
    );
  }

  if (cfg.showDate) rules.push(`${M}:not(body.no-timestamps *) .stn-mes-meta[data-stm-day]::before {content:attr(data-stm-day);font:11px Georgia;opacity:.75}`);
  if (!compact) rules.push(buildBigAvatarCss(cfg, true, portrait));
  else {
    const H=`${M} > .mes_block > .ch_name`, W=`${H} > .mesAvatarWrapper`, A=`${W} > .avatar`;
    if (portrait) return rules.join('\n');
    const accent='var(--stnd-accent,var(--SmartThemeQuoteColor,#7892ad))';
    const [w,h]=design==='banner'?[78,48]:design==='poster'?[68,56]:design==='side-portrait'?[54,64]:design==='polaroid'?[42,44]:design==='top-center'?[40,40]:[44,44];
    rules.push(`${H}{gap:6px 10px!important;padding-block:7px!important}
      ${H} .alignItemsBaseline{min-width:0;flex:1}
      ${W}{position:relative!important;align-items:center!important;justify-content:center!important}
      ${A}{width:${w}px!important;height:${h}px!important;box-sizing:border-box!important}
      ${A},${A} img{border-radius:${design.startsWith('top-')?cfg.radius:0}%!important}
      ${H} .name_text{font-family:"Songti SC",SimSun,serif!important;letter-spacing:.06em}
      ${H} .stn-mes-meta{font-variant-numeric:tabular-nums}`);
    if (!design.startsWith('top-')) rules.push(`${A}{border:0!important;box-shadow:none!important}`);
    if(design==='top-center') rules.push(`${H}{flex-direction:column!important;text-align:center}
      ${H} :is(.alignItemsBaseline,.stn-mes-meta){justify-content:center!important}
      ${H} > .mes_buttons{position:absolute!important;right:0!important;top:5px!important}
      ${W}::before,${W}::after{content:"";width:30px;height:1px;margin-inline:10px;background:linear-gradient(90deg,transparent,${accent});opacity:.6}
      ${W}::after{transform:scaleX(-1)}`);
    if(design==='side-portrait') rules.push(`${A}{mask:linear-gradient(90deg,#000 60%,transparent),linear-gradient(#000 65%,transparent);mask-composite:intersect}${H}{column-gap:4px!important}`);
    if (design === 'top-left' || design === 'poster') {
      const poster = design === 'poster';
      const ink = 'var(--stnd-text1,var(--SmartThemeBodyColor,inherit))';
      rules.push(`
        ${H}{box-sizing:border-box!important;min-height:${poster?100:86}px!important;gap:6px 14px!important;
          padding:${poster?'0 10px 0 0':'9px 10px 9px 0'}!important;color:${ink};background:transparent!important}
        ${H} .name_text{font:600 19px/1.28 "Noto Serif SC",SimSun,serif!important;letter-spacing:.1em;overflow-wrap:anywhere}
        ${H} .stn-mes-meta{margin-top:5px!important;line-height:1.55;font:11px/1.55 Georgia,serif;opacity:.83}
        ${H} > .flex-container{min-width:0!important;flex:1 1 auto}
        ${H} > .mes_buttons{align-self:flex-start!important;margin-top:8px!important}
        ${A},${A} img{border:0!important;outline:0!important;box-shadow:none!important}
      `);
      if(poster) rules.push(`
        ${W}{width:36%!important;max-width:146px!important}
        ${A}{width:100%!important;height:100px!important;
          mask:linear-gradient(black 0 0) left 35%/21% 70%,linear-gradient(black 0 0) center/53% 100%,linear-gradient(black 0 0) right 65%/21% 68%;mask-repeat:no-repeat}
        ${H} .alignItemsBaseline::before{content:"${escapeCssString(cfg.posterTitle)}";display:block;flex:1 1 100%;font:italic 16px/1.3 Georgia,serif;color:${accent};overflow-wrap:anywhere}
      `);
      else rules.push(`
        ${A},${A} img{width:60px!important;height:66px!important;border-radius:${cfg.radius}%!important}
        ${A}{mask-image:linear-gradient(170deg,black 68%,#000d 86%,#0006)}
        ${H} .name_text::after{content:"";display:block;width:38px;height:1px;margin-top:6px;background:linear-gradient(90deg,${accent},transparent);opacity:.58}
      `);
    }
    if(design==='banner') rules.push(`
      ${H}{box-sizing:border-box!important;min-height:100px!important;isolation:isolate;padding:var(--stn-paper-banner-inset,13px) 12px var(--stn-paper-banner-inset,13px) 41%!important;
        border-radius:12px;background:#202939!important;color:#fff!important;--page-ink:#fff;--page-sub:#e3eaf7}
      ${W}{position:absolute!important;inset:0!important;z-index:-1;overflow:hidden!important;border-radius:inherit;
        background:#1a2438}
      ${W}::before{content:"";position:absolute;inset:-16px;background:var(--stm-mes-avatar) center ${cfg.focusY}%/cover no-repeat;filter:blur(15px);opacity:.86}
      ${W}::after{content:"";pointer-events:none;position:absolute;inset:0;background:linear-gradient(90deg,transparent 18%,#151f3311 28%,#131e34ac 46%,#141e33cc 100%)}
      ${A}{width:46%!important;height:100%!important;position:absolute!important;left:0;top:0;mask-image:linear-gradient(90deg,#000 60%,transparent)}
      ${H} .name_text{font:600 20px/1.4 "Songti SC",SimSun,serif!important;letter-spacing:.12em;color:#fff!important;text-shadow:0 1px 4px #0005}
      ${H} .stn-mes-meta{margin-top:6px!important;gap:2px 7px!important;color:#e3eaf7}
      ${H} :is(.stn-mes-meta > *, .stn-mes-usage,.mes_button){color:#fff!important;opacity:.88!important}
      ${H} > .flex-container{min-width:0!important}
      ${H} > .mes_buttons{align-self:flex-start!important}
    `);
    if(design==='polaroid') rules.push(`${W}{padding:3px 3px 9px!important;margin:3px!important;background:#fffaf2;transform:rotate(-4deg);box-shadow:0 2px 6px #271d122b}
      ${W}::before{content:"";position:absolute;z-index:1;top:-4px;width:21px;height:7px;transform:rotate(9deg);background:#e1cf9ebf}
      ${H} .stn-mes-meta{padding-bottom:4px}`);
  }
  return rules.join('\n');
}
