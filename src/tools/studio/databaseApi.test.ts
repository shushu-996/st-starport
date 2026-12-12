import { afterEach, expect, it, vi } from 'vitest';
import { databaseAvailable, requestDatabaseText } from './databaseApi';

const messages = [{role:'user' as const, content:'测试'}];
afterEach(() => vi.unstubAllGlobals());

it('detects late registration and only passes text and the chosen preset', async () => {
  expect(databaseAvailable()).toBe(false);
  const callAI = vi.fn().mockResolvedValue('收到');
  const getApiPresets = vi.fn();
  vi.stubGlobal('AutoCardUpdaterAPI', {callAI,getApiPresets});
  expect(databaseAvailable()).toBe(true);
  expect(await requestDatabaseText(messages)).toBe('收到');
  await requestDatabaseText(messages,'  写作 ');
  expect(callAI.mock.calls).toEqual([[messages,{}],[messages,{presetName:'写作'}]]);
  expect(getApiPresets).not.toHaveBeenCalled();
});

it('reports absent and failed proxies without using another connection', async () => {
  await expect(requestDatabaseText(messages)).rejects.toThrow('未就绪');
  vi.stubGlobal('AutoCardUpdaterAPI',{callAI: async () => null});
  await expect(requestDatabaseText(messages)).rejects.toThrow('未返回文本');
});
