/**
 * 星航台页签显示、顶栏前 6 格常驻与自定义拖拽排序纯逻辑：
 * - 手机端横向顶栏默认仅常驻前 MAX_PINNED_GLOBAL_TABS (6) 个高频页签，其余收进「全部 ⊞」搜索宫格；
 * - 支持按住拖拽手柄调整前 6 格常驻顺序、移出顶栏（可少于 6 格）、从全部宫格置顶回顶栏、以及单独隐藏低频页签；
 * - 隐藏页签仅收起导航入口，不关闭后台功能；深链直达未常驻或已隐藏页签时仍正常聚焦展示；
 * - 完整向后兼容旧版 { order, hidden } 存储结构，并始终保底至少保留 1 个可见页签。
 */

export const MAX_PINNED_GLOBAL_TABS = 6;

export interface GlobalTabPrefs<T extends string = string> {
  /** 顶栏常驻页签列表（最多 6 个，顺序即顶栏顺序；支持少于 6 个） */
  pinned?: T[];
  /** 全量顺序（向后兼容旧版存储与桌面端排序） */
  order?: T[];
  /** 桌面侧栏单独的排列；空数组表示已主动恢复默认分组。 */
  desktopOrder?: T[];
  /** 已隐藏的页签（不出现在顶栏常驻与「全部 ⊞」宫格中，后台功能照常运行） */
  hidden?: T[];
  updatedAt?: string;
}

export interface ResolvedGlobalTabs<T extends string = string> {
  /** 全部页签（常驻在前，其余按默认顺序在后） */
  allOrdered: Array<{ tab: T; visible: boolean; pinned: boolean }>;
  /** 顶栏常驻页签（0 ~ maxPinned 个，全部为可见态） */
  pinnedTabs: T[];
  /** 收进「全部 ⊞」的其余页签（含可见与已隐藏） */
  overflowEntries: Array<{ tab: T; visible: boolean }>;
  /** 用户设为可见的全部页签列表（始终 >= 1 个） */
  visibleTabs: T[];
  /** 桌面竖栏/兼容展示列表：若当前激活页签被隐藏，临时并入以免丢失焦点 */
  displayTabs: T[];
  /** 是否偏离了默认常驻或默认顺序 */
  isCustomOrder: boolean;
  /** 是否存在被隐藏的页签 */
  hasHidden: boolean;
}

function sameList<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

/** 旧版使用全量 order；迁移后的桌面顺序不再受手机常驻操作影响。 */
export function desktopGlobalTabOrder<T extends string>(
  defaultTabs: readonly T[],
  prefs?: GlobalTabPrefs<T>,
): T[] {
  const saved = Array.isArray(prefs?.desktopOrder) ? prefs.desktopOrder : prefs?.order;
  const valid = new Set(defaultTabs);
  return [...new Set([...(Array.isArray(saved) ? saved.filter((t) => valid.has(t)) : []), ...defaultTabs])];
}

