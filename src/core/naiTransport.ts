import { proxyLoginConflict } from './tavernProxyAuth';
import { isNaiV5 } from './illust';
import type { IllustConfig } from '../st/st';
import { IllustHttpError, isAbortError, parseRetryHintMs } from './illustRateLimit';
import { buildNaiGenerateRequestInit } from './naiPreciseRef';
import { buildNaiRootUrl } from './naiQuota';
import { isServerInternalEndpointUrl } from './oaiImageProxy';

export type NaiTransport = IllustConfig['naiTransport'];
type Connection = Pick<IllustConfig, 'naiApiUrl' | 'naiApiKey' | 'naiTransport' | 'naiApiRef'>;
export const naiTransportNames = { auto: '自动 · 酒馆优先', server: '仅酒馆代发', direct: '仅浏览器直连' };

export function naiOfficial(cfg: Pick<Connection, 'naiApiUrl'>): boolean {
  return buildNaiRootUrl(cfg.naiApiUrl) === 'https://image.novelai.net';
}

export function naiReady(cfg: Connection & {naiModel?:string}): boolean {
  if (cfg.naiApiRef) return Boolean(cfg.naiApiUrl.trim());
  return Boolean(cfg.naiApiKey.trim()) || (cfg.naiTransport !== 'direct' && !isNaiV5(cfg.naiModel || '') && naiOfficial(cfg));
}

export function canQueryNaiQuota(cfg: Connection): boolean {
  return naiReady(cfg) || (!cfg.naiApiRef && cfg.naiTransport !== 'direct' && naiOfficial(cfg));
}

export function naiNativeGeneration(cfg: Connection & Pick<IllustConfig, 'naiMode'>, needsFullProtocol: boolean): boolean {
  if (cfg.naiApiRef || cfg.naiTransport === 'direct' || !naiOfficial(cfg) || needsFullProtocol) return false;
  // Preserve the existing official, standard-model connection and saved tavern credentials.
  return !cfg.naiApiKey.trim() || cfg.naiMode === 'st-proxy';
}

export class NativeNaiUnavailable extends Error {}

type Route = 'native' | 'proxy' | 'direct';
type Operation = '生图' | 'Vibe 编码' | '额度查询';
const labels = { native: '酒馆原生代发', proxy: '酒馆通用代发', direct: '浏览器直连' };

function rejection(res: Response, text: string): string {
  if (res.status === 404 && /(?:^CORS proxy is disabled\b|(?:^|<pre>)Cannot (?:POST|GET) \/proxy\/)/i.test(text.trim())) {
    return '酒馆未开启通用代发（enableCorsProxy）';
  }
  if (res.status === 401 && /^Basic\b/i.test(res.headers.get('www-authenticate') ?? '')) {
    return '酒馆的 Basic 登录与生图密钥冲突';
  }
  if (res.status === 413) return '酒馆或站点拒收过大的请求（HTTP 413）';
  if (res.status === 415) return '站点不接受 JSON 请求（HTTP 415）';
  return '';
}

function httpHint(status: number, text: string): string {
  if (status === 401 || status === 403 || (status === 400 && /unauthorized|invalid token|api key/i.test(text)))
    return '请检查接口密钥、登录状态和模型权限。';
  if (status === 402) return '请检查订阅或剩余点数。';
  if (status === 404) return '请核对接入点地址和接口路径。';
  if (status === 429) return '请求过于频繁，请稍后再试。';
  if (status === 413) return '请求过大，请减少参考图或检查上传限制。';
  if (status === 400 || status === 422 || status === 415)
    return '请核对模型、参考图数量和格式。仅支持分包上传的站点请选「仅浏览器直连」。';
  if (status === 408 || status >= 500) return '请求结果未知，未自动重发。请先核对站点记录。';
  return '请检查接入点和酒馆日志。';
}

type Send = (route: Route) => RequestInit;

async function request(
  operation: Operation, route: Route, endpoint: string, init: Send, signal?: AbortSignal,
  fallback?: (reason: string) => void, previous = '',
): Promise<{ response: Response; route: Route }> {
  signal?.throwIfAborted();
  const label = previous + 'NAI ' + labels[route] + ' · ' + operation;
  const url = route === 'proxy' ? '/proxy/' + encodeURIComponent(endpoint) : endpoint;
  if (route === 'proxy') {
    const conflict = await proxyLoginConflict();
    signal?.throwIfAborted();
    if (conflict) {
      if (fallback && !isServerInternalEndpointUrl(endpoint)) {
        fallback(conflict);
        return request(operation, 'direct', endpoint, init, signal, undefined, conflict + '，已改用');
      }
      throw new Error(label + '未发送。' + conflict + '。无需重输酒馆密码。请选用酒馆原生连接或可直连的站点。');
    }
  }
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
    const hint = route === 'direct' ? '请检查本机网络和跨域设置。' : '请检查酒馆连接及 VPS 网络。';
    throw new Error(label + '连接中断，' + hint + (operation === '额度查询' ? '' : '请求可能已提交，未自动重发，请先核对站点记录。'));
  }
  if (response.ok) return { response, route };
  const text = await response.text().catch(() => '');
  signal?.throwIfAborted();
  if (route === 'native' && response.status === 404 && /Cannot POST \/api\/novelai\/generate-image\b/i.test(text)) {
    throw new NativeNaiUnavailable('酒馆缺少原生 NAI 生图接口，请在星绘填写密钥并检查通用代理设置。');
  }
  const reason = route === 'proxy' ? rejection(response, text) : '';
  // Only explicit rejection is safe to reroute. A generic 404/5xx may be from upstream.
  if (reason && fallback && !isServerInternalEndpointUrl(endpoint)) {
    fallback(reason);
    return request(operation, 'direct', endpoint, init, signal, undefined, reason + '，已改用');
  }
  const hint = reason ? reason + '。' + (response.status === 413 ? '请减少参考图或检查上传限制。'
    : isServerInternalEndpointUrl(endpoint) ? '当前是内网地址，请检查酒馆代理，未切换到本机。' : '请检查酒馆配置或手动选择「仅浏览器直连」。')
    : httpHint(response.status, text);
  throw new IllustHttpError(label + '失败（HTTP ' + response.status + '）。' + hint, response.status,
    parseRetryHintMs(response.headers.get('retry-after'), text));
}

export async function requestNativeNai(operation: Operation, endpoint: string, init: RequestInit, signal?: AbortSignal) {
  return (await request(operation, 'native', endpoint, () => init, signal)).response;
}

export async function requestNai(
  cfg: Pick<Connection, 'naiTransport' | 'naiApiKey'>, operation: Operation, endpoint: string,
  makeBody: (direct: boolean) => BodyInit | undefined, signal?: AbortSignal, notify?: (reason: string) => void,
) {
  const token = cfg.naiApiKey.trim();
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
  }, signal, cfg.naiTransport === 'auto' ? (notify ?? (() => {})) : undefined);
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
