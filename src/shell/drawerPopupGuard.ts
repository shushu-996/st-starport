/**
 * 三栏外壳与原生酒馆嵌套弹窗（角色高级定义 #character_popup、预设条目编辑器 #completion_prompt_manager_popup）的
 * 层级与点击防护逻辑。
 *
 * 解决两类常见宿主/第三方主题冲突：
 * 1. 第三方主题的 Custom CSS 或行内样式把 #character_popup 的 z-index 压回 4001/9999，
 *    在三栏模式下被 #top-settings-holder (2147481001) 和暗色遮罩 (2147481000) 盖住；
 * 2. 酒馆原版在 <html> 上监听 touchstart/mousedown 自动收起未钉住抽屉，其白名单只含 .text_pole
 *    而不含 #character_popup；点高级定义非输入框区域会触发收起 #right-nav-panel，进而导致
 *    closeNestedOf 误把高级定义一起关掉（尤其在未开三栏模式，或主题在 pointerdown/click 阶段收抽屉时）。
 */

export const NESTED_POPUP_Z_INDEX = 2147483645;

export const NESTED_POPUP_SELECTORS = [
  '#character_popup',
  '#completion_prompt_manager_popup',
] as const;

const RECENT_NESTED_PRESS_MS = 600;
const TEMP_PIN_FALLBACK_MS = 450;

/** 从事件 target 解析出最近的 Element（兼容部分 WebView 将 Text 节点作为 event.target 的情况）。 */
export function resolveEventElement(target: EventTarget | null): Element | null {
  if (!target) return null;
  if (typeof Element !== 'undefined' && target instanceof Element) return target;
  const parent = (target as { parentElement?: Element | null }).parentElement;
  return parent ?? null;
}

function isPopupVisible(el: HTMLElement): boolean {
  if (el.hidden) return false;
  const cs = typeof getComputedStyle === 'function' ? getComputedStyle(el) : null;
  if (cs && cs.display === 'none') return false;
  return true;
}

function restoreLiftedElement(el: HTMLElement): void {
  if (el.dataset?.stnPopupLifted === '1') {
    el.style.removeProperty('z-index');
    delete el.dataset.stnPopupLifted;
  }
  if (el.dataset?.stnPopupPos === '1') {
    el.style.removeProperty('position');
    delete el.dataset.stnPopupPos;
  }
  if (el.dataset?.stnPopupPe === '1') {
    el.style.removeProperty('pointer-events');
    delete el.dataset.stnPopupPe;
  }
}

function liftElementAboveDrawer(el: HTMLElement): void {
  const cs = typeof getComputedStyle === 'function' ? getComputedStyle(el) : null;
  const z = cs ? Number.parseInt(cs.zIndex, 10) : Number.NaN;
  const targetZ = String(NESTED_POPUP_Z_INDEX);
  if ((!Number.isFinite(z) || z < NESTED_POPUP_Z_INDEX) && (el.style.getPropertyValue('z-index') !== targetZ || el.style.getPropertyPriority('z-index') !== 'important')) {
    el.style.setProperty('z-index', targetZ, 'important');
    if (el.dataset) el.dataset.stnPopupLifted = '1';
  }
  if (cs && cs.position === 'static' && el.style.getPropertyValue('position') !== 'fixed') {
    el.style.setProperty('position', 'fixed', 'important');
    if (el.dataset) el.dataset.stnPopupPos = '1';
  }
  if (cs && cs.pointerEvents === 'none' && el.style.getPropertyValue('pointer-events') !== 'auto') {
    el.style.setProperty('pointer-events', 'auto', 'important');
    if (el.dataset) el.dataset.stnPopupPe = '1';
  }
}

/**
 * 若某第三方主题把弹窗套在一个独立外层包装里（非 body / #top-settings-holder / #sheld），
 * 顺手把包装层也抬高，避免子元素被父层 stacking context 锁死在抽屉下面。
 */
function findDedicatedPopupWrapper(el: HTMLElement): HTMLElement | null {
  const parent = el.parentElement;
  if (!parent || !document.body) return null;
  if (parent === document.body || parent === document.documentElement) return null;
  if (parent.id === 'top-settings-holder' || parent.id === 'sheld') return null;
  const idLower = (parent.id || '').toLowerCase();
  if (idLower.includes('popup') || parent.children.length === 1) return parent;
  return null;
}

/**
 * 三栏模式下存在打开的抽屉弹窗时，确保酒馆原生嵌套弹窗（如 #character_popup）层级严格高于
 * 暗色遮罩 (2147481000) 与 #top-settings-holder (2147481001)；退出三栏或弹窗关闭后清理自身添加的行内样式。
 */
export function syncNestedPopupLayer(el: HTMLElement | null): void {
  if (!el || typeof document === 'undefined' || !document.body) return;
  const shellOpen = document.body.classList.contains('stn-shell') && document.body.classList.contains('stn-open-modal');
  const wrapper = findDedicatedPopupWrapper(el);
  if (!shellOpen || !isPopupVisible(el)) {
    restoreLiftedElement(el);
    if (wrapper) restoreLiftedElement(wrapper);
    return;
  }
  liftElementAboveDrawer(el);
  if (wrapper) liftElementAboveDrawer(wrapper);
}

