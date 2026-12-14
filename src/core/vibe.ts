/**
 * NovelAI Vibe Transfer（参考图氛围转移）纯协议层 + 智绘姬 (`st-chatu8`) 迁移解析器：
 *
 * 1. 完整对齐 NovelAI 官方前端与柏宝绘 / 智绘姬的 `.naiv4vibe` 及 `.naiv4vibebundle` 格式；
 * 2. 模型能力矩阵：
 *    - NAI V3 (`nai-diffusion-3`)：直接发送参考原图 `reference_image_multiple`（免 `/ai/encode-vibe` 编码）；
 *    - NAI V4 / V4.5 (`nai-diffusion-4*`)：经 `/ai/encode-vibe` 编码后按 `vibeModelKey` 缓存，生成时写入 `reference_image_multiple_cached`；
 *    - NAI V5 (`nai-diffusion-5*`)：官方目前暂未开放 Vibe 协议，保留勾选状态并在出图时静默跳过提示；
 * 3. 只读提取智绘姬 (`extension_settings['st-chatu8']`) 的：
 *    - `yushe` 画师串/提示词预设（`fixedPrompt` 前置、`fixedPrompt_end` 后置质量词、`negativePrompt` 负面词）；
 *    - `vibePresets` 与 `vibeGroups` 引用清单（保留分组名与各自强度）；
 *    - `novelai_profiles` / 顶层 NovelAI 连接与采样参数、`banana` (GPT/OpenAI/Grok 生图接口)、`comfyuiUrl` / `sdUrl`、`llm_profiles` 独立导演渠道。
 */

import type { IllustConfig, StylePreset, VibeItem } from '../st/st';
import {
  normalizeTailMessagesConfig,
  normalizeToolCallConfig,
  type DirectorTailMessagesConfig,
  type DirectorToolCallConfig,
} from './directorTransport';
export type { VibeItem } from '../st/st';

/** 官方 `.naiv4vibe` 内层固定参数哈希键 */
export const VIBE_ENCODING_KEY = 'b36a8472fe418d9f80d6bb1c54e3a6e62c62936aa7bf31dae2bcf7e929f6430f';
export const DEFAULT_VIBE_STRENGTH = 0.6;
export const CHATU8_SETTINGS_KEY = 'st-chatu8';

export interface NaiVibeEncodingEntry {
  encoding: string;
  infoExtracted: number;
  /** A missing imported value is defaulted for compatibility, not a known encoding setting. */
  extractionUnknown?: boolean;
}

export type NaiVibeEncodings = Record<string, NaiVibeEncodingEntry>;

export interface NaiVibeData {
  /** 原始参考图 base64（不含 data: 头；供 NAI V3 直发或切换 V4 子模型时免重传补编码） */
  image: string;
  /** 缩略图 Data URL（如 data:image/webp;base64,...） */
  thumbnail: string;
  /** 按 `vibeModelKey` 索引的当前默认预编码结果 */
  encodings: NaiVibeEncodings;
  /** 按 `${vibeModelKey}@${infoExtracted.toFixed(2)}` 缓存的多提取度编码池（不同画师串为同一 Vibe 绑定不同提取度时来回切换零重编） */
  encodingsByInfo?: NaiVibeEncodings;
}

/**
 * 严格解析 Vibe 强度（夹紧至 `[0, 1]`，空串/null/NaN 回退默认值 `0.6`，防止 `Number('') === 0` 导致挂上却零效果）。
 */
export function clampVibeStrength(raw: unknown, def = DEFAULT_VIBE_STRENGTH): number {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? Math.min(1, Math.max(0, Math.round(raw * 100) / 100)) : def;
  }
  if (typeof raw === 'string' && raw.trim() !== '') {
    const parsed = Number.parseFloat(raw.trim());
    return Number.isFinite(parsed) ? Math.min(1, Math.max(0, Math.round(parsed * 100) / 100)) : def;
  }
  return def;
}

export function clampInfoExtracted(raw: unknown, def = 1): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.min(1, Math.max(0.01, Math.round(raw * 100) / 100));
  }
  if (typeof raw === 'string' && raw.trim() !== '') {
    const parsed = Number.parseFloat(raw.trim());
    if (Number.isFinite(parsed)) return Math.min(1, Math.max(0.01, Math.round(parsed * 100) / 100));
  }
  return def;
}

/** 提取 Vibe 稳定排序时间戳（优先使用创建/导入时间 `createdAt`，兼容旧存档回退 `updatedAt`） */
export function vibeOrderStamp(vibe: Pick<VibeItem, 'createdAt' | 'updatedAt'>): string {
  const created = typeof vibe.createdAt === 'string' ? vibe.createdAt.trim() : '';
  if (created) return created;
  return typeof vibe.updatedAt === 'string' ? vibe.updatedAt.trim() : '';
}

/**
 * 按固定创建/导入顺序排列 Vibe 列表（新导入排前，同时间戳按 ID 稳定决胜）。
 * 修改强度、提取度、名称、分组或补编码只刷新 `updatedAt` 用于跨页同步，不改变卡片排列位置。
 */
export function sortVibeItems<T extends Pick<VibeItem, 'id' | 'createdAt' | 'updatedAt'>>(items: Iterable<T>): T[] {
  return Array.from(items).sort(
    (a, b) => vibeOrderStamp(b).localeCompare(vibeOrderStamp(a)) || String(a.id).localeCompare(String(b.id)),
  );
}

/** 映射 NovelAI 模型 ID 到 `.naiv4vibe` 的 `encodings` 分组键 */
export function vibeModelKey(model: string): string {
  const m = String(model || '').toLowerCase();
  if (m.includes('nai-diffusion-5-curated')) return 'v5curated';
  if (m.includes('nai-diffusion-5')) return 'v5full';
  if (m.includes('4-5-curated')) return 'v4-5curated';
  if (m.includes('4-5-full') || m.includes('4-5')) return 'v4-5full';
  if (m.includes('4-curated')) return 'v4curated';
  if (m.includes('4-full') || m.includes('diffusion-4')) return 'v4full';
  if (m.includes('diffusion-3') || m.includes('anime-v3')) return 'v3';
  return 'v4-5full';
}

