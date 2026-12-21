import { nativePerfOn, perfAllowed } from './perfMode';
import { installRenderLimits } from './renderLimits';
/**
 * 星港 · 百楼防卡防烫加速引擎与第 0 楼美化样式驻留守护：
 * 1. 普通酒馆按需限制初次显示的楼层数、手机流式刷新频率，保留原生历史入口和设置；
 * 2. 第 0 楼 <style> 驻留守护：当长对话把第 0 楼开场白折叠卸载出 DOM 时，自动提取其中的全局 <style> 驻留 <head>，确保角色卡自带美化永不崩坏；
 * 3. 离屏楼层休眠：最新 8 楼保持全活跃，上方历史楼层启用 content-visibility:auto 渲染隔离与图片异步解码。
 */
import { installChatResume } from './chatResume';
import { applyOptions, installControls, syncCooling } from './perfControls';
import './perf.css';
import { hostWindow, virtualChat } from './hostPerf';
import { installChatReading, readingChat, readingRevision } from './chatReading';
import { batch, computed, effect, signal } from '@preact/signals';
import { extractSafeStyleCss, partitionChatFloors } from '../core/readingTools';
import { shellActive } from '../ui/views';
import { ctx, peekSettings, saveSettings, settings, stModule } from '../st/st';

export interface PerfEngineConfig {
  enabled: boolean;
  floorWindow: boolean;
}

const FLOOR0_STYLE_ID = 'stm-floor0-style-anchor';
const HIBERNATE_STYLE_ID = 'stm-offscreen-hibernate-style';
export const perfEngineOn = signal<boolean>(true);
export const perfFloorWindowOn = signal<boolean>(true);

export const perfLoadLimitOn = signal(true);
export const perfStreamLimitOn = signal(true);
export const perfFirstStyleOn = signal(true);
const running = computed(() => perfAllowed.value && perfEngineOn.value);

function readPerfPreferences() {
  const s = peekSettings();
  batch(() => {
    nativePerfOn.value = s.perfNativeEnabled !== false;
    perfEngineOn.value = s.perfEngineEnabled !== false;
    perfFloorWindowOn.value = s.perfFloorWindowEnabled !== false;
    // Up to 3.7.5 the old window option controlled the initial limit.
    perfLoadLimitOn.value = s.perfLoadLimitEnabled ?? (s.perfFloorWindowEnabled !== false);
    perfStreamLimitOn.value = s.perfStreamLimitEnabled !== false;
    perfFirstStyleOn.value = s.perfFirstStyleEnabled !== false;
  });
}

let policyInstalled = false;
export function installPerfPolicy(): void {
  if (policyInstalled) return;
  const c = ctx();
  readPerfPreferences();
  const revision = signal(0);
  for (const event of [c.eventTypes?.APP_READY, c.eventTypes?.SETTINGS_LOADED_AFTER]) {
    if (event) c.eventSource?.on(event, () => batch(() => {
      readPerfPreferences();
      revision.value++;
    }));
  }
  effect(() => {
    void revision.value;
    if (!running.value || hostWindow()) return;
    const pu = ctx().powerUserSettings;
    if (!pu || typeof pu !== 'object') return;
    return installRenderLimits(pu, { load: perfLoadLimitOn.value, stream: perfStreamLimitOn.value }, isMobileScreen, hostWindow);
  });
  policyInstalled = true;
}

export function setPerfLoadLimitEnabled(on: boolean) {
  settings().perfLoadLimitEnabled = on;
  perfLoadLimitOn.value = on;
  saveSettings();
}

export function setPerfStreamLimitEnabled(on: boolean) {
  settings().perfStreamLimitEnabled = on;
  perfStreamLimitOn.value = on;
  saveSettings();
}

export function setPerfFirstStyleEnabled(on: boolean) {
  settings().perfFirstStyleEnabled = on;
  perfFirstStyleOn.value = on;
  if (!on) { removeFloorZeroAnchor(); cachedFloorZeroCss = ''; }
  else schedulePerfSync();
  saveSettings();
}