export function syncAllNestedPopupLayers(): void {
  if (typeof document === 'undefined') return;
  for (const sel of NESTED_POPUP_SELECTORS) {
    syncNestedPopupLayer(document.querySelector<HTMLElement>(sel));
  }
}

export interface NestedLayerGuard {
  /** 捕获阶段监听 pointerdown / mousedown / touchstart：点击浮层时临时钉住抽屉，防止酒馆自动收起。 */
  onLayerPress: (e: Event) => void;
  /** 点暗色背景时立刻释放临时钉住，保证背景点击可正常关闭抽屉。 */
  releaseTemporaryPins: () => void;
  /** 判断某个嵌套弹窗是否刚被用户点击过，用于防止 closeNestedOf 误关正在交互的弹窗。 */
  wasRecentlyPressedIn: (layerSelector: string, now?: number) => boolean;
  /** 判断抽屉关闭时是否允许自动联动关闭该嵌套弹窗。 */
  shouldCloseNestedLayer: (layerSelector: string, now?: number) => boolean;
}

export function createNestedLayerGuard(): NestedLayerGuard {
  const tempPinned = new Set<HTMLElement>();
  const lastPressByLayer = new Map<string, number>();
  let releaseTimer: ReturnType<typeof setTimeout> | null = null;
  let releaseListenersAttached = false;

  const clearTimer = () => {
    if (releaseTimer !== null) {
      clearTimeout(releaseTimer);
      releaseTimer = null;
    }
  };

  const releaseTemporaryPins = () => {
    clearTimer();
    detachReleaseListeners();
    if (!tempPinned.size) return;
    for (const p of tempPinned) p.classList.remove('pinnedOpen');
    tempPinned.clear();
  };

  const scheduleImmediateRelease = () => {
    clearTimer();
    releaseTimer = setTimeout(releaseTemporaryPins, 0);
  };

  const onReleaseEvent = () => {
    scheduleImmediateRelease();
  };

  const attachReleaseListeners = () => {
    if (releaseListenersAttached || typeof document === 'undefined') return;
    releaseListenersAttached = true;
    document.addEventListener('click', onReleaseEvent, true);
    document.addEventListener('pointerup', onReleaseEvent, true);
    document.addEventListener('mouseup', onReleaseEvent, true);
    document.addEventListener('pointercancel', onReleaseEvent, true);
    document.addEventListener('touchend', onReleaseEvent, true);
  };

  const detachReleaseListeners = () => {
    if (!releaseListenersAttached || typeof document === 'undefined') return;
    releaseListenersAttached = false;
    document.removeEventListener('click', onReleaseEvent, true);
    document.removeEventListener('pointerup', onReleaseEvent, true);
    document.removeEventListener('mouseup', onReleaseEvent, true);
    document.removeEventListener('pointercancel', onReleaseEvent, true);
    document.removeEventListener('touchend', onReleaseEvent, true);
  };

  const onLayerPress = (e: Event): void => {
    if (typeof document === 'undefined' || !document.body) return;
    const b = document.body;
    const targetEl = resolveEventElement(e.target);

    // 无论是否开三栏，先记录是否点在嵌套弹窗内部（且不是它自己的关闭按钮），供 closeNestedOf 兜底判断
    if (targetEl) {
      const now = Date.now();
      for (const sel of NESTED_POPUP_SELECTORS) {
        if (targetEl.closest(sel)) lastPressByLayer.set(sel, now);
      }
    }

    if (!b.classList.contains('stn-shell') || !b.classList.contains('stn-open-modal')) return;
    // 暗色背景（body::after，按到的是 body）照常关；按在面板里面酒馆本来就不收
    if (!targetEl || targetEl === b || targetEl === document.documentElement || targetEl.closest('.openDrawer')) return;

    const openUnpinned = [...document.querySelectorAll<HTMLElement>('.drawer-content.openDrawer:not(.pinnedOpen)')];
    for (const p of openUnpinned) {
      p.classList.add('pinnedOpen');
      tempPinned.add(p);
    }
    if (tempPinned.size) {
      attachReleaseListeners();
      clearTimer();
      releaseTimer = setTimeout(releaseTemporaryPins, TEMP_PIN_FALLBACK_MS);
    }
  };

  const wasRecentlyPressedIn = (layerSelector: string, now = Date.now()): boolean => {
    const ts = lastPressByLayer.get(layerSelector);
    return ts !== undefined && now - ts <= RECENT_NESTED_PRESS_MS;
  };

  const shouldCloseNestedLayer = (layerSelector: string, now = Date.now()): boolean => {
    if (typeof document === 'undefined' || !document.body) return false;
    // 非三栏模式下，星港不接管酒馆抽屉，绝不联动关闭酒馆原生弹窗（如点高级定义空白区时酒馆会先收起 #right-nav-panel）
    if (!document.body.classList.contains('stn-shell')) return false;
    // 三栏模式下，如果这次关闭恰好发生在用户点击该嵌套弹窗内部的过程中，不误关它
    if (wasRecentlyPressedIn(layerSelector, now)) return false;
    return true;
  };

  return {
    onLayerPress,
    releaseTemporaryPins,
    wasRecentlyPressedIn,
    shouldCloseNestedLayer,
  };
}