export function isNaiV3Model(model: string): boolean {
  const m = String(model || '').toLowerCase();
  return m === 'nai-diffusion-3' || m.includes('diffusion-3');
}

/** 当前模型是否支持叠加 Vibe（NAI V3 与 V4/V4.5 全系支持；NAI V5 官方暂未开放） */
export function naiSupportsVibes(model: string): boolean {
  const m = String(model || '').toLowerCase();
  if (m.includes('nai-diffusion-5')) return false;
  return isNaiV3Model(m) || m.includes('nai-diffusion-4');
}

/** 判断某条 Vibe 元数据在当前模型下是否可直接生效、可由原图补编码，还是缺少对应模型编码 */
export function checkVibeCompatibility(
  vibe: Pick<VibeItem, 'modelKeys' | 'hasImage'>,
  model: string,
): 'ready' | 'can-encode' | 'unsupported-model' | 'missing-encoding' {
  if (!naiSupportsVibes(model)) return 'unsupported-model';
  if (isNaiV3Model(model)) return vibe.hasImage ? 'ready' : 'missing-encoding';
  const key = vibeModelKey(model);
  if (vibe.modelKeys.includes(key)) return 'ready';
  if (vibe.hasImage) return 'can-encode';
  return 'missing-encoding';
}

export function stripDataUrlPrefix(raw: string): string {
  const s = String(raw || '').trim();
  const comma = s.indexOf(',');
  return s.startsWith('data:') && comma !== -1 ? s.slice(comma + 1).trim() : s;
}

export function vibeFingerprint(encodings: NaiVibeEncodings, rawImage = ''): string {
  const keys = Object.keys(encodings).sort();
  if (keys.length > 0) {
    return keys
      .map((k) => `${k}:${String(encodings[k]?.encoding ?? '').slice(0, 64)}`)
      .join('|');
  }
  const cleanImg = stripDataUrlPrefix(rawImage);
  if (cleanImg) {
    return `img:${cleanImg.length}:${cleanImg.slice(0, 48)}:${cleanImg.slice(-48)}`;
  }
  return `empty:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`;
}

export interface EmbeddedVibeBoundStyle {
  id?: string;
  name: string;
  prefixTags: string;
  suffixTags?: string;
  negativeTags?: string;
}

export interface ParsedNaiv4vibe {
  name: string;
  image: string;
  thumbnail: string;
  encodings: NaiVibeEncodings;
  strength: number;
  infoExtracted: number;
  boundStyle?: EmbeddedVibeBoundStyle;
}

function parseEmbeddedVibeBoundStyle(raw: unknown): EmbeddedVibeBoundStyle | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as Record<string, unknown>;
  const name = typeof o.name === 'string' ? o.name.trim() : '';
  const prefixTags = typeof o.prefixTags === 'string' ? o.prefixTags.trim() : '';
  const suffixTags = typeof o.suffixTags === 'string' ? o.suffixTags.trim() : '';
  const negativeTags = typeof o.negativeTags === 'string' ? o.negativeTags.trim() : '';
  if (!name && !prefixTags && !suffixTags) return undefined;
  return {
    ...(typeof o.id === 'string' && o.id.trim() ? { id: o.id.trim() } : {}),
    name: name || '绑定画风',
    prefixTags,
    ...(suffixTags ? { suffixTags } : {}),
    ...(negativeTags ? { negativeTags } : {}),
  };
}

function parseSingleVibeObject(obj: Record<string, unknown>, fallbackName = '导入的 Vibe'): ParsedNaiv4vibe {
  const encodings: NaiVibeEncodings = {};
  const rawEnc = obj.encodings;
  if (rawEnc && typeof rawEnc === 'object') {
    for (const [modelKey, group] of Object.entries(rawEnc as Record<string, unknown>)) {
      if (!group || typeof group !== 'object') continue;
      const first = Object.values(group as Record<string, unknown>)[0] as Record<string, unknown> | undefined;
      const encoding = typeof first?.encoding === 'string' ? first.encoding.trim() : '';
      if (encoding) {
        const params = (first?.params && typeof first.params === 'object' ? first.params : {}) as Record<string, unknown>;
        const raw = params.information_extracted;
        const info = typeof raw === 'number' || typeof raw === 'string' ? Number(raw) : NaN;
        encodings[modelKey] = {
          encoding,
          infoExtracted: clampInfoExtracted(raw, 1),
          ...(!(info >= 0.01 && info <= 1) && { extractionUnknown: true }),
        };
      }
    }
  }

  const image = typeof obj.image === 'string' ? stripDataUrlPrefix(obj.image) : '';
  let thumbnail = typeof obj.thumbnail === 'string' ? obj.thumbnail.trim() : '';
  if (thumbnail && !thumbnail.startsWith('data:') && !thumbnail.startsWith('/') && !thumbnail.startsWith('http')) {
    thumbnail = `data:image/png;base64,${thumbnail}`;
  }

  if (!Object.keys(encodings).length && !image) {
    throw new Error('Vibe 文件中既没有编码数据也没有原始图片');
  }

  const importInfo = (obj.importInfo && typeof obj.importInfo === 'object' ? obj.importInfo : {}) as Record<string, unknown>;
  const rawName = typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : fallbackName;
  const boundStyle = parseEmbeddedVibeBoundStyle(importInfo.starmapBoundStyle ?? obj.starmapBoundStyle);

  return {
    name: rawName,
    image,
    thumbnail,
    encodings,
    strength: clampVibeStrength(importInfo.strength, DEFAULT_VIBE_STRENGTH),
    infoExtracted: clampInfoExtracted(importInfo.information_extracted, 1),
    ...(boundStyle ? { boundStyle } : {}),
  };
}

