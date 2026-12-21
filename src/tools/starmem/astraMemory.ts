import { ctx } from '../../st/st';

type AstraHost = {
  isAstraHost: boolean;
  fetchCapabilities(): Promise<{ sqliteReady: boolean; capabilities: string[]; userHandle: string }>;
};

let account: string | undefined;
let archiveCas = false;

export async function archiveAccount() {
  const handle = await memoryAccount();
  return archiveCas ? handle : null;
}

// 首屏标识不能证明当前账户的 SQLite 已经可用。绑定首次登录探测的账户，切号后由宿主拒绝旧页面。
export async function memoryAccount(): Promise<string | null> {
  const host = (globalThis as { __ASTRA_HOST__?: AstraHost }).__ASTRA_HOST__;
  if (!host?.isAstraHost || !host.fetchCapabilities) return null;
  if (account === undefined) {
    const info = await host.fetchCapabilities();
    if (!info.sqliteReady || !info.capabilities.includes('memory-index')) return null;
    account = info.userHandle;
    archiveCas = info.capabilities.includes('memory-archive-cas');
  }
  return account;
}

export async function memoryRequest<T>(
  handle: string, route: 'sync' | 'write' | 'query' | 'purge', body: object, signal?: AbortSignal,
): Promise<T> {
  const headers = new Headers(ctx().getRequestHeaders());
  headers.set('X-Astra-Account', encodeURIComponent(handle));
  const response = await fetch('/api/astra/memory/' + route, {
    method: 'POST', headers, body: JSON.stringify(body), signal,
  });
  if (!response.ok) {
    if (response.status === 409) throw new Error('当前账户或星忆档案已更新，请刷新页面');
    throw new Error(`星忆服务端索引请求失败 (${response.status})`);
  }
  return response.json();
}
