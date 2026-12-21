import { ImageOrderPending } from './imageOrder';
import { readLukerNaiProtocol, type LukerProtocol } from './lukerNaiCapabilities';
import { signal } from '@preact/signals';
import { compareVersion } from './version';

// The same /version response supplies the shell footer and protocol probe.
export const hostPackageVersion = signal('');
export const lukerNaiV5 = signal(false);
export function supportsLukerV5(info:{lukerVersion?:string; gitRevision?:string}) {
  const version = String(info?.lukerVersion || '').replace(/^v/,'');
  if (!/^\d+\.\d+\.\d+/.test(version)) return false;
  const revision = String(info.gitRevision || /\.dev\.\d+\.\d+\.g([a-f0-9]{7,40})$/i.exec(version)?.[1] || '');
  // The first two fixed release commits still advertised the unfixed beta.1 version.
  if (/^[a-f0-9]{7,40}$/i.test(revision) && [
    '42533a0c093c5f8ad8e6c528789d0b2e1eeafaf6','f75d9d38b67ae3105f02b1bba518f951b02c1020',
  ].some(hash=>hash.startsWith(revision.toLowerCase()))) return true;
  return compareVersion(version.split(/[+-]/)[0],'2.11.0') > 0 || /^2\.11\.0(?:$|\+|-rc\.|-beta\.(?:[2-9]|\d{2,})\b)/.test(version);
}

type HostCheck = {state:'checking'|'failed'|'other'} | {state:'luker';version:string;revision:string;protocol?:LukerProtocol};
export const naiHostCheck = signal<HostCheck>({state:'checking'});
// These builds have import-vibe + secret_id, but only support imagePath references.
export function lukerCachedVibeOnly() {
  const info=naiHostCheck.value;
  if (lukerNaiV5.value || info.state!=='luker') return false;
  if (info.protocol==='cached') return true;
  return /^[a-f0-9]{7,40}$/i.test(info.revision) &&
    ['25f2089092a4d516f1defbe6787b7c562ef77cf2','0ff428e231ce0e11388c441f1d91ab7800215c42']
      .some(hash=>hash.startsWith(info.revision.toLowerCase()));
}
let checkId = 0;
let pendingCheck:Promise<void>|undefined;
export function detectLukerNai() {
  const check=runLukerCheck();
  pendingCheck=check;
  return check.finally(()=>{if (pendingCheck===check) pendingCheck=undefined;});
}
export async function waitForLukerCheck() {
  while (pendingCheck) await pendingCheck;
}
async function runLukerCheck() {
  const id = ++checkId;
  naiHostCheck.value = {state:'checking'};
  try {
    const res = await fetch('/version',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)});
    if (!res.ok) throw Error();
    const info = await res.json();
    if (id !== checkId) return;
    if (typeof info?.pkgVersion === 'string' && info.pkgVersion) hostPackageVersion.value = info.pkgVersion;
    const version = typeof info?.lukerVersion === 'string' ? info.lukerVersion.trim().slice(0,64) : '';
    const revision = typeof info?.gitRevision === 'string' && /^[a-f0-9]{7,40}$/i.test(info.gitRevision) ? info.gitRevision : '';
    const protocol = version ? await readLukerNaiProtocol() : 'unknown';
    if (id !== checkId) return;
    lukerNaiV5.value = protocol==='full' || (protocol==='unknown' && supportsLukerV5({lukerVersion:version,gitRevision:revision}));
    naiHostCheck.value = version ? {state:'luker',version,revision:revision.slice(0,9),protocol} : {state:'other'};
  } catch {
    if (id === checkId) naiHostCheck.value = {state:'failed'};
    // A transient retry failure must not change an already verified route.
  }
}
import { astraRelay, hasAstraRelay } from '../tools/studio/astraRelay';
import { proxyLoginConflict } from './tavernProxyAuth';
import { extractFirstImageFromZip, extractGeneratedImageFromApiPayload, isNaiV5, uint8ToBase64 } from './illust';
import type { IllustConfig } from '../st/st';
import { IllustHttpError, isAbortError, parseRetryHintMs } from './illustRateLimit';
import { buildNaiGenerateRequestInit } from './naiPreciseRef';
import { buildNaiRootUrl } from './naiQuota';
import { fingerprintApiKey, isServerInternalEndpointUrl } from './oaiImageProxy';

export type NaiTransport = IllustConfig['naiTransport'];
type Connection = Pick<IllustConfig, 'naiApiUrl' | 'naiApiKey' | 'naiTransport' | 'naiApiRef'>;
export const naiTransportNames = { auto: '自动 · 酒馆优先', server: '仅酒馆代发', direct: '仅浏览器直连' };