/**
 * 解析 `.naiv4vibe` 单文件或 `.naiv4vibebundle` 多文件合集 JSON，返回 1~N 条标准化 Vibe 数据。
 */
export function parseNaiv4vibePayload(rawText: string, fileBaseName = ''): ParsedNaiv4vibe[] {
  let json: unknown;
  try {
    json = JSON.parse(String(rawText || '').trim());
  } catch {
    throw new Error('不是有效的 JSON（请选择 .naiv4vibe 或 .naiv4vibebundle 文件）');
  }
  if (!json || typeof json !== 'object') {
    throw new Error('Vibe 文件内容为空或格式无效');
  }

  const root = json as Record<string, unknown>;
  const cleanFallback = fileBaseName.replace(/\.(?:naiv4vibebundle|naiv4vibe|json)$/i, '').trim() || '导入的 Vibe';

  if (root.identifier === 'novelai-vibe-transfer-bundle' && Array.isArray(root.vibes)) {
    const out: ParsedNaiv4vibe[] = [];
    for (let i = 0; i < root.vibes.length; i++) {
      const item = root.vibes[i];
      if (!item || typeof item !== 'object') continue;
      try {
        out.push(parseSingleVibeObject(item as Record<string, unknown>, `${cleanFallback} #${i + 1}`));
      } catch { /* skip broken item in bundle */ }
    }
    if (!out.length) throw new Error('Vibe 合集包中没有可识别的有效条目');
    return out;
  }

  if (root.identifier === 'novelai-vibe-transfer' || (root.encodings && typeof root.encodings === 'object')) {
    return [parseSingleVibeObject(root, cleanFallback)];
  }

  throw new Error('不是 NovelAI Vibe 文件（缺少 novelai-vibe-transfer 标识）');
}

/** 导出与 NovelAI 官网 / 柏宝绘 / 智绘姬互通的 `.naiv4vibe` JSON 字符串（若该 Vibe 绑定了画师串，一并附带兼容元数据以便跨端无损导入还原） */
export function buildNaiv4vibeJson(
  vibe: Pick<VibeItem, 'id' | 'name' | 'strength' | 'infoExtracted'>,
  data: NaiVibeData,
  boundStyle?: Pick<StylePreset, 'id' | 'name' | 'prefixTags' | 'suffixTags' | 'negativeTags'> | null,
): string {
  const encodings: Record<string, unknown> = {};
  for (const [modelKey, enc] of Object.entries(data.encodings ?? {})) {
    if (!enc?.encoding) continue;
    encodings[modelKey] = {
      [VIBE_ENCODING_KEY]: {
        encoding: enc.encoding,
        params: enc.extractionUnknown ? {} : { information_extracted: clampInfoExtracted(enc.infoExtracted, 1) },
      },
    };
  }
  const cleanBound = boundStyle
    ? parseEmbeddedVibeBoundStyle({
        id: boundStyle.id,
        name: boundStyle.name,
        prefixTags: boundStyle.prefixTags,
        suffixTags: boundStyle.suffixTags,
        negativeTags: boundStyle.negativeTags,
      })
    : undefined;
  return JSON.stringify(
    {
      identifier: 'novelai-vibe-transfer',
      version: 1,
      type: 'image',
      image: data.image || '',
      id: vibe.id,
      encodings,
      name: vibe.name,
      thumbnail: data.thumbnail || '',
      createdAt: Date.now(),
      importInfo: {
        model: Object.keys(data.encodings ?? {})[0] ?? 'v4-5full',
        information_extracted: clampInfoExtracted(vibe.infoExtracted, 1),
        strength: clampVibeStrength(vibe.strength),
        ...(cleanBound ? { starmapBoundStyle: cleanBound } : {}),
      },
    },
    null,
    2,
  );
}

export interface AppliedVibeRecord {
  id: string;
  name: string;
  strength: number;
  effectiveStrength: number;
}

export interface ApplyVibesResult {
  applied: AppliedVibeRecord[];
  skipped: { name: string; reason: string }[];
}

function makeCacheSecretUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * 将已勾选的 Vibe 叠加进 NovelAI `generate-image` 请求的 `parameters` 对象中（纯函数，可直接单测）。
 */