export function resolveOrderedGlobalTabs<T extends string>(
  defaultTabs: readonly T[],
  prefs?: GlobalTabPrefs<T> | null,
  activeTab?: T,
  options?: { defaultPinned?: readonly T[]; maxPinned?: number },
): ResolvedGlobalTabs<T> {
  const maxPinned = Math.max(1, options?.maxPinned ?? MAX_PINNED_GLOBAL_TABS);
  const validSet = new Set<T>(defaultTabs);
  const fallbackPinned = (options?.defaultPinned ?? defaultTabs)
    .filter((t, idx, arr) => validSet.has(t) && arr.indexOf(t) === idx)
    .slice(0, maxPinned);

  // 1. 构建基础全量顺序（兼容旧版 prefs.order，新引入页签自动追加在末尾）
  const seenOrder = new Set<T>();
  const baseOrder: T[] = [];
  if (Array.isArray(prefs?.order)) {
    for (const raw of prefs!.order) {
      if (validSet.has(raw) && !seenOrder.has(raw)) {
        seenOrder.add(raw);
        baseOrder.push(raw);
      }
    }
  }
  for (const t of defaultTabs) {
    if (!seenOrder.has(t)) {
      seenOrder.add(t);
      baseOrder.push(t);
    }
  }

  // 2. 解析隐藏集合（常驻页签必定可见；保底至少保留 1 个可见页签）
  const hiddenSet = new Set<T>();
  if (Array.isArray(prefs?.hidden)) {
    for (const h of prefs!.hidden) {
      if (validSet.has(h)) hiddenSet.add(h);
    }
  }

  // 3. 解析常驻前 N 格：
  //    - 新版显式存了 prefs.pinned 时严格尊重（允许用户移出后少于 6 格，甚至 0 格）；
  //    - 旧版仅存了 prefs.order 时，取自定义顺序里前 maxPinned 个未隐藏页签；
  //    - 默认无配置时，采用 defaultPinned 中未隐藏的页签。
  let rawPinnedSource: readonly T[];
  if (Array.isArray(prefs?.pinned)) {
    rawPinnedSource = prefs!.pinned;
  } else if (Array.isArray(prefs?.order) && prefs!.order.length > 0) {
    rawPinnedSource = baseOrder.filter((t) => !hiddenSet.has(t)).slice(0, maxPinned);
  } else {
    rawPinnedSource = fallbackPinned.filter((t) => !hiddenSet.has(t));
  }

  const pinnedTabs: T[] = [];
  const pinnedSet = new Set<T>();
  for (const t of rawPinnedSource) {
    if (pinnedTabs.length >= maxPinned) break;
    if (validSet.has(t) && !pinnedSet.has(t) && !hiddenSet.has(t)) {
      pinnedSet.add(t);
      pinnedTabs.push(t);
    }
  }

  // 保底至少保留 1 个可见页签（若所有页签都被隐藏且无常驻，自动恢复排第一位的页签为可见）
  if (baseOrder.length > 0 && hiddenSet.size >= baseOrder.length) {
    const rescue = fallbackPinned[0] ?? baseOrder[0];
    hiddenSet.delete(rescue);
  }

  const restOrder = baseOrder.filter((t) => !pinnedSet.has(t));
  const ordered: T[] = [...pinnedTabs, ...restOrder];

  const allOrdered = ordered.map((tab) => ({
    tab,
    visible: !hiddenSet.has(tab),
    pinned: pinnedSet.has(tab),
  }));

  const overflowEntries = restOrder.map((tab) => ({
    tab,
    visible: !hiddenSet.has(tab),
  }));

  const visibleTabs = allOrdered.filter((x) => x.visible).map((x) => x.tab);
  const displayTabs =
    activeTab && validSet.has(activeTab) && hiddenSet.has(activeTab)
      ? ordered.filter((t) => !hiddenSet.has(t) || t === activeTab)
      : visibleTabs;

  const expectedDefaultOrder = [
    ...fallbackPinned,
    ...defaultTabs.filter((t) => !fallbackPinned.includes(t)),
  ];
  const isCustomPinned = !sameList(pinnedTabs, fallbackPinned.filter((t) => !hiddenSet.has(t)));
  const isCustomFullOrder = !sameList(ordered, expectedDefaultOrder) && !(
    !Array.isArray(prefs?.order) && !Array.isArray(prefs?.pinned)
  );
  const isCustomOrder = isCustomPinned || isCustomFullOrder;

  return {
    allOrdered,
    pinnedTabs,
    overflowEntries,
    visibleTabs,
    displayTabs,
    isCustomOrder,
    hasHidden: hiddenSet.size > 0,
  };
}

function buildCompactPrefs<T extends string>(
  defaultTabs: readonly T[],
  fallbackPinned: readonly T[],
  pinnedTabs: readonly T[],
  restOrder: readonly T[],
  hiddenSet: ReadonlySet<T>,
): GlobalTabPrefs<T> {
  const cleanPinned = pinnedTabs.filter((t) => !hiddenSet.has(t));
  const nextOrder = [...cleanPinned, ...restOrder.filter((t) => !cleanPinned.includes(t))];
  const expectedDefaultOrder = [
    ...fallbackPinned,
    ...defaultTabs.filter((t) => !fallbackPinned.includes(t)),
  ];
  const pinnedMatchesDefault = sameList(cleanPinned, fallbackPinned);
  const orderMatchesDefault = sameList(nextOrder, expectedDefaultOrder);
  const hidden = nextOrder.filter((t) => hiddenSet.has(t));

  if (pinnedMatchesDefault && orderMatchesDefault && hidden.length === 0) {
    return {};
  }
  return {
    ...(pinnedMatchesDefault ? {} : { pinned: [...cleanPinned] }),
    ...(orderMatchesDefault ? {} : { order: nextOrder }),
    ...(hidden.length ? { hidden } : {}),
    updatedAt: new Date().toISOString(),
  };
}

