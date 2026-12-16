/**
 * 星撰 · PNG 角色卡双块（chara + ccv3）纯字节无损编解码器：
 * - 纯函数、零 DOM 依赖，100% 可在 Node / 浏览器运行单测；
 * - 读取时采用 TextDecoder 安全解码 tEXt 与未压缩 iTXt 块，避免大世界书展开数组导致调用栈溢出；
 * - 写入时若未更换封面，直接在原 PNG 字节流上剥除旧 chara / ccv3 块并在 IEND 前写入新 tEXt 块与 CRC32，不重编码图像像素。
 */

const PNG_SIG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

/** 1x1 深空午夜蓝合法 PNG（用于空白新建卡未上传封面时的兜底导出） */
export const DEFAULT_BLANK_CARD_PNG_BYTES = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==',
  ),
  (c) => c.charCodeAt(0),
);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

export function crc32Bytes(chunks: readonly Uint8Array[]): number {
  let crc = 0xffffffff;
  for (const buf of chunks) {
    for (let i = 0; i < buf.length; i++) {
      crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function isPngBytes(bytes: Uint8Array): boolean {
  if (!bytes || bytes.length < 8) return false;
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== PNG_SIG[i]) return false;
  }
  return true;
}

const latin1Decoder = new TextDecoder('latin1');
const utf8Decoder = new TextDecoder('utf-8');
const utf8Encoder = new TextEncoder();

function encodeBase64Bytes(bytes: Uint8Array): string {
  const CHUNK = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const slice = bytes.subarray(i, Math.min(i + CHUNK, bytes.length));
    let bin = '';
    for (let j = 0; j < slice.length; j++) {
      bin += String.fromCharCode(slice[j]);
    }
    parts.push(bin);
  }
  return btoa(parts.join(''));
}

function decodeBase64ToUtf8Json(b64: string): unknown {
  let clean = b64.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  const mod = clean.length % 4;
  if (mod === 2) clean += '==';
  else if (mod === 3) clean += '=';
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return JSON.parse(utf8Decoder.decode(bytes));
}

export function encodeJsonBase64(obj: unknown): string {
  const json = JSON.stringify(obj);
  return encodeBase64Bytes(utf8Encoder.encode(json));
}

/**
 * 读取 PNG 中的所有文本块（tEXt 与未压缩 iTXt）：keyword -> text。
 */
export function readPngTextChunksSafe(bytes: Uint8Array): Record<string, string> {
  if (!isPngBytes(bytes)) return {};
  const out: Record<string, string> = {};
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let p = 8;
  while (p + 12 <= bytes.length) {
    const len = view.getUint32(p, false);
    const type = latin1Decoder.decode(bytes.subarray(p + 4, p + 8));
    const start = p + 8;
    const end = start + len;
    if (end + 4 > bytes.length) break;

    if (type === 'tEXt') {
      let z = start;
      while (z < end && bytes[z] !== 0) z++;
      if (z < end) {
        const key = latin1Decoder.decode(bytes.subarray(start, z));
        const val = latin1Decoder.decode(bytes.subarray(z + 1, end));
        out[key] = val;
      }
    } else if (type === 'iTXt') {
      // keyword \0 compressionFlag(1) compressionMethod(1) languageTag \0 translatedKeyword \0 text(UTF-8)
      let z = start;
      while (z < end && bytes[z] !== 0) z++;
      if (z + 3 <= end) {
        const key = latin1Decoder.decode(bytes.subarray(start, z));
        const compFlag = bytes[z + 1];
        if (compFlag === 0) {
          let cur = z + 3;
          while (cur < end && bytes[cur] !== 0) cur++;
          cur++;
          while (cur < end && bytes[cur] !== 0) cur++;
          cur++;
          if (cur <= end) {
            out[key] = utf8Decoder.decode(bytes.subarray(cur, end));
          }
        }
      }
    }

    if (type === 'IEND') break;
    p = end + 4;
  }
  return out;
}

/**
 * 从 PNG 字节流提取角色卡 JSON（优先读取 ccv3，回退读取 chara）。
 */