export function applyVibesToNaiParameters(
  parameters: Record<string, unknown>,
  opts: {
    model: string;
    vibes: VibeItem[];
    dataById: ReadonlyMap<string, NaiVibeData>;
    normalizeStrength?: boolean;
  },
): ApplyVibesResult {
  const active = opts.vibes;
  if (!active.length) return { applied: [], skipped: [] };

  if (!naiSupportsVibes(opts.model)) {
    return {
      applied: [],
      skipped: active.map((v) => ({ name: v.name, reason: '当前 NAI V5 模型暂未开放 Vibe 协议' })),
    };
  }

  const normalize = Boolean(opts.normalizeStrength);
  const applied: AppliedVibeRecord[] = [];
  const skipped: { name: string; reason: string }[] = [];

  if (isNaiV3Model(opts.model)) {
    const images: string[] = [];
    const infos: number[] = [];
    const picked: VibeItem[] = [];
    for (const v of active) {
      const d = opts.dataById.get(v.id);
      const rawImg = d?.image ? stripDataUrlPrefix(d.image) : '';
      if (!rawImg) {
        skipped.push({ name: v.name, reason: '缺少原始参考图（NAI V3 需要原图）' });
        continue;
      }
      images.push(rawImg);
      infos.push(clampInfoExtracted(v.infoExtracted, 1));
      picked.push(v);
    }
    const total = picked.reduce((s, v) => s + clampVibeStrength(v.strength), 0);
    const scale = normalize && total > 1 ? 1 / total : 1;
    const strengths: number[] = [];
    for (const v of picked) {
      const base = clampVibeStrength(v.strength);
      const eff = Math.round(base * scale * 1000) / 1000;
      strengths.push(eff);
      applied.push({ id: v.id, name: v.name, strength: base, effectiveStrength: eff });
    }
    if (images.length > 0) {
      parameters.reference_image_multiple = images;
      parameters.reference_information_extracted_multiple = infos;
      parameters.reference_strength_multiple = strengths;
      parameters.normalize_reference_strength_multiple = normalize;
    }
    return { applied, skipped };
  }

  // NAI V4 / V4.5：使用预编码缓存 `reference_image_multiple_cached`
  const modelKey = vibeModelKey(opts.model);
  const cached: { cache_secret_key: string; data: string }[] = [];
  const picked: VibeItem[] = [];

  for (const v of active) {
    const d = opts.dataById.get(v.id);
    const wantedInfo = clampInfoExtracted(v.infoExtracted, 1);
    const infoCacheKey = `${modelKey}@${wantedInfo.toFixed(2)}`;
    const exactInfoEnc = d?.encodingsByInfo?.[infoCacheKey];
    const defaultEnc = d?.encodings?.[modelKey];
    const enc =
      exactInfoEnc?.encoding
        ? exactInfoEnc
        : defaultEnc?.encoding &&
            (defaultEnc.extractionUnknown || Math.abs(clampInfoExtracted(defaultEnc.infoExtracted, 1) - wantedInfo) < 0.005 || !d?.image)
          ? defaultEnc
          : defaultEnc;
    if (!enc?.encoding) {
      skipped.push({ name: v.name, reason: `缺少 ${modelKey} 模型编码` });
      continue;
    }
    cached.push({ cache_secret_key: makeCacheSecretUuid(), data: enc.encoding });
    picked.push(v);
  }

  const total = picked.reduce((s, v) => s + clampVibeStrength(v.strength), 0);
  const scale = normalize && total > 1 ? 1 / total : 1;
  const strengths: number[] = [];
  for (const v of picked) {
    const base = clampVibeStrength(v.strength);
    const eff = Math.round(base * scale * 1000) / 1000;
    strengths.push(eff);
    applied.push({ id: v.id, name: v.name, strength: base, effectiveStrength: eff });
  }

  if (cached.length > 0) {
    parameters.reference_image_multiple_cached = cached;
    parameters.reference_strength_multiple = strengths;
    parameters.normalize_reference_strength_multiple = normalize;
  }

  return { applied, skipped };
}

// ------------------------------------------------ 智绘姬 (st-chatu8) 只读兼容提取器 ---

export interface Chatu8VibeRef {
  vibeDataId: string;
  strength: number;
  infoExtracted: number;
  sourceName: string;
  group: string;
  kind: 'preset' | 'group';
}

export interface Chatu8NaiProfileOption {
  id: string;
  name: string;
  url: string;
  key: string;
  model: string;
  sampler: string;
  noiseSchedule: string;
  steps: number;
  cfgScale: number;
  cfgRescale: number;
  varietyBoost: boolean;
  normalizeVibeStrength: boolean;
  width: number;
  height: number;
}

export interface Chatu8LlmChannelOption {
  id: string;
  name: string;
  url: string;
  key: string;
  model: string;
  stream?: boolean;
  temperature?: number;
  mergeSystemUser?: boolean;
  customHeaders?: string;
  customBody?: string;
}

export interface Chatu8MigrationBundle {
  found: boolean;
  stylePresets: StylePreset[];
  activeStyleId: string;
  vibeRefs: Chatu8VibeRef[];
  naiProfiles: Chatu8NaiProfileOption[];
  activeNaiProfileId: string;
  bananaConfig: {
    configured: boolean;
    url: string;
    key: string;
    model: string;
    size: string;
  } | null;
  llmChannels: Chatu8LlmChannelOption[];
  toolCallConfig: DirectorToolCallConfig | null;
  tailMessagesConfig: DirectorTailMessagesConfig | null;
  illustPatch: Partial<IllustConfig>;
  summary: {
    artistCount: number;
    vibeCount: number;
    vibeGroupCount: number;
    naiProfileCount: number;
    llmChannelCount: number;
    hasBanana: boolean;
    activeMode: string;
  };
}

function slugId(raw: string): string {
  const s = String(raw ?? '').trim();
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function normalizeChatu8NaiUrl(siteRaw: unknown, otherUrlRaw: unknown): string {
  const site = String(siteRaw ?? '官网').trim();
  const other = String(otherUrlRaw ?? '').trim().replace(/\/+$/, '');
  if (site === '官网' || !other || other.includes('localhost:9696/get-new-token')) {
    return 'https://image.novelai.net';
  }
  return other.replace(/\/ai\/generate-image$/i, '').replace(/\/generate-image$/i, '');
}

function parseBoolLoose(v: unknown, def = false): boolean {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string') {
    const low = v.trim().toLowerCase();
    if (low === 'true' || low === '1') return true;
    if (low === 'false' || low === '0') return false;
  }
  return def;
}

