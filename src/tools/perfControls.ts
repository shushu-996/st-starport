import { signal } from '@preact/signals';
import { hostSave as managed, virtualChat } from './hostPerf';
import { ctx, saveSettings, settings, toast, type Any } from '../st/st';
import { configureGuard, type GuardLevel } from './domGuard';

export interface PerfOptions {
  cool: boolean; gpu: boolean; drawers: boolean; frames: boolean; cards: boolean;
  keep: number; wake: boolean; save: boolean; guard: GuardLevel;
}
export const options = signal<PerfOptions>({
  cool: false, gpu: false, drawers: false, frames: false, cards: false,
  keep: 1, wake: false, save: false, guard: 0,
});
let enabled = false;
let clearPendingSave: (() => void) | undefined;
let refreshCards: (() => void) | undefined;
let generating = false;
let wake: WakeLockSentinel | undefined;
let requesting = false;
export const wakeStatus = signal('');
const needWake = () => enabled && options.value.wake && generating && !document.hidden;
async function updateWake() {
  if (!needWake()) {
    const lock = wake;
    wake = undefined;
    wakeStatus.value = '';
    if (lock) await lock.release();
    return;
  }
  if (requesting || wake || !navigator.wakeLock) return;
  requesting = true;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (!needWake()) return await lock.release();
    wake = lock;
    wakeStatus.value = '屏幕保持点亮';
    lock.addEventListener('release', () => {
      if (wake === lock) {
        wake = undefined;
        wakeStatus.value = '系统已解除常亮';
      }
    });
  } catch (err) {
    wakeStatus.value = String(err);
    toast('warning', '无法保持屏幕常亮 · ' + err);
  } finally { requesting = false; }
}

let observer: IntersectionObserver | undefined;
const watched = new Set<HTMLElement>();
const folded = new Map<HTMLElement, HTMLButtonElement>();
const expanded = new WeakSet<HTMLElement>();
function unfold(el: HTMLElement) {
  el.classList.remove('stm-perf-fold');
  folded.get(el)!.remove();
  folded.delete(el);
}
export function syncCooling(floors: HTMLElement[]) {
  const o = options.value;
  if (!watched.size && !folded.size && !(enabled && (o.cool || o.frames || o.cards))) return;
  const live = new Set(floors);
  for (const f of watched) if (!enabled || !o.cool || !live.has(f)) {
    observer!.unobserve(f);
    watched.delete(f);
    f.classList.remove('stm-perf-cold');
  }
  if (enabled && o.cool && typeof IntersectionObserver !== 'undefined') {
    observer ??= new IntersectionObserver(entries => {
      for (const e of entries) if (watched.has(e.target as HTMLElement))
        e.target.classList.toggle('stm-perf-cold', !e.isIntersecting);
    }, { rootMargin: '120px' });
    for (const f of floors) if (!watched.has(f)) {
      watched.add(f);
      observer.observe(f);
    }
  }
  if (!folded.size && (!enabled || !(o.frames || o.cards))) return;
  const targets = new Set<HTMLElement>();
  if (enabled && !virtualChat() && (o.frames || o.cards)) {
    const replies = floors.filter(f => f.matches('[is_user="false"]:not([is_system="true"])'));
    for (const f of replies.slice(0, -o.keep)) {
      if (f.matches('.last_mes,.selected,:focus-within') || f.querySelector('.edit_textarea')) continue;
      for (const el of f.querySelectorAll<HTMLElement>('.mes_text iframe, .mes_text > details, .mes_text > table, .mes_text > div:has(style)')) {
        const frame = el.matches('iframe');
        if (expanded.has(el) || (frame ? !o.frames : !o.cards) || (frame && el.parentElement?.closest('.stm-perf-fold'))) continue;
        targets.add(el);
      }
    }
  }
  for (const [el, btn] of folded) if (!targets.has(el) || !btn.isConnected) unfold(el);
  for (const el of targets) {
    if (folded.has(el) || el.parentElement?.closest('.stm-perf-fold')) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'stn-btn stm-perf-reveal';
    button.textContent = el.matches('iframe') ? '展开嵌入页面' : '展开历史卡片';
    button.onclick = () => { expanded.add(el); unfold(el); };
    el.before(button);
    el.classList.add('stm-perf-fold');
    folded.set(el, button);
  }
}

