import { describe, expect, it } from 'vitest';
import {
  applyPreciseRefsToNaiParameters,
  buildNaiGenerateRequestInit,
  clampPreciseRefFidelity,
  clampPreciseRefStrength,
  naiPreciseRefCaps,
  naiSupportsPreciseRef,
  planV45PreciseRef,
  planV5PreciseRef,
  resolvePreciseRefCaption,
  V5_PRECISE_REF_BUCKETS,
} from './naiPreciseRef';

const SAMPLE_PNG_A =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const SAMPLE_PNG_B =
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAEElEQVR42mNk+M9QzwAEjDAGACCKAgH+3v4mAAAAAElFTkSuQmCC';

describe('naiPreciseRef capabilities & caption mapping', () => {
  it('detects supported models accurately (V4.5 & V5 Full/Curated yes, V5 Medium & V4/V3 no)', () => {
    expect(naiSupportsPreciseRef('nai-diffusion-5-full')).toBe(true);
    expect(naiSupportsPreciseRef('nai-diffusion-5-curated')).toBe(true);
    expect(naiSupportsPreciseRef('nai-diffusion-4-5-full')).toBe(true);
    expect(naiSupportsPreciseRef('nai-diffusion-4-5-curated')).toBe(true);

    expect(naiSupportsPreciseRef('nai-diffusion-5-full-medium')).toBe(false);
    expect(naiSupportsPreciseRef('nai-diffusion-4-full')).toBe(false);
    expect(naiSupportsPreciseRef('nai-diffusion-3')).toBe(false);

    expect(naiPreciseRefCaps('nai-diffusion-5-full')).toEqual({
      supported: true,
      outfit: true,
      fidelity: false,
      maxStrength: 5,
      imageMode: 'v5',
    });
    expect(naiPreciseRefCaps('nai-diffusion-4-5-full')).toEqual({
      supported: true,
      outfit: false,
      fidelity: true,
      maxStrength: 1,
      imageMode: 'v45',
    });
  });

  it('maps asymmetric official base_caption values for V5 and V4.5', () => {
    expect(resolvePreciseRefCaption('character', false, 'nai-diffusion-5-full')).toBe('character');
    expect(resolvePreciseRefCaption('character', true, 'nai-diffusion-5-full')).toBe('character_mainoutfit');
    expect(resolvePreciseRefCaption('character&style', false, 'nai-diffusion-5-full')).toBe(
      'character&style_anyoutfit',
    );
    expect(resolvePreciseRefCaption('character&style', true, 'nai-diffusion-5-full')).toBe('character&style');
    expect(resolvePreciseRefCaption('style', false, 'nai-diffusion-5-full')).toBe('style');
    expect(resolvePreciseRefCaption('costume', true, 'nai-diffusion-5-full')).toBe('costume');

    expect(resolvePreciseRefCaption('character', true, 'nai-diffusion-4-5-full')).toBe('character');
    expect(resolvePreciseRefCaption('character&style', false, 'nai-diffusion-4-5-full')).toBe('character&style');
    expect(resolvePreciseRefCaption('costume', true, 'nai-diffusion-4-5-full')).toBeNull();
  });

  it('clamps strength and fidelity within model bounds', () => {
    expect(clampPreciseRefStrength(3.256, 5)).toBe(3.26);
    expect(clampPreciseRefStrength(3.2, 1)).toBe(1);
    expect(clampPreciseRefStrength(-1, 1)).toBe(0.05);
    expect(clampPreciseRefFidelity(0.754)).toBe(0.75);
    expect(clampPreciseRefFidelity(2)).toBe(1);
  });
});

describe('naiPreciseRef geometry planners', () => {
  it('plans V4.5 contain letterbox onto 3 official canvases', () => {
    const portrait = planV45PreciseRef(800, 1600);
    expect([portrait.canvasWidth, portrait.canvasHeight]).toEqual([1024, 1536]);
    expect(portrait.drawHeight).toBe(1536);
    expect(portrait.drawWidth).toBe(768);
    expect(portrait.offsetX).toBe(128);
    expect(portrait.offsetY).toBe(0);

    const square = planV45PreciseRef(900, 900);
    expect([square.canvasWidth, square.canvasHeight]).toEqual([1472, 1472]);
    expect(square.offsetX).toBe(0);
    expect(square.offsetY).toBe(0);
  });

  it('plans V5 cover center-crop onto 97 official 64px-aligned buckets', () => {
    expect(V5_PRECISE_REF_BUCKETS).toHaveLength(97);
    for (const [w, h] of V5_PRECISE_REF_BUCKETS) {
      expect(w % 64).toBe(0);
      expect(h % 64).toBe(0);
      expect(w * h).toBeLessThanOrEqual(1024 * 1024);
    }

    const exact = planV5PreciseRef(832, 1216);
    expect(exact.unchanged).toBe(true);
    expect([exact.width, exact.height]).toEqual([832, 1216]);
    expect([exact.left, exact.top]).toEqual([0, 0]);

    const cropped = planV5PreciseRef(1000, 1500);
    expect(cropped.unchanged).toBe(false);
    expect(cropped.resizeWidth).toBeGreaterThanOrEqual(cropped.width);
    expect(cropped.resizeHeight).toBeGreaterThanOrEqual(cropped.height);
  });
});

describe('naiPreciseRef request parameters & multipart encoding', () => {
  it('populates director_reference_* fields and deduplicates identical PNG blobs in FormData', async () => {
    const params: Record<string, unknown> = { seed: 42 };
    const applied = applyPreciseRefsToNaiParameters(params, {
      model: 'nai-diffusion-4-5-full',
      refType: 'character',
      preferSameOutfit: true,
      strength: 0.85,
      fidelity: 0.75,
      preparedRefs: [
        { name: '林舟', pngBase64: SAMPLE_PNG_A },
        { name: '镜像分身', pngBase64: SAMPLE_PNG_A },
        { name: '主角', pngBase64: SAMPLE_PNG_B },
      ],
    });

    expect(applied.applied).toHaveLength(3);
    expect(params.director_reference_strength_values).toEqual([0.85, 0.85, 0.85]);
    expect(params.director_reference_secondary_strength_values).toEqual([0.25, 0.25, 0.25]);
    expect(params.director_reference_information_extracted).toEqual([1, 1, 1]);

    const init = buildNaiGenerateRequestInit(
      { input: '1boy', model: 'nai-diffusion-4-5-full', action: 'generate', parameters: params },
      applied.pngBase64s,
      'pst-test-key',
    );
    expect(init.headers.Authorization).toBe('Bearer pst-test-key');
    expect(init.headers['Content-Type']).toBeUndefined();
    expect(init.body).toBeInstanceOf(FormData);

    const fd = init.body as FormData;
    expect(fd.get('director_ref_0')).toBeInstanceOf(Blob);
    expect(fd.get('director_ref_1')).toBeNull(); // deduplicated with director_ref_0
    expect(fd.get('director_ref_2')).toBeInstanceOf(Blob);

    const reqBlob = fd.get('request') as Blob;
    const reqJson = JSON.parse(await reqBlob.text()) as {
      parameters: { director_reference_images_cached: Array<{ data: string }> };
    };
    expect(reqJson.parameters.director_reference_images_cached.map((x) => x.data)).toEqual([
      'director_ref_0',
      'director_ref_0',
      'director_ref_2',
    ]);
  });

  it('keeps pure application/json when no precise refs are active', () => {
    const init = buildNaiGenerateRequestInit({ input: '1girl', parameters: {} }, [], 'pst-key');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(typeof init.body).toBe('string');
  });
});