export function collectChatu8VibeRefs(chatu8: unknown): Chatu8VibeRef[] {
  if (!chatu8 || typeof chatu8 !== 'object') return [];
  const root = chatu8 as Record<string, unknown>;
  const refs: Chatu8VibeRef[] = [];
  const seen = new Set<string>();

  const pushRef = (
    vibeDataId: unknown,
    strength: unknown,
    infoExtracted: unknown,
    sourceName: string,
    group: string,
    kind: 'preset' | 'group',
  ) => {
    const id = typeof vibeDataId === 'string' ? vibeDataId.trim() : '';
    if (!id || seen.has(id)) return;
    seen.add(id);
    refs.push({
      vibeDataId: id,
      strength: clampVibeStrength(strength, DEFAULT_VIBE_STRENGTH),
      infoExtracted: clampInfoExtracted(infoExtracted, 1),
      sourceName: sourceName.trim() || '智绘姬 Vibe',
      group: group.trim(),
      kind,
    });
  };

  if (root.vibePresets && typeof root.vibePresets === 'object') {
    for (const [name, val] of Object.entries(root.vibePresets as Record<string, unknown>)) {
      if (!val || typeof val !== 'object') continue;
      const p = val as Record<string, unknown>;
      pushRef(p.vibeDataId, p.strength, p.infoExtract, name, '', 'preset');
    }
  }

  if (root.vibeGroups && typeof root.vibeGroups === 'object') {
    for (const [groupName, val] of Object.entries(root.vibeGroups as Record<string, unknown>)) {
      if (!val || typeof val !== 'object') continue;
      const g = val as { vibes?: unknown };
      if (!Array.isArray(g.vibes)) continue;
      for (let i = 0; i < g.vibes.length; i++) {
        const v = g.vibes[i];
        if (!v || typeof v !== 'object') continue;
        const vo = v as Record<string, unknown>;
        const itemName = typeof vo.name === 'string' && vo.name.trim() ? vo.name.trim() : `${groupName} #${i + 1}`;
        pushRef(vo.vibeDataId, vo.strength, vo.infoExtract, itemName, groupName, 'group');
      }
    }
  }

  return refs;
}

/**
 * 纯函数提取智绘姬 (`extension_settings['st-chatu8']`) 的完整可迁移配置（只读，绝不修改原对象）。
 */
