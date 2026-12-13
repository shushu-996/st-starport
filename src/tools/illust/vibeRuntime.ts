/**
 * NovelAI Vibe 氛围参考运行时存储、`/ai/encode-vibe` 编码器、`.naiv4vibe` 导入导出，
 * 以及「柏宝绘 (`baibai_image`)」与「智绘姬 (`st-chatu8`)」Vibe 库无损只读迁移。
 */
import {
  buildNaiEndpointUrl,
  uint8ToBase64,
  type BaiBaiVibeCandidate,
} from '../../core/illust';
import {
  IllustHttpError,
  normalizeConcurrency,
  parseRetryHintMs,
  runWithIllustRateLimit,
} from '../../core/illustRateLimit';
import {
  buildNaiv4vibeJson,
  CHATU8_SETTINGS_KEY,
  clampInfoExtracted,
  clampVibeStrength,
  DEFAULT_VIBE_STRENGTH,
  isNaiV3Model,
  naiSupportsVibes,
  parseNaiv4vibePayload,
  stripDataUrlPrefix,
  vibeFingerprint,
  vibeModelKey,
  type Chatu8VibeRef,
  type NaiVibeData,
  type NaiVibeEncodings,
  type VibeItem,
} from '../../core/vibe';
import { saveFiles } from '../../st/saveFile';
import { ctx, saveSettings, settings, toast, type IllustConfig } from '../../st/st';
import { markDeleted } from '../../st/store';
import { toBase64Utf8 } from '../diag';

const STN_VIBE_DB_NAME = 'starmap_illust_vibes';
const STN_VIBE_STORE = 'vibes';
const BAIBAI_VIBE_DB_NAME = 'baibai_image_vibes';
const BAIBAI_VIBE_STORE = 'vibes';
const CHATU8_DB_NAME = 'chatu8_config_images';
const CHATU8_STORE_NAME = 'config_images';
const LOCAL_PREFIX = 'idb:';
const FETCH_TIMEOUT_MS = 20_000;

const payloadMemoryCache = new Map<string, NaiVibeData>();

function safeSlug(key: string): string {
  return String(key || '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 96);
}

function openOwnVibeDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(STN_VIBE_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STN_VIBE_STORE)) {
        db.createObjectStore(STN_VIBE_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('打开本地 Vibe 数据库失败'));
  });
}

async function writeOwnIdb(key: string, data: NaiVibeData): Promise<string> {
  const db = await openOwnVibeDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STN_VIBE_STORE, 'readwrite');
      const r = tx.objectStore(STN_VIBE_STORE).put(data, key);
      r.onsuccess = () => resolve();
      r.onerror = () => reject(r.error ?? new Error('写入本地 Vibe 数据失败'));
    });
    return `${LOCAL_PREFIX}${key}`;
  } finally {
    db.close();
  }
}

async function readOwnIdb(path: string): Promise<NaiVibeData> {
  const key = path.slice(LOCAL_PREFIX.length);
  const db = await openOwnVibeDb();
  try {
    return await new Promise<NaiVibeData>((resolve, reject) => {
      const r = db.transaction(STN_VIBE_STORE, 'readonly').objectStore(STN_VIBE_STORE).get(key);
      r.onsuccess = () => {
        if (r.result && typeof r.result === 'object') resolve(r.result as NaiVibeData);
        else reject(new Error('本地 Vibe 数据不存在'));
      };
      r.onerror = () => reject(r.error ?? new Error('读取本地 Vibe 数据失败'));
    });
  } finally {
    db.close();
  }
}

async function deleteOwnIdb(path: string): Promise<void> {
  const key = path.slice(LOCAL_PREFIX.length);
  const db = await openOwnVibeDb();
  try {
    await new Promise<void>((resolve) => {
      const r = db.transaction(STN_VIBE_STORE, 'readwrite').objectStore(STN_VIBE_STORE).delete(key);
      r.onsuccess = () => resolve();
      r.onerror = () => resolve();
    });
  } finally {
    db.close();
  }
}

/** 只读打开外部插件（柏宝绘 / 智绘姬）的 IndexedDB，不传版本号以避免误触发 upgrade */
function openForeignIdbReadonly(dbName: string, storeName: string): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(dbName);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(storeName)) {
          db.close();
          resolve(null);
          return;
        }
        resolve(db);
      };
    } catch {
      resolve(null);
    }
  });
}

