/**
 * NovelAI 订阅额度（Anlas 点数 + V5 免费电池百分比）解析与每次生图花费差值计算：
 * - 解析 `/user/subscription` 返回的 `trainingStepsLeft.fixedTrainingStepsLeft`（当期赠送 Anlas）、
 *   `trainingStepsLeft.purchasedTrainingSteps`（永久购买 Anlas）及 `usage.percent`（V5 免费电池剩余百分比）；
 * - 在每次 NovelAI 生图前后对比快照，精确算出该张插图实际扣掉的 Anlas 点数与 V5 电量百分比。
 */

export interface NaiQuotaSnapshot {
  /** 当前周期剩余的订阅赠送 Anlas（到期清零） */
  fixedAnlas: number;
  /** 额外购买的永久 Anlas */
  purchasedAnlas: number;
  /** 总可用 Anlas = fixedAnlas + purchasedAnlas */
  totalAnlas: number;
  /** 当前 V5 免费额度（电池）剩余百分比（0~100，100 代表满额；接口未返回该字段时为 null） */
  batteryPercent: number | null;
  /** 订阅档位（3 = Opus, 2 = Scroll, 1 = Tablet, 0 = Free） */
  tier: number | null;
  active: boolean | null;
  fetchedAt: number;
}

export interface NaiGenerationSpend {
  /** 本次生图共消耗的 Anlas 点数 */
  anlasSpent: number;
  /** 其中扣掉的订阅赠送 Anlas */
  fixedSpent: number;
  /** 其中扣掉的永久购买 Anlas */
  purchasedSpent: number;
  /** 本次生图消耗的 V5 免费电池百分比（如 2.4 代表消耗 2.4%；接口未返回电池字段时为 null） */
  batterySpent: number | null;
  /** 生图后剩余总 Anlas */
  remainingAnlas: number;
  remainingFixedAnlas: number;
  remainingPurchasedAnlas: number;
  /** 生图后剩余 V5 免费电池百分比 */
  remainingBatteryPercent: number | null;
}

function toSafeNonNegInt(v: unknown): number | null {
  if (typeof v !== 'number' && typeof v !== 'string') return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.round(n));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function fmtPct1(n: number): string {
  const r = round1(n);
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

export function parseNaiSubscriptionResponse(
  raw: unknown,
  now = Date.now(),
): NaiQuotaSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (obj.error === true) return null;

  const stepsObj =
    obj.trainingStepsLeft && typeof obj.trainingStepsLeft === 'object'
      ? (obj.trainingStepsLeft as Record<string, unknown>)
      : null;
  const usageObj =
    obj.usage && typeof obj.usage === 'object'
      ? (obj.usage as Record<string, unknown>)
      : null;

  const fixed = stepsObj ? toSafeNonNegInt(stepsObj.fixedTrainingStepsLeft) : null;
  const purchased = stepsObj ? toSafeNonNegInt(stepsObj.purchasedTrainingSteps) : null;

  let batteryPercent: number | null = null;
  if (usageObj && usageObj.percent !== undefined && usageObj.percent !== null && usageObj.percent !== '') {
    const p = Number(usageObj.percent);
    if (Number.isFinite(p)) {
      batteryPercent = round1(Math.min(100, Math.max(0, p)));
    }
  }

  // 若既没有 trainingStepsLeft 也没有 usage.percent，说明并非有效的 subscription 响应
  if (fixed === null && purchased === null && batteryPercent === null) {
    return null;
  }

  const fixedAnlas = fixed ?? 0;
  const purchasedAnlas = purchased ?? 0;
  const tierRaw = typeof obj.tier === 'number' && Number.isFinite(obj.tier) ? Math.floor(obj.tier) : null;
  const activeRaw = typeof obj.active === 'boolean' ? obj.active : null;

  return {
    fixedAnlas,
    purchasedAnlas,
    totalAnlas: fixedAnlas + purchasedAnlas,
    batteryPercent,
    tier: tierRaw,
    active: activeRaw,
    fetchedAt: now,
  };
}