export function extractChatu8MigrationData(chatu8Raw: unknown): Chatu8MigrationBundle {
  const empty: Chatu8MigrationBundle = {
    found: false,
    stylePresets: [],
    activeStyleId: '',
    vibeRefs: [],
    naiProfiles: [],
    activeNaiProfileId: '',
    bananaConfig: null,
    llmChannels: [],
    toolCallConfig: null,
    tailMessagesConfig: null,
    illustPatch: {},
    summary: {
      artistCount: 0,
      vibeCount: 0,
      vibeGroupCount: 0,
      naiProfileCount: 0,
      llmChannelCount: 0,
      hasBanana: false,
      activeMode: '',
    },
  };

  if (!chatu8Raw || typeof chatu8Raw !== 'object') return empty;
  const root = chatu8Raw as Record<string, unknown>;
  const nowIso = new Date().toISOString();

  // 1) 画师串 / 提示词预设 (`yushe`)
  const stylePresets: StylePreset[] = [];
  const activeYusheName = String(root.yusheid_novelai ?? root.yusheid_comfyui ?? root.yusheid_sd ?? '').trim();
  const defaultQuality = String(root.AQT_novelai ?? 'best quality, amazing quality, very aesthetic, absurdres').trim();
  let activeStyleId = '';

  if (root.yushe && typeof root.yushe === 'object') {
    for (const [name, val] of Object.entries(root.yushe as Record<string, unknown>)) {
      if (!val || typeof val !== 'object') continue;
      const p = val as Record<string, unknown>;
      const prefixTags = String(p.fixedPrompt ?? '').trim();
      const suffixTags = String(p.fixedPrompt_end ?? '').trim() || defaultQuality;
      const negativeTags = String(p.negativePrompt ?? '').trim();
      // 跳过完全空白的内置「默认」空壳预设
      if (!prefixTags && !String(p.fixedPrompt_end ?? '').trim() && !negativeTags) continue;
      const id = `chatu8_${slugId(name)}`;
      stylePresets.push({
        id,
        name: name.trim() || '智绘姬预设',
        descZh: '从智绘姬同步的提示词预设',
        prefixTags,
        suffixTags,
        negativeTags,
        source: 'chatu8',
        updatedAt: nowIso,
      });
      if (name.trim() === activeYusheName) activeStyleId = id;
    }
  }

  // 2) Vibe 引用清单 (`vibePresets` + `vibeGroups`)
  const vibeRefs = collectChatu8VibeRefs(root);
  const vibeGroupsSet = new Set(vibeRefs.map((r) => r.group).filter(Boolean));

  // 3) NovelAI 档案库 (`novelai_profiles` + 顶层字段兜底)
  const naiProfiles: Chatu8NaiProfileOption[] = [];
  const parseOneNaiProfile = (id: string, name: string, src: Record<string, unknown>): Chatu8NaiProfileOption => {
    const rawKey = String(src.novelaiApi ?? root.novelaiApi ?? '').trim();
    const key = rawKey === '000000' ? '' : rawKey;
    const url = normalizeChatu8NaiUrl(src.novelaisite ?? root.novelaisite, src.novelaiOtherSite ?? root.novelaiOtherSite);
    const width = Math.max(256, Number.parseInt(String(src.novelai_width ?? root.novelai_width ?? '832'), 10) || 832);
    const height = Math.max(256, Number.parseInt(String(src.novelai_height ?? root.novelai_height ?? '1216'), 10) || 1216);
    const steps = Math.max(1, Number.parseInt(String(src.novelai_steps ?? root.novelai_steps ?? '28'), 10) || 28);
    const cfgScale = Number.parseFloat(String(src.nai3Scale ?? root.nai3Scale ?? '5.5')) || 5.5;
    const cfgRescale = Number.parseFloat(String(src.cfg_rescale ?? root.cfg_rescale ?? '0')) || 0;
    return {
      id,
      name,
      url,
      key,
      model: String(src.novelaimode ?? root.novelaimode ?? 'nai-diffusion-4-5-full').trim() || 'nai-diffusion-4-5-full',
      sampler: String(src.novelai_sampler ?? root.novelai_sampler ?? 'k_euler_ancestral').trim() || 'k_euler_ancestral',
      noiseSchedule: String(src.Schedule ?? root.Schedule ?? 'karras').trim() || 'karras',
      steps,
      cfgScale,
      cfgRescale,
      varietyBoost: parseBoolLoose(src.nai3Variety ?? root.nai3Variety, false),
      normalizeVibeStrength: parseBoolLoose(src.normalizeRefStrength ?? root.normalizeRefStrength, false),
      width,
      height,
    };
  };

  const activeProfileName = String(root.novelai_profile_id ?? '默认').trim();
  let activeNaiProfileId = '';
  if (root.novelai_profiles && typeof root.novelai_profiles === 'object') {
    for (const [pName, val] of Object.entries(root.novelai_profiles as Record<string, unknown>)) {
      if (!val || typeof val !== 'object') continue;
      const pid = `c8_nai_${slugId(pName)}`;
      const opt = parseOneNaiProfile(pid, pName, val as Record<string, unknown>);
      naiProfiles.push(opt);
      if (pName.trim() === activeProfileName) activeNaiProfileId = pid;
    }
  }
  if (!naiProfiles.length) {
    const fallbackOpt = parseOneNaiProfile('c8_nai_default', '智绘姬默认', root);
    if (fallbackOpt.key || fallbackOpt.url !== 'https://image.novelai.net') {
      naiProfiles.push(fallbackOpt);
      activeNaiProfileId = fallbackOpt.id;
    }
  }
  const activeNai = naiProfiles.find((p) => p.id === activeNaiProfileId) ?? naiProfiles[0];

  // 4) Banana (GPT / Gemini / Grok / OpenAI 生图接口)
  let bananaConfig: Chatu8MigrationBundle['bananaConfig'] = null;
  if (root.banana && typeof root.banana === 'object') {
    const b = root.banana as Record<string, unknown>;
    const rawUrl = String(b.apiUrl ?? '').trim();
    const rawKey = String(b.apiKey ?? '').trim();
    const key = rawKey === '123456' ? '' : rawKey;
    const isDefaultUnset = (!rawUrl || rawUrl === 'http://localhost:8008') && !key;
    if (!isDefaultUnset && rawUrl) {
      bananaConfig = {
        configured: true,
        url: rawUrl,
        key,
        model: String(b.model ?? '').trim() || 'image-2',
        size: String(b.imageSize ?? '1024x1024').trim(),
      };
    }
  }

  // 5) LLM 独立导演渠道 (`llm_profiles`) + ToolCall / Tail 传输配置
  const llmChannels: Chatu8LlmChannelOption[] = [];
  if (root.llm_profiles && typeof root.llm_profiles === 'object') {
    for (const [cName, val] of Object.entries(root.llm_profiles as Record<string, unknown>)) {
      if (!val || typeof val !== 'object') continue;
      const co = val as Record<string, unknown>;
      if (co.channel_type && co.channel_type !== 'openai') continue;
      const url = String(co.api_url ?? '').trim();
      const key = String(co.api_key ?? '').trim();
      const model = String(co.model ?? '').trim();
      if (!url) continue;
      const customHeaders = parseBoolLoose(co.enable_custom_headers, false)
        ? String(co.custom_headers ?? '').trim()
        : '';
      const customBody = parseBoolLoose(co.enable_custom_body_params, false)
        ? String(co.custom_body_params ?? '').trim()
        : '';
      const rawTemp = Number(co.temperature);
      llmChannels.push({
        id: `c8_llm_${slugId(cName)}`,
        name: cName.trim() || model || '智绘姬 LLM',
        url,
        key,
        model,
        stream: parseBoolLoose(co.stream, false),
        ...(Number.isFinite(rawTemp) ? { temperature: rawTemp } : {}),
        mergeSystemUser: parseBoolLoose(co.merge_system_user, false),
        ...(customHeaders ? { customHeaders } : {}),
        ...(customBody ? { customBody } : {}),
      });
    }
  }

  const toolCallConfig =
    root.tool_call_config && typeof root.tool_call_config === 'object'
      ? normalizeToolCallConfig(root.tool_call_config)
      : null;
  const tailMessagesConfig =
    root.tail_messages_config && typeof root.tail_messages_config === 'object'
      ? normalizeTailMessagesConfig(root.tail_messages_config)
      : null;

  // 6) 生成推荐配置补丁
  const illustPatch: Partial<IllustConfig> = {};
  const mode = String(root.mode ?? '').trim().toLowerCase();
  if (mode === 'banana' && bananaConfig) illustPatch.backend = 'openai';
  else if (mode === 'novelai') illustPatch.backend = 'novelai';
  else if (mode === 'comfyui') illustPatch.backend = 'comfyui';
  else if (mode === 'sd') illustPatch.backend = 'sdwebui';

  if (activeNai && (activeNai.key || activeNai.url !== 'https://image.novelai.net')) {
    const isOff = activeNai.url === 'https://image.novelai.net';
    illustPatch.naiMode = activeNai.key || !isOff ? 'direct' : 'st-proxy';
    illustPatch.naiApiUrl = activeNai.url;
    if (activeNai.key) illustPatch.naiApiKey = activeNai.key;
    illustPatch.naiModel = activeNai.model;
    illustPatch.sampler = activeNai.sampler;
    illustPatch.naiNoiseSchedule = activeNai.noiseSchedule;
    illustPatch.steps = activeNai.steps;
    illustPatch.cfgScale = activeNai.cfgScale;
    illustPatch.naiCfgRescale = activeNai.cfgRescale;
    illustPatch.naiVarietyBoost = activeNai.varietyBoost;
    illustPatch.naiNormalizeVibeStrength = activeNai.normalizeVibeStrength;
  }

  if (bananaConfig) {
    illustPatch.oaiApiUrl = bananaConfig.url;
    if (bananaConfig.key) illustPatch.oaiApiKey = bananaConfig.key;
    if (bananaConfig.model) illustPatch.oaiModel = bananaConfig.model;
  }

  const comfyUrl = String(root.comfyuiUrl ?? '').trim();
  if (comfyUrl && comfyUrl !== 'http://localhost:8188') {
    illustPatch.comfyApiUrl = comfyUrl;
  }
  const sdUrl = String(root.sdUrl ?? '').trim();
  if (sdUrl && sdUrl !== 'http://localhost:7860') {
    illustPatch.sdApiUrl = sdUrl;
    const sdAuth = String(root.st_chatu8_sd_auth ?? '').trim();
    if (sdAuth) illustPatch.sdAuth = sdAuth;
  }

  if (activeStyleId) {
    illustPatch.activeStyleId = activeStyleId;
  }

  // 若智绘姬配置了 image_gen 专属 LLM 渠道，顺手填入独立导演
  const reqConfigs = (root.llm_request_type_configs && typeof root.llm_request_type_configs === 'object'
    ? root.llm_request_type_configs
    : {}) as Record<string, unknown>;
  const imageGenCfg = (reqConfigs.image_gen && typeof reqConfigs.image_gen === 'object'
    ? reqConfigs.image_gen
    : {}) as Record<string, unknown>;
  const preferredLlmName = String(imageGenCfg.api_profile ?? root.current_llm_profile ?? '').trim();
  const preferredLlm = llmChannels.find((c) => c.name === preferredLlmName) ?? llmChannels[0];
  if (preferredLlm) {
    illustPatch.directorSource = 'custom';
    illustPatch.directorApiUrl = preferredLlm.url;
    illustPatch.directorApiKey = preferredLlm.key;
    if (preferredLlm.model) illustPatch.directorModel = preferredLlm.model;
    if (typeof preferredLlm.stream === 'boolean') illustPatch.directorStream = preferredLlm.stream;
    if (typeof preferredLlm.mergeSystemUser === 'boolean') illustPatch.directorMergeSystemUser = preferredLlm.mergeSystemUser;
    if (preferredLlm.customHeaders) illustPatch.directorCustomHeaders = preferredLlm.customHeaders;
    if (preferredLlm.customBody) illustPatch.directorCustomBody = preferredLlm.customBody;
  }

  return {
    found: true,
    stylePresets,
    activeStyleId,
    vibeRefs,
    naiProfiles,
    activeNaiProfileId: activeNai?.id ?? '',
    bananaConfig,
    llmChannels,
    toolCallConfig,
    tailMessagesConfig,
    illustPatch,
    summary: {
      artistCount: stylePresets.length,
      vibeCount: vibeRefs.length,
      vibeGroupCount: vibeGroupsSet.size,
      naiProfileCount: naiProfiles.filter((p) => p.key || p.url !== 'https://image.novelai.net').length,
      llmChannelCount: llmChannels.length,
      hasBanana: Boolean(bananaConfig),
      activeMode: mode,
    },
  };
}