async function readForeignIdbRecord(dbName: string, storeName: string, key: string): Promise<unknown> {
  const db = await openForeignIdbReadonly(dbName, storeName);
  if (!db) return null;
  try {
    return await new Promise((resolve) => {
      try {
        const r = db.transaction(storeName, 'readonly').objectStore(storeName).get(key);
        r.onsuccess = () => resolve(r.result ?? null);
        r.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  } finally {
    db.close();
  }
}

async function uploadVibeJsonToServer(fileName: string, jsonText: string): Promise<string> {
  const res = await fetch('/api/files/upload', {
    method: 'POST',
    headers: ctx().getRequestHeaders(),
    body: JSON.stringify({
      name: fileName,
      data: toBase64Utf8(jsonText),
    }),
  });
  if (!res.ok) throw new Error(`上传 Vibe 文件失败 (${res.status})`);
  const j = (await res.json().catch(() => null)) as { path?: unknown } | null;
  const returnedPath = typeof j?.path === 'string' && j.path.trim() ? j.path.trim() : `/user/files/${fileName}`;
  return returnedPath.startsWith('/') ? returnedPath : `/${returnedPath}`;
}

async function deleteServerVibeFile(path: string): Promise<void> {
  if (!path || !path.includes('stn-vibe-')) return;
  await fetch('/api/files/delete', {
    method: 'POST',
    headers: ctx().getRequestHeaders(),
    body: JSON.stringify({ path }),
  }).catch(() => {});
}

/** 压制轻量缩略图 Data URL（144px WebP，约 2~4KB，令 Vibe 列表秒开免请求） */
export async function makeCompactThumbnailDataUrl(rawImageSource: string | Blob): Promise<string> {
  try {
    let blob: Blob;
    if (rawImageSource instanceof Blob) {
      blob = rawImageSource;
    } else {
      const s = rawImageSource.trim();
      if (!s) return '';
      const dataUrl = s.startsWith('data:') || s.startsWith('http') || s.startsWith('/')
        ? s
        : `data:image/png;base64,${s}`;
      const r = await fetch(dataUrl);
      if (!r.ok) return s.startsWith('data:') && s.length < 24_000 ? s : '';
      blob = await r.blob();
    }
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.decoding = 'async';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('decode failed'));
        img.src = url;
      });
      const maxEdge = 144;
      const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const w = Math.max(1, Math.round((img.naturalWidth || 128) * scale));
      const h = Math.max(1, Math.round((img.naturalHeight || 128) * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const g = canvas.getContext('2d');
      if (!g) return '';
      g.drawImage(img, 0, 0, w, h);
      const webp = canvas.toDataURL('image/webp', 0.76);
      return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.76);
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return '';
  }
}

export async function saveVibePayload(
  vibeId: string,
  data: NaiVibeData,
  existingPath = '',
): Promise<{ dataPath: string; thumbnailPath: string }> {
  const key = safeSlug(vibeId) || `v_${Date.now()}`;
  let thumb = data.thumbnail || '';
  if (!thumb && data.image) {
    thumb = await makeCompactThumbnailDataUrl(data.image);
  } else if (thumb && thumb.startsWith('data:') && thumb.length > 28_000) {
    thumb = (await makeCompactThumbnailDataUrl(thumb)) || thumb;
  }
  const normalizedData: NaiVibeData = {
    image: stripDataUrlPrefix(data.image || ''),
    thumbnail: thumb,
    encodings: data.encodings ?? {},
  };

  if (existingPath.startsWith(LOCAL_PREFIX)) {
    const dataPath = await writeOwnIdb(existingPath.slice(LOCAL_PREFIX.length), normalizedData);
    payloadMemoryCache.set(dataPath, normalizedData);
    return { dataPath, thumbnailPath: thumb };
  }

  try {
    const fileName = existingPath && existingPath.includes('stn-vibe-')
      ? existingPath.split('/').pop()!
      : `stn-vibe-${key}.json`;
    const dataPath = await uploadVibeJsonToServer(fileName, JSON.stringify(normalizedData));
    payloadMemoryCache.set(dataPath, normalizedData);
    return { dataPath, thumbnailPath: thumb };
  } catch {
    const dataPath = await writeOwnIdb(key, normalizedData);
    payloadMemoryCache.set(dataPath, normalizedData);
    return { dataPath, thumbnailPath: thumb };
  }
}

export async function loadVibePayload(vibe: Pick<VibeItem, 'dataPath' | 'name'>): Promise<NaiVibeData> {
  const path = String(vibe.dataPath || '').trim();
  if (!path) throw new Error(`Vibe「${vibe.name}」缺少数据路径`);
  const cached = payloadMemoryCache.get(path);
  if (cached) return cached;

  if (path.startsWith(LOCAL_PREFIX)) {
    const local = await readOwnIdb(path);
    payloadMemoryCache.set(path, local);
    return local;
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const fetchUrl = path.startsWith('/') || path.startsWith('http') ? path : `/${path}`;
    const res = await fetch(fetchUrl, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`读取 Vibe「${vibe.name}」数据失败 (HTTP ${res.status})`);
    const raw = (await res.json()) as Partial<NaiVibeData>;
    const data: NaiVibeData = {
      image: typeof raw?.image === 'string' ? stripDataUrlPrefix(raw.image) : '',
      thumbnail: typeof raw?.thumbnail === 'string' ? raw.thumbnail : '',
      encodings: (raw?.encodings && typeof raw.encodings === 'object' ? raw.encodings : {}) as NaiVibeEncodings,
    };
    payloadMemoryCache.set(path, data);
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export async function removeVibePayloadFile(dataPath: string): Promise<void> {
  if (!dataPath) return;
  payloadMemoryCache.delete(dataPath);
  if (dataPath.startsWith(LOCAL_PREFIX)) {
    await deleteOwnIdb(dataPath);
  } else if (dataPath.includes('stn-vibe-')) {
    await deleteServerVibeFile(dataPath);
  }
}

/** 调用 NovelAI `/ai/encode-vibe` 将参考图编码为目标 V4/V4.5 模型的 Vibe 向量（带并发限流与 429 重试保护） */
export async function encodeVibeViaNovelAI(
  cfg: Pick<IllustConfig, 'naiApiUrl' | 'naiApiKey' | 'concurrency'>,
  imageBase64: string,
  model: string,
  infoExtracted = 1,
): Promise<string> {
  const token = String(cfg.naiApiKey || '').trim();
  if (!token) {
    throw new Error('编码 Vibe 需要先在「NovelAI 模型与连接」中填写 API Key / Token');
  }
  const cleanUrl = String(cfg.naiApiUrl || '').trim().replace(/\/+$/, '') || 'https://image.novelai.net';
  const endpoint = buildNaiEndpointUrl(cleanUrl, 'encode-vibe');
  const gateKey = `novelai::${cleanUrl}`;

  return runWithIllustRateLimit(
    gateKey,
    async () => {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: stripDataUrlPrefix(imageBase64),
          information_extracted: clampInfoExtracted(infoExtracted, 1),
          model,
        }),
      });
      if (!res.ok) {
        const rawTxt = await res.text().catch(() => '');
        throw new IllustHttpError(
          `Vibe 编码失败（HTTP ${res.status}）${rawTxt ? `：${rawTxt.slice(0, 160)}` : ''}`,
          res.status,
          parseRetryHintMs(res.headers.get('retry-after'), rawTxt),
        );
      }
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (bytes.length < 100) {
        throw new Error(`Vibe 编码返回异常（仅 ${bytes.length} 字节），请检查接入点是否支持 /ai/encode-vibe`);
      }
      return uint8ToBase64(bytes);
    },
    {
      concurrency: normalizeConcurrency(cfg.concurrency),
      minIntervalMs: 1500,
    },
  );
}

