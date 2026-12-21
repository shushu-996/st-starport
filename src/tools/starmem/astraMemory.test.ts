import { afterEach, expect, it, vi } from 'vitest';
import {
  buildStarMemFileName, collectStarMemVectorDocs, createEmptyStarMemArchive,
  normalizeStarMemConfig, quantizeFloatVectorToInt8,
} from '../../core/starmem';
import { settings } from '../../st/st';
import { idbSet } from '../studio/idb';
import { memoryAccount } from './astraMemory';
import {
  currentStarMemChatKey, interceptGenerationForStarMem, starMemActiveArchive,
  starMemVectorStatus, syncStarMemVectorsNow,
} from './engine';

afterEach(() => {
  starMemActiveArchive.value = null;
  vi.unstubAllGlobals();
});

it('普通酒馆和没有 SQLite 的宿主保留浏览器向量库', async () => {
  expect(await memoryAccount()).toBeNull();
  vi.stubGlobal('__ASTRA_HOST__', { isAstraHost: true, fetchCapabilities: async () => ({
    sqliteReady: false, userHandle: '旧版', capabilities: [],
  }) });
  expect(await memoryAccount()).toBeNull();
});

it('直连向量复用匹配的旧缓存，跨设备只补缺项，查询只发送场景哈希和查询向量', async () => {
  const chat = Array.from({ length: 32 }, (_, i) => ({ is_user: i % 2 === 1, mes: '回忆' + i }));
  const context = {
    chat, getCurrentChatId: () => 'archive', characterId: 0, characters: [{ avatar: 'lin.png', name: '小林' }],
    name1: '玩家', extensionSettings: {}, getRequestHeaders: () => ({ 'Content-Type': 'application/json' }),
    setExtensionPrompt: vi.fn(),
  };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => context } });
  vi.stubGlobal('document', { getElementById: () => null, querySelector: () => null });
  const probe = vi.fn(async () => ({ sqliteReady: true, userHandle: '账户', capabilities: ['memory-index'] }));
  vi.stubGlobal('__ASTRA_HOST__', { isAstraHost: true, hasCapability: () => true, fetchCapabilities: probe });
  settings().starMem = normalizeStarMemConfig({
    enabled: true, vectorEnabled: true, vectorChannelId: 'custom-openai', vectorCustomUrl: 'https://vectors.invalid/v1',
    vectorCustomModel: 'test', vectorCustomKey: 'fixture-key', algoRecallEnabled: false, llmRecallEnabled: false,
    rerankEnabled: false, autoHideOldFloors: false, keepVisibleFloors: 6,
  });
  const a = createEmptyStarMemArchive(currentStarMemChatKey()!);
  a.stage.present = ['小林'];
  a.updatedAt = new Date().toISOString();
  a.knowing = ['小林', '小周'].map(holder => ({
    id: holder, holder, fact: holder + '见过旧桥', source: '', certainty: '确知', floor: 2,
  }));
  starMemActiveArchive.value = a;
  const docs = collectStarMemVectorDocs(a);
  const first = docs[0]!.hash;
  const second = docs[1]!.hash;
  const vec = quantizeFloatVectorToInt8([1, 0]);
  await idbSet('stm_starmem_vec_v1:' + buildStarMemFileName(a.chatKey), {
    scopeKey: 'custom:https://vectors.invalid/v1:test', items: { [first]: { hash: first, vec } },
  });
  let missing = [first, second];
  const inputs: string[][] = [];
  const calls: string[] = [];
  const requests: Record<string, unknown>[] = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    if (url === 'https://vectors.invalid/v1/embeddings') {
      inputs.push(body.input);
      return Response.json({ data: body.input.map((_: string, index: number) => ({ index, embedding: [1, 0] })) });
    }
    expect(new Headers(init.headers).get('X-Astra-Account')).toBe(encodeURIComponent('账户'));
    expect(String(init.body)).not.toMatch(/旧桥|小林|小周|fixture-key|vectors.invalid/);
    calls.push(url);
    requests.push(body);
    return Response.json({ missing, scores: [[first, 1]] });
  });
  expect(await syncStarMemVectorsNow(), starMemVectorStatus.value).toBe(true);
  expect(inputs).toEqual([[docs[1]!.text]]);
  expect(requests[1]!.items).toEqual([{ hash: first, vec }, { hash: second, vec }]);
  missing = [];
  expect(await syncStarMemVectorsNow()).toBe(true);
  expect(inputs).toHaveLength(1);
  await interceptGenerationForStarMem(chat, 'regenerate');
  expect(requests[3]).toMatchObject({ hashes: [first], vector: [1, 0] });
  a.knowing = [];
  expect(await syncStarMemVectorsNow()).toBe(true);
  expect(calls).toEqual(['sync', 'write', 'sync', 'query', 'purge'].map(r => '/api/astra/memory/' + r));
  expect(probe).toHaveBeenCalledTimes(1);
});