// ------------------------------------------------ Vibe ↔ 画师串双向绑定与智能自动配对纯逻辑 ---

const GENERIC_STYLE_MATCH_STOPWORDS = new Set([
  'default',
  'custom',
  'builtin',
  'nai',
  'novelai',
  'vibe',
  'style',
  'artist',
  '默认',
  '内置',
  '自建',
  '画风',
  '画师',
  '画师串',
  '预设',
  '参考',
  '氛围',
  '默认画风',
  '默认画师串',
  '柏宝绘画师串',
]);

const GENERIC_NAI_QUALITY_BOILERPLATE = new Set([
  'masterpiece',
  'best quality',
  'very aesthetic',
  'amazing quality',
  'great quality',
  'absurdres',
  'highres',
  'ultra-detailed',
  'extremely detailed',
  'newest',
  'recent',
]);

/** 判断某条画风预设是否适用于 NovelAI Vibe 绑定（排除纯 GPT 自然语言画风项） */
export function isNaiCompatibleStyleForVibe(style: Pick<StylePreset, 'id' | 'source'>): boolean {
  const id = String(style.id ?? '').trim();
  return Boolean(id) && style.source !== 'gpt' && !id.startsWith('gpt-') && !id.startsWith('gpt_');
}

/** 归一化 Vibe 名称 / 分组名 / 画风预设名以便自动同名配对 */
export function normalizeVibeStyleMatchKey(raw: string): string {
  let s = String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/\.(?:naiv4vibebundle|naiv4vibe|png|webp|jpe?g|json)$/i, '');
  // 去掉末尾常见的序号、副本、vibe 后缀（如 `_vibe1`、`#2`、`(副本)`、`· 画风`）
  s = s
    .replace(/(?:[\s_\-·•]*(?:vibe|氛围参考|参考氛围|氛围|画风|画师串))?(?:[\s_\-·•]*(?:#\d+|\(\d+\)|（\d+）|\[\d+\]|(?<=[^\d])\d+|\(副本\)|（副本）))*$/gi, '')
    .replace(/[\s_\-·•【】\[\]()（）《》「」『』:：,，.。/\\|]+/g, '')
    .trim();
  return s;
}

function isSpecificEnoughMatchKey(key: string): boolean {
  if (!key || GENERIC_STYLE_MATCH_STOPWORDS.has(key)) return false;
  const hasCjk = /[\u4e00-\u9fff]/.test(key);
  return hasCjk ? key.length >= 2 : key.length >= 4;
}

/**
 * 按 Vibe 名称或所属分组名在现有画师串库中自动匹配最契合的画风预设：
 * 1. 名称归一化精确相等优先；
 * 2. 分组名归一化精确相等次之；
 * 3. 非泛化词的最长包含匹配兜底（如 `乙女二5.0_vibe1` 自动配对 `乙女二5.0`，且优先于 `乙女二`）。
 */
export function matchStylePresetForVibeName(
  vibeName: string,
  vibeGroup: string | undefined,
  styles: ReadonlyArray<StylePreset>,
): StylePreset | null {
  const candidates = styles.filter(isNaiCompatibleStyleForVibe);
  if (!candidates.length) return null;

  const vKey = normalizeVibeStyleMatchKey(vibeName);
  const gKey = normalizeVibeStyleMatchKey(vibeGroup || '');
  if (!vKey && !gKey) return null;

  const keyed = candidates
    .map((style) => ({ style, key: normalizeVibeStyleMatchKey(style.name) }))
    .filter((item) => Boolean(item.key));

  if (vKey) {
    const exactName = keyed.find((item) => item.key === vKey);
    if (exactName) return exactName.style;
  }
  if (gKey) {
    const exactGroup = keyed.find((item) => item.key === gKey);
    if (exactGroup) return exactGroup.style;
  }

  let best: { style: StylePreset; score: number } | null = null;
  for (const item of keyed) {
    if (!isSpecificEnoughMatchKey(item.key)) continue;
    let score = 0;
    if (vKey && isSpecificEnoughMatchKey(vKey)) {
      if (vKey.includes(item.key)) score = Math.max(score, 100 + item.key.length);
      else if (item.key.includes(vKey)) score = Math.max(score, 60 + vKey.length);
    }
    if (gKey && isSpecificEnoughMatchKey(gKey)) {
      if (gKey.includes(item.key)) score = Math.max(score, 90 + item.key.length);
      else if (item.key.includes(gKey)) score = Math.max(score, 50 + gKey.length);
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { style: item.style, score };
    }
  }
  return best?.style ?? null;
}

function splitTopLevelStyleTokens(raw: string): string[] {
  const s = String(raw ?? '').trim();
  if (!s) return [];
  const out: string[] = [];
  let cur = '';
  let inWeightBlock = false;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === ':' && s[i + 1] === ':') {
      const before = cur.trim();
      if (!inWeightBlock && /(?:^|[,，]\s*)-?\d+(?:\.\d+)?$/.test(before)) {
        inWeightBlock = true;
      } else if (inWeightBlock) {
        inWeightBlock = false;
      }
      cur += '::';
      i++;
      continue;
    }
    if (!inWeightBlock && (s[i] === ',' || s[i] === '，' || s[i] === '\n')) {
      const token = cur.trim().toLowerCase().replace(/\s+/g, ' ');
      if (token) out.push(token);
      cur = '';
      continue;
    }
    cur += s[i];
  }
  const tail = cur.trim().toLowerCase().replace(/\s+/g, ' ');
  if (tail) out.push(tail);
  return out;
}