async function fileToPngBase64AndThumb(file: File): Promise<{ imageBase64: string; thumbnail: string }> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('图片解码失败'));
      img.src = url;
    });
    // 限制原图最大边 1536px 以免超大 8K 图上传超时
    const maxSrc = 1536;
    const sScale = Math.min(1, maxSrc / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const sw = Math.max(1, Math.round((img.naturalWidth || 512) * sScale));
    const sh = Math.max(1, Math.round((img.naturalHeight || 512) * sScale));
    const fullCanvas = document.createElement('canvas');
    fullCanvas.width = sw;
    fullCanvas.height = sh;
    const fg = fullCanvas.getContext('2d');
    if (!fg) throw new Error('无法创建 Canvas 上下文');
    fg.drawImage(img, 0, 0, sw, sh);
    const pngDataUrl = fullCanvas.toDataURL('image/png');
    const imageBase64 = stripDataUrlPrefix(pngDataUrl);

    const tScale = Math.min(1, 144 / Math.max(sw, sh));
    const tw = Math.max(1, Math.round(sw * tScale));
    const th = Math.max(1, Math.round(sh * tScale));
    const thumbCanvas = document.createElement('canvas');
    thumbCanvas.width = tw;
    thumbCanvas.height = th;
    const tg = thumbCanvas.getContext('2d');
    let thumbnail = '';
    if (tg) {
      tg.drawImage(fullCanvas, 0, 0, tw, th);
      const webp = thumbCanvas.toDataURL('image/webp', 0.78);
      thumbnail = webp.startsWith('data:image/webp') ? webp : thumbCanvas.toDataURL('image/jpeg', 0.78);
    }
    return { imageBase64, thumbnail };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** 从本地参考图片创建并编码一条新 Vibe（NAI V3 免编码直存原图；NAI V4/4.5 自动调 `/ai/encode-vibe`） */
export async function createVibeFromImageFile(
  file: File,
  cfg: IllustConfig,
  onTick: () => void,
  opts: { strength?: number; infoExtracted?: number; group?: string } = {},
): Promise<VibeItem> {
  const model = cfg.naiModel || 'nai-diffusion-4-5-full';
  if (!naiSupportsVibes(model)) {
    throw new Error('当前所选 NAI V5 模型官方暂未开放 Vibe 协议，请先切换为 NAI V4.5 或 V3 再上传编码');
  }
  const infoExtracted = clampInfoExtracted(opts.infoExtracted, 1);
  const strength = clampVibeStrength(opts.strength, DEFAULT_VIBE_STRENGTH);
  const { imageBase64, thumbnail } = await fileToPngBase64AndThumb(file);

  const encodings: NaiVibeEncodings = {};
  if (!isNaiV3Model(model)) {
    const key = vibeModelKey(model);
    const enc = await encodeVibeViaNovelAI(cfg, imageBase64, model, infoExtracted);
    encodings[key] = { encoding: enc, infoExtracted };
  }

  const id = `vibe_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const rawName = file.name.replace(/\.[^.]+$/, '').trim() || '参考氛围';
  const data: NaiVibeData = {
    image: imageBase64,
    thumbnail,
    encodings,
  };
  const saved = await saveVibePayload(id, data);
  const now = new Date().toISOString();
  const item: VibeItem = {
    id,
    name: rawName,
    dataPath: saved.dataPath,
    thumbnailPath: saved.thumbnailPath,
    modelKeys: Object.keys(encodings),
    hasImage: true,
    fingerprint: vibeFingerprint(encodings, imageBase64),
    strength,
    infoExtracted,
    group: opts.group?.trim() || '',
    source: 'upload',
    createdAt: now,
    updatedAt: now,
  };

  const s = settings();
  s.vibes[id] = item;
  delete s.deleted?.vibes?.[id];
  const curActive = Array.isArray(s.illust?.activeVibeIds) ? s.illust!.activeVibeIds! : [];
  if (!curActive.includes(id)) {
    s.illust = { ...(s.illust ?? {}), activeVibeIds: [...curActive, id], updatedAt: new Date().toISOString() };
  }
  saveSettings();
  onTick();
  return item;
}

/** 当某条含原图的 Vibe 切换到尚未编码的其他 NAI V4 子模型，或修改信息提取度需重编码时，为其编码并落盘缓存 */
export async function ensureVibeEncodedForActiveModel(
  vibe: VibeItem,
  cfg: IllustConfig,
  onTick?: () => void,
  opts?: { forceReencode?: boolean; infoExtracted?: number },
): Promise<NaiVibeData> {
  const data = await loadVibePayload(vibe);
  const model = cfg.naiModel || 'nai-diffusion-4-5-full';
  const targetInfo = clampInfoExtracted(opts?.infoExtracted ?? vibe.infoExtracted, 1);
  if (!naiSupportsVibes(model) || isNaiV3Model(model)) return data;

  const targetKey = vibeModelKey(model);
  if (!opts?.forceReencode && data.encodings?.[targetKey]?.encoding) return data;
  if (!data.image) return data;

  const enc = await encodeVibeViaNovelAI(cfg, data.image, model, targetInfo);
  const nextData: NaiVibeData = {
    ...data,
    encodings: {
      ...(data.encodings ?? {}),
      [targetKey]: { encoding: enc, infoExtracted: targetInfo },
    },
  };
  const saved = await saveVibePayload(vibe.id, nextData, vibe.dataPath);
  const nextKeys = Object.keys(nextData.encodings);
  const s = settings();
  if (s.vibes[vibe.id]) {
    const cur = s.vibes[vibe.id];
    const now = new Date().toISOString();
    s.vibes[vibe.id] = {
      ...cur,
      dataPath: saved.dataPath,
      thumbnailPath: saved.thumbnailPath || cur.thumbnailPath,
      modelKeys: nextKeys,
      infoExtracted: targetInfo,
      createdAt: cur.createdAt || cur.updatedAt || now,
      updatedAt: now,
    };
    saveSettings();
    onTick?.();
  }
  return nextData;
}

/** 从本地 `.naiv4vibe` 或 `.naiv4vibebundle` 文件批量导入 Vibe */
export async function importNaiv4vibeFiles(
  files: FileList | File[],
  onTick: () => void,
): Promise<{ imported: number; skippedDuplicates: number }> {
  const s = settings();
  const existingFps = new Set(Object.values(s.vibes ?? {}).map((v) => v.fingerprint).filter(Boolean));
  const newIds: string[] = [];
  let imported = 0;
  let skippedDuplicates = 0;

  for (const file of Array.from(files)) {
    const text = await file.text();
    const parsedList = parseNaiv4vibePayload(text, file.name);
    for (let i = 0; i < parsedList.length; i++) {
      const p = parsedList[i];
      const fp = vibeFingerprint(p.encodings, p.image);
      if (existingFps.has(fp)) {
        skippedDuplicates++;
        continue;
      }
      const id = `vibe_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`;
      const saved = await saveVibePayload(id, {
        image: p.image,
        thumbnail: p.thumbnail,
        encodings: p.encodings,
      });
      const now = new Date().toISOString();
      s.vibes[id] = {
        id,
        name: p.name,
        dataPath: saved.dataPath,
        thumbnailPath: saved.thumbnailPath,
        modelKeys: Object.keys(p.encodings),
        hasImage: Boolean(p.image),
        fingerprint: fp,
        strength: p.strength,
        infoExtracted: p.infoExtracted,
        group: '',
        source: 'naiv4vibe',
        createdAt: now,
        updatedAt: now,
      };
      delete s.deleted?.vibes?.[id];
      existingFps.add(fp);
      newIds.push(id);
      imported++;
    }
  }

  if (imported > 0) {
    const curActive = Array.isArray(s.illust?.activeVibeIds) ? s.illust!.activeVibeIds! : [];
    s.illust = { ...(s.illust ?? {}), activeVibeIds: [...curActive, ...newIds], updatedAt: new Date().toISOString() };
    saveSettings();
    onTick();
  }
  return { imported, skippedDuplicates };
}

/** 导出单条 Vibe 为官方标准 `.naiv4vibe` 文件 */
export async function exportVibeToFile(vibeId: string): Promise<void> {
  const vibe = settings().vibes?.[vibeId];
  if (!vibe) return;
  const data = await loadVibePayload(vibe);
  const json = buildNaiv4vibeJson(vibe, data);
  const safeName = (vibe.name || 'vibe').replace(/[\\/:*?"<>|]/g, '_').slice(0, 80);
  await saveFiles([new File([json], `${safeName}.naiv4vibe`, { type: 'application/json' })]);
}

export async function deleteVibeById(vibeId: string, onTick: () => void): Promise<void> {
  const s = settings();
  const existing = s.vibes?.[vibeId];
  if (!existing) return;
  delete s.vibes[vibeId];
  markDeleted('vibes', vibeId);
  if (Array.isArray(s.illust?.activeVibeIds) && s.illust!.activeVibeIds!.includes(vibeId)) {
    s.illust = {
      ...(s.illust ?? {}),
      activeVibeIds: s.illust!.activeVibeIds!.filter((id) => id !== vibeId),
      updatedAt: new Date().toISOString(),
    };
  }
  saveSettings();
  onTick();
  await removeVibePayloadFile(existing.dataPath);
}

// ------------------------------------------------ 柏宝绘 & 智绘姬 Vibe 库无损只读迁移 ---

async function readBaiBaiForeignVibeData(cand: BaiBaiVibeCandidate): Promise<NaiVibeData | null> {
  try {
    if (cand.dataPath.startsWith(LOCAL_PREFIX)) {
      const key = cand.dataPath.slice(LOCAL_PREFIX.length);
      const raw = (await readForeignIdbRecord(BAIBAI_VIBE_DB_NAME, BAIBAI_VIBE_STORE, key)) as Partial<NaiVibeData> | null;
      if (raw && typeof raw === 'object' && raw.encodings) {
        return {
          image: typeof raw.image === 'string' ? stripDataUrlPrefix(raw.image) : '',
          thumbnail: typeof raw.thumbnail === 'string' ? raw.thumbnail : '',
          encodings: raw.encodings as NaiVibeEncodings,
        };
      }
      return null;
    }
    const fetchUrl = cand.dataPath.startsWith('/') || cand.dataPath.startsWith('http') ? cand.dataPath : `/${cand.dataPath}`;
    const res = await fetch(fetchUrl);
    if (!res.ok) return null;
    const raw = (await res.json()) as Partial<NaiVibeData>;
    if (!raw || typeof raw !== 'object' || !raw.encodings) return null;
    let thumb = typeof raw.thumbnail === 'string' ? raw.thumbnail : '';
    if (!thumb && cand.thumbnailPath) {
      thumb = await makeCompactThumbnailDataUrl(cand.thumbnailPath);
    }
    return {
      image: typeof raw.image === 'string' ? stripDataUrlPrefix(raw.image) : '',
      thumbnail: thumb,
      encodings: raw.encodings as NaiVibeEncodings,
    };
  } catch {
    return null;
  }
}

/** 从柏宝绘无损拷贝 Vibe 编码缓存到星港独立存储（免花 Anlas 重编码，且与柏宝绘解耦互不影响） */
export async function syncBaiBaiVibesToStore(
  candidates: BaiBaiVibeCandidate[],
  opts: { overwrite?: boolean; onTick?: () => void } = {},
): Promise<{ imported: number; skipped: number }> {
  if (!candidates.length) return { imported: 0, skipped: 0 };
  const s = settings();
  const deletedVibes = s.deleted?.vibes ?? {};
  const existingFps = new Set(Object.values(s.vibes ?? {}).map((v) => v.fingerprint).filter(Boolean));
  let imported = 0;
  let skipped = 0;

  for (const cand of candidates) {
    if (!opts.overwrite && deletedVibes[cand.id]) {
      skipped++;
      continue;
    }
    if (!opts.overwrite && (s.vibes[cand.id] || (cand.fingerprint && existingFps.has(cand.fingerprint)))) {
      skipped++;
      continue;
    }
    const data = await readBaiBaiForeignVibeData(cand);
    if (!data) {
      skipped++;
      continue;
    }
    const fp = vibeFingerprint(data.encodings, data.image);
    if (!opts.overwrite && existingFps.has(fp)) {
      skipped++;
      continue;
    }
    const prev = s.vibes[cand.id];
    const saved = await saveVibePayload(cand.id, data, prev?.dataPath);
    const now = new Date().toISOString();
    s.vibes[cand.id] = {
      id: cand.id,
      name: cand.name,
      dataPath: saved.dataPath,
      thumbnailPath: saved.thumbnailPath || cand.thumbnailPath,
      modelKeys: Object.keys(data.encodings),
      hasImage: Boolean(data.image),
      fingerprint: fp,
      strength: clampVibeStrength(cand.strength),
      infoExtracted: 1,
      group: cand.group,
      source: 'baibai',
      createdAt: prev?.createdAt || prev?.updatedAt || now,
      updatedAt: now,
    };
    delete deletedVibes[cand.id];
    existingFps.add(fp);
    imported++;
  }

  if (imported > 0) {
    saveSettings();
    opts.onTick?.();
  }
  return { imported, skipped };
}

function decodeBase64Utf8(b64: string): string {
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function decodeDataUrlText(dataUrl: string): string {
  const comma = dataUrl.indexOf(',');
  if (comma === -1) return '';
  const head = dataUrl.slice(0, comma);
  const body = dataUrl.slice(comma + 1);
  return head.includes(';base64') ? decodeBase64Utf8(body) : decodeURIComponent(body);
}

async function readChatu8VibeRawText(vibeDataId: string, serverMap: Record<string, { path?: unknown }>): Promise<string | null> {
  const srvPath = serverMap[vibeDataId]?.path;
  if (typeof srvPath === 'string' && srvPath.trim()) {
    try {
      const url = srvPath.startsWith('/') || srvPath.startsWith('http') ? srvPath : `/${srvPath}`;
      const res = await fetch(url);
      if (res.ok) {
        const txt = await res.text();
        if (txt.startsWith('data:')) return decodeDataUrlText(txt);
        const trimmed = txt.trim();
        if (trimmed.startsWith('{') || trimmed.startsWith('[')) return trimmed;
        try {
          return decodeBase64Utf8(trimmed);
        } catch {
          return trimmed;
        }
      }
    } catch { /* fallthrough to IndexedDB */ }
  }

  const entry = await readForeignIdbRecord(CHATU8_DB_NAME, CHATU8_STORE_NAME, vibeDataId);
  if (!entry) return null;
  const raw = typeof entry === 'string'
    ? entry
    : entry && typeof entry === 'object' && typeof (entry as { data?: unknown }).data === 'string'
      ? ((entry as { data: string }).data)
      : null;
  if (!raw) return null;
  return raw.startsWith('data:') ? decodeDataUrlText(raw) : raw;
}

/** 从智绘姬 (`st-chatu8`) 无损读取 `vibePresets` 与 `vibeGroups`（兼容服务端文件与 `chatu8_config_images` IndexedDB） */
export async function syncChatu8VibesToStore(
  refs: Chatu8VibeRef[],
  opts: { overwrite?: boolean; onTick?: () => void } = {},
): Promise<{ imported: number; duplicates: number; failed: number }> {
  const chatu8 = ctx().extensionSettings?.[CHATU8_SETTINGS_KEY];
  if (!chatu8 || typeof chatu8 !== 'object' || !refs.length) {
    return { imported: 0, duplicates: 0, failed: 0 };
  }
  const serverMap = (
    (chatu8 as Record<string, unknown>).configImageStorage &&
    typeof (chatu8 as Record<string, unknown>).configImageStorage === 'object'
      ? (chatu8 as Record<string, unknown>).configImageStorage
      : {}
  ) as Record<string, { path?: unknown }>;

  const s = settings();
  const existingFps = new Set(Object.values(s.vibes ?? {}).map((v) => v.fingerprint).filter(Boolean));
  let imported = 0;
  let duplicates = 0;
  let failed = 0;

  for (let i = 0; i < refs.length; i++) {
    const ref = refs[i];
    const rawText = await readChatu8VibeRawText(ref.vibeDataId, serverMap);
    if (!rawText) {
      failed++;
      continue;
    }
    try {
      const parsedList = parseNaiv4vibePayload(rawText, ref.sourceName);
      const p = parsedList[0];
      if (!p) {
        failed++;
        continue;
      }
      const fp = vibeFingerprint(p.encodings, p.image);
      if (!opts.overwrite && existingFps.has(fp)) {
        duplicates++;
        continue;
      }
      const id = `c8v_${safeSlug(ref.vibeDataId) || `${Date.now()}_${i}`}`;
      const prev = s.vibes[id];
      const saved = await saveVibePayload(id, {
        image: p.image,
        thumbnail: p.thumbnail,
        encodings: p.encodings,
      }, prev?.dataPath);
      const now = new Date().toISOString();

      s.vibes[id] = {
        id,
        name: ref.kind === 'preset' ? ref.sourceName : (p.name && p.name !== '导入的 Vibe' ? p.name : ref.sourceName),
        dataPath: saved.dataPath,
        thumbnailPath: saved.thumbnailPath,
        modelKeys: Object.keys(p.encodings),
        hasImage: Boolean(p.image),
        fingerprint: fp,
        strength: ref.strength,
        infoExtracted: ref.infoExtracted,
        group: ref.group,
        source: 'chatu8',
        createdAt: prev?.createdAt || prev?.updatedAt || now,
        updatedAt: now,
      };
      delete s.deleted?.vibes?.[id];
      existingFps.add(fp);
      imported++;
    } catch {
      failed++;
    }
  }

  if (imported > 0) {
    saveSettings();
    opts.onTick?.();
  }
  return { imported, duplicates, failed };
}

/**
 * 将任意角色头像/插图路径或 File/Blob 编码为高清多模态垫图锁脸 Data URL（默认 1024px / 0.92 高清质量）：
 * - 当 `opts.enhanceFaceDetail` 为 true 且输入为竖长全身/半身立绘（`高 >= 宽 * 1.28`）时，自动合成「左：上半身面部五官 3 倍高清放大特写 + 右：原立绘整体发型轮廓」双焦参考板，
 *   彻底解决全身卡面压图后脸部不足 70px 导致瞳色、泪痣、刘海糊掉以及全身站桩姿势锁死的问题！
 */
export async function resolveRefImageToDataUrl(
  rawSource: string | Blob,
  maxEdge = 1024,
  opts?: { enhanceFaceDetail?: boolean },
): Promise<string> {
  try {
    let blob: Blob;
    if (rawSource instanceof Blob) {
      blob = rawSource;
    } else {
      const s = String(rawSource || '').trim();
      if (!s) return '';
      if (!opts?.enhanceFaceDetail && s.startsWith('data:image/') && s.length < 180_000 && maxEdge <= 640) return s;
      const fetchUrl = s.startsWith('data:') || s.startsWith('http') || s.startsWith('/') ? s : `/${s}`;
      const res = await fetch(fetchUrl);
      if (!res.ok) return s.startsWith('data:image/') ? s : '';
      blob = await res.blob();
    }
    const objUrl = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.decoding = 'async';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('decode failed'));
        img.src = objUrl;
      });
      const nw = img.naturalWidth || 256;
      const nh = img.naturalHeight || 256;

      // 竖长全身/膝上立绘自动启用「左：头部五官高清特写 + 右：完整发型轮廓」双焦锁脸板
      if (opts?.enhanceFaceDetail && nh >= nw * 1.28 && nh >= 480) {
        const sheetW = Math.max(768, Math.min(1280, maxEdge));
        const sheetH = Math.round(sheetW * 0.72);
        const gap = 6;
        const leftW = Math.round((sheetW - gap) * 0.54);
        const rightW = sheetW - gap - leftW;
        const canvas = document.createElement('canvas');
        canvas.width = sheetW;
        canvas.height = sheetH;
        const g = canvas.getContext('2d');
        if (!g) return '';
        g.fillStyle = '#f4f4f6';
        g.fillRect(0, 0, sheetW, sheetH);

        // 左栏：截取原立绘顶部 46%（头顶发饰 + 刘海 + 眼睛泪痣 + 领口）居中放大铺满
        const cropH = Math.min(nh, Math.round(nh * 0.46));
        const cropAspect = nw / cropH;
        const leftAspect = leftW / sheetH;
        let sx = 0;
        let sy = 0;
        let sw = nw;
        let sh = cropH;
        if (cropAspect > leftAspect) {
          sw = Math.round(cropH * leftAspect);
          sx = Math.round((nw - sw) / 2);
        } else {
          sh = Math.min(nh, Math.round(nw / leftAspect));
          sy = 0;
        }
        g.drawImage(img, sx, sy, sw, sh, 0, 0, leftW, sheetH);

        // 右栏：等比完整保留原立绘整体发型长短与身形轮廓
        const fitScale = Math.min(rightW / nw, sheetH / nh);
        const dw = Math.round(nw * fitScale);
        const dh = Math.round(nh * fitScale);
        const dx = leftW + gap + Math.round((rightW - dw) / 2);
        const dy = Math.round((sheetH - dh) / 2);
        g.drawImage(img, 0, 0, nw, nh, dx, dy, dw, dh);

        return canvas.toDataURL('image/jpeg', 0.92);
      }

      const scale = Math.min(1, maxEdge / Math.max(nw, nh));
      const w = Math.max(1, Math.round(nw * scale));
      const h = Math.max(1, Math.round(nh * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const g = canvas.getContext('2d');
      if (!g) return '';
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, w, h);
      g.drawImage(img, 0, 0, w, h);
      return canvas.toDataURL('image/jpeg', maxEdge >= 900 ? 0.92 : 0.86);
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  } catch {
    return typeof rawSource === 'string' && rawSource.startsWith('data:image/') ? rawSource : '';
  }
}

/**
 * 将 1～3 位出镜角色的参考图合成为单个标准 JPEG `Blob`，供 OpenAI `/images/edits` (`multipart/form-data` `image` 字段) 一次性锁死单人或多人五官：
 * - 单人出镜：直接将高清参考图转为二进制 `Blob`；
 * - 双人/三人同框：按从左到右等宽分栏拼接（左栏 `#1`、中/右栏 `#2`/`#3`），兼容所有只接收单个 `image` 文件字段的中转网关与官方 `gpt-image-1` / `image-2`。
 */
export async function buildCompositeRefSheetBlob(
  refs: ReadonlyArray<{ name: string; dataUrl: string }>,
  maxEdge = 1280,
): Promise<Blob | null> {
  if (!refs.length) return null;
  if (refs.length === 1) {
    try {
      const res = await fetch(refs[0].dataUrl);
      return res.ok ? await res.blob() : null;
    } catch {
      return null;
    }
  }
  try {
    const imgs: HTMLImageElement[] = [];
    for (const r of refs.slice(0, 3)) {
      const im = new Image();
      im.decoding = 'async';
      await new Promise<void>((resolve, reject) => {
        im.onload = () => resolve();
        im.onerror = () => reject(new Error('ref load failed'));
        im.src = r.dataUrl;
      });
      imgs.push(im);
    }
    const n = imgs.length;
    const gap = 8;
    const sheetW = maxEdge;
    const sheetH = n === 2 ? Math.round(maxEdge * 0.68) : Math.round(maxEdge * 0.56);
    const colW = Math.floor((sheetW - gap * (n - 1)) / n);
    const canvas = document.createElement('canvas');
    canvas.width = sheetW;
    canvas.height = sheetH;
    const g = canvas.getContext('2d');
    if (!g) return null;
    g.fillStyle = '#f4f4f6';
    g.fillRect(0, 0, sheetW, sheetH);

    imgs.forEach((im, idx) => {
      const nw = im.naturalWidth || 256;
      const nh = im.naturalHeight || 256;
      const x0 = idx * (colW + gap);
      // 优先框入人物上半身与头部（顶部对齐 cover 裁剪），确保多人拼板中每张脸都清晰硕大
      const colAspect = colW / sheetH;
      const imgAspect = nw / nh;
      let sx = 0;
      let sy = 0;
      let sw = nw;
      let sh = nh;
      if (imgAspect > colAspect) {
        sw = Math.round(nh * colAspect);
        sx = Math.round((nw - sw) / 2);
      } else {
        sh = Math.round(nw / colAspect);
        sy = 0;
      }
      g.drawImage(im, sx, sy, sw, sh, x0, 0, colW, sheetH);
    });

    return await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92);
    });
  } catch {
    return null;
  }
}

