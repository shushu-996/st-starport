/**
 * 智绘姬 (`st-chatu8`) 插图只读桥接器：
 * - 同时兼容智绘姬的两种存储模式：
 *   1. 默认浏览器本地 IndexedDB 模式（`jiuguanchucun !== "true"`，库名 `chatu8_gallery` 或旧版 `tupian`，表 `tupianhuancun`）；
 *   2. 酒馆服务端目录模式（`jiuguanchucun === "true"`，`extension_settings["st-chatu8"].jiuguanStorage` + `/user/images/chatu8/...`）；
 * - 自动扫描当前聊天各楼层 `extra.images`（含所有 Swipe）与正文内联 `<image>...</image>` / 自定义起止标签，按 MD5(tag) 还原插图进星绘画廊与配图抽屉；
 * - 自动过滤智绘姬内部伪装配置目录（`chatu8_config`、`chatu8List`）与 256px 重复缩略图（`thumb_*`），并在全角色相册提供「智绘姬本地图库」虚拟相册。
 */
import type { AssembledPrompt, DirectorScenePlan, IllustrationVersion, MessageIllustration } from '../../core/illust';
import { ctx, type Any } from '../../st/st';

export const CHATU8_LOCAL_ALBUM_FOLDER = '智绘姬本地图库';
export const CHATU8_INTERNAL_FOLDERS = new Set(['chatu8_config', 'chatu8List']);

export function isChatu8InternalFolder(folderName: string): boolean {
  return CHATU8_INTERNAL_FOLDERS.has(String(folderName ?? '').trim());
}

export function isChatu8ThumbnailFile(fileName: string): boolean {
  return /^thumb_[0-9a-f-]{8,}\.(?:jpe?g|png|webp|gif)$/i.test(String(fileName ?? '').trim());
}

export function isChatu8LocalRelPath(pathOrUrl: string): boolean {
  return String(pathOrUrl ?? '').trim().startsWith('chatu8-idb://');
}

// ------------------------------------------------ RFC 1321 Pure-TS MD5 ---

const MD5_S = [
  7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
  5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
  4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
  6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
];

