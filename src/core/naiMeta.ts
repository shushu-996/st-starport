/**
 * NovelAI（V3 / V4 / V4.5 / V5）及常见 AI 原图元数据纯前端解析核心（零 DOM 强耦合，可独立单测）：
 * 1. PNG 文本块全兼容读取：支持 `tEXt`、`iTXt`（UTF-8 原文与 zlib 压缩）、`zTXt`（zlib 压缩），以及 WebP RIFF EXIF 兜底；
 * 2. 透明通道与像素最低位隐写水印读取（Stealth PNG Info）：支持 `stealth_pngcomp` / `stealth_pnginfo` / `stealth_rgbcomp` / `stealth_rgbinfo`；
 *    即使图片经过社交平台/图床转发剥离了普通文件头，只要未重压成有损 JPG，依然能完整救回画师串、分区词与参数；
 * 3. 智能拆分「画师串 / 质量氛围词 / 负面词」与「人物静态外貌 / 服装 / 临时动作」（完整保留 NAI `1.2::...::` 权重块不被逗号切碎）；
 * 4. 可选 AI 精筛提示词构造与结果解析（从复杂混写 Tag 中提炼纯画风串或纯静态人物外貌）。
 */
import { splitCleanTags } from './illust';

export type AiImageGenerator = 'novelai' | 'sdwebui' | 'comfyui' | 'unknown';
export type MetadataCarrier = 'png-chunk' | 'stealth-alpha' | 'stealth-rgb' | 'webp-exif';

export interface ParsedCharPartition {
  index: number;
  prompt: string;
  negativePrompt: string;
  center: { x: number; y: number };
  subjectTag: '1girl' | '1boy' | '1other';
  /** 自动筛出的静态外貌候选（发色/瞳色/发型/五官/体型） */
  appearanceTags: string;
  /** 自动筛出的服饰候选 */
  outfitTags: string;
  /** 剩余表情/姿势/镜头动态词 */
  dynamicTags: string;
}

export interface StyleSplitSuggestion {
  /** 建议放入 StylePreset.prefixTags 的画师串与核心画风词 */
  prefixTags: string;
  /** 建议放入 StylePreset.suffixTags 的质量与光影氛围词 */
  suffixTags: string;
  /** 负面提示词模板 */
  negativeTags: string;
  /** 未归入画风的主体/场景词（供参考或转入人物提炼） */
  contentTags: string;
}

export interface AppearanceSplitSuggestion {
  subjectTag: '1girl' | '1boy' | '1other';
  tags: string;
  outfitTags: string;
  dynamicTags: string;
}

export interface ParsedAiImageMeta {
  generator: AiImageGenerator;
  carrier: MetadataCarrier;
  software?: string;
  source?: string;
  /** 推断对应的星港 NAI 模型 ID（如 nai-diffusion-4-5-full） */
  inferredNaiModel?: string;
  /** 基础正向词（V4+ 为 base_caption，V3/SD 为完整 prompt） */
  basePrompt: string;
  /** 合并角色分区后的完整正向词预览 */
  fullPrompt: string;
  /** 全局负面词（UC） */
  negativePrompt: string;
  /** NAI V4 / V4.5 / V5 独立角色分区列表 */
  charPartitions: ParsedCharPartition[];
  steps?: number;
  cfgScale?: number;
  sampler?: string;
  seed?: number;
  width?: number;
  height?: number;
  noiseSchedule?: string;
  cfgRescale?: number;
  smea?: boolean;
  dyn?: boolean;
  varietyBoost?: boolean;
  useCoords?: boolean;
  /** 自动拆出的画风预设建议 */
  styleSuggestion: StyleSplitSuggestion;
  /** 自动拆出的首选人物外貌建议（优先取角色分区 #1，否则从全局词提取） */
  primaryAppearance: AppearanceSplitSuggestion;
  /** 原始键值（供展开调试查看） */
  rawChunks: Record<string, string>;
}

// ------------------------------------------------ 通用流式解压（zlib / gzip） ---

async function decompressBytes(data: Uint8Array, format: 'deflate' | 'deflate-raw' | 'gzip'): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error(`当前运行环境不支持 DecompressionStream(${format})`);
  }
  const ds = new DecompressionStream(format);
  const writer = ds.writable.getWriter();
  const writePromise = writer.write(data as unknown as BufferSource).then(() => writer.close()).catch(() => {});
  const out = new Uint8Array(await new Response(ds.readable).arrayBuffer());
  await writePromise;
  return out;
}

const utf8Decoder = new TextDecoder('utf-8', { fatal: false });
const latin1Decoder = new TextDecoder('iso-8859-1');

function decodeTextSmart(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return latin1Decoder.decode(bytes);
  }
}

// ------------------------------------------------ 1. PNG 文本块与 WebP EXIF 解析 ---

const PNG_SIG = [137, 80, 78, 71, 13, 10, 26, 10];

export function isPngBytes(bytes: Uint8Array): boolean {
  return bytes.length >= 8 && PNG_SIG.every((b, i) => bytes[i] === b);
}

export function isWebpBytes(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && // RIFF
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50 // WEBP
  );
}

/**
 * 完整读取 PNG 中的 `tEXt`、`iTXt`（含压缩与非压缩 UTF-8）、`zTXt` 文本块及 `IHDR` 尺寸。
 */
