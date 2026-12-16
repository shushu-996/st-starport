import { afterEach, expect, it, vi } from 'vitest';
import { fetchDirectApi, proxyLoginConflict } from './tavernProxyAuth';

afterEach(() => vi.unstubAllGlobals());

it.each(['Bearer demo', 'Basic ZGVtbw=='])('isolates direct %s without changing relay options', async authorization => {
  const send = vi.fn().mockResolvedValue(new Response(null, { status: 401 }));
  vi.stubGlobal('fetch', send);
  const init = { headers: { authorization }, method: 'POST', body: '{}' };
  const response = await fetchDirectApi('/custom', init);
  expect(response.status).toBe(401);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledWith('/custom', { ...init, credentials: 'omit' });
  expect(init).not.toHaveProperty('credentials');
});

it('preserves cookie-based direct calls', async () => {
  const send = vi.fn().mockResolvedValue(new Response());
  vi.stubGlobal('fetch', send);
  await fetchDirectApi('/custom', { method: 'GET' });
  expect(send).toHaveBeenCalledWith('/custom', { method: 'GET' });
});

it('checks HTTP login once without prompting before relay calls', async () => {
  vi.stubGlobal('location', { origin: 'https://tavern.example' });
  const send = vi.fn().mockResolvedValue(new Response(null, { status: 401 }));
  vi.stubGlobal('fetch', send);
  expect(await proxyLoginConflict()).toContain('HTTP 登录');
  expect(await proxyLoginConflict()).toContain('HTTP 登录');
  expect(send).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledWith('/', expect.objectContaining({ method: 'HEAD', credentials: 'omit' }));
});
