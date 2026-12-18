import { useTouchStudio } from './useStudioMobile';
/**
 * 星声播放条：正在朗读时显示「谁在说 · 第几句 · 上一句 / 暂停 / 下一句 / 停止」。
 * - `floating`：全局悬浮在聊天底部（任何页面都能随手停掉）；
 * - 默认内嵌在星声工坊顶部。
 */
import { VOICE_NAME } from '../core/name';
import {
  stepTtsChunk,
  stopTtsPlayback,
  togglePauseTtsPlayback,
  ttsPlaybackState,
} from '../tools/tts/engine';

export function TtsMiniPlayer({ floating = false }: { floating?: boolean }) {
  const mobile = useTouchStudio();
  const st = ttsPlaybackState.value;
  if (st.status === 'idle') {
    if (floating || mobile) return null;
    return (
      <div data-stn-frame="card" class="stm-voice-player is-idle">
        <i class="fa-solid fa-microphone-lines" aria-hidden="true" />
        <span class="stm-voice-player-text">还没有在朗读。点聊天楼层右上角的 <i class="fa-solid fa-volume-high" aria-hidden="true" />、或框选文字点「朗读」即可开播。</span>
      </div>
    );
  }

  const busy = st.status === 'loading';
  const isError = st.status === 'error';
  const progress = st.totalChunks > 0 ? `${st.chunkIndex + 1}/${st.totalChunks}` : '';

  return (
    <div
      data-stn-frame="card" class={`stm-voice-player ${floating ? 'is-floating stn-scope' : ''} ${isError ? 'is-error' : ''}`}
      role="region"
      aria-label={`${VOICE_NAME}播放控制`}
    >
      <span class={`stm-voice-player-dot ${st.status}`} aria-hidden="true" />
      <div class="stm-voice-player-main">
        <div class="stm-voice-player-meta">
          <b>{st.currentSpeaker || VOICE_NAME}</b>
          <small>
            {st.sourceLabel}
            {progress ? ` · 第 ${progress} 句` : ''}
            {busy ? ' · 合成中…' : ''}
          </small>
        </div>
        <div class="stm-voice-player-text" title={isError ? st.error : st.currentText}>
          {isError ? st.error : st.currentText}
        </div>
      </div>
      <div class="stm-voice-player-btns">
        <button
          type="button"
          class="stn-titlebar-btn"
          title="上一句"
          aria-label="上一句"
          disabled={st.chunkIndex <= 0}
          onClick={() => stepTtsChunk(-1)}
        >
          <i class="fa-solid fa-backward-step" />
        </button>
        <button
          type="button"
          class="stn-titlebar-btn"
          title={st.status === 'paused' ? '继续' : '暂停'}
          aria-label={st.status === 'paused' ? '继续' : '暂停'}
          disabled={busy || isError}
          onClick={() => togglePauseTtsPlayback()}
        >
          <i class={`fa-solid ${st.status === 'paused' ? 'fa-play' : 'fa-pause'}`} />
        </button>
        <button
          type="button"
          class="stn-titlebar-btn"
          title="下一句"
          aria-label="下一句"
          disabled={st.chunkIndex >= st.totalChunks - 1}
          onClick={() => stepTtsChunk(1)}
        >
          <i class="fa-solid fa-forward-step" />
        </button>
        <button data-stn-intent="stop" data-stn-part="icon"
          type="button"
          class="stn-titlebar-btn"
          title="停止朗读"
          aria-label="停止朗读"
          onClick={() => stopTtsPlayback()}
        >
          <i class="fa-solid fa-stop" />
        </button>
      </div>
    </div>
  );
}