export function decodeCardJsonFromPng(bytes: Uint8Array): {
  json: Record<string, unknown>;
  sourceChunk: 'ccv3' | 'chara';
} | null {
  const chunks = readPngTextChunksSafe(bytes);
  for (const key of ['ccv3', 'chara'] as const) {
    const raw = chunks[key];
    if (!raw) continue;
    try {
      const parsed = decodeBase64ToUtf8Json(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return { json: parsed as Record<string, unknown>, sourceChunk: key };
      }
    } catch {
      /* try next chunk */
    }
  }
  return null;
}

function buildTextChunk(keyword: string, text: string): Uint8Array {
  const keyBytes = utf8Encoder.encode(keyword);
  const valBytes = utf8Encoder.encode(text);
  const dataLen = keyBytes.length + 1 + valBytes.length;
  const out = new Uint8Array(12 + dataLen);
  const view = new DataView(out.buffer);
  view.setUint32(0, dataLen, false);
  // 'tEXt'
  out[4] = 0x74;
  out[5] = 0x45;
  out[6] = 0x58;
  out[7] = 0x74;
  out.set(keyBytes, 8);
  out[8 + keyBytes.length] = 0;
  out.set(valBytes, 8 + keyBytes.length + 1);
  const crc = crc32Bytes([out.subarray(4, 8 + dataLen)]);
  view.setUint32(8 + dataLen, crc, false);
  return out;
}

function getChunkKeyword(bytes: Uint8Array, type: string, start: number, end: number): string | null {
  if (type !== 'tEXt' && type !== 'zTXt' && type !== 'iTXt') return null;
  let z = start;
  while (z < end && bytes[z] !== 0) z++;
  if (z >= end) return null;
  return latin1Decoder.decode(bytes.subarray(start, z));
}

/**
 * 将角色卡数据以 `chara`（CCv2 兼容块）与 `ccv3`（CCv3 完整块）双 tEXt 块写入 PNG 字节流。
 * 原 PNG 中其余图像块与非角色卡元数据块 100% 保留。
 */
export function embedCardChunksIntoPng(
  pngBytes: Uint8Array,
  ccv3Payload: Record<string, unknown>,
  ccv2Payload?: Record<string, unknown>,
): Uint8Array {
  const source = isPngBytes(pngBytes) ? pngBytes : DEFAULT_BLANK_CARD_PNG_BYTES;
  const view = new DataView(source.buffer, source.byteOffset, source.byteLength);

  const keptSegments: Uint8Array[] = [source.subarray(0, 8)];
  let iendChunk: Uint8Array | null = null;
  let p = 8;

  while (p + 12 <= source.length) {
    const len = view.getUint32(p, false);
    const type = latin1Decoder.decode(source.subarray(p + 4, p + 8));
    const start = p + 8;
    const end = start + len;
    const next = end + 4;
    if (next > source.length) break;

    if (type === 'IEND') {
      iendChunk = source.subarray(p, next);
      break;
    }

    const kw = getChunkKeyword(source, type, start, end)?.toLowerCase();
    if (kw !== 'chara' && kw !== 'ccv3') {
      keptSegments.push(source.subarray(p, next));
    }
    p = next;
  }

  if (!iendChunk) {
    // 构造标准空 IEND 块兜底
    iendChunk = new Uint8Array([0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
  }

  const v2Obj = ccv2Payload ?? {
    ...ccv3Payload,
    spec: 'chara_card_v2',
    spec_version: '2.0',
  };
  const v3Obj = {
    ...ccv3Payload,
    spec: 'chara_card_v3',
    spec_version: '3.0',
  };

  const charaChunk = buildTextChunk('chara', encodeJsonBase64(v2Obj));
  const ccv3Chunk = buildTextChunk('ccv3', encodeJsonBase64(v3Obj));

  keptSegments.push(charaChunk, ccv3Chunk, iendChunk);

  let total = 0;
  for (const seg of keptSegments) total += seg.length;
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const seg of keptSegments) {
    merged.set(seg, offset);
    offset += seg.length;
  }
  return merged;
}
