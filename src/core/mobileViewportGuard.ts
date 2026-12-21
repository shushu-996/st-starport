/**
 * 移动端软键盘收起防卡顿护栏：
 * 1. 维护静止态全屏视口高度 `--stn-full-vh`：软键盘弹出期间锁定背景层高度不变，
 *    输入失焦瞬间让全屏面板一步回到静止高度，避免 Android 软键盘下滑 ~250ms 期间逐帧触发
 *    前景面板与背面整个 `#sheld / #chat` 双重巨树同步重排（Layout Thrashing）。
 * 2. 提供「仅宽度变化才触发」的 `resize` 过滤器，屏蔽软键盘只改高度时连发的无谓强制样式重算。
 * 3. 提供软键盘收起稳定后的延后任务队列（带隐藏页兜底与 `pagehide` / 切后台立即落盘保护）。
 */

const NON_TEXT_INPUT_TYPES = new Set([
  'button',
  'submit',
  'reset',
  'checkbox',
  'radio',
  'range',
  'color',
  'file',
  'image',
  'hidden',
]);

/** 判断目标节点是否属于会唤起移动端软键盘的文本输入控件（排除按钮、滑块、勾选框等）。 */
export function isTextEntryTarget(target: unknown): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as {
    tagName?: unknown;
    type?: unknown;
    disabled?: unknown;
    readOnly?: unknown;
    isContentEditable?: unknown;
    getAttribute?: (name: string) => string | null;
  };
  if (el.disabled === true || el.readOnly === true) return false;
  const tag = typeof el.tagName === 'string' ? el.tagName.toUpperCase() : '';
  if (tag === 'TEXTAREA') return true;
  if (tag === 'INPUT') {
    const inputType = typeof el.type === 'string' && el.type ? el.type.toLowerCase() : 'text';
    return !NON_TEXT_INPUT_TYPES.has(inputType);
  }
  if (el.isContentEditable === true) return true;
  if (typeof el.getAttribute === 'function') {
    const ce = el.getAttribute('contenteditable');
    if (ce === '' || ce === 'true' || ce === 'plaintext-only') return true;
  }
  return false;
}