export function usesAstraNai(cfg: Pick<Connection, 'naiTransport'>): boolean {
  return cfg.naiTransport !== 'direct' && hasAstraRelay('novelai');
}

export function naiOfficial(cfg: Pick<Connection, 'naiApiUrl'>): boolean {
  return buildNaiRootUrl(cfg.naiApiUrl) === 'https://image.novelai.net';
}

export function naiReady(cfg: Connection & {naiModel?:string}): boolean {
  if (cfg.naiApiRef) return Boolean(cfg.naiApiUrl.trim());
  return Boolean(cfg.naiApiKey.trim()) || (cfg.naiTransport !== 'direct' && (usesAstraNai(cfg) || lukerNaiV5.value || !isNaiV5(cfg.naiModel || '')) && naiOfficial(cfg));
}

export function canQueryNaiQuota(cfg: Connection): boolean {
  return naiReady(cfg) || (!cfg.naiApiRef && cfg.naiTransport !== 'direct' && naiOfficial(cfg));
}

export function naiNativeGeneration(cfg: Connection & Pick<IllustConfig, 'naiMode'>, needsFullProtocol: boolean): boolean {
  if (usesAstraNai(cfg) || cfg.naiApiRef || cfg.naiTransport === 'direct' || !naiOfficial(cfg) || needsFullProtocol) return false;
  // Preserve the existing official, standard-model connection and saved tavern credentials.
  return !cfg.naiApiKey.trim() || cfg.naiMode === 'st-proxy';
}

export class NativeNaiUnavailable extends Error {}

type Route = 'native' | 'proxy' | 'direct';
type RouteObserver = (stage: Route | 'astra' | 'login') => void;
type Operation = '生图' | 'Vibe 编码' | '额度查询';
// Never treat an interrupted, potentially billable request as a confirmed failure.
export const naiUnconfirmedHint = '暂未收到图片，请先查看生图记录。';
export class NaiImageUnconfirmed extends IllustHttpError {
  constructor(status = 0) {
    super(naiUnconfirmedHint, status);
    this.name = 'NaiImageUnconfirmed';
  }
}

function proxyAdvice() {
  if (lukerCachedVibeOnly()) return '未检测到完整代发所需的接口。请更新 Luker，或将 NAI 发送方式切换为自动。';
  return '请检查酒馆里保存的 NAI 连接，或将 NAI 发送方式切换为自动。';
}

function rejection(res: Response, text: string): string {
  if (res.status === 404 && /(?:^CORS proxy is disabled\b|(?:^|<pre>)Cannot (?:POST|GET) \/proxy\/)/i.test(text)) {
    return '酒馆暂未开启代发';
  }
  if (res.status === 401 && /^Basic\b/i.test(res.headers.get('www-authenticate') ?? '')) {
    return '当前登录方式不支持这次代发';
  }
  if (res.status === 413) return '参考图过大';
  if (res.status === 415) return '站点不支持这种发送方式';
  return '';
}

function httpHint(status: number, text: string, operation: Operation): string {
  if (status === 401 || status === 403 || (status === 400 && /unauthorized|invalid token|api key/i.test(text)))
    return '请核对当前站点的密钥和使用权限。';
  if (status === 402) return '请检查订阅或剩余点数。';
  if (status === 404) return '请核对站点地址，确认站点支持' + operation + '。';
  if (status === 429) return '请求过于频繁，请稍后再试。';
  if (status === 413) return '参考图过大，请减少图片数量或缩小图片。';
  if (operation === '生图' && (status === 400 || status === 422 || status === 415))
    return '请检查模型、参考图和生图参数。';
  return '请检查站点是否可用。';
}

type Send = (route: Route) => RequestInit;