let cachedChatKey = '';
let cachedFloorZeroCss = '';
let installed = false;
let syncTimer: number | null = null;

function isMobileScreen(): boolean {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(max-width: 1000px), (pointer: coarse)').matches
    : (window.innerWidth || 1280) <= 1000;
}

function currentChatIdentity(): string {
  try {
    const c = ctx();
    const chatId = c.getCurrentChatId?.() || c.chatId || '';
    const entity = c.groupId ? 'group:' + c.groupId : 'character:' + (c.characterId ?? '');
    return `${entity}::${chatId}`;
  } catch {
    return '';
  }
}

function ensureHibernateCss(): void {
  let el = document.getElementById(HIBERNATE_STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = HIBERNATE_STYLE_ID;
    document.head.appendChild(el);
  }
  el.textContent = `
#chat > .mes.stm-mes-hibernate:not(.last_mes):not(.selected):not(:focus-within):not(:has(.extraMesButtons.visible)) {
  content-visibility: auto;
  contain-intrinsic-size: auto var(--stm-floor-h, var(--stm-default-floor-h, 260px));
}
@keyframes stm-catalog-flash {
  0% { box-shadow: 0 0 0 3px color-mix(in srgb, var(--stnd-accent, #5b8def) 72%, transparent); }
  100% { box-shadow: 0 0 0 0 transparent; }
}
#chat > .mes.stm-catalog-target {
  animation: stm-catalog-flash 1.6s ease-out;
}
`;
}

function removeFloorZeroAnchor(): void {
  document.getElementById(FLOOR0_STYLE_ID)?.remove();
}

function syncFloorZeroStyleGuard(mesNodes: HTMLElement[]): void {
  if (!perfFirstStyleOn.peek()) {
    removeFloorZeroAnchor();
    return;
  }

  const chatKey = currentChatIdentity();
  if (chatKey !== cachedChatKey) {
    cachedChatKey = chatKey;
    cachedFloorZeroCss = '';
  }

  if (!mesNodes.length) {
    removeFloorZeroAnchor();
    return;
  }

  const mesZero = mesNodes.find((n) => n.getAttribute('mesid') === '0') ?? null;
  if (mesZero) {
    const styleTags = Array.from(mesZero.querySelectorAll('style'));
    if (styleTags.length > 0) {
      const joined = styleTags
        .map((s) => String(s.textContent || '').replace(/<\/style/gi, '').trim())
        .filter(Boolean)
        .join('\n\n');
      if (joined) cachedFloorZeroCss = joined;
    }
    removeFloorZeroAnchor();
    return;
  }

  let cssToPin = cachedFloorZeroCss;
  if (!cssToPin) {
    try {
      const rawZero = ctx()?.chat?.[0]?.mes;
      if (typeof rawZero === 'string' && rawZero) {
        cssToPin = extractSafeStyleCss(rawZero);
        if (cssToPin) cachedFloorZeroCss = cssToPin;
      }
    } catch { /* ignore */ }
  }

  if (!cssToPin) {
    removeFloorZeroAnchor();
    return;
  }

  let anchor = document.getElementById(FLOOR0_STYLE_ID) as HTMLStyleElement | null;
  if (!anchor) {
    anchor = document.createElement('style');
    anchor.id = FLOOR0_STYLE_ID;
    document.head.appendChild(anchor);
  }
  if (anchor.textContent !== cssToPin) {
    anchor.textContent = cssToPin;
  }
}

const asyncImages = new WeakSet<HTMLImageElement>();
function releaseFloor(m: HTMLElement) {
  m.classList.remove('stm-mes-hibernate');
  m.style.removeProperty('--stm-floor-h');
  for (const img of m.querySelectorAll<HTMLImageElement>('img[decoding]')) {
    if (asyncImages.delete(img) && img.decoding === 'async') img.removeAttribute('decoding');
  }
}

