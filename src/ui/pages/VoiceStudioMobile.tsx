import type { ComponentChildren } from 'preact';
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import type { TtsConfig, TtsProviderId, TtsReadMode, TtsVoiceEntry } from '../../core/tts';
import { exactVoice, unavailableVoiceText, type VoiceCatalog } from '../../core/ttsBrowserVoice';
import { auditionTtsVoice, stopTtsPlayback, ttsPlaybackState, updateTtsConfig } from '../../tools/tts/engine';
import { TtsMiniPlayer } from '../TtsMiniPlayer';
import { voiceStudioTab } from '../views';
import './voiceStudioMobile.css';

export const READ_MODE_OPTIONS: ReadonlyArray<{ id: TtsReadMode; label: string; desc: string }> = [
  { id: 'dialogue', label: '仅读引号台词', desc: '只念“……”「……」里的对白，最像广播剧，也最省额度' },
  { id: 'split', label: '旁白 + 对话分音色', desc: '叙述用旁白音色，引号台词按说话角色切换音色' },
  { id: 'full', label: '全文朗读', desc: '整楼用当前角色音色从头读到尾，适合听书' },
];

function Chevron({ right = false }: { right?: boolean }) {
  return <svg class="sp-v-chevron" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
    <path d={right ? 'm9 6 6 6-6 6' : 'm6 9 6 6 6-6'} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
  </svg>;
}

export function MobileVoiceControls({ cfg }: { cfg: TtsConfig }) {
  const [open, setOpen] = useState(false);
  const control = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!control.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside, true);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside, true);
    };
  }, [open]);
  const close = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };
  return <div data-stn-part="card" class="sp-v-card sp-v-status" data-stn-bookmark="current">
    <div class="sp-v-between">
      <button data-stn-part="switch" type="button" role="switch" aria-checked={cfg.enabled} class="sp-v-switch"
        onClick={() => updateTtsConfig({ enabled: !cfg.enabled })}>
        <span data-stn-part="switch-track" aria-hidden="true" /><strong>剧情配音</strong>
      </button>
      <button data-stn-part="switch" type="button" role="switch" aria-checked={cfg.autoPlay} class="sp-v-switch"
        onClick={() => updateTtsConfig({ autoPlay: !cfg.autoPlay })}>
        自动播报<span data-stn-part="switch-track" aria-hidden="true" />
      </button>
    </div>
    <div ref={control} onKeyDown={e => {
      if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    }}>
      <button type="button" ref={trigger} data-stn-part="fold-trigger" class="sp-v-between sp-v-summary" aria-expanded={open} aria-controls={id}
        onClick={() => setOpen(!open)}>
        <b>朗读范围</b>
        <span>{READ_MODE_OPTIONS.find(m => m.id === cfg.readMode)?.label}<Chevron /></span>
      </button>
      {open && <div data-stn-part="options" data-stn-flow="inline" class="sp-v-options" id={id} role="group" aria-label="选择朗读范围">
        {READ_MODE_OPTIONS.map(m =>
          <button data-stn-part="option" data-stn-indicator="radio" type="button" key={m.id} aria-pressed={cfg.readMode === m.id}
            onClick={() => {
              if (cfg.readMode !== m.id) updateTtsConfig({ readMode: m.id });
              close();
            }}>
            <span><b>{m.label}</b><small>{m.desc}</small></span>
          </button>)}
      </div>}
    </div>
  </div>;
}

function auditionStatus(id: string) {
  const state = ttsPlaybackState.value;
  return state.sourceLabel === '音色试听' && state.currentVoiceId === id ? state.status : 'idle';
}

/** 只停止正在试听的这条声线。其它楼层的朗读仍交给原有迷你播放器。 */
export function AuditionButton({ cfg, voice, onMissing }: { cfg: TtsConfig; voice?: TtsVoiceEntry; onMissing?: () => void }) {
  if (!voice) return null;
  const status = auditionStatus(voice.id);
  const active = status === 'loading' || status === 'playing' || status === 'paused';
  return <button data-stn-intent={active ? 'stop' : undefined} type="button" class="sp-v-listen" title={voice.name} onClick={() => {
    if (active) { stopTtsPlayback(); return; }
    if (onMissing && cfg.provider === 'openai' && !cfg.apiUrl.trim()) { onMissing(); return; }
    void auditionTtsVoice(voice.id);
  }}>
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {active ? <rect x="5" y="5" width="14" height="14" rx="3" /> : <path d="M6 4.5Q6 3 7.5 4L20 11.2Q21.4 12 20 12.8L7.5 20Q6 21 6 19.5Z" />}
    </svg>
    {active ? '停止' : '试听'}
  </button>;
}