/** 直接替换/拖拽更新顶栏常驻列表（自动去重并限制最多 maxPinned 个，常驻项自动解除隐藏） */
export function setPinnedGlobalTabs<T extends string>(
  defaultTabs: readonly T[],
  prefs: GlobalTabPrefs<T> | undefined,
  nextPinned: readonly T[],
  options?: { defaultPinned?: readonly T[]; maxPinned?: number },
): GlobalTabPrefs<T> {
  const maxPinned = Math.max(1, options?.maxPinned ?? MAX_PINNED_GLOBAL_TABS);
  const validSet = new Set<T>(defaultTabs);
  const fallbackPinned = (options?.defaultPinned ?? defaultTabs)
    .filter((t, idx, arr) => validSet.has(t) && arr.indexOf(t) === idx)
    .slice(0, maxPinned);

  const resolved = resolveOrderedGlobalTabs(defaultTabs, prefs, undefined, options);
  const hiddenSet = new Set(resolved.allOrdered.filter((x) => !x.visible).map((x) => x.tab));

  const cleanPinned: T[] = [];
  const seen = new Set<T>();
  for (const t of nextPinned) {
    if (cleanPinned.length >= maxPinned) break;
    if (validSet.has(t) && !seen.has(t)) {
      seen.add(t);
      hiddenSet.delete(t);
      cleanPinned.push(t);
    }
  }

  // 保底至少保留 1 个可见页签
  const prevOrder = resolved.allOrdered.map((x) => x.tab);
  const restOrder = [
    ...defaultTabs.filter((t) => !seen.has(t) && prevOrder.includes(t)),
  ];
  if (cleanPinned.length === 0 && restOrder.every((t) => hiddenSet.has(t)) && restOrder.length > 0) {
    hiddenSet.delete(restOrder[0]);
  }

  return buildCompactPrefs(defaultTabs, fallbackPinned, cleanPinned, restOrder, hiddenSet);
}

/** 将某个页签置顶进前 6 格（若已满则返回 full: true） */
export function pinGlobalTab<T extends string>(
  defaultTabs: readonly T[],
  prefs: GlobalTabPrefs<T> | undefined,
  tab: T,
  options?: { defaultPinned?: readonly T[]; maxPinned?: number },
): { prefs: GlobalTabPrefs<T>; full: boolean; slot: number } {
  const maxPinned = Math.max(1, options?.maxPinned ?? MAX_PINNED_GLOBAL_TABS);
  const resolved = resolveOrderedGlobalTabs(defaultTabs, prefs, undefined, options);
  const existingIdx = resolved.pinnedTabs.indexOf(tab);
  if (existingIdx >= 0) {
    return { prefs: prefs ?? {}, full: false, slot: existingIdx + 1 };
  }
  if (resolved.pinnedTabs.length >= maxPinned) {
    return { prefs: prefs ?? {}, full: true, slot: maxPinned };
  }
  const nextPinned = [...resolved.pinnedTabs, tab];
  return {
    prefs: setPinnedGlobalTabs(defaultTabs, prefs, nextPinned, options),
    full: false,
    slot: nextPinned.length,
  };
}

/** 将某个常驻页签移出顶栏（归入「全部 ⊞」可见区；若它是当前唯一可见页签则仍保持在全部宫格中可见） */
export function unpinGlobalTab<T extends string>(
  defaultTabs: readonly T[],
  prefs: GlobalTabPrefs<T> | undefined,
  tab: T,
  options?: { defaultPinned?: readonly T[]; maxPinned?: number },
): GlobalTabPrefs<T> {
  const resolved = resolveOrderedGlobalTabs(defaultTabs, prefs, undefined, options);
  if (!resolved.pinnedTabs.includes(tab)) return prefs ?? {};
  const nextPinned = resolved.pinnedTabs.filter((t) => t !== tab);
  return setPinnedGlobalTabs(defaultTabs, prefs, nextPinned, options);
}

