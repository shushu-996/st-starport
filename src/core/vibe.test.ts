import { describe, expect, it } from 'vitest';
import {
  applyVibesToNaiParameters,
  buildNaiv4vibeJson,
  checkVibeCompatibility,
  clampInfoExtracted,
  clampVibeStrength,
  extractChatu8MigrationData,
  naiSupportsVibes,
  parseNaiv4vibePayload,
  sortVibeItems,
  vibeFingerprint,
  vibeModelKey,
  vibeOrderStamp,
  type NaiVibeData,
  type VibeItem,
} from './vibe';

describe('vibe protocol & st-chatu8 (智绘姬) migration', () => {
  it('clamps vibe strength and infoExtracted at 0.01 fine precision without forcing 0.05 multiples', () => {
    expect(clampVibeStrength(null)).toBe(0.6);
    expect(clampVibeStrength('')).toBe(0.6);
    expect(clampVibeStrength('  ')).toBe(0.6);
    expect(clampVibeStrength('0.75')).toBe(0.75);
    expect(clampVibeStrength('0.08')).toBe(0.08);
    expect(clampVibeStrength(0.12)).toBe(0.12);
    expect(clampVibeStrength(0.234)).toBe(0.23);
    expect(clampVibeStrength(0.01)).toBe(0.01);
    expect(clampVibeStrength(0)).toBe(0);
    expect(clampVibeStrength(1.8)).toBe(1);

    expect(clampInfoExtracted(0.01)).toBe(0.01);
    expect(clampInfoExtracted('0.17')).toBe(0.17);
    expect(clampInfoExtracted(0.386)).toBe(0.39);
    expect(clampInfoExtracted(0)).toBe(0.01);
  });

  it('keeps Vibe display order stable when editing parameters while still bumping updatedAt for sync', () => {
    const legacyFirst: VibeItem = {
      id: 'vibe_1003',
      name: '胶片颗粒',
      dataPath: 'idb:1',
      modelKeys: ['v4-5full'],
      hasImage: true,
      fingerprint: 'fp_1',
      strength: 0.6,
      updatedAt: '2026-12-10T10:00:00.000Z',
    };
    const legacyMiddle: VibeItem = {
      id: 'vibe_1002',
      name: '冷调逆光',
      dataPath: 'idb:2',
      modelKeys: ['v4-5full'],
      hasImage: true,
      fingerprint: 'fp_2',
      strength: 0.4,
      updatedAt: '2026-12-09T10:00:00.000Z',
    };
    const legacyLast: VibeItem = {
      id: 'vibe_1001',
      name: '厚涂肌理',
      dataPath: 'idb:3',
      modelKeys: ['v4-5full'],
      hasImage: true,
      fingerprint: 'fp_3',
      strength: 0.3,
      updatedAt: '2026-12-08T10:00:00.000Z',
    };

    expect(sortVibeItems([legacyLast, legacyFirst, legacyMiddle]).map((v) => v.id)).toEqual([
      'vibe_1003',
      'vibe_1002',
      'vibe_1001',
    ]);

    // Simulate editing strength/meta on the 3rd Vibe: createdAt freezes its pre-edit stamp while updatedAt advances
    const editedLast: VibeItem = {
      ...legacyLast,
      strength: 0.13,
      infoExtracted: 0.42,
      createdAt: legacyLast.createdAt || legacyLast.updatedAt,
      updatedAt: '2026-12-14T00:30:00.000Z',
    };

    expect(vibeOrderStamp(editedLast)).toBe('2026-12-08T10:00:00.000Z');
    const afterEdit = sortVibeItems([legacyFirst, legacyMiddle, editedLast]);
    expect(afterEdit.map((v) => v.id)).toEqual(['vibe_1003', 'vibe_1002', 'vibe_1001']);
    expect(afterEdit[2].strength).toBe(0.13);
    expect(afterEdit[2].updatedAt).toBe('2026-12-14T00:30:00.000Z');

    // A newly imported Vibe still lands at the top
    const newlyAdded: VibeItem = {
      id: 'vibe_2000',
      name: '新导入水彩',
      dataPath: 'idb:4',
      modelKeys: ['v4-5full'],
      hasImage: true,
      fingerprint: 'fp_4',
      strength: 0.27,
      createdAt: '2026-12-14T00:35:00.000Z',
      updatedAt: '2026-12-14T00:35:00.000Z',
    };
    expect(sortVibeItems([legacyFirst, legacyMiddle, editedLast, newlyAdded]).map((v) => v.id)).toEqual([
      'vibe_2000',
      'vibe_1003',
      'vibe_1002',
      'vibe_1001',
    ]);
  });

  it('round-trips official .naiv4vibe and parses .naiv4vibebundle multi-vibe bundles', () => {
    const sampleData: NaiVibeData = {
      image: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      thumbnail: 'data:image/png;base64,iVBORw0KGgo=',
      encodings: {
        'v4-5full': { encoding: 'ENC_V45_FULL_ABCDEF123456', infoExtracted: 0.85 },
      },
    };
    const json = buildNaiv4vibeJson(
      { id: 'v1', name: '通透水彩光', strength: 0.55, infoExtracted: 0.85 },
      sampleData,
    );
    const parsed = parseNaiv4vibePayload(json, 'fallback.naiv4vibe');
    expect(parsed).toHaveLength(1);
    expect(parsed[0].name).toBe('通透水彩光');
    expect(parsed[0].strength).toBe(0.55);
    expect(parsed[0].encodings['v4-5full']).toEqual({
      encoding: 'ENC_V45_FULL_ABCDEF123456',
      infoExtracted: 0.85,
    });

    // Multi-vibe bundle (.naiv4vibebundle)
    const bundleJson = JSON.stringify({
      identifier: 'novelai-vibe-transfer-bundle',
      version: 1,
      vibes: [JSON.parse(json), { ...JSON.parse(json), name: '赛璐璐阴影' }],
    });
    const bundleParsed = parseNaiv4vibePayload(bundleJson, 'pack.naiv4vibebundle');
    expect(bundleParsed).toHaveLength(2);
    expect(bundleParsed[1].name).toBe('赛璐璐阴影');
  });

  it('applies Vibes accurately across NAI V4.5 (cached + strength normalization), V3 (raw image), and skips V5', () => {
    expect(naiSupportsVibes('nai-diffusion-4-5-full')).toBe(true);
    expect(naiSupportsVibes('nai-diffusion-3')).toBe(true);
    expect(naiSupportsVibes('nai-diffusion-5-full')).toBe(false);
    expect(vibeModelKey('nai-diffusion-4-5-curated')).toBe('v4-5curated');

    const v1: VibeItem = {
      id: 'v1',
      name: '冷色电影感',
      dataPath: 'idb:v1',
      modelKeys: ['v4-5full'],
      hasImage: true,
      fingerprint: 'fp1',
      strength: 0.8,
      updatedAt: '2026-12-04T00:00:00Z',
    };
    const v2: VibeItem = {
      id: 'v2',
      name: '厚涂笔触',
      dataPath: 'idb:v2',
      modelKeys: ['v4-5full'],
      hasImage: false,
      fingerprint: 'fp2',
      strength: 0.7,
      updatedAt: '2026-12-04T00:00:00Z',
    };
    const dataMap = new Map<string, NaiVibeData>([
      ['v1', { image: 'RAW_IMG_1', thumbnail: '', encodings: { 'v4-5full': { encoding: 'ENC_1', infoExtracted: 1 } } }],
      ['v2', { image: '', thumbnail: '', encodings: { 'v4-5full': { encoding: 'ENC_2', infoExtracted: 1 } } }],
    ]);

    expect(checkVibeCompatibility(v1, 'nai-diffusion-4-5-curated')).toBe('can-encode');
    expect(checkVibeCompatibility(v2, 'nai-diffusion-4-5-curated')).toBe('missing-encoding');

    // V4.5 with strength normalization (0.8 + 0.7 = 1.5 -> scaled to sum = 1.0)
    const paramsV45: Record<string, unknown> = {};
    const resV45 = applyVibesToNaiParameters(paramsV45, {
      model: 'nai-diffusion-4-5-full',
      vibes: [v1, v2],
      dataById: dataMap,
      normalizeStrength: true,
    });
    expect(resV45.applied).toHaveLength(2);
    expect(resV45.skipped).toHaveLength(0);
    const strengths = paramsV45.reference_strength_multiple as number[];
    expect(strengths[0] + strengths[1]).toBeCloseTo(1, 2);
    expect((paramsV45.reference_image_multiple_cached as unknown[]).length).toBe(2);

    // V3 uses raw image and skips v2 (no raw image)
    const paramsV3: Record<string, unknown> = {};
    const resV3 = applyVibesToNaiParameters(paramsV3, {
      model: 'nai-diffusion-3',
      vibes: [v1, v2],
      dataById: dataMap,
    });
    expect(resV3.applied).toHaveLength(1);
    expect(resV3.skipped).toHaveLength(1);
    expect(paramsV3.reference_image_multiple).toEqual(['RAW_IMG_1']);

    // V5 skips cleanly without mutating parameters
    const paramsV5: Record<string, unknown> = {};
    const resV5 = applyVibesToNaiParameters(paramsV5, {
      model: 'nai-diffusion-5-full',
      vibes: [v1],
      dataById: dataMap,
    });
    expect(resV5.applied).toHaveLength(0);
    expect(resV5.skipped).toHaveLength(1);
    expect(paramsV5.reference_image_multiple_cached).toBeUndefined();
  });

  it('extracts yushe presets, vibePresets/vibeGroups, NAI profiles, Banana GPT API and LLM channels from st-chatu8', () => {
    const mockChatu8 = {
      mode: 'novelai',
      yusheid_novelai: '厚涂日影',
      AQT_novelai: 'masterpiece, very aesthetic, no text',
      yushe: {
        默认: { fixedPrompt: '', fixedPrompt_end: '', negativePrompt: '' },
        厚涂日影: {
          fixedPrompt: 'artist:ask_(askzy), 0.7::artist:wlop::',
          fixedPrompt_end: 'cinematic lighting, masterpiece',
          negativePrompt: 'lowres, bad hands',
        },
      },
      vibePresets: {
        清透晨光: { vibeDataId: 'vibe_id_1', strength: '0.55', infoExtract: 0.9 },
      },
      vibeGroups: {
        韩漫常用组: {
          vibes: [
            { vibeDataId: 'vibe_id_2', strength: 0.4, name: '柔光滤镜' },
            { vibeDataId: 'vibe_id_1', strength: 0.55 }, // duplicate id deduped
          ],
        },
      },
      novelai_profile_id: '公益反代站',
      novelai_profiles: {
        默认: { novelaiApi: '000000', novelaisite: '官网' },
        公益反代站: {
          novelaiApi: 'pst-real-token',
          novelaisite: '反代',
          novelaiOtherSite: 'https://nai-proxy.example.com/ai/generate-image',
          novelaimode: 'nai-diffusion-4-5-full',
          novelai_sampler: 'k_euler_ancestral',
          Schedule: 'karras',
          nai3Scale: '5.5',
          cfg_rescale: '0.18',
          novelai_steps: '28',
          nai3Variety: 'true',
          normalizeRefStrength: 'true',
        },
      },
      banana: {
        apiUrl: 'https://llm.windfarbey.cc.cd/v1',
        apiKey: 'sk-banana-test',
        model: 'gemini-4-image',
        imageSize: '1024x1024',
      },
      llm_profiles: {
        导演小模型: {
          api_url: 'https://llm.windfarbey.cc.cd/v1',
          api_key: 'sk-llm-test',
          model: 'deepseek-v3',
          channel_type: 'openai',
        },
      },
      llm_request_type_configs: {
        image_gen: { api_profile: '导演小模型' },
      },
    };

    const bundle = extractChatu8MigrationData(mockChatu8);
    expect(bundle.found).toBe(true);
    expect(bundle.summary.artistCount).toBe(1);
    expect(bundle.stylePresets[0].name).toBe('厚涂日影');
    expect(bundle.stylePresets[0].prefixTags).toContain('askzy');
    expect(bundle.stylePresets[0].suffixTags).toBe('cinematic lighting, masterpiece');

    expect(bundle.vibeRefs).toHaveLength(2);
    expect(bundle.vibeRefs[0]).toMatchObject({ vibeDataId: 'vibe_id_1', sourceName: '清透晨光', group: '', strength: 0.55 });
    expect(bundle.vibeRefs[1]).toMatchObject({ vibeDataId: 'vibe_id_2', sourceName: '柔光滤镜', group: '韩漫常用组', strength: 0.4 });

    expect(bundle.illustPatch.naiApiUrl).toBe('https://nai-proxy.example.com');
    expect(bundle.illustPatch.naiApiKey).toBe('pst-real-token');
    expect(bundle.illustPatch.naiNormalizeVibeStrength).toBe(true);
    expect(bundle.illustPatch.oaiApiUrl).toBe('https://llm.windfarbey.cc.cd/v1');
    expect(bundle.illustPatch.directorModel).toBe('deepseek-v3');
    expect(vibeFingerprint({ 'v4-5full': { encoding: 'ABC', infoExtracted: 1 } })).toBe('v4-5full:ABC');
  });
});
