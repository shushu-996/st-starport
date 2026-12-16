// A Basic-authenticated tavern and the API both need Authorization. A browser can
// prompt for a password before fetch returns the 401. Check without credentials
// first, and never send cached tavern credentials through the external relay.
const checks = new WeakMap<Location, { until:number; result:Promise<string> }>();

export async function proxyLoginConflict(): Promise<string> {
  const location = globalThis.location;
  if (!location?.origin) return '';
  const previous = checks.get(location);
  if (previous && previous.until > Date.now()) return previous.result;
  const result = (async () => {
    try {
      const res = await fetch('/', {
        method:'HEAD', credentials:'omit', redirect:'manual', cache:'no-store', signal:AbortSignal.timeout(2000),
      });
      if (res.status === 401 || res.status === 407 || res.headers.has('www-authenticate')) {
        return '酒馆使用 HTTP 登录，通用代理不能同时携带 API 密钥';
      }
      if (res.ok || res.type === 'opaqueredirect' || res.status === 405) return '';
    } catch { /* Avoid a credentialed retry if the login check was inconclusive. */ }
    return '暂时无法确认酒馆登录方式';
  })();
  checks.set(location,{ until:Date.now()+60_000, result });
  return result;
}

// Direct API calls with their own Authorization must not trigger a browser
// login challenge. Keep cookie-based endpoints and shared relay options intact.
export function fetchDirectApi(url: string, init: RequestInit): Promise<Response> {
  return fetch(url, new Headers(init.headers).has('Authorization')
    ? { ...init, credentials: 'omit' }
    : init);
}