export const paused = new Set<Animation | SVGSVGElement>();
export function resumeAnimations() {
  for (const anim of paused) {
    if ('unpauseAnimations' in anim) anim.unpauseAnimations();
    else if (anim.playState === 'paused') anim.play();
  }
  paused.clear();
}
export function applyOptions(on: boolean) {
  enabled = on;
  refreshCards?.();
  const o = options.value;
  document.documentElement.classList.toggle('stm-perf-gpu', on && o.gpu);
  document.documentElement.classList.toggle('stm-perf-drawers', on && o.drawers);
  configureGuard(on ? o.guard : 0, () => generating);
  if (!on) {
    resumeAnimations();
    clearPendingSave?.();
  }
  void updateWake();
}
export function changeOptions(patch: Partial<PerfOptions>) {
  options.value = { ...options.value, ...patch };
  settings().performanceTools = options.value;
  saveSettings();
  applyOptions(enabled);
  syncCooling(Array.from(document.querySelectorAll<HTMLElement>('#chat > .mes')));
}

export function installControls(on: boolean, identity: () => string, sync: () => void) {
  options.value = { ...options.value, ...settings().performanceTools };
  applyOptions(on);
  const { eventTypes, eventSource } = ctx();
  const listen = (name: string, fn: (...args: Any[]) => void) => {
    if (eventTypes?.[name]) eventSource.on(eventTypes[name], fn);
  };
  // Renderers can mount embedded content after the host's message event.
  const additions = new MutationObserver(records => {
    if (records.some(r => Array.from(r.addedNodes).some(n => n instanceof Element &&
      (n.matches('iframe,table,details,style') || n.querySelector('iframe,table,details,style'))))) sync();
  });
  function watchCards() {
    additions.disconnect();
    if (enabled && !virtualChat() && (options.value.frames || options.value.cards))
      additions.observe(document.getElementById('chat')!, { subtree: true, childList: true });
  }
  refreshCards = watchCards;
  watchCards();
  let dirty: { key: string } | undefined;
  clearPendingSave = () => { dirty = undefined; };
  let saving = false;
  for (const name of ['MESSAGE_EDITED','MESSAGE_SWIPED','MESSAGE_DELETED','MESSAGE_SENT','MESSAGE_RECEIVED','MESSAGE_UPDATED']) {
    listen(name, () => {
      if (enabled && options.value.save && !managed()) dirty = { key: identity() };
      sync();
    });
  }
  for (const name of ['USER_MESSAGE_RENDERED','CHARACTER_MESSAGE_RENDERED','MORE_MESSAGES_LOADED']) listen(name, sync);
  listen('CHAT_CHANGED', () => {
    dirty = undefined;
    generating = false;
    void updateWake();
    resumeAnimations();
    sync();
  });
  listen('GENERATION_STARTED', (type, opts, dry) => {
    if (dry || type === 'quiet') return;
    generating = true;
    void updateWake();
  });
  for (const name of ['GENERATION_ENDED','GENERATION_STOPPED']) listen(name, () => {
    generating = false;
    void updateWake();
    sync();
  });
  async function flush() {
    const pending = dirty;
    if (!pending || saving || !enabled || !options.value.save || managed() || generating ||
        !ctx().getCurrentChatId?.() || pending.key !== identity()) return;
    saving = true;
    try {
      if (await ctx().saveChat() === false) throw Error('宿主未确认保存');
      if (pending === dirty) dirty = undefined;
    } catch (err) {
      toast('error', '后台保存失败 · ' + err);
    } finally { saving = false; }
  }
  document.addEventListener('visibilitychange', () => {
    void updateWake();
    if (document.hidden) void flush();
  });
  window.addEventListener('pagehide', flush);
}