export function computeNaiGenerationSpend(
  before: NaiQuotaSnapshot | null | undefined,
  after: NaiQuotaSnapshot | null | undefined,
): NaiGenerationSpend | null {
  if (!before || !after) return null;
  const fixedSpent = Math.max(0, before.fixedAnlas - after.fixedAnlas);
  const purchasedSpent = Math.max(0, before.purchasedAnlas - after.purchasedAnlas);
  const anlasSpent = Math.max(0, before.totalAnlas - after.totalAnlas);

  const batterySpent =
    before.batteryPercent !== null && after.batteryPercent !== null
      ? Math.max(0, round1(before.batteryPercent - after.batteryPercent))
      : null;

  return {
    anlasSpent,
    fixedSpent,
    purchasedSpent,
    batterySpent,
    remainingAnlas: after.totalAnlas,
    remainingFixedAnlas: after.fixedAnlas,
    remainingPurchasedAnlas: after.purchasedAnlas,
    remainingBatteryPercent: after.batteryPercent,
  };
}

export function buildNaiRootUrl(rawUrl: string): string {
  const base = String(rawUrl || 'https://image.novelai.net').trim().replace(/\/+$/, '');
  if (!base) return 'https://image.novelai.net';
  return (
    base
      .replace(/\/ai\/generate-image$/i, '')
      .replace(/\/generate-image$/i, '')
      .replace(/\/user\/subscription$/i, '')
      .replace(/\/ai$/i, '') || 'https://image.novelai.net'
  );
}

export function formatNaiTierLabel(tier: number | null): string {
  if (tier === 3) return 'Opus';
  if (tier === 2) return 'Scroll';
  if (tier === 1) return 'Tablet';
  if (tier === 0) return 'Paper';
  return '';
}

export interface CompactNaiSpendBadge {
  text: string;
  isBatteryOnly: boolean;
}

/** 聊天内嵌插图卡底栏专用的超短花费胶囊文案，避免在手机窄屏挤占画面小标题 */
export function formatNaiSpendCompact(spend: NaiGenerationSpend): CompactNaiSpendBadge {
  const hasBat = spend.batterySpent !== null && spend.batterySpent > 0;
  if (spend.anlasSpent > 0 && hasBat) {
    return {
      text: `-${spend.anlasSpent.toLocaleString('zh-CN')} · -${fmtPct1(spend.batterySpent!)}%`,
      isBatteryOnly: false,
    };
  }
  if (spend.anlasSpent > 0) {
    return {
      text: `-${spend.anlasSpent.toLocaleString('zh-CN')}`,
      isBatteryOnly: false,
    };
  }
  if (hasBat) {
    return {
      text: `-${fmtPct1(spend.batterySpent!)}%`,
      isBatteryOnly: true,
    };
  }
  return {
    text: '免费',
    isBatteryOnly: false,
  };
}

export function formatNaiSpendShort(spend: NaiGenerationSpend): string {
  const hasBat = spend.batterySpent !== null && spend.batterySpent > 0;
  if (spend.anlasSpent > 0 && hasBat) {
    return `花费 ${spend.anlasSpent.toLocaleString('zh-CN')} 点 · 电量 -${fmtPct1(spend.batterySpent!)}%`;
  }
  if (spend.anlasSpent > 0) {
    return `花费 ${spend.anlasSpent.toLocaleString('zh-CN')} Anlas`;
  }
  if (hasBat) {
    return `0 Anlas · 电量 -${fmtPct1(spend.batterySpent!)}%`;
  }
  return '0 Anlas（免费）';
}

export function formatNaiSpendTooltip(spend: NaiGenerationSpend): string {
  const costParts: string[] = [`本次消耗：${spend.anlasSpent.toLocaleString('zh-CN')} Anlas`];
  if (spend.anlasSpent > 0 && (spend.fixedSpent > 0 || spend.purchasedSpent > 0)) {
    costParts.push(`（赠 ${spend.fixedSpent} / 永 ${spend.purchasedSpent}）`);
  }
  if (spend.batterySpent !== null) {
    costParts.push(` · V5 电量 -${fmtPct1(spend.batterySpent)}%`);
  }
  const remParts: string[] = [
    `剩余：${spend.remainingAnlas.toLocaleString('zh-CN')} Anlas（赠 ${spend.remainingFixedAnlas.toLocaleString('zh-CN')} + 永 ${spend.remainingPurchasedAnlas.toLocaleString('zh-CN')}）`,
  ];
  if (spend.remainingBatteryPercent !== null) {
    remParts.push(` · V5 电量 ${fmtPct1(spend.remainingBatteryPercent)}%`);
  }
  return `${costParts.join('')} ｜ ${remParts.join('')}`;
}