/** 归一化画师串 Tag 序列指纹（完整保留 NAI `0.8::artist:a, artist:b::` 权重块不被逗号切碎） */
export function canonicalizeArtistTagsKey(raw: string): string {
  return splitTopLevelStyleTokens(raw).join('|');
}

/** 判断从原图元数据拆出的画风建议是否真的包含有效画师串或特征画风词（排除仅有官方通用质量词的空壳） */
export function hasExtractableStyleFromMeta(
  suggestion: { prefixTags?: string; suffixTags?: string } | null | undefined,
): boolean {
  if (!suggestion) return false;
  if (splitTopLevelStyleTokens(suggestion.prefixTags ?? '').length > 0) return true;
  const suffixTokens = splitTopLevelStyleTokens(suggestion.suffixTags ?? '').filter(
    (t) => !GENERIC_NAI_QUALITY_BOILERPLATE.has(t.replace(/^[\[{]+|[\]}]+$/g, '').trim()),
  );
  return suffixTokens.length >= 2;
}

/** 用原图提取出的画师串/质量词在现有画风库中查重匹配，命中时直接复用绑定而不重复新建预设 */
export function matchStylePresetByExtractedTags(
  suggestion: { prefixTags?: string; suffixTags?: string },
  styles: ReadonlyArray<StylePreset>,
): StylePreset | null {
  const candidates = styles.filter(isNaiCompatibleStyleForVibe);
  const pTokens = splitTopLevelStyleTokens(suggestion.prefixTags ?? '');
  const pKey = pTokens.join('|');

  if (pKey) {
    for (const s of candidates) {
      if (canonicalizeArtistTagsKey(s.prefixTags) === pKey) return s;
    }
    if (pTokens.length >= 2) {
      const sortedKey = [...pTokens].sort().join('|');
      for (const s of candidates) {
        const st = splitTopLevelStyleTokens(s.prefixTags);
        if (st.length === pTokens.length && [...st].sort().join('|') === sortedKey) return s;
      }
    }
    return null;
  }

  const sTokens = splitTopLevelStyleTokens(suggestion.suffixTags ?? '');
  const sKey = sTokens.join('|');
  if (sTokens.length >= 3) {
    for (const s of candidates) {
      if (!s.prefixTags.trim() && canonicalizeArtistTagsKey(s.suffixTags ?? '') === sKey) {
        return s;
      }
    }
  }
  return null;
}

/**
 * 汇总某套画风预设当前绑定的全部有效 Vibe ID（双向互通合并）：
 * 1. `style.boundRecipe.vibeIds` 直接勾选的 Vibe；
 * 2. Vibe 库中 `vibe.boundStyleId === style.id` 反向绑定的 Vibe；
 * 3. `style.boundRecipe.vibeGroup` 同名分组下的 Vibe。
 */
export function resolveBoundVibeIdsForStyle(
  style: Pick<StylePreset, 'id' | 'boundRecipe'>,
  allVibes: ReadonlyArray<Pick<VibeItem, 'id' | 'group' | 'boundStyleId'>>,
): string[] {
  const byId = new Map(allVibes.map((v) => [v.id, v]));
  const seen = new Set<string>();
  const out: string[] = [];
  const push = (id: string) => {
    if (id && byId.has(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  };

  for (const id of style.boundRecipe?.vibeIds ?? []) {
    push(id);
  }
  for (const v of allVibes) {
    if (v.boundStyleId === style.id) push(v.id);
  }
  const grp = (style.boundRecipe?.vibeGroup ?? '').trim().toLowerCase();
  if (grp) {
    for (const v of allVibes) {
      if ((v.group ?? '').trim().toLowerCase() === grp) push(v.id);
    }
  }
  return out;
}