export async function readPngMetadataChunks(bytes: Uint8Array): Promise<{
  chunks: Record<string, string>;
  width?: number;
  height?: number;
}> {
  if (!isPngBytes(bytes)) return { chunks: {} };
  const chunks: Record<string, string> = {};
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let width: number | undefined;
  let height: number | undefined;
  let p = 8;

  while (p + 12 <= bytes.length) {
    const len = view.getUint32(p, false);
    const type = String.fromCharCode(bytes[p + 4], bytes[p + 5], bytes[p + 6], bytes[p + 7]);
    const start = p + 8;
    const end = start + len;
    if (end + 4 > bytes.length) break;

    if (type === 'IHDR' && len >= 8) {
      width = view.getUint32(start, false);
      height = view.getUint32(start + 4, false);
    } else if (type === 'tEXt') {
      let z = start;
      while (z < end && bytes[z] !== 0) z++;
      const key = latin1Decoder.decode(bytes.subarray(start, z));
      if (key && z < end) {
        chunks[key] = decodeTextSmart(bytes.subarray(z + 1, end));
      }
    } else if (type === 'zTXt') {
      let z = start;
      while (z < end && bytes[z] !== 0) z++;
      const key = latin1Decoder.decode(bytes.subarray(start, z));
      const compMethod = z + 1 < end ? bytes[z + 1] : -1;
      if (key && compMethod === 0 && z + 2 <= end) {
        const compSlice = bytes.subarray(z + 2, end);
        try {
          const inflated = await decompressBytes(compSlice, 'deflate');
          chunks[key] = utf8Decoder.decode(inflated);
        } catch {
          try {
            const inflatedRaw = await decompressBytes(compSlice, 'deflate-raw');
            chunks[key] = utf8Decoder.decode(inflatedRaw);
          } catch { /* ignore corrupted zTXt */ }
        }
      }
    } else if (type === 'iTXt') {
      let z = start;
      while (z < end && bytes[z] !== 0) z++;
      const key = latin1Decoder.decode(bytes.subarray(start, z));
      if (key && z + 3 <= end) {
        const compFlag = bytes[z + 1];
        const compMethod = bytes[z + 2];
        let cur = z + 3;
        // language tag (null-terminated)
        while (cur < end && bytes[cur] !== 0) cur++;
        cur++;
        // translated keyword (null-terminated)
        while (cur < end && bytes[cur] !== 0) cur++;
        cur++;
        if (cur <= end) {
          const textSlice = bytes.subarray(cur, end);
          if (compFlag === 1 && compMethod === 0) {
            try {
              const inflated = await decompressBytes(textSlice, 'deflate');
              chunks[key] = utf8Decoder.decode(inflated);
            } catch {
              try {
                const inflatedRaw = await decompressBytes(textSlice, 'deflate-raw');
                chunks[key] = utf8Decoder.decode(inflatedRaw);
              } catch { /* ignore corrupted iTXt */ }
            }
          } else {
            chunks[key] = utf8Decoder.decode(textSlice);
          }
        }
      }
    } else if (type === 'IEND') {
      break;
    }
    p = end + 4;
  }

  return { chunks, width, height };
}

/**
 * 尝试从 WebP 的 EXIF / XMP 块中提取 NovelAI JSON 元数据（NovelAI WebP 原图有时写入 EXIF UserComment）。
 */
export function readWebpMetadataChunks(bytes: Uint8Array): Record<string, string> {
  if (!isWebpBytes(bytes)) return {};
  const out: Record<string, string> = {};
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let p = 12;
  while (p + 8 <= bytes.length) {
    const fourcc = String.fromCharCode(bytes[p], bytes[p + 1], bytes[p + 2], bytes[p + 3]);
    const size = view.getUint32(p + 4, true);
    const start = p + 8;
    const end = Math.min(bytes.length, start + size);
    if (fourcc === 'EXIF' || fourcc === 'XMP ') {
      const text = utf8Decoder.decode(bytes.subarray(start, end));
      // 寻找内嵌的 NovelAI JSON 块（例如 {"Description":...,"Comment":...} 或 {"prompt":...,"v4_prompt":...}）
      const idx = text.indexOf('{"');
      const last = text.lastIndexOf('}');
      if (idx !== -1 && last > idx) {
        const candidate = text.slice(idx, last + 1);
        try {
          const obj = JSON.parse(candidate) as Record<string, unknown>;
          if (typeof obj.Comment === 'string' || typeof obj.Description === 'string' || 'v4_prompt' in obj || 'uc' in obj) {
            if (typeof obj.Comment === 'string') {
              for (const [k, v] of Object.entries(obj)) {
                if (typeof v === 'string') out[k] = v;
              }
            } else {
              out.Software = 'NovelAI';
              out.Comment = candidate;
            }
          }
        } catch { /* ignore non-JSON EXIF */ }
      }
    }
    p = start + size + (size & 1);
  }
  return out;
}

// ------------------------------------------------ 2. Stealth PNG Info 隐写解析 ---

const STEALTH_ALPHA_COMP = 'stealth_pngcomp';
const STEALTH_ALPHA_INFO = 'stealth_pnginfo';
const STEALTH_RGB_COMP = 'stealth_rgbcomp';
const STEALTH_RGB_INFO = 'stealth_rgbinfo';
const MAX_STEALTH_BYTES = 2 * 1024 * 1024; // 2MB 上限保护

function createAlphaBitReader(rgba: Uint8ClampedArray | Uint8Array, width: number, height: number) {
  let x = 0;
  let y = 0;
  return {
    remainingBits: () => (width - x) * height - y,
    nextByte(): number | null {
      let val = 0;
      for (let b = 0; b < 8; b++) {
        if (x >= width) return null;
        const idx = (y * width + x) * 4 + 3;
        val = (val << 1) | (rgba[idx] & 1);
        y++;
        if (y >= height) {
          y = 0;
          x++;
        }
      }
      return val;
    },
  };
}

function createRgbBitReader(rgba: Uint8ClampedArray | Uint8Array, width: number, height: number) {
  let x = 0;
  let y = 0;
  let c = 0; // 0=R, 1=G, 2=B
  return {
    remainingBits: () => ((width - x) * height - y) * 3 - c,
    nextByte(): number | null {
      let val = 0;
      for (let b = 0; b < 8; b++) {
        if (x >= width) return null;
        const idx = (y * width + x) * 4 + c;
        val = (val << 1) | (rgba[idx] & 1);
        c++;
        if (c >= 3) {
          c = 0;
          y++;
          if (y >= height) {
            y = 0;
            x++;
          }
        }
      }
      return val;
    },
  };
}

/**
 * 从 RGBA 像素矩阵（Canvas `getImageData`）提取 NovelAI 隐写元数据。
 * 先仅读取前 15 字节（120 像素）签名，非隐写图在 0.01ms 内立即退出，零性能负担。
 */
export async function extractStealthChunksFromRgba(
  rgba: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number,
): Promise<{ chunks: Record<string, string>; mode: 'stealth-alpha' | 'stealth-rgb' } | null> {
  if (width <= 0 || height <= 0 || rgba.length < width * height * 4) return null;

  const tryReader = async (
    reader: { remainingBits: () => number; nextByte: () => number | null },
    compSig: string,
    infoSig: string,
    mode: 'stealth-alpha' | 'stealth-rgb',
  ): Promise<{ chunks: Record<string, string>; mode: 'stealth-alpha' | 'stealth-rgb' } | null> => {
    const sigBytes = new Uint8Array(15);
    for (let i = 0; i < 15; i++) {
      const b = reader.nextByte();
      if (b === null) return null;
      sigBytes[i] = b;
    }
    const sig = latin1Decoder.decode(sigBytes);
    if (sig !== compSig && sig !== infoSig) return null;

    const lenBytes = new Uint8Array(4);
    for (let i = 0; i < 4; i++) {
      const b = reader.nextByte();
      if (b === null) return null;
      lenBytes[i] = b;
    }
    const bitLen = new DataView(lenBytes.buffer).getUint32(0, false);
    if (bitLen === 0 || bitLen % 8 !== 0) return null;
    const byteLen = bitLen / 8;
    if (byteLen > MAX_STEALTH_BYTES || bitLen > reader.remainingBits()) return null;

    const payload = new Uint8Array(byteLen);
    for (let i = 0; i < byteLen; i++) {
      const b = reader.nextByte();
      if (b === null) return null;
      payload[i] = b;
    }

    const rawBytes = sig === compSig ? await decompressBytes(payload, 'gzip') : payload;
    const jsonText = utf8Decoder.decode(rawBytes).trim();
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    const chunks: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string') chunks[k] = v;
      else if (v && typeof v === 'object') chunks[k] = JSON.stringify(v);
    }
    return { chunks, mode };
  };

  try {
    const alphaHit = await tryReader(createAlphaBitReader(rgba, width, height), STEALTH_ALPHA_COMP, STEALTH_ALPHA_INFO, 'stealth-alpha');
    if (alphaHit) return alphaHit;
  } catch { /* fallback to rgb */ }

  try {
    const rgbHit = await tryReader(createRgbBitReader(rgba, width, height), STEALTH_RGB_COMP, STEALTH_RGB_INFO, 'stealth-rgb');
    if (rgbHit) return rgbHit;
  } catch { /* no stealth data */ }

  return null;
}