/** 只读读取智绘姬 `configImageStorage` 或 `chatu8_config_images` 中的角色参考图并转为压缩 Data URL */
export async function readChatu8ConfigImageDataUrl(imageId: string): Promise<string> {
  const cleanId = String(imageId || '').trim();
  if (!cleanId) return '';
  const chatu8 = ctx().extensionSettings?.[CHATU8_SETTINGS_KEY];
  const serverMap = (
    chatu8 && typeof chatu8 === 'object' && (chatu8 as Record<string, unknown>).configImageStorage &&
    typeof (chatu8 as Record<string, unknown>).configImageStorage === 'object'
      ? (chatu8 as Record<string, unknown>).configImageStorage
      : {}
  ) as Record<string, { path?: unknown }>;

  const srvPath = typeof serverMap[cleanId]?.path === 'string' ? serverMap[cleanId].path.trim() : '';
  if (srvPath) {
    const url = srvPath.startsWith('/') || srvPath.startsWith('http') ? srvPath : `/${srvPath}`;
    const resolved = await resolveRefImageToDataUrl(url, 512);
    if (resolved) return resolved;
  }

  const entry = await readForeignIdbRecord(CHATU8_DB_NAME, CHATU8_STORE_NAME, cleanId);
  const raw = typeof entry === 'string'
    ? entry
    : entry && typeof entry === 'object' && typeof (entry as { data?: unknown }).data === 'string'
      ? (entry as { data: string }).data
      : '';
  if (!raw) return '';
  const asDataUrl = raw.startsWith('data:') ? raw : `data:image/png;base64,${raw}`;
  return (await resolveRefImageToDataUrl(asDataUrl, 512)) || asDataUrl;
}

export function showVibeSkippedNoticeIfAny(skipped: { name: string; reason: string }[]): void {
  if (!skipped.length) return;
  const summary = skipped.slice(0, 2).map((x) => `「${x.name}」（${x.reason}）`).join('、');
  toast('info', `本次生图已自动跳过 ${skipped.length} 张不兼容 Vibe：${summary}${skipped.length > 2 ? '…' : ''}`);
}
