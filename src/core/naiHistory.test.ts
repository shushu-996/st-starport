import { describe, it, expect } from 'vitest';
import { mergeChatGalleryIllustrations, upsertChatGalleryArchive, type MessageIllustration } from './illust';
import { snapshotNaiRequest } from './naiHistory';
import { applyVibesToNaiParameters, parseNaiv4vibePayload, type NaiVibeData, type VibeItem } from './vibe';

const base = { width: 832, height: 1216, scale: 4.5, steps: 26, sampler: 'k_euler', seed: 0 };
const v45 = 'nai-diffusion-4-5-full';
function vibe(id: string, strength: number): VibeItem {
  return { id, name: '参考' + id, strength, infoExtracted: 0.3, hasImage: true,
    modelKeys: [], fingerprint: 'private', dataPath: 'private', updatedAt: '' };
}
function generate(model: string) {
  const params: Record<string, unknown> = { ...base, noise_schedule: 'karras', cfg_rescale: 0,
    skip_cfg_above_sigma: null, token: 'private', negative_prompt: 'private' };
  const data = new Map<string, NaiVibeData>([
    ['b', { image: 'private', thumbnail: '', encodings: { 'v4-5full': { encoding: 'private', infoExtracted: 0.8 } } }],
    ['a', { image: '', thumbnail: '', encodings: { 'v4-5full': { encoding: 'private', infoExtracted: 0.7 } } }],
  ]);
  const vibes = [vibe('b', 0.8), vibe('missing', 1), vibe('a', 0.7)];
  const { applied } = applyVibesToNaiParameters(params, { model, vibes, dataById: data, normalizeStrength: true });
  const record = snapshotNaiRequest('direct', model, params, applied, data);
  vibes[0].name = 'renamed';
  return record;
}

describe('NAI request history', () => {
  it('keeps only actually attached V4 encodings in wire order and normalized strengths', () => {
    const record = generate(v45);
    expect(record.vibes).toEqual([
      { id: 'b', name: '参考b', requestedStrength: 0.8, strength: 0.533, informationExtracted: 0.8 },
      { id: 'a', name: '参考a', requestedStrength: 0.7, strength: 0.467, informationExtracted: 0.7 },
    ]);
    expect(record).toMatchObject({ cfgScale: 4.5, seed: 0, noiseSchedule: 'karras', cfgRescale: 0, skipCfgAboveSigma: null });
    expect(JSON.stringify(record)).not.toMatch(/private|cache_secret|encoding|negative_prompt|token|renamed/);
  });
  it('uses V3 transmitted extraction and no phantom Vibes on V5', () => {
    expect(generate('nai-diffusion-3').vibes).toEqual([
      { id: 'b', name: '参考b', requestedStrength: 0.8, strength: 0.8, informationExtracted: 0.3 },
    ]);
    expect(generate('nai-diffusion-5-full').vibes).toEqual([]);
  });
  it('does not report an imported missing extraction as the default', () => {
    const [v] = parseNaiv4vibePayload(JSON.stringify({ identifier: 'novelai-vibe-transfer', type: 'image',
      encodings: { 'v4-5full': { key: { encoding: 'private' } } } }));
    const record = snapshotNaiRequest('direct', v45, { ...base, reference_image_multiple_cached: [{}] },
      [{ id: 'a', name: 'A', strength: 1, effectiveStrength: 1 }], new Map([['a', v]]));
    expect(record.vibes[0].informationExtracted).toBeUndefined();
  });
  it('proxy records only submitted fields, including false switches', () => {
    const r = snapshotNaiRequest('proxy', v45, { ...base, sm: false, sm_dyn: false, variety_boost: false, novel_url: 'private' });
    expect(r).toEqual({ source: 'proxy', model: v45, width: 832, height: 1216, cfgScale: 4.5, steps: 26,
      sampler: 'k_euler', seed: 0, smea: false, dyn: false, varietyBoost: false, vibes: [] });
  });
  it('does not lend the latest snapshot or spend to old redraws during archive / restore', () => {
    const old = { imageUrl: '/user/images/a/1.png', plan: {}, assembled: {} };
    const next = { ...old, imageUrl: '/user/images/a/2.png', naiHistory: generate(v45), naiSpend: { anlasSpent: 1 } };
    const item = { ...next, id: 'main', versions: [old, next], activeVersionIndex: 1 } as unknown as MessageIllustration;
    const archive = upsertChatGalleryArchive([], 2, [item]);
    const result = mergeChatGalleryIllustrations([], JSON.parse(JSON.stringify(archive)));
    expect(result).toHaveLength(2);
    const first = result.find(r => r.item.imageUrl === old.imageUrl)!.item;
    expect(first.naiHistory).toBeUndefined();
    expect(first.naiSpend).toBeUndefined();
    expect(result.find(r => r.item.imageUrl === next.imageUrl)!.item.naiHistory).toEqual(next.naiHistory);
  });
});
