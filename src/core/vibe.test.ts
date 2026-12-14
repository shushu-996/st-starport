import { describe, expect, it } from 'vitest';
import {
  applyVibesToNaiParameters,
  buildNaiv4vibeJson,
  canonicalizeArtistTagsKey,
  checkVibeCompatibility,
  clampInfoExtracted,
  clampVibeStrength,
  extractChatu8MigrationData,
  hasExtractableStyleFromMeta,
  matchStylePresetByExtractedTags,
  matchStylePresetForVibeName,
  naiSupportsVibes,
  parseNaiv4vibePayload,
  resolveBoundVibeIdsForStyle,
  sortVibeItems,
  vibeFingerprint,
  vibeModelKey,
  vibeOrderStamp,
  type NaiVibeData,
  type VibeItem,
} from './vibe';
import {
  buildStylePresetsJsonExport,
  formatStyleBoundRecipeSummary,
  normalizeStyleBoundRecipe,
  parseStylePresetsJsonImport,
} from './illust';
import type { StylePreset } from '../st/st';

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

describe('vibe <-> artist style preset bidirectional binding & auto-matching', () => {
  const sampleStyles: StylePreset[] = [
    {
      id: 'style_otome_2',
      name: '乙女二',
      prefixTags: '0.7::artist:ask_(askzy)::',
      suffixTags: 'masterpiece, best quality',
      negativeTags: 'lowres',
      source: 'custom',
      updatedAt: '2026-12-10T00:00:00.000Z',
    },
    {
      id: 'style_otome_5',
      name: '乙女二5.0',
      prefixTags: '0.8::artist:ask_(askzy), artist:rella::, {nnmbpx}',
      suffixTags: 'masterpiece, best quality, delicate lighting',
      negativeTags: 'lowres, bad hands',
      source: 'custom',
      updatedAt: '2026-12-11T00:00:00.000Z',
    },
    {
      id: 'style_kr_cold',
      name: '韩漫冷调',
      prefixTags: '1.1::artist:ciloranko::',
      suffixTags: 'cinematic shadow, cool palette',
      negativeTags: 'lowres',
      source: 'baibai',
      updatedAt: '2026-12-12T00:00:00.000Z',
    },
    {
      id: 'gpt-webtoon',
      name: '乙女二5.0',
      prefixTags: 'natural Korean webtoon style',
      negativeTags: '',
      source: 'gpt',
      updatedAt: '2026-12-12T00:00:00.000Z',
    },
  ];

  it('matches style presets by exact name, group name, and longest specific name while ignoring GPT presets & stopwords', () => {
    // Exact name match (and skips GPT preset even if named identically)
    expect(matchStylePresetForVibeName('乙女二5.0.naiv4vibe', '', sampleStyles)?.id).toBe('style_otome_5');
    // Longest specific match ('乙女二5.0_vibe1' -> '乙女二5.0' instead of '乙女二')
    expect(matchStylePresetForVibeName('乙女二5.0_vibe1', '', sampleStyles)?.id).toBe('style_otome_5');
    // Group match when Vibe name itself is generic
    expect(matchStylePresetForVibeName('参考图 #1', '韩漫冷调', sampleStyles)?.id).toBe('style_kr_cold');
    // Rejects generic stopwords without false positives
    expect(matchStylePresetForVibeName('默认 Vibe', '画师串', sampleStyles)).toBeNull();
  });

  it('preserves NAI :: weight blocks when matching artist tags extracted from reference image metadata', () => {
    expect(
      canonicalizeArtistTagsKey(' 0.8::artist:ask_(askzy),  artist:rella:: , {nnmbpx} '),
    ).toBe('0.8::artist:ask_(askzy), artist:rella::|{nnmbpx}');

    const hit = matchStylePresetByExtractedTags(
      { prefixTags: '0.8::artist:ask_(askzy), artist:rella::, {nnmbpx}', suffixTags: 'masterpiece' },
      sampleStyles,
    );
    expect(hit?.id).toBe('style_otome_5');

    // Pure NAI quality boilerplate without artist or distinct style tags should not trigger noisy preset creation
    expect(hasExtractableStyleFromMeta({ prefixTags: '', suffixTags: 'masterpiece, best quality, very aesthetic' })).toBe(false);
    expect(hasExtractableStyleFromMeta({ prefixTags: 'artist:mika_pikazo', suffixTags: 'masterpiece' })).toBe(true);
    expect(hasExtractableStyleFromMeta({ prefixTags: '', suffixTags: 'masterpiece, watercolor texture, soft pastel impasto' })).toBe(true);
  });

  it('normalizes StyleBoundRecipe.vibeIds, formats summary, and round-trips through style JSON & .naiv4vibe exports', () => {
    const norm = normalizeStyleBoundRecipe({
      steps: 28,
      vibeIds: ['vibe_a', 'vibe_b', 'vibe_a', '  '],
      vibeGroup: '冷光组',
    });
    expect(norm).toEqual({
      steps: 28,
      vibeIds: ['vibe_a', 'vibe_b'],
      vibeGroup: '冷光组',
    });
    expect(formatStyleBoundRecipeSummary(norm)).toBe('28步 · Vibe×2 · Vibe组:冷光组');

    const normWithParams = normalizeStyleBoundRecipe({
      steps: 28,
      vibeIds: ['vibe_a', 'vibe_b'],
      vibeParams: {
        vibe_a: { strength: 0.42, infoExtracted: 0.65 },
        vibe_b: { strength: 0.28, infoExtracted: 1 },
      },
      normalizeVibeStrength: false,
    });
    expect(normWithParams).toEqual({
      steps: 28,
      vibeIds: ['vibe_a', 'vibe_b'],
      vibeParams: {
        vibe_a: { strength: 0.42, infoExtracted: 0.65 },
        vibe_b: { strength: 0.28, infoExtracted: 1 },
      },
      normalizeVibeStrength: false,
    });
    expect(formatStyleBoundRecipeSummary(normWithParams)).toBe('28步 · Vibe×2(含参数)');

    const exportedStyles = buildStylePresetsJsonExport([
      { ...sampleStyles[1], boundRecipe: normWithParams },
    ]);
    const reimportedStyles = parseStylePresetsJsonImport(exportedStyles);
    expect(reimportedStyles[0].boundRecipe?.vibeIds).toEqual(['vibe_a', 'vibe_b']);
    expect(reimportedStyles[0].boundRecipe?.vibeParams).toEqual({
      vibe_a: { strength: 0.42, infoExtracted: 0.65 },
      vibe_b: { strength: 0.28, infoExtracted: 1 },
    });
    expect(reimportedStyles[0].boundRecipe?.normalizeVibeStrength).toBe(false);

    // .naiv4vibe round-trip with boundStyle metadata
    const vibeJson = buildNaiv4vibeJson(
      { id: 'vibe_a', name: '冷调参考', strength: 0.52, infoExtracted: 0.85 },
      { image: '', thumbnail: '', encodings: { 'v4-5full': { encoding: 'ENC_DATA', infoExtracted: 0.85 } } },
      sampleStyles[2],
    );
    const parsedVibes = parseNaiv4vibePayload(vibeJson, '冷调参考.naiv4vibe');
    expect(parsedVibes).toHaveLength(1);
    expect(parsedVibes[0].boundStyle).toMatchObject({
      id: 'style_kr_cold',
      name: '韩漫冷调',
      prefixTags: '1.1::artist:ciloranko::',
    });
  });

  it('merges direct vibeIds, reverse VibeItem.boundStyleId, and vibeGroup in resolveBoundVibeIdsForStyle', () => {
    const allVibes: Array<Pick<VibeItem, 'id' | 'group' | 'boundStyleId'>> = [
      { id: 'v1', group: '', boundStyleId: undefined },
      { id: 'v2', group: '', boundStyleId: 'style_otome_5' },
      { id: 'v3', group: '专属组', boundStyleId: undefined },
      { id: 'v4', group: '其他组', boundStyleId: 'style_kr_cold' },
    ];
    const resolved = resolveBoundVibeIdsForStyle(
      {
        id: 'style_otome_5',
        boundRecipe: { vibeIds: ['v1', 'v_deleted', 'v2'], vibeGroup: '专属组' },
      },
      allVibes,
    );
    expect(resolved).toEqual(['v1', 'v2', 'v3']);
  });

  it('selects exact per-style extraction encoding from encodingsByInfo when the same Vibe is shared across styles with different parameters', () => {
    const sharedVibeData: NaiVibeData = {
      image: 'RAW_BASE64',
      thumbnail: '',
      encodings: { 'v4-5full': { encoding: 'ENC_AT_100', infoExtracted: 1 } },
      encodingsByInfo: {
        'v4-5full@1.00': { encoding: 'ENC_AT_100', infoExtracted: 1 },
        'v4-5full@0.55': { encoding: 'ENC_AT_055', infoExtracted: 0.55 },
      },
    };
    const dataMap = new Map<string, NaiVibeData>([['v_shared', sharedVibeData]]);

    // 画师串 A：强度 0.35 + 提取度 0.55
    const paramsStyleA: Record<string, unknown> = {};
    const resA = applyVibesToNaiParameters(paramsStyleA, {
      model: 'nai-diffusion-4-5-full',
      vibes: [
        {
          id: 'v_shared',
          name: '共用氛围',
          dataPath: 'idb:shared',
          modelKeys: ['v4-5full'],
          hasImage: true,
          fingerprint: 'fp_shared',
          strength: 0.35,
          infoExtracted: 0.55,
          updatedAt: '2026-12-14T00:00:00.000Z',
        },
      ],
      dataById: dataMap,
      normalizeStrength: true,
    });
    expect(resA.applied[0].strength).toBe(0.35);
    expect((paramsStyleA.reference_image_multiple_cached as Array<{ data: string }>)[0].data).toBe('ENC_AT_055');

    // 画师串 B：同一张 Vibe 切到强度 0.78 + 提取度 1.00
    const paramsStyleB: Record<string, unknown> = {};
    const resB = applyVibesToNaiParameters(paramsStyleB, {
      model: 'nai-diffusion-4-5-full',
      vibes: [
        {
          id: 'v_shared',
          name: '共用氛围',
          dataPath: 'idb:shared',
          modelKeys: ['v4-5full'],
          hasImage: true,
          fingerprint: 'fp_shared',
          strength: 0.78,
          infoExtracted: 1,
          updatedAt: '2026-12-14T00:00:00.000Z',
        },
      ],
      dataById: dataMap,
      normalizeStrength: true,
    });
    expect(resB.applied[0].strength).toBe(0.78);
    expect((paramsStyleB.reference_image_multiple_cached as Array<{ data: string }>)[0].data).toBe('ENC_AT_100');
  });
});