function syncOffscreenHibernation(mesNodes: HTMLElement[]): void {
  const sleeping = 'stm-mes-hibernate';
  const { hibernate, awake } = perfEngineOn.value && perfFloorWindowOn.value
    ? partitionChatFloors(mesNodes, 8, isMobileScreen() ? 9 : 12)
    : { hibernate: [], awake: mesNodes };
  // Read the entire batch before changing any class or style. A write between
  // offsetHeight reads can force one layout per floor when loading history.
  const entering = hibernate.filter(m => !m.classList.contains(sleeping));
  const heights = entering.map(m => m.offsetHeight);
  for (const m of awake) {
    if (m.classList.contains(sleeping)) releaseFloor(m);
  }
  if (!perfEngineOn.value) return;
  for (const [i, m] of entering.entries()) {
    const h = heights[i];
    if (h >= 44) m.style.setProperty('--stm-floor-h', `${h}px`);
    m.classList.add(sleeping);
    for (const img of Array.from(m.querySelectorAll<HTMLImageElement>('img:not([decoding])'))) {
      asyncImages.add(img);
      img.decoding = 'async';
    }
  }
}

let deferredSync = false;
function runPerfSync(): void {
  if (!running.peek()) return;
  const chat = document.getElementById('chat');
  if (!chat) return;
  const floors = Array.from(chat.querySelectorAll<HTMLElement>(':scope > .mes'));
  syncFloorZeroStyleGuard(floors);
  syncCooling(floors);
  // A hidden viewport can report zero or temporary heights. Sample when visible.
  deferredSync = document.hidden;
  if (!deferredSync && !virtualChat()) syncOffscreenHibernation(floors);
}

function schedulePerfSync(): void {
  if (!running.peek() || syncTimer) return;
  syncTimer = window.setTimeout(() => {
    syncTimer = null;
    if (readingChat()) { schedulePerfSync(); return; }
    runPerfSync();
  }, 160);
}

export function setPerfEngineEnabled(on: boolean): void {
  perfEngineOn.value = on;
  const s = settings();
  s.perfEngineEnabled = on;
  saveSettings();
}

export function setPerfFloorWindowEnabled(on: boolean): void {
  perfFloorWindowOn.value = on;
  const s = settings();
  s.perfLoadLimitEnabled ??= perfLoadLimitOn.peek();
  s.perfFloorWindowEnabled = on;
  saveSettings();
  runPerfSync();
}

/**
 * 当大头立绘/全画幅模式切换或异步从 IndexedDB 恢复后，旧的离屏固有高度（--stm-floor-h = 180~260px）
 * 会与真实画幅高度（520~820px）产生数百像素落差，导致上下滑动穿越视口时猛烈跳位。
 * 调用此函数可在保持底部阅读锚点不跳的前提下作废旧高度缓存，并在下一帧按新几何重新采样。
 */
export function invalidatePerfFloorHeights(defaultFloorHeight = 260): void {
  if (!shellActive.peek() || !running.peek() || !perfFloorWindowOn.peek() || virtualChat()) return;
  const chat = document.getElementById('chat');
  if (!chat) return;
  const clamped = Math.max(160, Math.min(1200, Math.round(defaultFloorHeight || 260)));
  const revision = readingRevision();
  const chatKey = currentChatIdentity();
  const distFromBottom = chat.scrollHeight - chat.scrollTop - chat.clientHeight;
  const stickBottom = distFromBottom <= 120 && !readingChat();
  chat.style.setProperty('--stm-default-floor-h', `${clamped}px`);
  for (const m of Array.from(chat.querySelectorAll<HTMLElement>(':scope > .mes'))) {
    releaseFloor(m);
  }
  if (typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => {
      if (!shellActive.peek() || !running.peek() || !chat.isConnected || chatKey !== currentChatIdentity()) return;
      if (readingChat()) { schedulePerfSync(); return; }
      if (stickBottom && revision === readingRevision()) {
        chat.scrollTop = Math.max(0, chat.scrollHeight - chat.clientHeight - distFromBottom);
      }
      runPerfSync();
    });
  } else {
    schedulePerfSync();
  }
}

