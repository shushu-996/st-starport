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
  if (btn.dataset.mesid !== String(mesId)) btn.dataset.mesid = String(mesId);
  btn.classList.toggle('fa-volume-high', !active);
  btn.classList.toggle('fa-stop', active && !loading);
  btn.classList.toggle('fa-spinner', loading);
  btn.classList.toggle('fa-spin', loading);
  btn.classList.toggle('stm-tts-active', active);
  const title = active ? `停止朗读第 #${mesId} 楼` : `${VOICE_NAME}：朗读第 #${mesId} 楼`;
  if (btn.title !== title) btn.title = title;
  if (btn.getAttribute('aria-label') !== title) btn.setAttribute('aria-label', title);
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
let syncTimer: ReturnType<typeof setTimeout> | undefined;
let deadline = 0;
let fullSync = false;
const pending = new Set<number>();

function floorId(raw: unknown): number | undefined {
  const id = typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : raw;
  return typeof id === 'number' && Number.isSafeInteger(id) && id >= 0 ? id : undefined;
}

function updateAvailability(): void {
  const on = chatToolEnabled('tts') && getTtsConfig().showFloorBtn;
  if (on === displaying) return;
  displaying = on;
  if (on) { syncTtsFloorButtonsSoon(); return; }
  clearTimeout(syncTimer);
  syncTimer = undefined;
  fullSync = false;
  pending.clear();
  document.querySelectorAll('#chat .' + BTN_CLS).forEach(btn => btn.remove());
}

// Preserve a pending rebuild across a burst of individual message events.
// Invalid/missing IDs, history loads and renumbering still reconcile the list.
export function syncTtsFloorButtonsSoon(delay = 30, id?: number): void {
  if (!displaying) return;
  if (id === undefined) fullSync = true;
  else pending.add(id);
  const next = Date.now() + delay;
  if (syncTimer !== undefined && deadline <= next) return;
  clearTimeout(syncTimer);
  deadline = next;
  syncTimer = setTimeout(() => {
    syncTimer = undefined;
    const selector = fullSync || pending.size > 32 ? '#chat > .mes' :
      Array.from(pending, i => '#chat > .mes[mesid="' + i + '"]').join(',');
    fullSync = false;
    pending.clear();
    const cfg = getTtsConfig();
    if (selector) document.querySelectorAll(selector).forEach(el => ensureFloorButton(el, cfg));
  }, delay);
}

let installed = false;
export function installTtsChatIntegration(): void {
  if (installed) return;
  installed = true;

  getTtsConfig();
  shellActive.subscribe(updateAvailability);
  ttsTick.subscribe(updateAvailability);
  let playing: number | undefined;
  let loading = false;
  ttsPlaybackState.subscribe(state => {
    const next = state.status === 'idle' ? undefined : floorId(state.mesId);
    const busy = state.status === 'loading';
    if (next === playing && busy === loading) return;
    if (playing !== undefined && playing !== next) syncTtsFloorButtonsSoon(0, playing);
    if (next !== undefined) syncTtsFloorButtonsSoon(0, next);
    playing = next;
    loading = busy;
  });

  const c = ctx();
  const es = c.eventSource;
  const et = c.eventTypes ?? {};
  for (const k of ['CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_UPDATED']) {
    if (et[k]) es?.on(et[k], (id: unknown) => syncTtsFloorButtonsSoon(40, floorId(id)));
  }
  for (const k of ['MORE_MESSAGES_LOADED', 'MESSAGE_DELETED']) {
    if (et[k]) es?.on(et[k], () => syncTtsFloorButtonsSoon(40));
  }
  let chatRevision = 0;
  if (et.CHAT_CHANGED) {
    es?.on(et.CHAT_CHANGED, () => {
      chatRevision++;
      stopTtsPlayback();
      syncTtsFloorButtonsSoon(60);
    });
  }
  if (et.MESSAGE_SWIPED) {
    es?.on(et.MESSAGE_SWIPED, (mesId: unknown) => {
      const id = floorId(mesId);
      if (id === ttsPlaybackState.value.mesId) stopTtsPlayback();
      syncTtsFloorButtonsSoon(40, id);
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
      const revision = chatRevision;
      // 等酒馆把这一楼渲染完再读，避免读到流式未完成的半截正文
      setTimeout(() => {
        if (revision !== chatRevision || Date.now() - lastStoppedAt < 1200) return;
        const live = getTtsConfig();
        if (!live.enabled || !live.autoPlay || live.autoPlayPaused) return;
        const msg: Any = ctx().chat?.[id];
        if (!isAiStoryChatMessage(msg) && !(live.readUserMessages && isStoryChatMessage(msg))) return;
        void toggleSpeakChatFloor(id, { isAutoTrigger: true });
      }, 450);
    });
  }
}