// 静态声波是装饰，不采集音频。只在当前默认音色实际播放时做动效。
const BARS = [6,11,8,17,13,20,8,6,11,18,28,22,32,17,10,14,8,9,12,19,27,35,23,26,18,8,12,18,22,13,20,27,39,31,19,13,12,21,15,11,7,10,16,27,21,31,17,12,16,23,19,8,10,6];

export function MobileVoiceConnection({ catalog, onNew, onHideKey, children }: {
  catalog: VoiceCatalog;
  onNew: () => void;
  onHideKey: () => void;
  children: ComponentChildren;
}) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const { cfg, voices } = catalog;
  const voice = exactVoice(voices, cfg.defaultCharVoiceId);
  const system = cfg.provider === 'browser';
  const configured = Boolean(cfg.apiUrl.trim());
  const status = voice ? auditionStatus(voice.id) : 'idle';
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(''), 1800);
    return () => window.clearTimeout(timer);
  }, [feedback]);
  const select = (provider: TtsProviderId) => {
    const changed = cfg.provider !== provider;
    setFeedback((changed ? '已切换到' : '当前使用') + (provider === 'browser' ? '系统内置语音' : 'OpenAI 兼容接口'));
    if (!changed) return;
    onHideKey();
    setOpen(false);
    updateTtsConfig({ provider });
  };
  const showSettings = () => {
    setOpen(true);
    setFeedback('请先设置接口地址，或切换为系统内置语音。');
    requestAnimationFrame(() => trigger.current?.scrollIntoView({ block: 'nearest' }));
  };
  return <>
    <div data-stn-part="card" class="sp-v-card">
      <div class="sp-v-between"><strong>语音合成方式</strong>
        <span data-stn-part="badge" role="status" class={`sp-v-badge ${(system ? catalog.supported : configured) ? '' : 'warn'}`}>
          {system ? (catalog.supported ? '系统语音已选' : '设备不支持') : (configured ? '接口已选' : '待配接口')}
        </span>
      </div>
      <div data-stn-part="segments" class="sp-v-seg" role="group" aria-label="语音合成方式">
        <button type="button" aria-pressed={!system} onClick={() => select('openai')}>OpenAI 兼容接口</button>
        <button type="button" aria-pressed={system} onClick={() => select('browser')}>系统内置语音（免费）</button>
      </div>
      <div class="sp-v-tip" aria-live="polite">
        {feedback || (system
          ? catalog.hint
          : configured ? '按所选模型和音色合成。切换到系统语音后，已填的接口设置会保留。' : '请展开下方「接口设置」填写地址，或选择免费的系统内置语音。')}
      </div>
    </div>
    <div data-stn-part="card" class="sp-v-card">
      <div class="sp-v-between">
        <strong>默认角色音色</strong>
        <button type="button" class="sp-v-link" onClick={() => { voiceStudioTab.value = 'voices'; }}>切换音色<Chevron right /></button>
      </div>
      {voice ? <>
        <div class="sp-v-between">
          <div class="sp-v-tone">
            <b title={voice.name}>{voice.name}</b>
            <small>{system ? voice.descZh : `${voice.model || cfg.model} · ${voice.voice}`}</small>
          </div>
          <AuditionButton cfg={cfg} voice={voice} onMissing={showSettings} />
        </div>
        <div class={`sp-v-wave ${status === 'playing' ? 'playing' : ''}`} aria-hidden="true">
          {BARS.map((height, i) => <i key={i} style={{ height, animationDelay: `-${i * .17}s` }} />)}
        </div>
      </> : <small>{unavailableVoiceText(catalog)}</small>}
      <div class="sp-v-between sp-v-foot">
        <small>语速 {(voice?.speed ?? cfg.speed).toFixed(2)}× · 音量 {Math.round(cfg.volume * 100)}%</small>
        {system ? <small>设备声线 {voices.length} 条</small>
          : <button data-stn-intent="create" type="button" class="sp-v-link" onClick={onNew}>＋ 新建音色</button>}
      </div>
    </div>
    <TtsMiniPlayer />
    <div data-stn-part="card" class="sp-v-card sp-v-connection">
      <button type="button" ref={trigger} data-stn-part="fold-trigger" class="sp-v-between sp-v-summary" aria-expanded={open} aria-controls={id}
        onClick={() => { if (open) onHideKey(); setOpen(!open); }}>
        <b>接口设置</b>
        <span><small>{system ? '暂不使用' : !configured ? '填写地址与密钥' : `${cfg.model} · ${cfg.responseFormat.toUpperCase()}`}</small><Chevron /></span>
      </button>
      {open && <div id={id}>{children}</div>}
    </div>
  </>;
}
