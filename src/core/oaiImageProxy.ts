import { normalizeOpenAiBaseUrl } from './illust';

export interface ServerManagedReferenceInput {
  role: 'character';
  label: string;
  imagePath: string;
}

/**
 * 判断填写的 API 地址是否为仅服务端可达的本机 / 局域网 / Docker 容器内网地址
 * （如 `http://127.0.0.1:8317/v1`、`http://localhost:8317`、`http://cpa:8317`、`http://172.18.0.3:8000`）。
 * 此类地址从手机或异地浏览器直接 fetch 必然无法到达服务端同机的 CPA / 反代网关，必须走酒馆服务端代发。
 */
export function isServerInternalEndpointUrl(rawUrl: string): boolean {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) return false;
  let host = '';
  try {
    const withProto = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed) ? trimmed : `http://${trimmed}`;
    host = new URL(withProto).hostname.toLowerCase().replace(/^\[|\]$/g, '');
  } catch {
    return false;
  }
  if (!host) return false;
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === 'host.docker.internal' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.lan')
  ) {
    return true;
  }
  // Docker Compose / K8s 单段容器服务名（无点号且非 IPv6，如 http://cpa:8317/v1）
  if (!host.includes('.') && !host.includes(':')) {
    return true;
  }
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 169 && b === 254) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  return false;
}

/**
 * 为生图 API Key 生成不可逆指纹，用于缓存已注册到酒馆 `secrets.json` 的 `secret_id`，
 * 既避免每次生图重复请求 `/api/secrets/write`，也不在缓存键中明文拼接整串密钥。
 */
export function fingerprintApiKey(apiKey: string): string {
  const clean = String(apiKey ?? '').trim();
  if (!clean) return '';
  let h1 = 0x811c9dc5;
  let h2 = 0x1505;
  for (let i = 0; i < clean.length; i++) {
    const code = clean.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 = Math.imul(h2 ^ code, 33);
  }
  return `fp_${clean.length}_${(h1 >>> 0).toString(16)}_${(h2 >>> 0).toString(16)}`;
}

/**
 * 识别服务端返回的是否为 `secret_id` 已失效（例如服务端重置过 `secrets.json`），以便自动刷新一次 `secret_id`。
 */
export function isMissingSecretIdError(httpStatus: number, rawText: string): boolean {
  if (httpStatus !== 400 && httpStatus !== 401 && httpStatus !== 404 && httpStatus !== 500) return false;
  return /secret_id\b[\s\S]{0,80}not found|API key not found/i.test(String(rawText ?? ''));
}

/**
 * 归一化传给酒馆 / Luker 服务端生图转发接口（`/api/openai/generate-image`、`/api/sd/chat-image/generate`）的 `api_url`：
 * 剥离末尾 `/images/generations`、`/images/edits` 或 `/chat/completions`，保留干净的 `/v1` 基础路径。
 */
export function normalizeServerImageApiBaseUrl(rawUrl: string): string {
  const trimmed = String(rawUrl ?? '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/images\/(?:generations|edits)$/i, '')
    .replace(/\/chat\/completions$/i, '');
  return normalizeOpenAiBaseUrl(trimmed);
}

export function buildLukerOpenAiImagesDispatchBody(
  baseImagesBody: Record<string, unknown>,
  opts: {
    apiUrl: string;
    secretId: string;
    references?: readonly ServerManagedReferenceInput[];
  },
): Record<string, unknown> {
  const out: Record<string, unknown> = {
    ...baseImagesBody,
    api_url: normalizeServerImageApiBaseUrl(opts.apiUrl) || 'https://api.openai.com/v1',
    secret_id: opts.secretId,
  };
  if (Array.isArray(opts.references) && opts.references.length > 0) {
    out.references = opts.references;
  }
  return out;
}

export function buildLukerChatImageDispatchBody(opts: {
  prompt: string;
  model: string;
  apiUrl: string;
  secretId: string;
  sizeStr: string;
  references?: readonly ServerManagedReferenceInput[];
}): Record<string, unknown> {
  const out: Record<string, unknown> = {
    prompt: opts.prompt,
    model: opts.model,
    api_url: normalizeServerImageApiBaseUrl(opts.apiUrl) || 'https://api.openai.com/v1',
    secret_id: opts.secretId,
    aspect_ratio: opts.sizeStr,
  };
  if (Array.isArray(opts.references) && opts.references.length > 0) {
    out.references = opts.references;
  }
  return out;
}