// ------------------------------------------------ 3. NAI 权重感知分词与画师/外貌智能归类 ---

/**
 * 权重感知逗号切分器：
 * 保持 NovelAI 的 `1.2::artist:a, artist:b::`、`-0.8::feet::`、`{a, b}`、`[a, b]` 内部逗号不断裂！
 */
export function tokenizeNaiTags(raw: string): string[] {
  if (!raw) return [];
  const src = String(raw).replace(/\r\n/g, '\n');
  const out: string[] = [];
  let buf = '';
  let braceDepth = 0;
  let bracketDepth = 0;
  let inWeightBlock = false;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    // 检测 `::` 开启与闭合（NAI 语法：`数字::内容::`）
    if (ch === ':' && src[i + 1] === ':') {
      buf += '::';
      i++;
      if (inWeightBlock) {
        inWeightBlock = false;
      } else {
        // 仅当前面带权重数字（例如 `0.8::`、`-1::`）时进入成对闭合模式
        const before = buf.slice(0, -2).trim();
        if (/^[+-]?\d+(?:\.\d+)?$/.test(before)) {
          inWeightBlock = true;
        }
      }
      continue;
    }
    if (ch === '{') braceDepth++;
    else if (ch === '}' && braceDepth > 0) braceDepth--;
    else if (ch === '[') bracketDepth++;
    else if (ch === ']' && bracketDepth > 0) bracketDepth--;

    const isSep = (ch === ',' || ch === '\n') && !inWeightBlock && braceDepth === 0 && bracketDepth === 0;
    if (isSep) {
      const cleaned = buf.trim();
      if (cleaned) out.push(cleaned);
      buf = '';
    } else {
      buf += ch;
    }
  }
  const tail = buf.trim();
  if (tail) out.push(tail);

  // 去重（不破坏原始大小写与权重包裹）
  const seen = new Set<string>();
  const deduped: string[] = [];
  for (const t of out) {
    const k = t.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    deduped.push(t);
  }
  return deduped;
}

/** 剥离单个 Tag 外层的 NAI 权重壳（`1.1::tag::`、`{{tag}}`、`[[tag]]`、`(tag:1.1)`）以便做语义分类 */
export function unwrapTagCore(tag: string): string {
  let s = String(tag ?? '').trim();
  const wMatch = s.match(/^[+-]?\d+(?:\.\d+)?::([\s\S]*?)::$/);
  if (wMatch) s = wMatch[1].trim();
  s = s.replace(/^[{\[(]+/, '').replace(/[}\])]+$/, '').trim();
  s = s.replace(/:\s*[+-]?\d+(?:\.\d+)?$/, '').trim();
  return s.toLowerCase().replace(/_/g, ' ');
}

const QUALITY_EXACT = new Set([
  'masterpiece',
  'best quality',
  'amazing quality',
  'great quality',
  'high quality',
  'very aesthetic',
  'aesthetic',
  'absurdres',
  'highres',
  'ultra-detailed',
  'extremely detailed',
  'no text',
  'location',
  'rating:general',
  'rating:sensitive',
  'rating:questionable',
  'rating:explicit',
  'safe',
  'general',
  'sensitive',
  'nsfw',
  'official art',
  'novel illustration',
  'light novel illustration',
  'key visual',
  'anime screenshot',
  'anime coloring',
  'cel shading',
  'painterly',
  'impasto',
  'watercolor (medium)',
  'oil painting (medium)',
  'digital media (artwork)',
  'delicate lineart',
  'fine lineart',
  'clean lineart',
  'soft shading',
  'vibrant colors',
  'pastel colors',
  'muted colors',
]);

const ATMOSPHERE_PATTERNS = [
  /\blighting\b/,
  /\blight\s+particles\b/,
  /\bdepth of field\b/,
  /\bbokeh\b/,
  /\bchromatic aberration\b/,
  /\bfilm grain\b/,
  /\bhalftone\b/,
  /\bbloom\b/,
  /\blens flare\b/,
  /\btyndall\b/,
  /\bbacklighting\b/,
  /\brim light\b/,
  /\bvolumetric\b/,
  /\bchiaroscuro\b/,
  /\bshadow\b/,
  /\bsunlight\b/,
  /\bmoonlight\b/,
  /^year \d{4}$/,
];

const SUBJECT_COUNT_SET = new Set([
  '1girl', '1boy', '1other', '2girls', '2boys', '1girl 1boy', '1boy 1girl',
  'multiple girls', 'multiple boys', 'solo', 'duo', 'trio', 'group', 'no humans', 'scenery',
]);

const APPEARANCE_PATTERNS = [
  /\bhair\b/, /\bbangs\b/, /\bponytail\b/, /\btwintails\b/, /\bbraid\b/, /\bahoge\b/, /\bbun\b/, /\bupdo\b/, /\bob cut\b/, /\bmullet\b/, /\bsidelocks\b/,
  /\beyes\b/, /\bheterochromia\b/, /\bpupils\b/, /\beyelashes\b/, /\beyebrows\b/, /\bsclera\b/, /\beyeshadow\b/,
  /\bmole\b/, /\bfreckles\b/, /\bscar\b/, /\btattoo\b/, /\bfangs\b/, /\bpointy ears\b/, /\banimal ears\b/, /\bcat ears\b/, /\bfox ears\b/, /\bdog ears\b/, /\bwolf ears\b/, /\brabbit ears\b/,
  /\bhorns\b/, /\bwings\b/, /\btail\b/, /\bhalo\b/,
  /\bskin\b/, /\bpale\b/, /\btan\b/,
  /\btall\b/, /\bshort\b/, /\bslender\b/, /\bmuscular\b/, /\bpetite\b/, /\bplump\b/, /\bcurvy\b/, /\bflat chest\b/, /\bsmall breasts\b/, /\bmedium breasts\b/, /\blarge breasts\b/, /\bpectorals\b/, /\babs\b/, /\bmature male\b/, /\bmature female\b/, /\byoung\b/, /\bish\b/,
  /\bglasses\b/, /\bsunglasses\b/, /\beyepatch\b/, /\bmonocle\b/, /\bfacial hair\b/, /\bbeard\b/, /\bstubble\b/,
];