async function request(
  operation: Operation, route: Route, endpoint: string, init: Send, signal?: AbortSignal,
  allowDirect = false, onRoute?: RouteObserver,
): Promise<{ response: Response; route: Route }> {
  signal?.throwIfAborted();
  const maySwitch = allowDirect && !isServerInternalEndpointUrl(endpoint);
  const url = route === 'proxy' ? '/proxy/' + encodeURIComponent(endpoint) : endpoint;
  if (route === 'proxy') {
    onRoute?.('login');
    const conflict = await proxyLoginConflict();
    signal?.throwIfAborted();
    if (conflict) {
      if (maySwitch) return request(operation, 'direct', endpoint, init, signal, false, onRoute);
      const reason = conflict.includes('HTTP 登录') ? '当前酒馆的登录方式不支持这次代发。' : '暂时无法确认酒馆的登录方式。';
      throw new Error(operation + '未发送。' + reason + proxyAdvice());
    }
  }
  onRoute?.(route);
  const options = init(route);
  // With the proxy disabled, Luker still checks CSRF before returning its 404.
  // Never copy tavern headers into the fallback request to the external site.
  if (route === 'proxy' && options.method === 'POST') {
    const hostHeaders = globalThis.window?.SillyTavern?.getContext()?.getRequestHeaders?.();
    const csrf = new Headers(hostHeaders).get('X-CSRF-Token');
    if (csrf) options.headers = { ...options.headers, 'X-CSRF-Token': csrf };
  }
  let response: Response;
  try {
    response = await fetch(url, { ...options, signal, redirect: 'error', credentials: route === 'direct' ? 'omit' : 'same-origin' });
  } catch (err) {
    if (signal?.aborted || isAbortError(err)) throw err;
    if (operation === '生图') throw new NaiImageUnconfirmed();
    throw new Error(operation + '未完成，请检查网络或稍后再试。');
  }
  if (response.ok) return { response, route };
  const text = await response.text().catch(() => '');
  signal?.throwIfAborted();
  if (route === 'native' && response.status === 404 && /Cannot POST \/api\/novelai\/generate-image\b/i.test(text)) {
    throw new NativeNaiUnavailable('酒馆不支持原生生图，请在星绘填写密钥并选择「自动 · 酒馆优先」。');
  }
  const reason = route === 'proxy' ? rejection(response, text) : '';
  // Only explicit rejection is safe to reroute. A generic 404/5xx may be from upstream.
  if (reason && maySwitch) return request(operation, 'direct', endpoint, init, signal, false, onRoute);
  if (operation === '生图' && (response.status === 408 || response.status >= 500)) {
    throw new NaiImageUnconfirmed(response.status);
  }
  const hint = reason && response.status !== 413
    ? reason + '。' + (operation === '额度查询' ? '请查看「NAI 发送方式」旁的问号。' : proxyAdvice())
    : httpHint(response.status, text, operation);
  throw new IllustHttpError(operation + '未完成。' + hint, response.status,
    parseRetryHintMs(response.headers.get('retry-after'), text));
}

export async function requestNativeNai(operation: Operation, endpoint: string, init: RequestInit, signal?: AbortSignal) {
  return (await request(operation, 'native', endpoint, () => init, signal)).response;
}

