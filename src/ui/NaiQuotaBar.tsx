import { naiCredentialVersion } from '../tools/studio/sharedApi';
import { canQueryNaiQuota } from '../core/naiTransport';
/**
 * NovelAI 账户额度（Anlas 赠送/永久点数 + V5 免费电池剩余百分比）与上次生图花费速览条：
 * - 在聊天侧栏「星绘」以紧凑单栏展示，在全局「星绘 › ① 生图接口」以完整详情卡展示；
 * - 打开面板只读缓存，点击查询时刷新，每次生图完成后自动刷新并计算单张插图实际花费。
 */
import { useEffect } from 'preact/hooks';
import {
  fmtPct1,
  formatNaiSpendShort,
  formatNaiSpendTooltip,
  formatNaiTierLabel,
} from '../core/naiQuota';
import {
  clearStaleNaiQuota,
  naiQuotaError,
  getIllustConfig,
  illustTick,
  naiLastSpend,
  naiQuotaLoading,
  naiQuotaSnap,
  refreshNaiSubscriptionQuota,
} from '../tools/illust/engine';

export function NaiQuotaBar({ compact = false, strip = false }: { compact?: boolean; strip?: boolean }) {
  void illustTick.value;
  const cfg = getIllustConfig();
  const snap = naiQuotaSnap.value;
  const loading = naiQuotaLoading.value;
  const lastSpend = naiLastSpend.value;

  const isNai = cfg.backend === 'novelai';
  const ready = isNai && canQueryNaiQuota(cfg);
  const problem = naiQuotaError.value && <small role="alert" style={{ display:'block', overflowWrap:'anywhere' }}>{naiQuotaError.value}</small>;
  const credential = naiCredentialVersion(cfg.naiApiRef);

  useEffect(() => {
    if (!ready) return;
    clearStaleNaiQuota(cfg);
  }, [ready, credential, cfg.naiApiRef, cfg.naiTransport, cfg.naiMode, cfg.naiApiUrl, cfg.naiApiKey]);

  if (!isNai) return null;

  const route = ready && snap?.routeLabel && !loading && !problem
    ? <small class="stm-nai-q-muted">额度查询 · {snap.routeLabel}</small> : null;
  const tierLabel = snap ? formatNaiTierLabel(snap.tier) : '';

  if (strip) return <div class="sp-balance">
    <header><b>实时额度</b>{tierLabel && <small>{tierLabel}</small>}
      <button data-stn-intent="refresh" data-stn-action="tool" type="button" disabled={!ready || loading} onClick={()=>void refreshNaiSubscriptionQuota({quiet:false})}>{loading?'查询中…':'↻ 查询'}</button>
    </header>
    {problem || route}
    <div>
      <span><b>{ready && snap ? snap.totalAnlas.toLocaleString('zh-CN') : '—'}</b>可用 Anlas</span>
      <span><b>{ready && snap?.batteryPercent != null ? fmtPct1(snap.batteryPercent)+'%' : '—'}</b>V5 电池</span>
      <span title={lastSpend ? formatNaiSpendShort(lastSpend) : ''}><b>{lastSpend ? lastSpend.anlasSpent : '待统计'}</b>上次花费</span>
    </div>
  </div>;

  if (compact) {
    if (!ready) return null;
    return (
      <div class="stm-nai-quota-strip">
        <div class="stm-nai-quota-items">
          {snap ? (
            <>
              <span
                class="stm-nai-q-pill"
                title={`订阅赠送：${snap.fixedAnlas.toLocaleString('zh-CN')} Anlas ｜ 永久购买：${snap.purchasedAnlas.toLocaleString('zh-CN')} Anlas`}
              >
                <i class="fa-solid fa-coins" aria-hidden="true" />
                <b>{snap.totalAnlas.toLocaleString('zh-CN')}</b>
                <small>Anlas（赠 {snap.fixedAnlas.toLocaleString('zh-CN')} + 永 {snap.purchasedAnlas.toLocaleString('zh-CN')}）</small>
              </span>
              {snap.batteryPercent !== null && (
                <span class="stm-nai-q-pill is-battery" title="当前 V5 免费额度（电池）剩余百分比">
                  <i class="fa-solid fa-battery-three-quarters" aria-hidden="true" />
                  <span>V5 电量</span>
                  <b>{fmtPct1(snap.batteryPercent)}%</b>
                </span>
              )}
            </>
          ) : !problem && (
            <span class="stm-nai-q-muted">
              {loading ? '正在查询 NAI 额度…' : '点右侧刷新查看 Anlas 与 V5 电量'}
            </span>
          )}

          {route}
          {lastSpend && (
            <span class="stm-nai-q-pill is-spend" title={formatNaiSpendTooltip(lastSpend)}>
              <i class="fa-solid fa-bolt" aria-hidden="true" />
              <span>上次：{formatNaiSpendShort(lastSpend)}</span>
            </span>
          )}
        </div>

        <button data-stn-intent="refresh" data-stn-part="icon"
          type="button"
          class="stn-iconbtn stm-nai-q-refresh"
          disabled={loading}
          title="刷新 NovelAI Anlas 点数与 V5 电池额度"
          aria-label="刷新 NovelAI 额度"
          onClick={() => { void refreshNaiSubscriptionQuota({ quiet: false }); }}
        >
          <i class={`fa-solid fa-rotate ${loading ? 'fa-spin' : ''}`} />
        </button>
        {problem}
      </div>
    );
  }

  return (
    <div data-stn-part="card" class="stm-nai-quota-card">
      <div class="stm-nai-quota-head">
        <div class="stm-nai-quota-title">
          <i class="fa-solid fa-bolt" aria-hidden="true" />
          <strong>NovelAI 实时额度与生图花费</strong>
          {tierLabel && <span class="stm-nai-tier-badge">{tierLabel}</span>}
        </div>
        <button data-stn-intent="refresh"
          type="button"
          class="stn-btn stn-btn-small"
          disabled={!ready || loading}
          onClick={() => { void refreshNaiSubscriptionQuota({ quiet: false }); }}
        >
          <i class={`fa-solid fa-rotate ${loading ? 'fa-spin' : ''}`} />
          {loading ? '查询中…' : '查询额度'}
        </button>
      </div>

      {route}
      {problem || (!ready ? (
        <small class="stn-muted">选择连接或填写密钥后可查询额度。</small>
      ) : !snap ? (
        <small class="stn-muted">
          {loading ? '正在向 NovelAI 查询账户订阅额度…' : '点击右上角「查询额度」可读取剩余赠送/永久 Anlas 与 V5 电池百分比。'}
        </small>
      ) : (
        <div class="stm-nai-quota-grid">
          <div class="stm-nai-quota-stat">
            <span class="stm-nai-stat-label">总可用 Anlas</span>
            <strong class="stm-nai-stat-val">{snap.totalAnlas.toLocaleString('zh-CN')}</strong>
            <small class="stm-nai-stat-sub">
              订阅赠送 {snap.fixedAnlas.toLocaleString('zh-CN')} · 永久 {snap.purchasedAnlas.toLocaleString('zh-CN')}
            </small>
          </div>

          <div class="stm-nai-quota-stat">
            <span class="stm-nai-stat-label">V5 免费额度（电池）</span>
            {snap.batteryPercent !== null ? (
              <>
                <strong class="stm-nai-stat-val">{fmtPct1(snap.batteryPercent)}%</strong>
                <div class="stm-nai-bat-bar" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, Math.max(0, snap.batteryPercent))}%` }} />
                </div>
              </>
            ) : (
              <>
                <strong class="stm-nai-stat-val is-dim">—</strong>
                <small class="stm-nai-stat-sub">当前接口未返回 V5 电池字段</small>
              </>
            )}
          </div>

          <div class="stm-nai-quota-stat">
            <span class="stm-nai-stat-label">最近一次生图花费</span>
            {lastSpend ? (
              <>
                <strong class="stm-nai-stat-val is-accent">{formatNaiSpendShort(lastSpend)}</strong>
                <small class="stm-nai-stat-sub">
                  {lastSpend.anlasSpent > 0
                    ? `扣赠送 ${lastSpend.fixedSpent} / 扣永久 ${lastSpend.purchasedSpent}`
                    : '未扣 Anlas 点数'}
                </small>
              </>
            ) : (
              <>
                <strong class="stm-nai-stat-val is-dim">待生图统计</strong>
                <small class="stm-nai-stat-sub">生图后自动对比前后差值</small>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