const OUTFIT_PATTERNS = [
  /\bshirt\b/, /\bt-shirt\b/, /\bblouse\b/, /\bsweater\b/, /\bhoodie\b/, /\bcardigan\b/, /\bjacket\b/, /\bcoat\b/, /\bblazer\b/, /\bvest\b/, /\bsuit\b/, /\btuxedo\b/,
  /\bdress\b/, /\bskirt\b/, /\bpants\b/, /\btrousers\b/, /\bjeans\b/, /\bshorts\b/, /\bleggings\b/, /\bpantyhose\b/, /\bthighhighs\b/, /\bsocks\b/, /\bstockings\b/,
  /\buniform\b/, /\bserafuku\b/, /\bkimono\b/, /\byukata\b/, /\bhanfu\b/, /\bcheongsam\b/, /\barmor\b/, /\bcape\b/, /\bcloak\b/, /\bapron\b/, /\bswimsuit\b/, /\bbikini\b/,
  /\bnecktie\b/, /\bbowtie\b/, /\bribbon\b/, /\bscarf\b/, /\bchoker\b/, /\bnecklace\b/, /\bearrings\b/, /\bbracelet\b/, /\bring\b/, /\bwatch\b/, /\bcollar\b/,
  /\bgloves\b/, /\bmittens\b/, /\bsleeves\b/, /\bbelt\b/, /\bhat\b/, /\bcap\b/, /\bberet\b/, /\bhood\b/, /\bheadband\b/, /\bhairband\b/, /\bhairclip\b/, /\bhair ornament\b/, /\bcrown\b/,
  /\bshoes\b/, /\bboots\b/, /\bsneakers\b/, /\bloafers\b/, /\bheels\b/, /\bsandals\b/,
];

