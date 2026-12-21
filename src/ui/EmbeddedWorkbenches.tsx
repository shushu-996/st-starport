/**
 * 星港三合一内嵌工作台宿主：
 * - 将完整版「User 人设衣柜」原地挂载进「全局 › 人设」页签；
 * - 将完整版「预设与世界书缝合 / 自由排序管理器」原地挂载进「全局 › 预设」与「全局 › 世界书」页签；
 * - 两个重型内核均为独立按需懒加载分包，进站 0 阻塞，点开对应页签秒级挂载。
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';
import type { ComponentChildren } from 'preact';
import type { WardrobeSelection } from '../bundled/wardrobe';
import { activeStandaloneCompanionExts, ecosystemTick, takeoverStandaloneCompanions } from '../tools/ecosystem';
import { archiveVersion } from '../tools/cards/cards';
import { scheduleRefreshEnv } from '../tools/env/env';
import { openStarPortWorldbook } from './views';
import { ActionFeedback } from './common';

export function CompanionTakeoverBanner() {
  void ecosystemTick.value;
  const active = activeStandaloneCompanionExts();
  if (!active.length) return null;
  const names = active.map((a) => a.label).join('、');
  return (
    <div class="stm-companion-banner">
      <div class="stm-companion-banner-text">
        <b>星港已完整内置「人设衣柜」、「AI 人设编织」与「预设/世界书缝合管理」</b>
        <small>检测到独立旧插件（{names}）仍在同时运行；一键停用旧插件后原有分组、历史记录与模版 100% 自动继承共用，还能减少重复加载。</small>
      </div>
      <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => { void takeoverStandaloneCompanions(); }}>
        一键停用旧独立插件
      </button>
    </div>
  );
}

export function EmbeddedWardrobeView({ initialAvatarId, renderDetail, openAvatarRotation, openWeaver, openRequest, onListMounted }: {
  onListMounted?: (host: HTMLElement) => void;
  initialAvatarId?: string;
  openRequest?: object | null;
  renderDetail?: (persona: WardrobeSelection) => ComponentChildren;
  openAvatarRotation?: (avatarId: string) => void;
  openWeaver?: (avatarId?: string) => void;
} = {}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [attempt, retry] = useState(0);
  const [detailPortal] = useState(() => renderDetail ? document.createElement('div') : null);
  const [selected, setSelected] = useState<WardrobeSelection | null>(null);

  useEffect(() => {
    const onMutated = () => {
      archiveVersion.value++;
      scheduleRefreshEnv();
    };
    window.addEventListener('stm:resources-mutated', onMutated);
    return () => window.removeEventListener('stm:resources-mutated', onMutated);
  }, []);

  useEffect(() => {
    let alive = true;
    let unmountFn: (() => void) | undefined;
    setStatus('loading');
    void import('../bundled/wardrobe').then(async (m) => {
      if (!alive || !hostRef.current) return;
      unmountFn = m.unmountInlineWardrobe;
      await m.mountInlineWardrobe(hostRef.current, {
        initialAvatarId,
        detail: detailPortal ? { element: detailPortal, select: setSelected } : undefined,
        openAvatarRotation,
        openWorldbook: openStarPortWorldbook,
        openWeaver,
      });
      if (alive) {
        setStatus('ready');
        if (hostRef.current) onListMounted?.(hostRef.current);
      }
    }).catch((err) => {
      console.error('[StarNav] failed to mount inline wardrobe', err);
      if (alive) setStatus('failed');
    });
    return () => {
      alive = false;
      try { unmountFn?.(); } catch { /* ignore */ }
    };
  }, [detailPortal, initialAvatarId, openAvatarRotation, openWeaver, openRequest, onListMounted, attempt]);

  return (
    <div class="stm-embedded-host">
      <CompanionTakeoverBanner />
      {status === 'loading' && <ActionFeedback tone="loading" text="正在载入人设衣柜…" />}
      {status === 'failed' && <ActionFeedback tone="error" text="人设衣柜载入失败" onRetry={() => retry(n => n + 1)} />}
      <div ref={hostRef} class="stm-inline-wb-slot" />
      {detailPortal && selected && renderDetail && createPortal(renderDetail(selected), detailPortal)}
    </div>
  );
}

export interface StitcherTargetRequest {
  entryId?: string;
  name: string;
  seq: number;
}

let lastAppliedStitcherTargetSeq = 0;

export function EmbeddedStitcherView({
  domain,
  view = 'manage',
  targetRequest = null,
  defaultTargetName,
}: {
  domain: 'preset' | 'worldbook';
  view?: 'manage' | 'stitch' | 'convert';
  targetRequest?: StitcherTargetRequest | null;
  defaultTargetName?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const unmountRef = useRef<(() => void) | undefined>(undefined);
  const mountedOnceRef = useRef<boolean>(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [attempt, retry] = useState(0);
  const title = domain === 'preset' ? '预设工作台' : '世界书工作台';

  useEffect(() => {
    const onMutated = () => {
      archiveVersion.value++;
      scheduleRefreshEnv();
    };
    window.addEventListener('stm:resources-mutated', onMutated);
    return () => window.removeEventListener('stm:resources-mutated', onMutated);
  }, []);

  useEffect(() => {
    return () => {
      mountedOnceRef.current = false;
      try { unmountRef.current?.(); } catch { /* ignore */ }
      unmountRef.current = undefined;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    const mode = view === 'convert' ? 'convert' : domain === 'preset'
      ? (view === 'stitch' ? 'preset' : 'manage_preset')
      : (view === 'stitch' ? 'worldbook' : 'manage_wb');
    if (!mountedOnceRef.current) {
      setStatus('loading');
    }
    void import('../bundled/stitcher').then(async (m) => {
      if (!alive || !hostRef.current) return;
      unmountRef.current = m.unmountInlineStitcher;
      const explicitTarget = targetRequest && targetRequest.seq > lastAppliedStitcherTargetSeq
        ? targetRequest.name
        : '';
      await m.mountInlineStitcher(hostRef.current, mode, explicitTarget, defaultTargetName ?? '');
      if (alive && explicitTarget && targetRequest?.entryId && hostRef.current?.isConnected) {
        m.editInlineSearchEntry(domain, explicitTarget, targetRequest.entryId);
      }
      if (alive) {
        mountedOnceRef.current = true;
        if (targetRequest && explicitTarget) lastAppliedStitcherTargetSeq = targetRequest.seq;
        setStatus('ready');
      }
    }).catch((err) => {
      console.error('[StarNav] failed to mount inline stitcher', err);
      if (alive) {
        mountedOnceRef.current = false;
        setStatus('failed');
      }
    });
    return () => {
      alive = false;
    };
  }, [domain, view, targetRequest, defaultTargetName, attempt]);

  return (
    <div class="stm-embedded-host">
      {status === 'loading' && <ActionFeedback tone="loading" text={`正在载入${title}…`} />}
      {status === 'failed' && <ActionFeedback tone="error" text={title + '载入失败'} onRetry={() => retry(n => n + 1)} />}
      <div ref={hostRef} class="stm-inline-wb-slot" />
    </div>
  );
}