/** Publish observed layout width only when it actually changes. */
export function createViewportWidthChanges(initial: number) {
  let lastWidth = initial;
  const listeners = new Set<(width: number) => void>();
  return {
    subscribe(listener: (width: number) => void): () => void {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    update(width: number): void {
      if (!(width > 0) || width === lastWidth) return;
      lastWidth = width;
      for (const listener of listeners) listener(width);
    },
  };
}

export interface ViewportGuardAdapter {
  getViewportSize: () => { width: number; height: number };
  setFullVhPx: (px: number) => void;
  setKeyboardEditingClass: (editing: boolean) => void;
  now?: () => number;
  requestFrame?: (cb: () => void) => number;
  cancelFrame?: (id: number) => void;
}

export interface ViewportFreezeController {
  onFocusIn: (target: unknown) => void;
  onFocusOut: (nextFocusedTarget: unknown) => void;
  onViewportResize: () => void;
  onVisualViewportResize: () => void;
  scheduleAfterSettle: (task: () => void) => void;
  flushPendingNow: () => void;
  getFullHeight: () => number;
  isEditing: () => boolean;
}

const SETTLE_QUIET_MS = 130;
const KEYBOARD_CLOSE_WINDOW_MS = 260;
const MAX_DEFER_MS = 360;

export function createViewportFreezeController(adapter: ViewportGuardAdapter): ViewportFreezeController {
  const now = adapter.now ?? (() => Date.now());
  const reqFrame = adapter.requestFrame ?? ((cb) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(cb) : Number(setTimeout(cb, 16))));
  const canFrame = adapter.cancelFrame ?? ((id) => {
    if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id);
    else clearTimeout(id);
  });

  const init = adapter.getViewportSize();
  let lastWidth = init.width;
  let fullHeight = init.height;
  if (fullHeight > 0) adapter.setFullVhPx(Math.round(fullHeight));

  let editing = false;
  let heightAnimating = false;
  let closingUntil = 0;

  let settleTimer: ReturnType<typeof setTimeout> | undefined;
  let maxDeadlineTimer: ReturnType<typeof setTimeout> | undefined;
  let fastFrameId = 0;
  let fastTimer: ReturnType<typeof setTimeout> | undefined;
  let fastFallbackTimer: ReturnType<typeof setTimeout> | undefined;

  const pendingTasks = new Set<() => void>();

  function clearFastTimers(): void {
    if (fastFrameId) {
      canFrame(fastFrameId);
      fastFrameId = 0;
    }
    if (fastTimer !== undefined) {
      clearTimeout(fastTimer);
      fastTimer = undefined;
    }
    if (fastFallbackTimer !== undefined) {
      clearTimeout(fastFallbackTimer);
      fastFallbackTimer = undefined;
    }
  }

  function clearSettleTimers(): void {
    if (settleTimer !== undefined) {
      clearTimeout(settleTimer);
      settleTimer = undefined;
    }
    if (maxDeadlineTimer !== undefined) {
      clearTimeout(maxDeadlineTimer);
      maxDeadlineTimer = undefined;
    }
  }

  function flushPendingNow(): void {
    clearFastTimers();
    clearSettleTimers();
    heightAnimating = false;
    closingUntil = 0;
    if (pendingTasks.size === 0) return;
    const tasks = [...pendingTasks];
    pendingTasks.clear();
    for (const fn of tasks) {
      try {
        fn();
      } catch (err) {
        console.warn('[StarPort] post-keyboard settle task failed', err);
      }
    }
  }

  function syncSettledHeight(): void {
    heightAnimating = false;
    closingUntil = 0;
    if (!editing) {
      const { width, height } = adapter.getViewportSize();
      if (width > 0) lastWidth = width;
      if (height > 0 && Math.abs(height - fullHeight) >= 1) {
        fullHeight = height;
        adapter.setFullVhPx(Math.round(fullHeight));
      }
    }
    flushPendingNow();
  }

  function armSettleWait(quietMs = SETTLE_QUIET_MS): void {
    clearFastTimers();
    if (settleTimer !== undefined) clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      settleTimer = undefined;
      syncSettledHeight();
    }, quietMs);
    if (maxDeadlineTimer === undefined && pendingTasks.size > 0) {
      maxDeadlineTimer = setTimeout(() => {
        maxDeadlineTimer = undefined;
        syncSettledHeight();
      }, MAX_DEFER_MS);
    }
  }

  function armFastFlush(): void {
    if (fastFrameId || fastTimer !== undefined || fastFallbackTimer !== undefined) return;
    fastFrameId = reqFrame(() => {
      fastFrameId = 0;
      fastTimer = setTimeout(flushPendingNow, 0);
    });
    // 隐藏标签页下 rAF 可能暂停，保底 120ms 执行
    fastFallbackTimer = setTimeout(flushPendingNow, 120);
  }

  return {
    onFocusIn(target: unknown): void {
      if (!isTextEntryTarget(target)) return;
      closingUntil = 0;
      if (!editing) {
        editing = true;
        adapter.setKeyboardEditingClass(true);
      }
    },

    onFocusOut(nextFocusedTarget: unknown): void {
      if (isTextEntryTarget(nextFocusedTarget)) {
        if (!editing) {
          editing = true;
          adapter.setKeyboardEditingClass(true);
        }
        return;
      }
      if (!editing) return;
      editing = false;
      adapter.setKeyboardEditingClass(false);
      closingUntil = now() + KEYBOARD_CLOSE_WINDOW_MS;
      armSettleWait(SETTLE_QUIET_MS);
    },

    onViewportResize(): void {
      const { width, height } = adapter.getViewportSize();
      if (width <= 0 || height <= 0) return;
      if (width !== lastWidth) {
        lastWidth = width;
        if (!editing || height > fullHeight) {
          fullHeight = height;
          adapter.setFullVhPx(Math.round(fullHeight));
        }
        return;
      }
      // 同一宽度下仅高度变化（软键盘弹起/收起或移动端地址栏伸缩）
      if (editing) {
        if (height > fullHeight) {
          fullHeight = height;
          adapter.setFullVhPx(Math.round(fullHeight));
        }
        return;
      }
      heightAnimating = true;
      armSettleWait(SETTLE_QUIET_MS);
    },

    onVisualViewportResize(): void {
      // The soft keyboard may resize only the visual viewport. Its event is
      // enough to extend settling; querying geometry here can force layout.
      if (editing || (!heightAnimating && now() >= closingUntil && !pendingTasks.size)) return;
      heightAnimating = true;
      armSettleWait(SETTLE_QUIET_MS);
    },

    scheduleAfterSettle(task: () => void): void {
      pendingTasks.add(task);
      const inClosingWindow = heightAnimating || now() < closingUntil;
      if (inClosingWindow) {
        armSettleWait(SETTLE_QUIET_MS);
      } else {
        armFastFlush();
      }
    },

    flushPendingNow,
    getFullHeight: () => fullHeight,
    isEditing: () => editing,
  };
}

let activeController: ViewportFreezeController | null = null;
let publishHeight = true;

// A root custom property invalidates inherited styles across the whole host.
// Keep measuring for deferred saves but publish only while StarPort is visible.
export function setViewportSurfaceActive(active: boolean) {
  if (active === publishHeight) return;
  publishHeight = active;
  const root = document.documentElement;
  const height = activeController?.getFullHeight();
  if (!active) root.style.removeProperty('--stn-full-vh');
  else if (height) root.style.setProperty('--stn-full-vh', Math.round(height) + 'px');
}
let widthChanges: ReturnType<typeof createViewportWidthChanges> | undefined;

function readBrowserViewportSize(): { width: number; height: number } {
  const width = Math.round(window.innerWidth || document.documentElement.clientWidth || 0);
  const height = Math.round(window.innerHeight || document.documentElement.clientHeight || 0);
  return { width, height };
}

