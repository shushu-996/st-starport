import type { AppliedPreciseRefRecord } from './naiPreciseRef';
import { vibeModelKey, type AppliedVibeRecord, type NaiVibeData } from './vibe';

/** What StarPaint sent, not an assertion about a proxy's downstream defaults. */
export interface NaiGenerationRecord {
  source: 'direct' | 'proxy';
  styleName?: string;
  model: string;
  seed: number;
  width: number;
  height: number;
  sampler: string;
  steps: number;
  cfgScale: number;
  noiseSchedule?: string;
  cfgRescale?: number;
  smea?: boolean;
  dyn?: boolean;
  varietyBoost?: boolean;
  skipCfgAboveSigma?: number | null;
  normalizeStrength?: boolean;
  vibes: Array<{
    id: string;
    name: string;
    strength: number;
    requestedStrength?: number;
    informationExtracted?: number;
  }>;
  preciseRefs?: Array<{
    name: string;
    caption: string;
    strength: number;
    fidelity?: number;
  }>;
}

/** Whitelist only. In particular never spread request, headers, images or cached encodings. */
export function snapshotNaiRequest(
  source: NaiGenerationRecord['source'],
  model: string,
  params: Record<string, unknown>,
  applied: readonly AppliedVibeRecord[] = [],
  dataById?: ReadonlyMap<string, NaiVibeData>,
  preciseRefs: readonly AppliedPreciseRefRecord[] = [],
): NaiGenerationRecord {
  const infos = params.reference_information_extracted_multiple;
  const cached = Array.isArray(params.reference_image_multiple_cached);
  const key = vibeModelKey(model);
  const sigma = params.skip_cfg_above_sigma;
  return {
    source, model,
    seed: Number(params.seed), width: Number(params.width), height: Number(params.height),
    sampler: String(params.sampler), steps: Number(params.steps), cfgScale: Number(params.scale),
    ...(typeof params.noise_schedule === 'string' && { noiseSchedule: params.noise_schedule }),
    ...(typeof params.cfg_rescale === 'number' && { cfgRescale: params.cfg_rescale }),
    ...(typeof params.sm === 'boolean' && { smea: params.sm }),
    ...(typeof params.sm_dyn === 'boolean' && { dyn: params.sm_dyn }),
    ...(typeof params.variety_boost === 'boolean' && { varietyBoost: params.variety_boost }),
    ...(typeof sigma === 'number' || sigma === null ? { skipCfgAboveSigma: sigma } : {}),
    ...(typeof params.normalize_reference_strength_multiple === 'boolean' &&
      { normalizeStrength: params.normalize_reference_strength_multiple }),
    vibes: applied.map(({ id, name, effectiveStrength, strength }, index) => {
      // V3 sends the extraction value; V4 uses the value of the selected model's cached encoding.
      const encoding = cached ? dataById?.get(id)?.encodings?.[key] : undefined;
      const info = Array.isArray(infos) ? infos[index] : encoding?.extractionUnknown ? undefined : encoding?.infoExtracted;
      return {
        id, name, strength: effectiveStrength, requestedStrength: strength,
        ...(typeof info === 'number' && info >= 0 && info <= 1 && { informationExtracted: info }),
      };
    }),
    ...(preciseRefs.length > 0 && {
      preciseRefs: preciseRefs.map((r) => ({
        name: r.name,
        caption: r.caption,
        strength: r.strength,
        ...(typeof r.fidelity === 'number' ? { fidelity: r.fidelity } : {}),
      })),
    }),
  };
}
