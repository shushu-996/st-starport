import { describe, expect, it } from 'vitest';
import {
  buildNaiRootUrl,
  computeNaiGenerationSpend,
  formatNaiSpendCompact,
  formatNaiSpendShort,
  formatNaiSpendTooltip,
  formatNaiTierLabel,
  parseNaiSubscriptionResponse,
} from './naiQuota';

describe('naiQuota', () => {
  it('parses fixed + purchased Anlas and V5 usage.percent from /user/subscription', () => {
    const snap = parseNaiSubscriptionResponse({
      tier: 3,
      active: true,
      trainingStepsLeft: {
        fixedTrainingStepsLeft: 9820,
        purchasedTrainingSteps: 500,
      },
      usage: {
        percent: 96.4,
      },
    }, 1000);

    expect(snap).not.toBeNull();
    expect(snap?.fixedAnlas).toBe(9820);
    expect(snap?.purchasedAnlas).toBe(500);
    expect(snap?.totalAnlas).toBe(10320);
    expect(snap?.batteryPercent).toBe(96.4);
    expect(formatNaiTierLabel(snap?.tier ?? null)).toBe('Opus');
  });

  it('returns null for error payloads or unrelated objects', () => {
    expect(parseNaiSubscriptionResponse({ error: true })).toBeNull();
    expect(parseNaiSubscriptionResponse({})).toBeNull();
    expect(parseNaiSubscriptionResponse(null)).toBeNull();
  });

  it('computes per-image Anlas and V5 battery spend accurately', () => {
    const before = parseNaiSubscriptionResponse({
      tier: 3,
      trainingStepsLeft: { fixedTrainingStepsLeft: 10000, purchasedTrainingSteps: 200 },
      usage: { percent: 100 },
    });
    const afterV5Free = parseNaiSubscriptionResponse({
      tier: 3,
      trainingStepsLeft: { fixedTrainingStepsLeft: 10000, purchasedTrainingSteps: 200 },
      usage: { percent: 97.5 },
    });
    const spend1 = computeNaiGenerationSpend(before, afterV5Free)!;
    expect(spend1.anlasSpent).toBe(0);
    expect(spend1.batterySpent).toBe(2.5);
    expect(formatNaiSpendShort(spend1)).toBe('0 Anlas · 电量 -2.5%');

    const afterPaid = parseNaiSubscriptionResponse({
      tier: 3,
      trainingStepsLeft: { fixedTrainingStepsLeft: 9982, purchasedTrainingSteps: 200 },
      usage: { percent: 97.5 },
    });
    const spend2 = computeNaiGenerationSpend(afterV5Free, afterPaid)!;
    expect(spend2.anlasSpent).toBe(18);
    expect(spend2.fixedSpent).toBe(18);
    expect(spend2.batterySpent).toBe(0);
    expect(formatNaiSpendShort(spend2)).toBe('花费 18 Anlas');
    expect(formatNaiSpendCompact(spend1)).toEqual({ text: '-2.5%', isBatteryOnly: true });
    expect(formatNaiSpendCompact(spend2)).toEqual({ text: '-18', isBatteryOnly: false });
    expect(formatNaiSpendTooltip(spend2)).toContain('10,182 Anlas');

    const freeNoBattery = computeNaiGenerationSpend(afterPaid, afterPaid)!;
    expect(formatNaiSpendCompact(freeNoBattery)).toEqual({ text: '免费', isBatteryOnly: false });
  });

  it('normalizes NovelAI root URL from generate-image endpoints for /user/subscription', () => {
    expect(buildNaiRootUrl('')).toBe('https://image.novelai.net');
    expect(buildNaiRootUrl('https://image.novelai.net/ai/generate-image/')).toBe('https://image.novelai.net');
    expect(buildNaiRootUrl('https://relay.example.com/ai')).toBe('https://relay.example.com');
  });
});
