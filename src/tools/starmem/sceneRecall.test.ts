import { afterEach, expect, it, vi } from 'vitest';
import { collectStarMemVectorDocs, createEmptyStarMemArchive, normalizeStarMemConfig } from '../../core/starmem';
import { settings } from '../../st/st';
import { currentStarMemChatKey, interceptGenerationForStarMem, starMemActiveArchive } from './engine';

afterEach(() => {
  starMemActiveArchive.value = null;
  vi.unstubAllGlobals();
});

it.each(['astra', 'legacy', 'vanilla'])('星忆生成拦截按宿主能力提交场景候选：%s', async (host) => {
  const chat = Array.from({ length: 42 }, (_, i) => ({ is_user: i % 2 === 1, mes: '旧桥的往事' + i }));
  const context = {
    chat, getCurrentChatId: () => host, characterId: 0, characters: [{ avatar: 'lin.png', name: '小林' }],
    name1: '玩家', extensionSettings: {}, getRequestHeaders: () => ({}), setExtensionPrompt: vi.fn(),
  };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => context } });
  vi.stubGlobal('document', { querySelector: () => null, getElementById: () => null });
  if (host !== 'vanilla') vi.stubGlobal('__ASTRA_HOST__', {
    isAstraHost: true, hasCapability: (name: string) => host === 'astra' && name === 'vector-eligible-hashes',
  });
  settings().starMem = normalizeStarMemConfig({
    enabled: true, vectorEnabled: true, vectorChannelId: 'st-native', algoRecallEnabled: false,
    llmRecallEnabled: false, rerankEnabled: false, autoHideOldFloors: false, keepVisibleFloors: 6,
  });
  const archive = createEmptyStarMemArchive(currentStarMemChatKey()!);
  archive.stage.present = ['小林'];
  archive.lastRecordedFloor = 3;
  archive.knowing = ['小林', '小周'].map(holder => ({
    id: holder, holder, fact: holder + '见过旧桥', source: '', certainty: '确知', floor: 2,
  }));
  starMemActiveArchive.value = archive;
  const docs = collectStarMemVectorDocs(archive);
  const requests: Record<string, unknown>[] = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    expect(url).toBe('/api/vector/query');
    requests.push(JSON.parse(String(init.body)));
    return Response.json({ metadata: [{ hash: docs[0]!.hash, score: 0.9 }] });
  });
  await interceptGenerationForStarMem(chat, 'regenerate');
  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatchObject({ source: 'transformers', topK: 40, threshold: 0.2 });
  if (host !== 'astra') {
    expect(requests[0]).not.toHaveProperty('eligibleHashes');
    return;
  }
  expect(requests[0]!.eligibleHashes).toEqual([docs[0]!.hash]);
  await interceptGenerationForStarMem(chat, 'regenerate');
  expect(requests).toHaveLength(1);
  archive.stage.present = ['小周'];
  await interceptGenerationForStarMem(chat, 'regenerate');
  expect(requests[1]!.eligibleHashes).toEqual([docs[1]!.hash]);
});
