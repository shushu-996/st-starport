import { chatToolEnabled } from '../chatFeatures';
import { shellActive } from '../../ui/views';
/**
 * 星声聊天内入口：
 * - 每楼 `.mes_buttons` 加一个喇叭按钮（点一下读、正在读这一楼时变成停止）；
 * - AI 回复生成完毕后按设置自动朗读（中途停止 / 429 / 报错楼层不读）；
 * - 切换聊天、重新生成、右滑新回复时立即停掉正在读的旧内容。
 */
import { isAiStoryChatMessage, isStoryChatMessage } from '../../core/illust';
import { VOICE_NAME } from '../../core/name';
import { ctx, type Any } from '../../st/st';
import { getTtsConfig, stopTtsPlayback, toggleSpeakChatFloor, ttsPlaybackState, ttsTick } from './engine';

const BTN_CLS = 'stm-tts-mes-btn';

function syncButton(btn: HTMLElement, mesId: number): void {
  const st = ttsPlaybackState.value;
  const active = st.mesId === mesId && st.status !== 'idle';
  const loading = active && st.status === 'loading';
  btn.dataset.mesid = String(mesId);
  btn.classList.toggle('fa-volume-high', !active);
  btn.classList.toggle('fa-stop', active && !loading);
  btn.classList.toggle('fa-spinner', loading);
  btn.classList.toggle('fa-spin', loading);
  btn.classList.toggle('stm-tts-active', active);
  btn.title = active ? `停止朗读第 #${mesId} 楼` : `${VOICE_NAME}：朗读第 #${mesId} 楼`;
  btn.setAttribute('aria-label', btn.title);
}

function ensureFloorButton(mesEl: Element, cfg: ReturnType<typeof getTtsConfig>): void {
  const rawId = mesEl.getAttribute('mesid');
  const mesId = Number(rawId);
  const existing = mesEl.querySelector<HTMLElement>(`.${BTN_CLS}`);
  const msg: Any = rawId !== null ? ctx().chat?.[mesId] : null;
  const show = cfg.enabled && cfg.showFloorBtn && Number.isFinite(mesId) && mesId >= 0 && isStoryChatMessage(msg);
  if (!show) {
    existing?.remove();
    return;
  }
  if (existing) {
    syncButton(existing, mesId);
    return;
  }
  const host = mesEl.querySelector('.mes_buttons');
  if (!host) return;
  const btn = document.createElement('div');
  btn.className = `mes_button ${BTN_CLS} fa-solid interactable`;
  btn.tabIndex = 0;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const id = Number(btn.dataset.mesid);
    if (Number.isFinite(id) && id >= 0) void toggleSpeakChatFloor(id);
  });
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      btn.click();
    }
  });
  syncButton(btn, mesId);
  host.insertBefore(btn, host.firstChild);
}

let displaying = false;
let syncTimer: ReturnType<typeof setTimeout> | null = null;
export function syncTtsFloorButtonsSoon(delay = 30): void {
  if (!chatToolEnabled('tts')) {
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = null;
    if (displaying) document.querySelectorAll('#chat .' + BTN_CLS).forEach(btn => btn.remove());
    displaying = false;
    return;
  }
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncTimer = null;
    const cfg = getTtsConfig();
    displaying = cfg.showFloorBtn && cfg.enabled;
    document.querySelectorAll('#chat > .mes').forEach(el => ensureFloorButton(el, cfg));
  }, delay);
}

let installed = false;
export function installTtsChatIntegration(): void {
  if (installed) return;
  installed = true;

  getTtsConfig();
  shellActive.subscribe(() => syncTtsFloorButtonsSoon());
  ttsTick.subscribe(() => syncTtsFloorButtonsSoon(15));
  ttsPlaybackState.subscribe(() => syncTtsFloorButtonsSoon(0));

  const c = ctx();
  const es = c.eventSource;
  const et = c.eventTypes ?? {};

  for (const k of ['CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MORE_MESSAGES_LOADED', 'MESSAGE_DELETED']) {
    if (et[k]) es?.on(et[k], () => syncTtsFloorButtonsSoon(40));
  }
  if (et.CHAT_CHANGED) {
    es?.on(et.CHAT_CHANGED, () => {
      stopTtsPlayback();
      syncTtsFloorButtonsSoon(60);
    });
  }
  if (et.MESSAGE_SWIPED) {
    es?.on(et.MESSAGE_SWIPED, (mesId: unknown) => {
      if (Number(mesId) === ttsPlaybackState.value.mesId) stopTtsPlayback();
      syncTtsFloorButtonsSoon(40);
    });
  }

  let lastStoppedAt = 0;
  if (et.GENERATION_STOPPED) {
    es?.on(et.GENERATION_STOPPED, () => { lastStoppedAt = Date.now(); });
  }
  if (et.GENERATION_STARTED) {
    es?.on(et.GENERATION_STARTED, (type: unknown, _opts: unknown, dryRun: unknown) => {
      if (dryRun) return;
      if (type === 'regenerate' || type === 'swipe') stopTtsPlayback();
    });
  }

  if (et.MESSAGE_RECEIVED) {
    es?.on(et.MESSAGE_RECEIVED, (mesId: unknown, type: unknown) => {
      if (type === 'first_message' || type === 'impersonate') return;
      const cfg = getTtsConfig();
      if (!cfg.enabled || !cfg.autoPlay || cfg.autoPlayPaused) return;
      if (Date.now() - lastStoppedAt < 1200) return;
      const id = Number(mesId);
      if (!Number.isFinite(id) || id < 0) return;
      // 等酒馆把这一楼渲染完再读，避免读到流式未完成的半截正文
      setTimeout(() => {
        if (Date.now() - lastStoppedAt < 1200) return;
        const live = getTtsConfig();
        if (!live.enabled || !live.autoPlay || live.autoPlayPaused) return;
        const msg: Any = ctx().chat?.[id];
        if (!isAiStoryChatMessage(msg) && !(live.readUserMessages && isStoryChatMessage(msg))) return;
        void toggleSpeakChatFloor(id, { isAutoTrigger: true });
      }, 450);
    });
  }

  syncTtsFloorButtonsSoon(200);
}