/**
 * 供「楼层剧情目录」跳楼调用：若目标楼层在折叠区外，自动分步展开历史楼层再平滑定位高亮。
 */
export async function jumpToChatFloor(targetMesId: number): Promise<boolean> {
  const chat = document.getElementById('chat');
  if (!chat) return false;

  let guard = 0;
  while (guard < 25) {
    guard++;
    const found = chat.querySelector<HTMLElement>(`:scope > .mes[mesid="${targetMesId}"]`);
    if (found) {
      if (found.classList.contains('stm-mes-hibernate')) releaseFloor(found);
      found.scrollIntoView({ behavior: 'smooth', block: 'center' });
      found.classList.remove('stm-catalog-target');
      void found.offsetWidth;
      found.classList.add('stm-catalog-target');
      return true;
    }
    const firstMes = chat.querySelector<HTMLElement>(':scope > .mes');
    const firstId = firstMes ? Number(firstMes.getAttribute('mesid')) : 0;
    if (!Number.isFinite(firstId) || firstId <= 0 || targetMesId > firstId) break;

    const showMoreBtn = chat.querySelector<HTMLElement>(':scope > #show_more_messages');
    const coreMod = await stModule('/script.js');
    if (typeof coreMod?.showMoreMessages === 'function') {
      await coreMod.showMoreMessages();
    } else if (showMoreBtn) {
      showMoreBtn.click();
      await new Promise((r) => setTimeout(r, 80));
    } else {
      break;
    }
  }
  return false;
}

export function installPerfEngine(): void {
  if (installed) return;
  const chat = document.getElementById('chat');
  if (!chat) {
    setTimeout(installPerfEngine, 900);
    return;
  }
  installed = true;

  installPerfPolicy();
  installChatReading(chat);
  const cancelResume = virtualChat() ? undefined : installChatResume(chat, currentChatIdentity, () => running.peek() && isMobileScreen());
  ensureHibernateCss();
  installControls(false, currentChatIdentity, schedulePerfSync);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && deferredSync) schedulePerfSync();
  });

  const observer = new MutationObserver((records) => {
    const relevant = (node: Node) => node instanceof Element && node.matches('.mes, #show_more_messages');
    if (records.some(r => Array.from(r.addedNodes).some(relevant) || Array.from(r.removedNodes).some(relevant))) {
      schedulePerfSync();
    }
  });
  // If both layouts are optimized, switching back to native leaves the
  // engine running. Discard portrait measurements without scrolling the host.
  let wasShell = shellActive.peek();
  shellActive.subscribe(on => {
    if (wasShell && !on && running.peek() && !virtualChat()) {
      chat.style.removeProperty('--stm-default-floor-h');
      for (const m of chat.querySelectorAll<HTMLElement>(':scope > .mes.stm-mes-hibernate')) releaseFloor(m);
      schedulePerfSync();
    }
    wasShell = on;
  });
  let wasActive = false;
  running.subscribe(on => {
    if (on) {
      wasActive = true;
      applyOptions(perfEngineOn.peek());
      observer.observe(chat, { childList: true });
      schedulePerfSync();
    } else if (wasActive) {
      observer.disconnect();
      cancelResume?.();
      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = null;
      applyOptions(false);
      syncCooling([]);
      deferredSync = false;
      removeFloorZeroAnchor();
      cachedFloorZeroCss = '';
      chat.style.removeProperty('--stm-default-floor-h');
      for (const m of chat.querySelectorAll<HTMLElement>(':scope > .mes.stm-mes-hibernate')) releaseFloor(m);
    }
  });
}