const MD5_K = (() => {
  const table = new Uint32Array(64);
  for (let i = 0; i < 64; i++) {
    table[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
  }
  return table;
})();

function rotl32(x: number, n: number): number {
  return ((x << n) | (x >>> (32 - n))) >>> 0;
}

/** 计算 UTF-8 字符串的 32 位小写十六进制 MD5（与智绘姬 `SparkMD5.hash` / `CryptoJS.MD5` 一致） */
export function md5Hex(input: string): string {
  const bytes = new TextEncoder().encode(String(input ?? ''));
  const bitLenLo = (bytes.length * 8) >>> 0;
  const bitLenHi = Math.floor((bytes.length * 8) / 0x100000000) >>> 0;
  const totalLen = (((bytes.length + 8) >>> 6) + 1) << 6;
  const buf = new Uint8Array(totalLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;

  const view = new DataView(buf.buffer);
  view.setUint32(totalLen - 8, bitLenLo, true);
  view.setUint32(totalLen - 4, bitLenHi, true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;
  const M = new Uint32Array(16);

  for (let offset = 0; offset < totalLen; offset += 64) {
    for (let j = 0; j < 16; j++) {
      M[j] = view.getUint32(offset + j * 4, true);
    }
    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;

    for (let i = 0; i < 64; i++) {
      let F: number;
      let g: number;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }
      const sum = (A + F + MD5_K[i] + M[g]) >>> 0;
      A = D;
      D = C;
      C = B;
      B = (B + rotl32(sum, MD5_S[i])) >>> 0;
    }

    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const out = new Uint8Array(16);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, a0, true);
  outView.setUint32(4, b0, true);
  outView.setUint32(8, c0, true);
  outView.setUint32(12, d0, true);
  return Array.from(out, (b) => b.toString(16).padStart(2, '0')).join('');
}

// ------------------------------------------------ 楼层标签提取 ---

export interface ExtractedChatu8Tag {
  tag: string;
  isHistory: boolean;
}

function escapeRegExp(raw: string): string {
  return raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function extractChatu8TagsFromMessage(
  msg: Any,
  opts?: { startTag?: string; endTag?: string },
): ExtractedChatu8Tag[] {
  if (!msg || typeof msg !== 'object') return [];
  const startTag = String(opts?.startTag ?? 'image###').trim();
  const endTag = String(opts?.endTag ?? '###').trim();
  const activeSwipeIdx = typeof msg.swipe_id === 'number' && msg.swipe_id >= 0 ? msg.swipe_id : 0;
  const activeSwipeKey = String(activeSwipeIdx);

  const byTrimmed = new Map<string, { tag: string; isHistory: boolean }>();
  const record = (rawTag: unknown, isHistory: boolean) => {
    if (typeof rawTag !== 'string') return;
    const trimmed = rawTag.trim();
    if (!trimmed) return;
    const prev = byTrimmed.get(trimmed);
    if (!prev) {
      byTrimmed.set(trimmed, { tag: rawTag, isHistory });
    } else if (prev.isHistory && !isHistory) {
      byTrimmed.set(trimmed, { tag: rawTag, isHistory: false });
    }
  };

  // 1. 优先读取智绘姬写入楼层的 extra.images[swipeKey] = [{ tag, regex, locked }]
  const extraImages = msg.extra?.images;
  if (extraImages && typeof extraImages === 'object' && !Array.isArray(extraImages)) {
    for (const [swipeKey, arr] of Object.entries(extraImages as Record<string, unknown>)) {
      if (!Array.isArray(arr)) continue;
      const isHistory = swipeKey !== activeSwipeKey;
      for (const item of arr) {
        if (item && typeof item === 'object' && 'tag' in item) {
          record((item as { tag?: unknown }).tag, isHistory);
        }
      }
    }
  }

  // 2. 同时扫描正文与历史 Swipe 中的 <image>...</image> 及自定义起止标记
  const patterns: RegExp[] = [/<image>([\s\S]*?)<\/image>/gi];
  if (
    startTag
    && endTag
    && !(startTag.toLowerCase() === '<image>' && endTag.toLowerCase() === '</image>')
  ) {
    patterns.push(new RegExp(`${escapeRegExp(startTag)}([\\s\\S]*?)${escapeRegExp(endTag)}`, 'gi'));
  }

  const scanText = (text: unknown, isHistory: boolean) => {
    if (typeof text !== 'string' || !text) return;
    for (const baseRe of patterns) {
      const re = new RegExp(baseRe.source, baseRe.flags);
      let m: RegExpExecArray | null;
      while ((m = re.exec(text)) !== null) {
        record(m[1], isHistory);
      }
    }
  };

  scanText(msg.mes, false);
  if (Array.isArray(msg.swipes)) {
    msg.swipes.forEach((swText: unknown, idx: number) => {
      scanText(swText, idx !== activeSwipeIdx);
    });
  }

  return [...byTrimmed.values()];
}

// ------------------------------------------------ 元数据与 IndexedDB 读取 ---

interface Chatu8StoredImageMeta {
  uuid?: string;
  path?: string;
  thumbnail_path?: string;
  thumbnail_uuid?: string;
  date?: number | string;
  isVideo?: boolean;
  format?: string;
  size?: number;
  genParams?: {
    prompt?: string;
    uc?: string;
    negative_prompt?: string;
    model?: string;
    width?: number;
    height?: number;
    seed?: number;
  };
}

interface Chatu8StoredGroup {
  images?: Chatu8StoredImageMeta[];
  index?: number;
  change?: boolean;
  video?: boolean;
  activeMode?: string;
}

const CHATU8_DB_NAMES = ['chatu8_gallery', 'tupian'] as const;
const CHATU8_STORE_NAME = 'tupianhuancun';
const CHATU8_META_KEY = 'tupianshuju';

let idbMetaByDb: Map<string, Record<string, Chatu8StoredGroup>> | null = null;
let idbMetaLoading: Promise<void> | null = null;
let idbLastProbedAt = 0;
const idbBlobUrlCache = new Map<string, string>();
const idbBlobInFlight = new Set<string>();

function readChatu8ExtSettings(): Record<string, Any> | null {
  try {
    const es = ctx()?.extensionSettings;
    const cfg = es?.['st-chatu8'];
    return cfg && typeof cfg === 'object' ? (cfg as Record<string, Any>) : null;
  } catch {
    return null;
  }
}

function sniffImageMime(bytes: Uint8Array, formatHint?: string): { mime: string; ext: string } {
  if (
    bytes.length >= 8
    && bytes[0] === 0x89
    && bytes[1] === 0x50
    && bytes[2] === 0x4e
    && bytes[3] === 0x47
  ) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  if (
    bytes.length >= 12
    && bytes[0] === 0x52
    && bytes[1] === 0x49
    && bytes[2] === 0x46
    && bytes[3] === 0x46
    && bytes[8] === 0x57
    && bytes[9] === 0x45
    && bytes[10] === 0x42
    && bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  if (bytes.length >= 4 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return { mime: 'image/gif', ext: 'gif' };
  }
  const f = String(formatHint ?? '').trim().toLowerCase();
  if (f.includes('webp')) return { mime: 'image/webp', ext: 'webp' };
  if (f.includes('jpg') || f.includes('jpeg')) return { mime: 'image/jpeg', ext: 'jpg' };
  if (f.includes('gif')) return { mime: 'image/gif', ext: 'gif' };
  return { mime: 'image/png', ext: 'png' };
}

async function openExistingChatu8Db(dbName: string, mode: IDBTransactionMode = 'readonly'): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return null;
  try {
    if (typeof indexedDB.databases === 'function') {
      const list = await indexedDB.databases();
      if (!list.some((d) => d?.name === dbName)) return null;
    }
  } catch {
    // 部分内核不支持 indexedDB.databases()，下方由 onupgradeneeded abort 防止新建空库
  }

  return new Promise<IDBDatabase | null>((resolve) => {
    let abortedUpgrade = false;
    let req: IDBOpenDBRequest;
    try {
      req = indexedDB.open(dbName);
    } catch {
      resolve(null);
      return;
    }
    req.onupgradeneeded = () => {
      abortedUpgrade = true;
      try {
        req.transaction?.abort();
      } catch {
        // ignore
      }
    };
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
    req.onsuccess = () => {
      const db = req.result;
      if (abortedUpgrade || !db.objectStoreNames.contains(CHATU8_STORE_NAME)) {
        try {
          db.close();
        } catch {
          // ignore
        }
        resolve(null);
        return;
      }
      if (mode === 'readonly' || mode === 'readwrite') {
        resolve(db);
        return;
      }
      resolve(db);
    };
  });
}

function idbGetRecord(db: IDBDatabase, key: string): Promise<Any> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(CHATU8_STORE_NAME, 'readonly');
      const store = tx.objectStore(CHATU8_STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function loadAllChatu8IdbMetadata(force = false): Promise<Map<string, Record<string, Chatu8StoredGroup>>> {
  if (!force && idbMetaByDb && Date.now() - idbLastProbedAt < 4000) {
    return idbMetaByDb;
  }
  if (idbMetaLoading) {
    await idbMetaLoading;
    return idbMetaByDb ?? new Map();
  }
  idbMetaLoading = (async () => {
    const next = new Map<string, Record<string, Chatu8StoredGroup>>();
    for (const dbName of CHATU8_DB_NAMES) {
      const db = await openExistingChatu8Db(dbName);
      if (!db) continue;
      try {
        const rec = await idbGetRecord(db, CHATU8_META_KEY);
        const rawJson = typeof rec?.shuju === 'string' ? rec.shuju : typeof rec === 'string' ? rec : '';
        if (rawJson) {
          const parsed = JSON.parse(rawJson);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            next.set(dbName, parsed as Record<string, Chatu8StoredGroup>);
          }
        }
      } catch {
        // ignore broken metadata json
      } finally {
        try {
          db.close();
        } catch {
          // ignore
        }
      }
    }
    idbMetaByDb = next;
    idbLastProbedAt = Date.now();
  })().finally(() => {
    idbMetaLoading = null;
  });

  await idbMetaLoading;
  return idbMetaByDb ?? new Map();
}

export function invalidateChatu8GalleryCache(): void {
  idbLastProbedAt = 0;
}

async function resolveIdbBlobUrl(dbName: string, uuid: string, formatHint?: string): Promise<string> {
  const cacheKey = `${dbName}:${uuid}`;
  const hit = idbBlobUrlCache.get(cacheKey);
  if (hit) return hit;

  const db = await openExistingChatu8Db(dbName);
  if (!db) return '';
  try {
    const rec = await idbGetRecord(db, uuid);
    const payload = rec?.data ?? rec;
    if (!payload) return '';
    let blob: Blob | null = null;
    if (typeof Blob !== 'undefined' && payload instanceof Blob) {
      if (payload.type && payload.type.startsWith('image/')) {
        blob = payload;
      } else {
        const bytes = new Uint8Array(await payload.arrayBuffer());
        blob = new Blob([bytes], { type: sniffImageMime(bytes, formatHint).mime });
      }
    } else if (payload instanceof ArrayBuffer) {
      const bytes = new Uint8Array(payload);
      blob = new Blob([bytes], { type: sniffImageMime(bytes, formatHint).mime });
    } else if (ArrayBuffer.isView(payload)) {
      const bytes = new Uint8Array(payload.buffer, payload.byteOffset, payload.byteLength);
      blob = new Blob([bytes.slice()], { type: sniffImageMime(bytes, formatHint).mime });
    }
    if (!blob || blob.size === 0 || typeof URL?.createObjectURL !== 'function') return '';
    const url = URL.createObjectURL(blob);
    idbBlobUrlCache.set(cacheKey, url);
    return url;
  } catch {
    return '';
  } finally {
    try {
      db.close();
    } catch {
      // ignore
    }
  }
}

function scheduleHydrateIdbBlobs(
  tasks: Array<{ dbName: string; uuid: string; format?: string }>,
  onUpdated?: () => void,
): void {
  const pending = tasks.filter((t) => {
    const k = `${t.dbName}:${t.uuid}`;
    return Boolean(t.uuid) && !idbBlobUrlCache.has(k) && !idbBlobInFlight.has(k);
  });
  if (!pending.length) return;
  for (const t of pending) idbBlobInFlight.add(`${t.dbName}:${t.uuid}`);
  void (async () => {
    let resolvedAny = false;
    for (const t of pending) {
      const k = `${t.dbName}:${t.uuid}`;
      try {
        const url = await resolveIdbBlobUrl(t.dbName, t.uuid, t.format);
        if (url) resolvedAny = true;
      } finally {
        idbBlobInFlight.delete(k);
      }
    }
    if (resolvedAny) onUpdated?.();
  })();
}

function normalizeServerUserImageUrl(rawPath: string): string {
  const trimmed = String(rawPath ?? '').trim().replace(/\\/g, '/');
  if (!trimmed) return '';
  if (/^(?:data:|blob:|https?:\/\/)/i.test(trimmed)) return trimmed;
  const withoutLead = trimmed.replace(/^\/+/, '');
  if (!withoutLead.startsWith('user/images/')) return `/${withoutLead}`;
  const rel = withoutLead.slice('user/images/'.length);
  const parts = rel
    .split('/')
    .map((p) => {
      try {
        return decodeURIComponent(p);
      } catch {
        return p;
      }
    })
    .filter(Boolean);
  if (!parts.length) return '';
  return `/user/images/${parts.map(encodeURIComponent).join('/')}`;
}

function summarizeChatu8PromptCaption(tag: string): string {
  const clean = String(tag ?? '')
    .replace(/\b(?:masterpiece|best quality|amazing quality|very aesthetic|absurdres|highres|newest|year \d{4})\b/gi, '')
    .split(/[,\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && !/^\d+(?:\.\d+)?::/.test(s))
    .slice(0, 3)
    .join(', ');
  return clean ? `智绘姬 · ${clean.slice(0, 36)}` : '智绘姬配图';
}

function parseTimestamp(val: unknown): number {
  if (typeof val === 'number' && Number.isFinite(val) && val > 0) return val;
  if (typeof val === 'string' && val.trim()) {
    const n = Number(val);
    if (Number.isFinite(n) && n > 0) return n;
    const parsed = Date.parse(val);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return Date.now();
}

function buildChatu8MessageIllustration(opts: {
  md5: string;
  tag: string;
  activeImg: Chatu8StoredImageMeta;
  activeUrl: string;
  otherImgs: Array<{ meta: Chatu8StoredImageMeta; url: string }>;
}): MessageIllustration {
  const { md5, tag, activeImg, activeUrl, otherImgs } = opts;
  const gp = activeImg.genParams ?? {};
  const prompt = String(gp.prompt || tag || '').trim();
  const negativePrompt = String(gp.uc || gp.negative_prompt || '').trim();
  const width = typeof gp.width === 'number' && gp.width > 0 ? gp.width : 832;
  const height = typeof gp.height === 'number' && gp.height > 0 ? gp.height : 1216;
  const seed = typeof gp.seed === 'number' && Number.isFinite(gp.seed) ? gp.seed : 0;
  const createdAt = new Date(parseTimestamp(activeImg.date)).toISOString();
  const plan: DirectorScenePlan = {
    anchorText: '',
    captionZh: summarizeChatu8PromptCaption(prompt),
    cast: 'scenery',
    orientation: width >= height ? 'landscape' : 'portrait',
    charDynamicTags: '',
    userDynamicTags: '',
    presentCharacters: [],
    interactionTags: '',
    sceneTags: prompt,
  };
  const assembled: AssembledPrompt = {
    basePrompt: prompt,
    fullPrompt: prompt,
    negativePrompt,
    characterPrompts: [],
    warnings: [],
  };
  const makeVersion = (meta: Chatu8StoredImageMeta, url: string): IllustrationVersion => {
    const vGp = meta.genParams ?? {};
    const vPrompt = String(vGp.prompt || tag || '').trim();
    const vNeg = String(vGp.uc || vGp.negative_prompt || '').trim();
    const vW = typeof vGp.width === 'number' && vGp.width > 0 ? vGp.width : width;
    const vH = typeof vGp.height === 'number' && vGp.height > 0 ? vGp.height : height;
    return {
      createdAt: new Date(parseTimestamp(meta.date)).toISOString(),
      imageUrl: url,
      backend: 'novelai',
      model: String(vGp.model || '智绘姬'),
      seed: typeof vGp.seed === 'number' && Number.isFinite(vGp.seed) ? vGp.seed : 0,
      width: vW,
      height: vH,
      plan: { ...plan, sceneTags: vPrompt },
      assembled: {
        basePrompt: vPrompt,
        fullPrompt: vPrompt,
        negativePrompt: vNeg,
        characterPrompts: [],
        warnings: [],
      },
    };
  };
  const versions: IllustrationVersion[] | undefined =
    otherImgs.length > 0
      ? [...otherImgs.map(({ meta, url }) => makeVersion(meta, url)), makeVersion(activeImg, activeUrl)]
      : undefined;

  return {
    id: `chatu8_${md5.slice(0, 12)}_${String(activeImg.uuid || '0').slice(0, 8)}`,
    createdAt,
    imageUrl: activeUrl,
    backend: 'novelai',
    model: String(gp.model || '智绘姬'),
    seed,
    width,
    height,
    plan,
    assembled,
    collapsed: false,
    ...(versions ? { versions, activeVersionIndex: versions.length - 1 } : {}),
  };
}

/**
 * 收集当前聊天各楼层中的智绘姬插图（同步返回已就绪的服务端图与已缓存的 IndexedDB 图；
 * 若发现未解码的 IndexedDB 图，自动在后台异步解码并通过 `onAsyncHydrated` 触发界面刷新）。
 */
export function collectChatu8ChatIllustrations(
  chat: Any[],
  onAsyncHydrated?: () => void,
): Array<{ floor: number; item: MessageIllustration; isHistory: boolean }> {
  if (!Array.isArray(chat) || chat.length === 0) return [];
  const cfg = readChatu8ExtSettings();
  const jgStorage =
    cfg?.jiuguanStorage && typeof cfg.jiuguanStorage === 'object'
      ? (cfg.jiuguanStorage as Record<string, Chatu8StoredGroup>)
      : null;
  const startTag = typeof cfg?.startTag === 'string' ? cfg.startTag : 'image###';
  const endTag = typeof cfg?.endTag === 'string' ? cfg.endTag : '###';

  // 若尚未探测过本地 IndexedDB，触发一次后台静默加载
  if (!idbMetaByDb && !idbMetaLoading && typeof indexedDB !== 'undefined') {
    void loadAllChatu8IdbMetadata().then((map) => {
      if (map.size > 0) onAsyncHydrated?.();
    });
  }

  const out: Array<{ floor: number; item: MessageIllustration; isHistory: boolean }> = [];
  const pendingBlobs: Array<{ dbName: string; uuid: string; format?: string }> = [];

  for (let floor = 0; floor < chat.length; floor++) {
    const msg = chat[floor];
    const extracted = extractChatu8TagsFromMessage(msg, { startTag, endTag });
    if (!extracted.length) continue;

    for (const { tag, isHistory } of extracted) {
      const hExact = md5Hex(tag);
      const hTrim = tag.trim() === tag ? hExact : md5Hex(tag.trim());

      // 1) 优先匹配酒馆服务端存储 (jiuguanStorage)
      const serverGroup = jgStorage?.[hExact] ?? jgStorage?.[hTrim];
      const serverHash = jgStorage?.[hExact] ? hExact : hTrim;
      if (serverGroup && Array.isArray(serverGroup.images)) {
        const valid = serverGroup.images
          .filter((im) => im && !im.isVideo && typeof im.path === 'string' && im.path.trim())
          .map((im) => ({ meta: im, url: normalizeServerUserImageUrl(im.path!) }))
          .filter((x) => Boolean(x.url));
        if (valid.length > 0) {
          const rawIdx = typeof serverGroup.index === 'number' ? serverGroup.index : valid.length - 1;
          const activeIdx = Math.min(Math.max(0, rawIdx), valid.length - 1);
          const active = valid[activeIdx];
          const others = valid.filter((_, i) => i !== activeIdx);
          out.push({
            floor,
            isHistory,
            item: buildChatu8MessageIllustration({
              md5: serverHash,
              tag,
              activeImg: active.meta,
              activeUrl: active.url,
              otherImgs: others,
            }),
          });
          continue;
        }
      }

      // 2) 匹配浏览器本地 IndexedDB 存储 (chatu8_gallery / tupian)
      if (idbMetaByDb && idbMetaByDb.size > 0) {
        for (const [dbName, table] of idbMetaByDb.entries()) {
          const localGroup = table[hExact] ?? table[hTrim];
          const localHash = table[hExact] ? hExact : hTrim;
          if (!localGroup || !Array.isArray(localGroup.images)) continue;
          const nonVideo = localGroup.images.filter(
            (im) => im && !im.isVideo && typeof im.uuid === 'string' && im.uuid.trim(),
          );
          if (!nonVideo.length) continue;

          const resolved: Array<{ meta: Chatu8StoredImageMeta; url: string }> = [];
          for (const im of nonVideo) {
            const uuid = im.uuid!.trim();
            const cachedUrl = idbBlobUrlCache.get(`${dbName}:${uuid}`);
            if (cachedUrl) {
              resolved.push({ meta: im, url: cachedUrl });
            } else {
              pendingBlobs.push({ dbName, uuid, format: im.format });
            }
          }

          if (resolved.length > 0) {
            const rawIdx = typeof localGroup.index === 'number' ? localGroup.index : resolved.length - 1;
            const activeIdx = Math.min(Math.max(0, rawIdx), resolved.length - 1);
            const active = resolved[activeIdx];
            const others = resolved.filter((_, i) => i !== activeIdx);
            out.push({
              floor,
              isHistory,
              item: buildChatu8MessageIllustration({
                md5: localHash,
                tag,
                activeImg: active.meta,
                activeUrl: active.url,
                otherImgs: others,
              }),
            });
          }
          break;
        }
      }
    }
  }

  if (pendingBlobs.length > 0) {
    scheduleHydrateIdbBlobs(pendingBlobs, onAsyncHydrated);
  }
  return out;
}

/** 检测本地 IndexedDB 中是否存在智绘姬生图缓存（用于决定是否在全角色相册展示「智绘姬本地图库」） */
export async function hasChatu8LocalAlbumImages(): Promise<boolean> {
  const map = await loadAllChatu8IdbMetadata();
  for (const table of map.values()) {
    for (const group of Object.values(table)) {
      if (
        Array.isArray(group?.images)
        && group.images.some((im) => im && !im.isVideo && typeof im.uuid === 'string' && im.uuid.trim())
      ) {
        return true;
      }
    }
  }
  return false;
}

export interface Chatu8AlbumImageEntry {
  folder: string;
  fileName: string;
  relPath: string;
  url: string;
}

/** 读取本地 IndexedDB 中的全部智绘姬历史生图（按生成时间倒序） */
export async function listChatu8LocalAlbumImages(): Promise<Chatu8AlbumImageEntry[]> {
  const map = await loadAllChatu8IdbMetadata(true);
  const candidates: Array<{
    dbName: string;
    md5: string;
    uuid: string;
    date: number;
    format?: string;
  }> = [];

  for (const [dbName, table] of map.entries()) {
    for (const [md5, group] of Object.entries(table)) {
      if (!Array.isArray(group?.images)) continue;
      for (const im of group.images) {
        if (!im || im.isVideo || typeof im.uuid !== 'string' || !im.uuid.trim()) continue;
        candidates.push({
          dbName,
          md5,
          uuid: im.uuid.trim(),
          date: parseTimestamp(im.date),
          format: im.format,
        });
      }
    }
  }

  candidates.sort((a, b) => b.date - a.date);

  const out: Chatu8AlbumImageEntry[] = [];
  for (const c of candidates) {
    const url = await resolveIdbBlobUrl(c.dbName, c.uuid, c.format);
    if (!url) continue;
    const ext = String(c.format || 'png')
      .toLowerCase()
      .replace(/^\./, '')
      .replace(/^jpeg$/, 'jpg') || 'png';
    const d = new Date(c.date);
    const pad = (n: number) => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
    out.push({
      folder: CHATU8_LOCAL_ALBUM_FOLDER,
      fileName: `chatu8_${stamp}_${c.uuid.slice(0, 8)}.${ext}`,
      relPath: `chatu8-idb://${c.dbName}/${c.md5}/${c.uuid}`,
      url,
    });
  }
  return out;
}

/** 从本地 IndexedDB `chatu8_gallery` / `tupian` 中删除单张智绘姬缓存图 */
export async function deleteChatu8LocalImageByRelPath(relPath: string): Promise<boolean> {
  const m = /^chatu8-idb:\/\/([^/]+)\/([a-f0-9]{16,64})\/([^/]+)$/i.exec(String(relPath ?? '').trim());
  if (!m) return false;
  const [, dbName, md5, uuid] = m;
  const db = await openExistingChatu8Db(dbName, 'readwrite');
  if (!db) return false;
  try {
    const rec = await idbGetRecord(db, CHATU8_META_KEY);
    const rawJson = typeof rec?.shuju === 'string' ? rec.shuju : '';
    const parsed: Record<string, Chatu8StoredGroup> = rawJson ? JSON.parse(rawJson) : {};
    const group = parsed[md5];
    let thumbUuid = '';
    if (group && Array.isArray(group.images)) {
      const hit = group.images.find((im) => im?.uuid === uuid);
      if (typeof hit?.thumbnail_uuid === 'string') thumbUuid = hit.thumbnail_uuid;
      group.images = group.images.filter((im) => im?.uuid !== uuid);
      if (group.images.length === 0) {
        delete parsed[md5];
      } else if (typeof group.index === 'number' && group.index >= group.images.length) {
        group.index = group.images.length - 1;
      }
    }

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CHATU8_STORE_NAME, 'readwrite');
      const store = tx.objectStore(CHATU8_STORE_NAME);
      store.delete(uuid);
      if (thumbUuid) store.delete(thumbUuid);
      if (rawJson) {
        store.put({ id: CHATU8_META_KEY, shuju: JSON.stringify(parsed) });
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    const cacheKey = `${dbName}:${uuid}`;
    const oldBlobUrl = idbBlobUrlCache.get(cacheKey);
    if (oldBlobUrl && typeof URL?.revokeObjectURL === 'function') {
      try {
        URL.revokeObjectURL(oldBlobUrl);
      } catch {
        // ignore
      }
    }
    idbBlobUrlCache.delete(cacheKey);
    if (idbMetaByDb?.has(dbName)) {
      idbMetaByDb.set(dbName, parsed);
    }
    return true;
  } catch {
    return false;
  } finally {
    try {
      db.close();
    } catch {
      // ignore
    }
  }
}

/** 当用户在星绘画廊中删除某楼层的智绘姬插图时，同步移除该楼层 `extra.images` 内的对应条目 */
export function removeChatu8IllustrationFromMessage(
  msg: Any,
  illustId: string,
): boolean {
  if (!msg || typeof msg !== 'object' || !String(illustId ?? '').startsWith('chatu8_')) return false;
  const parts = String(illustId).split('_');
  const md5Prefix = parts[1] || '';
  if (!md5Prefix) return false;

  const extraImages = msg.extra?.images;
  if (!extraImages || typeof extraImages !== 'object' || Array.isArray(extraImages)) return false;

  let changed = false;
  for (const [swipeKey, arr] of Object.entries(extraImages as Record<string, unknown>)) {
    if (!Array.isArray(arr)) continue;
    const filtered = arr.filter((entry) => {
      const tag = typeof (entry as { tag?: unknown })?.tag === 'string' ? (entry as { tag: string }).tag : '';
      if (!tag) return true;
      const h1 = md5Hex(tag);
      const h2 = tag.trim() === tag ? h1 : md5Hex(tag.trim());
      return !h1.startsWith(md5Prefix) && !h2.startsWith(md5Prefix);
    });
    if (filtered.length !== arr.length) {
      (extraImages as Record<string, unknown>)[swipeKey] = filtered;
      changed = true;
    }
  }
  return changed;
}
