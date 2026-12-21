import { useEffect, useState } from 'preact/hooks';
import { ctx, currentCharacter, flushSettingsNow } from '../st/st';
import { resolveSubApiEndpoint } from '../tools/illust/engine';
import { hasAstraRelay } from '../tools/studio/astraRelay';
import { orbitBusy, orbitKey, readOrbit, resolveEffectiveOrbitConfig } from '../tools/orbit';
import { Toggle } from './common';

type Status = {
  active: boolean; minutes: number; limit: number; calls: number; version: number;
  status: string; model?: string; origin?: string;
};
type Host = {
  orbitView(): Promise<{ account: string; revision: string }>;
  fetchCapabilities(): Promise<{ capabilities: string[] }>;
};

async function call(host: Host, key: string, options?: object): Promise<Status> {
  const view = await host.orbitView();
  if (key !== orbitKey()) throw new Error('已切换聊天');
  const c = ctx();
  const headers = new Headers(c.getRequestHeaders());
  headers.set('X-Astra-Account', encodeURIComponent(view.account));
  const res = await fetch('/api/astra/orbit/' + (options ? 'configure' : 'status'), {
    method: 'POST', headers,
    body: JSON.stringify({
      avatar: currentCharacter()?.avatar, fileName: c.getCurrentChatId(), integrity: c.chatMetadata.integrity,
      revision: view.revision, ...options,
    }),
  });
  if (!res.ok) {
    const body = res.headers.get('content-type')?.includes('application/json') ? await res.json() : null;
    throw new Error(body?.error?.message || body?.error || '读取托管设置失败 (' + res.status + ')');
  }
  return res.json();
}

export function OrbitHosting() {
  const host = (globalThis as { __ASTRA_HOST__?: Host }).__ASTRA_HOST__;
  const key = orbitKey();
  const [status, setStatus] = useState<Status>();
  const [open, setOpen] = useState(false);
  const [minutes, setMinutes] = useState(0);
  const [limit, setLimit] = useState(4);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (!host?.orbitView) return;
    let alive = true;
    void (async () => {
      const cap = await host.fetchCapabilities();
      if (!alive || !cap.capabilities.includes('orbit-host')) return;
      setAvailable(true);
      const saved = await call(host, key);
      if (!alive) return;
      setStatus(saved);
      setMinutes(saved.minutes);
      setLimit(saved.limit);
    })().catch(e => { if (alive) setError(e.message); });
    return () => { alive = false; };
  }, [key]);
  if (!host?.orbitView || (!available && !error)) return null;
  const eff = resolveEffectiveOrbitConfig(readOrbit());
  const endpoint = eff.channel ? resolveSubApiEndpoint(eff.channel) : null;
  const profile = endpoint?.vaultEntry;
  const ready = !['auto-sub', 'st-main'].includes(eff.channel) && profile?.secretId && profile.nativeProfileId && profile.model && endpoint?.model === profile.model &&
    !profile.apiKey && hasAstraRelay('chat', profile.source);
  const warning = !eff.enabled || !eff.interval ? '请先开启自动推进并选择推进步频。'
    : !ready ? '请选择连接库中已保存密钥和模型的兼容副 API。临时密钥无法托管。' : '';
  const save = async (active: boolean) => {
    if (!status || pending || key !== orbitKey()) return;
    setPending(true);
    setError('');
    try {
      const data: Record<string, unknown> = { active, version: status.version };
      if (active && endpoint && profile) {
        const c = ctx();
        if (orbitBusy.value || c.streamingProcessor && !c.streamingProcessor.isFinished && !c.streamingProcessor.isStopped)
          throw new Error('请等待当前生成结束');
        Object.assign(data, {
          minutes, limit, channel: eff.channel, provider: profile.source, profileId: profile.nativeProfileId,
          model: profile.model, apiUrl: endpoint.rawUrl, secretId: profile.secretId, user: c.name1, main: c.name2,
        });
        await flushSettingsNow(true);
        if (key !== orbitKey() || !await ctx().saveMetadata()) throw new Error('请等待原档保存后再试');
      }
      const saved = await call(host, key, data);
      setStatus(saved);
      setMinutes(saved.minutes);
      setLimit(saved.limit);
      setOpen(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  };
  const changed = minutes !== status?.minutes || limit !== status?.limit;
  return (
    <section class="orb-group orb-host" aria-label="本档托管">
      <button type="button" class="orb-row orb-disclosure-btn" onClick={() => setOpen(!open)} aria-expanded={open}>
        <div class="orb-setting-text">
          <b>离线世界运转</b>
          <small>{status?.active ? (status.minutes ? '离开后每 ' + status.minutes + ' 分钟行动' : '只跟随剧情推进') +
            ' · 今日 ' + status.calls + '/' + status.limit + ' 次' : '仅此单聊 · 由 Astra 在关页后接手'}</small>
        </div>
        <span class="orb-host-state">{!status ? '读取中' : status.active ? '已托管' : '未开启'}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d={open ? 'm6 15 6-6 6 6' : 'm9 6 6 6-6 6'} stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
      </button>
      {status?.status && <div class="orb-row orb-setting-text"><small>{status.status}</small></div>}
      {error && <div class="orb-row orb-setting-text" role="alert">{error}</div>}
      {open && status && <>
        <div class="orb-row orb-setting-row">
          <div class="orb-setting-text">
            <b>按现实时间行动</b>
            <small>{minutes ? '离开此聊天后按间隔推演，回到聊天即暂停计时。剧情日期保持不变。'
              : '只在服务器离线保存新回复时按楼层推进。没有新回复就不调用。'}</small>
          </div>
          <Toggle checked={minutes > 0} disabled={pending} title="按现实时间行动"
            onChange={on => setMinutes(on ? status.minutes || 60 : 0)} />
        </div>
        {minutes > 0 && <div class="orb-row orb-setting-row">
          <div class="orb-setting-text"><b>行动间隔</b></div>
          <select class="text_pole orb-compact-select" aria-label="行动间隔" value={minutes} disabled={pending}
            onChange={e => setMinutes(Number(e.currentTarget.value))}>
            {[15, 30, 60, 120, 240].map(n => <option value={n}>{n < 60 ? n + ' 分钟' : n / 60 + ' 小时'}</option>)}
          </select>
        </div>}
        <div class="orb-row orb-setting-row">
          <div class="orb-setting-text"><b>本档每日托管上限</b><small>北京时间零点重置</small></div>
          <select class="text_pole orb-compact-select" aria-label="每日托管上限" value={limit} disabled={pending}
            onChange={e => setLimit(Number(e.currentTarget.value))}>
            {[1, 2, 4, 8, 12, 24].map(n => <option value={n}>{n} 次</option>)}
          </select>
        </div>
        <div class="orb-row orb-setting-text">
          {status.active && <small>当前托管 · {status.origin} · {status.model}</small>}
          {warning ? <small>{warning}</small> : endpoint && (!status.active || changed) &&
            <small>{new URL(endpoint.rawUrl).origin} · {endpoint.model}</small>}
          <small>每轮只推演一名星忆或手动建档的离场人物。副 API 会收到本人资料、已知线索和剧情时间，可能计费。失败也计次数。</small>
          <div class="orb-host-actions">
            {status.active && <button type="button" class="stn-btn stn-btn-small" disabled={pending}
              onClick={() => void save(false)}>关闭托管</button>}
            {(!status.active || changed) && <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary"
              disabled={pending || !!warning} onClick={() => void save(true)}>
              {status.active ? '保存更改' : '同意并开启托管'}
            </button>}
          </div>
        </div>
      </>}
    </section>
  );
}