/** 安装全局移动端视口高度冻结与软键盘收起调度器（幂等，只装一次）。 */
export function installMobileViewportGuard(): ViewportFreezeController {
  if (activeController) return activeController;
  const root = document.documentElement;
  let viewportSize = readBrowserViewportSize();
  const widths = widthChanges = createViewportWidthChanges(viewportSize.width);
  const canObserveViewport = typeof ResizeObserver === 'function';
  // Mark only the StarPort surfaces that contain the focused editor. A class
  // on <html> makes even a native or third-party input invalidate page styles.
  const keyboardSurfaces = '.stn-sheet, .stn-panel, .stn-dock';
  let editingSurfaces = new Set<Element>();
  const updateEditingSurfaces = (target: unknown) => {
    const next = new Set<Element>();
    if (target instanceof Element && isTextEntryTarget(target)) {
      // Top-of-panel and picker search bars stay visible at the top; let the keyboard cover
      // the lower half without shrinking the sheet or exposing the backdrop.
      const topSearchInput = target.matches('.st-ps-find-in, .st-ps-search-in, .st-ps-search, .st-ps-picker-search, .stm-folder-search, .stm-lib-search, .st-pw-sidebar-search');
      for (let el = target.closest(keyboardSurfaces); el; el = el.parentElement?.closest(keyboardSurfaces) ?? null) {
        // The role table puts search at the top; the keyboard may cover its
        // lower half without resizing the table or exposing the backdrop.
        if (!el.classList.contains('stn-ct-stable') && !topSearchInput) next.add(el);
      }
    }
    for (const el of editingSurfaces) if (!next.has(el)) el.classList.remove('stn-kb-editing');
    for (const el of next) if (!editingSurfaces.has(el)) el.classList.add('stn-kb-editing');
    editingSurfaces = next;
  };
  const ctrl = createViewportFreezeController({
    getViewportSize: () => viewportSize,
    setFullVhPx: (px) => {
      if (!publishHeight) return;
      const val = `${px}px`;
      if (root.style.getPropertyValue('--stn-full-vh') !== val) {
        root.style.setProperty('--stn-full-vh', val);
      }
    },
    setKeyboardEditingClass: () => {}, // Global timing is independent of local panel styling.
  });
  activeController = ctrl;

  if (isTextEntryTarget(document.activeElement)) {
    ctrl.onFocusIn(document.activeElement);
    updateEditingSurfaces(document.activeElement);
  }

  document.addEventListener('focusin', (e) => {
    ctrl.onFocusIn(e.target);
    updateEditingSurfaces(e.target);
  }, true);
  document.addEventListener('focusout', (e) => {
    const related = (e as FocusEvent).relatedTarget;
    if (related) {
      ctrl.onFocusOut(related);
      updateEditingSurfaces(related);
      return;
    }
    // 部分 Android WebView 在切换输入框或点空白时 relatedTarget 为 null，微任务后再核对 activeElement
    queueMicrotask(() => {
      const active = document.activeElement;
      ctrl.onFocusOut(active && active !== document.body ? active : null);
      updateEditingSurfaces(active);
    });
  }, true);

  const syncViewportSize = (width: number, height: number) => {
    width = Math.round(width);
    height = Math.round(height);
    if (!(width > 0 && height > 0) || (width === viewportSize.width && height === viewportSize.height)) return;
    viewportSize = { width, height };
    ctrl.onViewportResize();
    widths.update(width);
  };

  if (canObserveViewport) {
    // Use dimensions already delivered by the browser after layout instead of
    // reading window.innerHeight in the synchronous resize event chain.
    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;'
      + 'box-sizing:content-box;padding:0;border:0;contain:strict;visibility:hidden;pointer-events:none;';
    const observer = new ResizeObserver(([entry]) => {
      if (entry) syncViewportSize(entry.contentRect.width, entry.contentRect.height);
    });
    (document.body ?? root).append(probe);
    observer.observe(probe);
  } else {
    let pending = false;
    window.addEventListener('resize', () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        const { width, height } = readBrowserViewportSize();
        syncViewportSize(width, height);
      });
    }, { passive: true });
  }
  window.visualViewport?.addEventListener('resize', () => ctrl.onVisualViewportResize(), { passive: true });

  window.addEventListener('pagehide', () => ctrl.flushPendingNow());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') ctrl.flushPendingNow();
  });

  return ctrl;
}

/** Reuse the guard's post-layout measurement instead of reading width inside resize events. */
export function observeViewportWidth(listener: (width: number) => void): () => void {
  installMobileViewportGuard();
  return widthChanges!.subscribe(listener);
}

/** 将非紧急副作用（如 `#bg1` 遮罩重绘、酒馆 `saveSettingsDebounced` 序列化）排到软键盘收起动画稳定之后执行。 */
export function scheduleAfterKeyboardSettle(task: () => void): void {
  if (activeController) {
    activeController.scheduleAfterSettle(task);
    return;
  }
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    installMobileViewportGuard().scheduleAfterSettle(task);
    return;
  }
  task();
}