function isExplicitArtistToken(rawTag: string, core: string): boolean {
  if (/(?:^|[,{\[\s:])artist\s*:/i.test(rawTag)) return true;
  if (/^by\s+[a-z0-9_]/i.test(core)) return true;
  if (/\(artist\)/i.test(rawTag)) return true;
  return false;
}

function isQualityToken(core: string): boolean {
  if (QUALITY_EXACT.has(core)) return true;
  // 诸如 -0.8::feet:: 在 NAI V4.5 Curated 官方质量后缀中常见
  return false;
}

function isAtmosphereToken(core: string): boolean {
  return ATMOSPHERE_PATTERNS.some((re) => re.test(core));
}

function isAppearanceToken(core: string): boolean {
  return APPEARANCE_PATTERNS.some((re) => re.test(core));
}

function isOutfitToken(core: string): boolean {
  return OUTFIT_PATTERNS.some((re) => re.test(core));
}

function inferSubjectFromTags(tokens: string[]): '1girl' | '1boy' | '1other' {
  for (const t of tokens) {
    const c = unwrapTagCore(t);
    if (c === '1boy' || c === '2boys' || c === 'multiple boys' || c.includes('male')) return '1boy';
    if (c === '1girl' || c === '2girls' || c === 'multiple girls' || c.includes('female')) return '1girl';
    if (c === '1other') return '1other';
  }
  return '1girl';
}

/**
 * 拆分单个人物的 Tag 串为「主体性别 + 静态外貌 + 服饰 + 动态表情动作」
 */
export function splitCharacterAppearanceTags(rawPrompt: string): AppearanceSplitSuggestion {
  const tokens = tokenizeNaiTags(rawPrompt);
  const subjectTag = inferSubjectFromTags(tokens);
  const appearance: string[] = [];
  const outfit: string[] = [];
  const dynamic: string[] = [];

  for (const t of tokens) {
    const core = unwrapTagCore(t);
    if (!core || SUBJECT_COUNT_SET.has(core)) continue;
    if (isExplicitArtistToken(t, core) || isQualityToken(core)) continue;
    if (isOutfitToken(core)) {
      outfit.push(t);
    } else if (isAppearanceToken(core)) {
      appearance.push(t);
    } else {
      dynamic.push(t);
    }
  }

  return {
    subjectTag,
    tags: appearance.join(', '),
    outfitTags: outfit.join(', '),
    dynamicTags: dynamic.join(', '),
  };
}

/**
 * 拆分全局正向词为「画师串 Prefix / 质量光影 Suffix / 内容词」：
 * - 显式 `artist:...` 与质量词直接归入画风；
 * - 在 NAI 常见写法中，开头在 `1girl`/`1boy`/`2boys`/`solo`/`scenery` 之前或紧跟画师串的带权重短词（如 `0.8::nnmbpx::`、`0.4::dayama::`），
 *   只要不是外貌/服装/人数/明显动作词，也会智能归入画师串候选！
 */
export function splitNaiPromptRoles(opts: {
  basePrompt: string;
  negativePrompt: string;
  hasCharPartitions: boolean;
}): StyleSplitSuggestion {
  const tokens = tokenizeNaiTags(opts.basePrompt);
  const prefix: string[] = [];
  const suffix: string[] = [];
  const content: string[] = [];

  let seenSubjectOrScene = false;
  let seenAnyArtist = false;

  for (let i = 0; i < tokens.length; i++) {
    const raw = tokens[i];
    const core = unwrapTagCore(raw);
    if (!core) continue;

    if (SUBJECT_COUNT_SET.has(core)) {
      seenSubjectOrScene = true;
      content.push(raw);
      continue;
    }

    if (isExplicitArtistToken(raw, core)) {
      seenAnyArtist = true;
      prefix.push(raw);
      continue;
    }

    if (isQualityToken(core)) {
      // 正面质量与画风词统一归入第 2 格「正面提示词 / 质量词」(suffixTags)，让第 1 格保持纯净画师串
      suffix.push(raw);
      continue;
    }

    if (isAtmosphereToken(core)) {
      suffix.push(raw);
      continue;
    }

    // 启发式识别无 `artist:` 前缀的 NAI 权重画师名（例如 `0.8::nnmbpx::`, `{ke-ta}`, `healthyman`）：
    // 条件：带有 `数字::...::` 权重，且不是外貌/服装/常见动作构图词，位于前段或已有画师串邻近区
    const hasNaiWeight = /^[+-]?\d+(?:\.\d+)?::[\s\S]+::$/.test(raw);
    const looksLikePoseOrScene = /\b(sitting|standing|lying|walking|running|looking|smiling|blushing|open mouth|closed eyes|upper body|cowboy shot|full body|close-up|from |indoors|outdoors|room|sky|cloud|tree|water|car|window|bed|chair|table|street|night|day|rain|snow)\b/.test(core);
    if (
      hasNaiWeight &&
      !isAppearanceToken(core) &&
      !isOutfitToken(core) &&
      !looksLikePoseOrScene &&
      (!seenSubjectOrScene || opts.hasCharPartitions || seenAnyArtist)
    ) {
      prefix.push(raw);
      seenAnyArtist = true;
      continue;
    }

    content.push(raw);
  }

  return {
    prefixTags: prefix.join(', '),
    suffixTags: suffix.join(', '),
    negativeTags: opts.negativePrompt.trim(),
    contentTags: content.join(', '),
  };
}

// ------------------------------------------------ 4. 模型映射与统一归一化 ---

export function inferNaiModelFromMeta(sourceRaw: string | undefined, commentObj: Record<string, unknown> | null): string | undefined {
  const s = String(sourceRaw ?? '').toLowerCase();
  const isCurated = s.includes('curated');
  if (s.includes('v5') || s.includes('diffusion 5')) {
    if (s.includes('medium')) return 'nai-diffusion-5-full-medium';
    return isCurated ? 'nai-diffusion-5-curated' : 'nai-diffusion-5-full';
  }
  if (s.includes('v4.5') || s.includes('4.5') || s.includes('4-5')) {
    return isCurated ? 'nai-diffusion-4-5-curated' : 'nai-diffusion-4-5-full';
  }
  if (s.includes('v4') || s.includes('diffusion 4')) {
    return isCurated ? 'nai-diffusion-4-curated-preview' : 'nai-diffusion-4-full';
  }
  if (s.includes('v3') || s.includes('anime v3')) {
    return 'nai-diffusion-3';
  }
  if (commentObj) {
    const pv = Number(commentObj.params_version);
    if (pv === 4) return 'nai-diffusion-5-full';
    if ('v4_prompt' in commentObj) return 'nai-diffusion-4-5-full';
    if ('uc' in commentObj || 'noise_schedule' in commentObj) return 'nai-diffusion-3';
  }
  return undefined;
}

function parseSdWebuiParameters(raw: string): Omit<ParsedAiImageMeta, 'carrier' | 'rawChunks' | 'styleSuggestion' | 'primaryAppearance'> | null {
  const text = String(raw ?? '').trim();
  if (!text) return null;
  const negMarker = '\nNegative prompt:';
  const stepsMarker = '\nSteps:';
  const negIdx = text.indexOf(negMarker);
  const stepsIdx = text.lastIndexOf(stepsMarker);
  if (negIdx === -1 && stepsIdx === -1) return null;

  const basePrompt = negIdx !== -1
    ? text.slice(0, negIdx).trim()
    : stepsIdx !== -1
      ? text.slice(0, stepsIdx).trim()
      : text;

  let negativePrompt = '';
  if (negIdx !== -1) {
    const negStart = negIdx + negMarker.length;
    negativePrompt = (stepsIdx > negIdx ? text.slice(negStart, stepsIdx) : text.slice(negStart)).trim();
  }

  const kvLine = stepsIdx !== -1 ? text.slice(stepsIdx + 1).trim() : '';
  const kv: Record<string, string> = {};
  for (const part of kvLine.split(/,\s*(?=[A-Za-z0-9 _-]+:\s)/)) {
    const m = part.match(/^([^:]+):\s*(.+)$/);
    if (m) kv[m[1].trim().toLowerCase()] = m[2].trim();
  }

  let width: number | undefined;
  let height: number | undefined;
  if (kv.size) {
    const sm = kv.size.match(/^(\d+)\s*x\s*(\d+)$/i);
    if (sm) {
      width = Number(sm[1]);
      height = Number(sm[2]);
    }
  }

  return {
    generator: 'sdwebui',
    software: 'SD WebUI / Forge',
    source: kv.model,
    basePrompt,
    fullPrompt: basePrompt,
    negativePrompt,
    charPartitions: [],
    steps: kv.steps ? Number(kv.steps) : undefined,
    cfgScale: kv['cfg scale'] ? Number(kv['cfg scale']) : undefined,
    sampler: kv.sampler,
    seed: kv.seed ? Number(kv.seed) : undefined,
    width,
    height,
    noiseSchedule: kv['schedule type'],
  };
}

/**
 * 将读取到的文本块字典（来自 PNG 块、Stealth 隐写或 WebP EXIF）归一化为结构化 `ParsedAiImageMeta`。
 * 若不包含任何可识别的生图信息（如普通风景照或仅有 `chara`/`ccv3` 的纯角色卡），返回 `null`。
 */
export function parseAiImageChunks(
  chunks: Record<string, string>,
  carrier: MetadataCarrier = 'png-chunk',
  fallbackDim?: { width?: number; height?: number },
): ParsedAiImageMeta | null {
  if (!chunks || typeof chunks !== 'object') return null;

  // 1) NovelAI 格式检测（Software=NovelAI 或 Comment JSON 含 prompt/uc/v4_prompt 或 Source 含 NovelAI）
  let commentObj: Record<string, unknown> | null = null;
  if (chunks.Comment) {
    try {
      const parsed = JSON.parse(chunks.Comment);
      if (parsed && typeof parsed === 'object') commentObj = parsed as Record<string, unknown>;
    } catch { /* non-JSON Comment */ }
  }

  const isNovelAi =
    String(chunks.Software ?? '').toLowerCase().includes('novelai') ||
    String(chunks.Source ?? '').toLowerCase().includes('novelai') ||
    Boolean(commentObj && ('v4_prompt' in commentObj || 'uc' in commentObj || 'noise_schedule' in commentObj));

  if (isNovelAi || (commentObj && typeof commentObj.prompt === 'string')) {
    const v4Prompt = commentObj?.v4_prompt && typeof commentObj.v4_prompt === 'object'
      ? (commentObj.v4_prompt as Record<string, unknown>)
      : null;
    const v4Cap = v4Prompt?.caption && typeof v4Prompt.caption === 'object'
      ? (v4Prompt.caption as Record<string, unknown>)
      : null;
    const v4Neg = commentObj?.v4_negative_prompt && typeof commentObj.v4_negative_prompt === 'object'
      ? (commentObj.v4_negative_prompt as Record<string, unknown>)
      : null;
    const v4NegCap = v4Neg?.caption && typeof v4Neg.caption === 'object'
      ? (v4Neg.caption as Record<string, unknown>)
      : null;

    let basePrompt = String(
      v4Cap?.base_caption ?? commentObj?.prompt ?? chunks.Description ?? '',
    ).trim();
    const negativePrompt = String(
      v4NegCap?.base_caption ?? commentObj?.uc ?? commentObj?.negative_prompt ?? '',
    ).trim();

    // 解析角色分区 char_captions / characterPrompts
    const charPartitions: ParsedCharPartition[] = [];
    const rawCharCaps = Array.isArray(v4Cap?.char_captions) ? (v4Cap!.char_captions as unknown[]) : [];
    const rawNegCaps = Array.isArray(v4NegCap?.char_captions) ? (v4NegCap!.char_captions as unknown[]) : [];
    const fallbackCharPrompts = Array.isArray(commentObj?.characterPrompts) ? (commentObj!.characterPrompts as unknown[]) : [];
    if (!rawCharCaps.length && !fallbackCharPrompts.length) {
      const [scene, ...parts] = basePrompt.split(/\s*\|\s*(?=Character\s+\d+\s*[:：])/i);
      if (parts.length && parts.every((part, i) => Number(/^Character\s+(\d+)\s*[:：]\s*\S/i.exec(part)?.[1]) === i + 1)) {
        basePrompt = scene.trim();
        for (const part of parts) fallbackCharPrompts.push({ prompt: part.replace(/^Character\s+\d+\s*[:：]\s*/i, '') });
      }
    }

    if (rawCharCaps.length > 0) {
      for (let i = 0; i < rawCharCaps.length; i++) {
        const item = rawCharCaps[i];
        if (!item || typeof item !== 'object') continue;
        const o = item as Record<string, unknown>;
        const cp = String(o.char_caption ?? '').trim();
        if (!cp) continue;
        const negItem = rawNegCaps[i] && typeof rawNegCaps[i] === 'object' ? (rawNegCaps[i] as Record<string, unknown>) : null;
        const negCp = String(negItem?.char_caption ?? '').trim();
        const centers = Array.isArray(o.centers) && o.centers[0] && typeof o.centers[0] === 'object'
          ? (o.centers[0] as Record<string, unknown>)
          : null;
        const split = splitCharacterAppearanceTags(cp);
        charPartitions.push({
          index: charPartitions.length + 1,
          prompt: cp,
          negativePrompt: negCp,
          center: {
            x: Number.isFinite(Number(centers?.x)) ? Number(centers!.x) : 0.5,
            y: Number.isFinite(Number(centers?.y)) ? Number(centers!.y) : 0.5,
          },
          subjectTag: split.subjectTag,
          appearanceTags: split.tags,
          outfitTags: split.outfitTags,
          dynamicTags: split.dynamicTags,
        });
      }
    } else if (fallbackCharPrompts.length > 0) {
      for (let i = 0; i < fallbackCharPrompts.length; i++) {
        const item = fallbackCharPrompts[i];
        if (!item || typeof item !== 'object') continue;
        const o = item as Record<string, unknown>;
        if (o.enabled === false) continue;
        const cp = String(o.prompt ?? '').trim();
        if (!cp) continue;
        const centerObj = o.center && typeof o.center === 'object' ? (o.center as Record<string, unknown>) : null;
        const split = splitCharacterAppearanceTags(cp);
        charPartitions.push({
          index: charPartitions.length + 1,
          prompt: cp,
          negativePrompt: String(o.uc ?? '').trim(),
          center: {
            x: Number.isFinite(Number(centerObj?.x)) ? Number(centerObj!.x) : 0.5,
            y: Number.isFinite(Number(centerObj?.y)) ? Number(centerObj!.y) : 0.5,
          },
          subjectTag: split.subjectTag,
          appearanceTags: split.tags,
          outfitTags: split.outfitTags,
          dynamicTags: split.dynamicTags,
        });
      }
    }

    if (!basePrompt && !charPartitions.length) return null;

    const fullPrompt = charPartitions.length > 0
      ? [basePrompt, ...charPartitions.map((c) => c.prompt)].filter(Boolean).join(', ')
      : basePrompt;

    const styleSuggestion = splitNaiPromptRoles({
      basePrompt,
      negativePrompt,
      hasCharPartitions: charPartitions.length > 0,
    });

    const primaryAppearance: AppearanceSplitSuggestion = charPartitions.length > 0
      ? {
          subjectTag: charPartitions[0].subjectTag,
          tags: charPartitions[0].appearanceTags,
          outfitTags: charPartitions[0].outfitTags,
          dynamicTags: charPartitions[0].dynamicTags,
        }
      : splitCharacterAppearanceTags(styleSuggestion.contentTags || basePrompt);

    const numOrUndef = (v: unknown): number | undefined => {
      const n = Number(v);
      return v !== undefined && v !== null && v !== '' && Number.isFinite(n) ? n : undefined;
    };

    const skipSigma = commentObj?.skip_cfg_above_sigma;
    const varietyBoost = skipSigma !== undefined && skipSigma !== null && Number(skipSigma) > 0;

    return {
      generator: isNovelAi ? 'novelai' : 'unknown',
      carrier,
      software: chunks.Software || (isNovelAi ? 'NovelAI' : undefined),
      source: chunks.Source,
      inferredNaiModel: isNovelAi ? inferNaiModelFromMeta(chunks.Source, commentObj) : undefined,
      basePrompt,
      fullPrompt,
      negativePrompt,
      charPartitions,
      steps: numOrUndef(commentObj?.steps),
      cfgScale: numOrUndef(commentObj?.scale ?? commentObj?.cfg_scale),
      sampler: typeof commentObj?.sampler === 'string' ? commentObj.sampler : undefined,
      seed: numOrUndef(commentObj?.seed),
      width: numOrUndef(commentObj?.width) ?? fallbackDim?.width,
      height: numOrUndef(commentObj?.height) ?? fallbackDim?.height,
      noiseSchedule: typeof commentObj?.noise_schedule === 'string' ? commentObj.noise_schedule : undefined,
      cfgRescale: numOrUndef(commentObj?.cfg_rescale),
      smea: typeof commentObj?.sm === 'boolean' ? commentObj.sm : undefined,
      dyn: typeof commentObj?.sm_dyn === 'boolean' ? commentObj.sm_dyn : undefined,
      varietyBoost,
      useCoords: Boolean(v4Prompt?.use_coords ?? commentObj?.use_coords),
      styleSuggestion,
      primaryAppearance,
      rawChunks: chunks,
    };
  }

  // 2) SD WebUI / Forge `parameters` 兼容
  if (chunks.parameters) {
    const sd = parseSdWebuiParameters(chunks.parameters);
    if (sd) {
      const styleSuggestion = splitNaiPromptRoles({
        basePrompt: sd.basePrompt,
        negativePrompt: sd.negativePrompt,
        hasCharPartitions: false,
      });
      return {
        ...sd,
        width: sd.width ?? fallbackDim?.width,
        height: sd.height ?? fallbackDim?.height,
        carrier,
        styleSuggestion,
        primaryAppearance: splitCharacterAppearanceTags(styleSuggestion.contentTags || sd.basePrompt),
        rawChunks: chunks,
      };
    }
  }

  // 3) ComfyUI `prompt` 节点图基础提取兼容
  if (chunks.prompt) {
    try {
      const graph = JSON.parse(chunks.prompt) as Record<string, unknown>;
      const texts: string[] = [];
      let steps: number | undefined;
      let cfgScale: number | undefined;
      let sampler: string | undefined;
      let seed: number | undefined;
      for (const node of Object.values(graph)) {
        if (!node || typeof node !== 'object') continue;
        const n = node as Record<string, unknown>;
        const ct = String(n.class_type ?? '');
        const inp = n.inputs && typeof n.inputs === 'object' ? (n.inputs as Record<string, unknown>) : {};
        if (ct.includes('CLIPTextEncode') && typeof inp.text === 'string' && inp.text.trim()) {
          texts.push(inp.text.trim());
        }
        if (ct.includes('KSampler')) {
          if (typeof inp.steps === 'number') steps = inp.steps;
          if (typeof inp.cfg === 'number') cfgScale = inp.cfg;
          if (typeof inp.sampler_name === 'string') sampler = inp.sampler_name;
          if (typeof inp.seed === 'number') seed = inp.seed;
        }
      }
      if (texts.length > 0) {
        const basePrompt = texts[0];
        const negativePrompt = texts[1] ?? '';
        const styleSuggestion = splitNaiPromptRoles({ basePrompt, negativePrompt, hasCharPartitions: false });
        return {
          generator: 'comfyui',
          carrier,
          software: 'ComfyUI',
          basePrompt,
          fullPrompt: basePrompt,
          negativePrompt,
          charPartitions: [],
          steps,
          cfgScale,
          sampler,
          seed,
          width: fallbackDim?.width,
          height: fallbackDim?.height,
          styleSuggestion,
          primaryAppearance: splitCharacterAppearanceTags(styleSuggestion.contentTags || basePrompt),
          rawChunks: chunks,
        };
      }
    } catch { /* ignore invalid comfy json */ }
  }

  return null;
}

// ------------------------------------------------ 5. 可选 AI 辅助精筛（画风串 & 静态外貌） ---

export function buildAiPromptRefineRequest(rawTags: string, mode: 'style' | 'appearance'): { system: string; user: string } {
  if (mode === 'style') {
    return {
      system: [
        '你是 NovelAI 画师串与画风拆解专家。请从给定的一整段绘画 Tag 中，分别挑出「纯画师名/画师权重串」和「通用正向画风/上色质感/光影质量词」，彻底剔除具体人物特征（1girl/1boy、发色、瞳色、发型、衣服、表情、具体动作、场景地点物体），输出严格 JSON：',
        '{',
        '  "suggestedName": "8字以内的中文画风简短命名（如 清透日系厚涂 / 冷调电影感）",',
        '  "prefixTags": "仅保留原权重的纯画师串（如 0.8::artist:xxx::, 0.5::nnmbpx::；若原串无画师词则填 \\"\\")",',
        '  "suffixTags": "通用正向画风、上色质感、画质与光影增强词（如 masterpiece, best quality, painterly, cinematic lighting, depth of field...）"',
        '}',
        '硬性要求：原封不动保留画师词原本的 `数字::...::`、`{}`、`[]` 权重写法，不要凭空编造原串里没有的画师名，也不要把 masterpiece / best quality 等质量词混进 prefixTags。只输出 JSON。',
      ].join('\n'),
      user: `原图正向 Tag：\n${rawTags.slice(0, 3500)}`,
    };
  }
  return {
    system: [
      '你是 NovelAI 角色外貌锚点提炼专家。请从给定的一段生图 Tag 中，剔除画师名、质量词、临时动作表情（如 smiling, blushing, sitting, driving）和背景环境词，只提炼该人物可复用的「静态固定外貌特征」与「当前代表服饰」，输出严格 JSON：',
      '{',
      '  "subjectTag": "1girl" | "1boy",',
      '  "tags": "发色、发型、瞳色、眼型、五官标志（泪痣/虎牙/兽耳/眼镜等）、身高体型、肤色等英文 Tag，逗号分隔",',
      '  "outfitTags": "衣服、鞋袜、常驻饰品等英文 Tag，逗号分隔"',
      '}',
      '只输出纯 JSON 对象，不要解释。',
    ].join('\n'),
    user: `原图人物相关 Tag：\n${rawTags.slice(0, 3500)}`,
  };
}

export function parseAiStyleRefineResponse(rawReply: string): { suggestedName: string; prefixTags: string; suffixTags: string } {
  const stripped = String(rawReply ?? '')
    .replace(/<(?:think|thinking|thought|reasoning)\b[^>]*>[\s\S]*?<\/(?:think|thinking|thought|reasoning)>/gi, '')
    .trim();
  const codeMatch = stripped.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = codeMatch ? codeMatch[1].trim() : stripped;
  const i = candidate.indexOf('{');
  const j = candidate.lastIndexOf('}');
  if (i === -1 || j <= i) throw new Error('AI 未返回有效的画风 JSON');
  const obj = JSON.parse(candidate.slice(i, j + 1)) as Record<string, unknown>;
  return {
    suggestedName: String(obj.suggestedName ?? '提取画风').trim().slice(0, 24) || '提取画风',
    prefixTags: tokenizeNaiTags(String(obj.prefixTags ?? '')).join(', '),
    suffixTags: tokenizeNaiTags(String(obj.suffixTags ?? '')).join(', '),
  };
}

export function parseAiAppearanceRefineResponse(rawReply: string): { subjectTag: '1girl' | '1boy' | '1other'; tags: string; outfitTags: string } {
  const stripped = String(rawReply ?? '')
    .replace(/<(?:think|thinking|thought|reasoning)\b[^>]*>[\s\S]*?<\/(?:think|thinking|thought|reasoning)>/gi, '')
    .trim();
  const codeMatch = stripped.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = codeMatch ? codeMatch[1].trim() : stripped;
  const i = candidate.indexOf('{');
  const j = candidate.lastIndexOf('}');
  if (i === -1 || j <= i) throw new Error('AI 未返回有效的外貌 JSON');
  const obj = JSON.parse(candidate.slice(i, j + 1)) as Record<string, unknown>;
  const rawSub = String(obj.subjectTag ?? '1girl').toLowerCase();
  const subjectTag: '1girl' | '1boy' | '1other' = rawSub.includes('boy') ? '1boy' : rawSub.includes('other') ? '1other' : '1girl';
  return {
    subjectTag,
    tags: splitCleanTags(String(obj.tags ?? '')).join(', '),
    outfitTags: splitCleanTags(String(obj.outfitTags ?? '')).join(', '),
  };
}

// ------------------------------------------------ 4. 三层彻底去元数据与隐写水印抹除 ---

const STRIPPABLE_PNG_CHUNKS = new Set(['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME']);

/**
 * 字节级剥离 PNG 文件中的 `tEXt`、`zTXt`、`iTXt`、`eXIf`、`tIME` 元数据块，保留完整图像块与色彩配置块。
 */
export function stripPngMetadataChunks(bytes: Uint8Array): Uint8Array {
  if (!isPngBytes(bytes)) return bytes;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const keptSlices: Array<{ start: number; end: number }> = [{ start: 0, end: 8 }];
  let p = 8;
  let strippedAny = false;

  while (p + 12 <= bytes.length) {
    const len = view.getUint32(p, false);
    const chunkTotal = 12 + len;
    if (p + chunkTotal > bytes.length) {
      // 异常截断尾部原样返回避免破坏二进制
      return bytes;
    }
    const type = latin1Decoder.decode(bytes.subarray(p + 4, p + 8));
    if (STRIPPABLE_PNG_CHUNKS.has(type)) {
      strippedAny = true;
    } else {
      keptSlices.push({ start: p, end: p + chunkTotal });
    }
    p += chunkTotal;
    if (type === 'IEND') break;
  }

  if (!strippedAny) return bytes;
  const totalLen = keptSlices.reduce((acc, s) => acc + (s.end - s.start), 0);
  const out = new Uint8Array(totalLen);
  let offset = 0;
  for (const s of keptSlices) {
    out.set(bytes.subarray(s.start, s.end), offset);
    offset += s.end - s.start;
  }
  return out;
}

/**
 * 原地彻底抹除 RGBA 像素矩阵中的 `Stealth PNG Info` 隐写水印：
 * 1. 检测并覆盖 `stealth_pngcomp` / `stealth_pnginfo`（Alpha 透明通道按列最低位隐写，含签名头、长度字段与全部压缩载荷）；
 * 2. 若整张图为近不透明插图（所有像素 Alpha >= 254，即 NAI 隐写特征），统一归一化为 255 完全不透明，根绝任何残余 Alpha 最低位信息；
 * 3. 检测并归零 `stealth_rgbcomp` / `stealth_rgbinfo`（RGB 像素按列最低位隐写，仅在命中签名时抹除签名与载荷位，非隐写图 RGB 0 改动）。
 */
export function wipeStealthFromRgbaInPlace(
  rgba: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number,
): { wipedAlpha: boolean; wipedRgb: boolean; normalizedAlpha: boolean } {
  if (width <= 0 || height <= 0 || rgba.length < width * height * 4) {
    return { wipedAlpha: false, wipedRgb: false, normalizedAlpha: false };
  }

  let wipedAlpha = false;
  let wipedRgb = false;
  let normalizedAlpha = false;
  const totalPixels = width * height;

  // 1) Alpha 通道隐写检测与全流覆盖
  const alphaReader = createAlphaBitReader(rgba, width, height);
  const alphaSigBytes = new Uint8Array(15);
  let alphaSigOk = true;
  for (let i = 0; i < 15; i++) {
    const b = alphaReader.nextByte();
    if (b === null) {
      alphaSigOk = false;
      break;
    }
    alphaSigBytes[i] = b;
  }
  if (alphaSigOk) {
    const sig = latin1Decoder.decode(alphaSigBytes);
    if (sig === STEALTH_ALPHA_COMP || sig === STEALTH_ALPHA_INFO) {
      const lenBytes = new Uint8Array(4);
      for (let i = 0; i < 4; i++) lenBytes[i] = alphaReader.nextByte() ?? 0;
      const bitLen = new DataView(lenBytes.buffer).getUint32(0, false);
      const wipeBits = Math.min(totalPixels, 152 + Math.min(bitLen, MAX_STEALTH_BYTES * 8));
      let wiped = 0;
      for (let x = 0; x < width && wiped < wipeBits; x++) {
        for (let y = 0; y < height && wiped < wipeBits; y++) {
          rgba[(y * width + x) * 4 + 3] = 255;
          wiped++;
        }
      }
      wipedAlpha = true;
    }
  }

  // 2) 若所有像素 Alpha 均 >= 254（典型 NAI 254/255 隐写画布），统一拉平为 255
  let minAlpha = 255;
  for (let i = 3; i < totalPixels * 4; i += 4) {
    const a = rgba[i];
    if (a < minAlpha) {
      minAlpha = a;
      if (minAlpha < 254) break;
    }
  }
  if (minAlpha >= 254) {
    let changed = false;
    for (let i = 3; i < totalPixels * 4; i += 4) {
      if (rgba[i] !== 255) {
        rgba[i] = 255;
        changed = true;
      }
    }
    if (changed) normalizedAlpha = true;
  }

  // 3) RGB 通道隐写检测与全流最低位清零
  const rgbReader = createRgbBitReader(rgba, width, height);
  const rgbSigBytes = new Uint8Array(15);
  let rgbSigOk = true;
  for (let i = 0; i < 15; i++) {
    const b = rgbReader.nextByte();
    if (b === null) {
      rgbSigOk = false;
      break;
    }
    rgbSigBytes[i] = b;
  }
  if (rgbSigOk) {
    const sig = latin1Decoder.decode(rgbSigBytes);
    if (sig === STEALTH_RGB_COMP || sig === STEALTH_RGB_INFO) {
      const lenBytes = new Uint8Array(4);
      for (let i = 0; i < 4; i++) lenBytes[i] = rgbReader.nextByte() ?? 0;
      const bitLen = new DataView(lenBytes.buffer).getUint32(0, false);
      const wipeSamples = Math.min(totalPixels * 3, 152 + Math.min(bitLen, MAX_STEALTH_BYTES * 8));
      let wiped = 0;
      for (let x = 0; x < width && wiped < wipeSamples; x++) {
        for (let y = 0; y < height && wiped < wipeSamples; y++) {
          for (let c = 0; c < 3 && wiped < wipeSamples; c++) {
            const pos = (y * width + x) * 4 + c;
            rgba[pos] &= 0xfe;
            wiped++;
          }
        }
      }
      wipedRgb = true;
    }
  }

  return { wipedAlpha, wipedRgb, normalizedAlpha };
}