export function moveGlobalTab<T extends string>(
  defaultTabs: readonly T[],
  prefs: GlobalTabPrefs<T> | undefined,
  tab: T,
  dir: -1 | 1,
  options?: { defaultPinned?: readonly T[]; maxPinned?: number },
): GlobalTabPrefs<T> {
  const maxPinned = Math.max(1, options?.maxPinned ?? MAX_PINNED_GLOBAL_TABS);
  const validSet = new Set<T>(defaultTabs);
  const fallbackPinned = (options?.defaultPinned ?? defaultTabs)
    .filter((t, idx, arr) => validSet.has(t) && arr.indexOf(t) === idx)
    .slice(0, maxPinned);
  const resolved = resolveOrderedGlobalTabs(defaultTabs, prefs, undefined, options);

  // 若目标在常驻区内，优先在常驻区内部交换顺序
  const pinIdx = resolved.pinnedTabs.indexOf(tab);
  if (pinIdx >= 0) {
    const targetPinIdx = pinIdx + dir;
    if (targetPinIdx >= 0 && targetPinIdx < resolved.pinnedTabs.length) {
      const nextPinned = [...resolved.pinnedTabs];
      const tmp = nextPinned[pinIdx];
      nextPinned[pinIdx] = nextPinned[targetPinIdx];
      nextPinned[targetPinIdx] = tmp;
      return setPinnedGlobalTabs(defaultTabs, prefs, nextPinned, options);
    }
  }

  const nextOrder = resolved.allOrdered.map((x) => x.tab);
  const idx = nextOrder.indexOf(tab);
  const targetIdx = idx + dir;
  if (idx < 0 || targetIdx < 0 || targetIdx >= nextOrder.length) {
    return prefs ?? {};
  }
  const tmp = nextOrder[idx];
  nextOrder[idx] = nextOrder[targetIdx];
  nextOrder[targetIdx] = tmp;

  const hiddenSet = new Set(resolved.allOrdered.filter((x) => !x.visible).map((x) => x.tab));
  const nextPinned = Array.isArray(prefs?.pinned)
    ? resolved.pinnedTabs
    : nextOrder.filter((t) => !hiddenSet.has(t)).slice(0, Math.min(maxPinned, defaultTabs.length));
  return buildCompactPrefs(
    defaultTabs,
    fallbackPinned,
    nextPinned,
    nextOrder.filter((t) => !nextPinned.includes(t)),
    hiddenSet,
  );
}

export function toggleGlobalTabVisible<T extends string>(
  defaultTabs: readonly T[],
  prefs: GlobalTabPrefs<T> | undefined,
  tab: T,
  wantVisible?: boolean,
  options?: { defaultPinned?: readonly T[]; maxPinned?: number },
): { prefs: GlobalTabPrefs<T>; blockedLast: boolean } {
  const maxPinned = Math.max(1, options?.maxPinned ?? MAX_PINNED_GLOBAL_TABS);
  const validSet = new Set<T>(defaultTabs);
  const fallbackPinned = (options?.defaultPinned ?? defaultTabs)
    .filter((t, idx, arr) => validSet.has(t) && arr.indexOf(t) === idx)
    .slice(0, maxPinned);
  const resolved = resolveOrderedGlobalTabs(defaultTabs, prefs, undefined, options);
  const curEntry = resolved.allOrdered.find((x) => x.tab === tab);
  if (!curEntry) {
    return { prefs: prefs ?? {}, blockedLast: false };
  }
  const nextVisible = wantVisible ?? !curEntry.visible;
  if (!nextVisible && resolved.visibleTabs.length <= 1 && curEntry.visible) {
    return { prefs: prefs ?? {}, blockedLast: true };
  }
  const hiddenSet = new Set(resolved.allOrdered.filter((x) => !x.visible).map((x) => x.tab));
  let nextPinned = [...resolved.pinnedTabs];
  if (nextVisible) {
    hiddenSet.delete(tab);
  } else {
    hiddenSet.add(tab);
    nextPinned = nextPinned.filter((t) => t !== tab);
  }

  const restOrder = resolved.allOrdered.map((x) => x.tab).filter((t) => !nextPinned.includes(t));
  return {
    blockedLast: false,
    prefs: buildCompactPrefs(defaultTabs, fallbackPinned, nextPinned, restOrder, hiddenSet),
  };
}
