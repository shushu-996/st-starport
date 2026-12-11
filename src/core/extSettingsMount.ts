/**
 * 酒馆扩展折叠设置容器（#extensions_settings / #extensions_settings2）的安全原地挂载与归位：
 * - 直接移动真实 DOM 节点而非 clone，100% 保留 jQuery 委托/直绑事件与各第三方插件挂载的 Preact/Vue 实例；
 * - 卸载或切回原生抽屉时，按注释锚点精确归位至原父节点，并清理临时搜索显隐状态与星港自身折叠块隐藏态。
 */

export interface MountedExtContainer {
  node: HTMLElement;
  placeholder: Comment;
  prevDisplay: string;
}

export interface ExtSettingsMountSession {
  restore: () => void;
  filter: (query: string) => number;
  expandTarget: (target: string | HTMLElement) => HTMLElement | null;
}

const CONTAINER_IDS = ['extensions_settings', 'extensions_settings2'] as const;
const SELF_SETTINGS_ID = 'stm_settings';

function normalizeSearchText(raw: string | null | undefined): string {
  return String(raw ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function mountNativeExtensionSettings(
  slotLeft: HTMLElement,
  slotRight: HTMLElement,
  doc: Document = document,
): ExtSettingsMountSession {
  const records: MountedExtContainer[] = [];
  const touchedDrawers = new Map<HTMLElement, string>();

  const selfBox = doc.getElementById(SELF_SETTINGS_ID);
  const prevSelfHidden = selfBox ? selfBox.hidden : false;
  const prevSelfDisplay = selfBox ? selfBox.style.display : '';
  if (selfBox) {
    selfBox.hidden = true;
    selfBox.style.display = 'none';
  }

  CONTAINER_IDS.forEach((id, idx) => {
    const node = doc.getElementById(id);
    if (!node || !node.parentNode) return;
    const placeholder = doc.createComment(`stm-ext-anchor:${id}`);
    node.parentNode.insertBefore(placeholder, node);
    records.push({
      node,
      placeholder,
      prevDisplay: node.style.display,
    });
    const targetSlot = idx === 0 ? slotLeft : slotRight;
    targetSlot.appendChild(node);
  });

  const allDrawers = (): HTMLElement[] => {
    const list: HTMLElement[] = [];
    for (const rec of records) {
      for (const child of Array.from(rec.node.children) as HTMLElement[]) {
        if (child.id === SELF_SETTINGS_ID) continue;
        const hasDrawer = child.classList.contains('inline-drawer') || Boolean(child.querySelector('.inline-drawer'));
        if (hasDrawer && !list.includes(child)) list.push(child);
      }
    }
    return list;
  };

  const clearFilter = () => {
    for (const [el, prev] of touchedDrawers.entries()) {
      el.style.display = prev;
    }
    touchedDrawers.clear();
  };

  const filter = (query: string): number => {
    const q = normalizeSearchText(query);
    const items = allDrawers();
    if (!q) {
      clearFilter();
      return items.length;
    }
    let visibleCount = 0;
    for (const item of items) {
      if (!touchedDrawers.has(item)) {
        touchedDrawers.set(item, item.style.display);
      }
      const header = item.querySelector<HTMLElement>('.inline-drawer-header');
      const title = normalizeSearchText(header?.textContent || item.id);
      const hit = title.includes(q) || normalizeSearchText(item.id).includes(q);
      item.style.display = hit ? touchedDrawers.get(item) || '' : 'none';
      if (hit) visibleCount++;
    }
    return visibleCount;
  };

  const expandTarget = (target: string | HTMLElement): HTMLElement | null => {
    let box: HTMLElement | null = null;
    if (typeof target === 'string') {
      for (const rec of records) {
        box = rec.node.querySelector<HTMLElement>(target);
        if (box) break;
      }
      if (!box) box = doc.querySelector<HTMLElement>(target);
    } else {
      box = target;
    }
    if (!box) return null;
    const drawer = box.classList.contains('inline-drawer')
      ? box
      : (box.querySelector<HTMLElement>('.inline-drawer') ?? box.closest<HTMLElement>('.inline-drawer'));
    if (drawer) {
      const content = drawer.querySelector<HTMLElement>('.inline-drawer-content');
      const getCs = typeof getComputedStyle === 'function' ? getComputedStyle : null;
      const hidden = content ? (getCs ? getCs(content).display === 'none' : content.style.display === 'none') : false;
      if (hidden) {
        drawer.querySelector<HTMLElement>('.inline-drawer-toggle, .inline-drawer-header')?.click();
      }
    }
    return drawer ?? box;
  };

  let restored = false;
  const restore = () => {
    if (restored) return;
    restored = true;
    clearFilter();
    for (const rec of records) {
      rec.node.style.display = rec.prevDisplay;
      if (rec.placeholder.parentNode) {
        rec.placeholder.parentNode.insertBefore(rec.node, rec.placeholder);
        rec.placeholder.remove();
      }
    }
    if (selfBox) {
      selfBox.hidden = prevSelfHidden;
      selfBox.style.display = prevSelfDisplay;
    }
  };

  return { restore, filter, expandTarget };
}