export async function requestNai(
  cfg: Pick<Connection, 'naiTransport' | 'naiApiKey'> & { naiRelayAuth?: { provider: string; secretId: string } }, operation: Operation, endpoint: string,
  makeBody: (direct: boolean) => string | FormData | undefined, signal?: AbortSignal, onRoute?: RouteObserver,
) {
  const token = cfg.naiApiKey.trim();
  if (usesAstraNai(cfg)) {
    onRoute?.('astra');
    const body = makeBody(true);
    const response = await astraRelay('novelai', {
      apiUrl: endpoint, ...cfg.naiRelayAuth, apiKey: token || undefined,
      action: operation === '额度查询' ? 'subscription' : operation === 'Vibe 编码' ? 'encode-vibe' : undefined,
      payload: typeof body === 'string' ? JSON.parse(body) : body,
    }, signal).catch(err => {
      if (signal?.aborted || isAbortError(err)) throw err;
      if (operation === '生图') throw new NaiImageUnconfirmed();
      throw new Error(operation + '未完成，请检查网络或稍后再试。');
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      signal?.throwIfAborted();
      if (operation === '生图' && (response.status === 408 || response.status >= 500))
        throw new NaiImageUnconfirmed(response.status);
      throw new IllustHttpError(operation + '未完成。' + httpHint(response.status, detail, operation),
        response.status, parseRetryHintMs(response.headers.get('retry-after'), detail));
    }
    return { response, route: 'astra' as const };
  }
  if (!token) throw new Error('NAI ' + operation + '需要在「星绘 › 生图接口」填写当前接入点的密钥。');
  if (!/^https?:\/\//i.test(endpoint)) throw new Error('NovelAI 接口地址请填写完整的 http 或 https 地址。');
  return request(operation, cfg.naiTransport === 'direct' ? 'direct' : 'proxy', endpoint, (route) => {
    const body = makeBody(route === 'direct');
    return {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        ...(typeof body === 'string' ? { 'Content-Type': 'application/json' } : {}),
      },
      body,
    };
  }, signal, cfg.naiTransport === 'auto', onRoute);
}

// Remember only a fingerprint in this account's page, never its key or URL.
// A successful HTTP POST with unreadable bytes may already have been billed.
// Only a NEW request can bypass the faulty relay, never a replay of that POST.
const unreadableRelay = new WeakMap<object, Map<string, number>>();
const relayCooldown = 10 * 60_000;

export async function requestNaiImage(
  owner: object, cfg: Pick<Connection, 'naiTransport' | 'naiApiKey'>, endpoint: string,
  makeBody: (direct: boolean) => string | FormData, signal?: AbortSignal, finalizedOnly = false,
) {
  const id = fingerprintApiKey(JSON.stringify([endpoint, cfg.naiApiKey.trim()]));
  const cooldowns = unreadableRelay.get(owner) ?? new Map<string, number>();
  unreadableRelay.set(owner, cooldowns);
  const now = Date.now();
  for (const [key, until] of cooldowns) if (until <= now) cooldowns.delete(key);
  const eligible = cfg.naiTransport === 'auto' && !usesAstraNai(cfg) && !isServerInternalEndpointUrl(endpoint);
  const bypass = eligible && cooldowns.has(id);
  const { response, route } = await requestNai(bypass ? { ...cfg, naiTransport:'direct' } : cfg,
    '生图', endpoint, makeBody, signal);
  try {
    if (finalizedOnly && response.status === 202) throw new ImageOrderPending();
    const image = await decodeNaiImage(new Uint8Array(await response.arrayBuffer()), finalizedOnly);
    signal?.throwIfAborted();
    if (route === 'proxy') cooldowns.delete(id);
    return { ...image, route };
  } catch (err) {
    if (signal?.aborted || isAbortError(err)) throw err;
    if (err instanceof ImageOrderPending) throw err;
    if (route === 'proxy' && eligible) cooldowns.set(id, Date.now() + relayCooldown);
    throw new NaiImageUnconfirmed();
  }
}

// A relay can omit Content-Type or return the image itself. Do not interpret
// a login page, JSON error, or embedded/remote image link as the result.
async function decodeNaiImage(data: Uint8Array, finalizedOnly: boolean) {
  let bytes = data;
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    bytes = (await extractFirstImageFromZip(bytes)).bytes;
  } else if (/^\s*(?:\{|data:image\/|iVBOR|\/9j\/|UklGR)/i.test(new TextDecoder().decode(bytes.subarray(0, 128)))) {
    const text = new TextDecoder().decode(bytes).trim();
    let value = text;
    if (text.startsWith('{')) {
      const json = JSON.parse(text);
      if (json.error || json.success === false) throw new Error();
      value = extractGeneratedImageFromApiPayload(json, { finalizedOnly })?.base64 ?? json.image ?? json.images?.[0] ?? '';
    }
    if (typeof value !== 'string') throw new Error();
    const raw = value.replace(/^data:image\/(?:png|jpe?g|webp);base64,/i, '');
    if (!/^(?:iVBORw0KGgo|\/9j\/|UklGR)/.test(raw)) throw new Error();
    const binary = atob(raw);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  }
  const matches = (offset: number, ...signature: number[]) => signature.every((b,i) => bytes[offset+i] === b);
  const n = bytes.length;
  let mime: string;
  if (n >= 45 && matches(0,137,80,78,71,13,10,26,10) && matches(n-8,73,69,78,68)) mime = 'image/png';
  else if (n > 12 && matches(0,255,216,255) && matches(n-2,255,217)) mime = 'image/jpeg';
  else if (n >= 20 && matches(0,82,73,70,70) && matches(8,87,69,66,80)
    && new DataView(bytes.buffer, bytes.byteOffset, n).getUint32(4,true) + 8 <= n) mime = 'image/webp';
  else throw new Error();
  return { base64:uint8ToBase64(bytes), mime };
}

// /proxy/ reserializes JSON and cannot relay FormData. Keep all five reference arrays aligned.
export function naiGenerationBody(
  direct: boolean, body: { input: string; model: string; action: string; parameters: Record<string, unknown> },
  images: readonly string[], token: string,
): string | FormData {
  if (direct) return buildNaiGenerateRequestInit(body, images, token).body;
  if (!images.length) return JSON.stringify(body);
  const { director_reference_images_cached, ...parameters } = body.parameters;
  if (!Array.isArray(director_reference_images_cached) || director_reference_images_cached.length !== images.length) {
    throw new Error('NAI 精准参考图与参数数量不一致，已停止生图。');
  }
  return JSON.stringify({ ...body, parameters: { ...parameters, director_reference_images: images } });
}
