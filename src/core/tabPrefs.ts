/**
 * 星航台页签显示与自定义排序纯逻辑：
 * - 允许玩家按个人习惯自由隐藏不常用页签、上下调整页签顺序；
 * - 隐藏页签仅收起导航入口，不影响后台功能运行，外部快捷入口深链打开隐藏页签时仍正常临时展示；
 * - 升级版本新增页签时自动追加在末尾，且始终保底至少保留 1 个可见页签。
 */

export interface GlobalTabPrefs<T extends string = string> {
  order?: T[];
  hidden?: T[];
  updatedAt?: string;
}

export interface ResolvedGlobalTabs<T extends string = string> {
  /** 全部页签（按用户自定义顺序排列，未在 order 中的新页签自动补齐在末尾） */
  allOrdered: Array<{ tab: T; visible: boolean }>;
  /** 用户设为可见的页签列表（始终 >= 1 个） */
  visibleTabs: T[];
  /** 实际导航条渲染列表：若当前激活页签被隐藏（例如通过外部直达打开），临时并入展示以免丢失焦点 */
  displayTabs: T[];
  /** 是否偏离了默认顺序（用于桌面端决定保留原分组标题还是按自定义扁平顺序排列） */
  isCustomOrder: boolean;
  /** 是否存在被隐藏的页签 */
  hasHidden: boolean;
}

export function resolveOrderedGlobalTabs<T extends string>(
  defaultTabs: readonly T[],
  prefs?: GlobalTabPrefs<T> | null,
  activeTab?: T,
): ResolvedGlobalTabs<T> {
  const validSet = new Set<T>(defaultTabs);
  const seen = new Set<T>();
  const ordered: T[] = [];

  if (Array.isArray(prefs?.order)) {
    for (const raw of prefs!.order) {
      if (validSet.has(raw) && !seen.has(raw)) {
        seen.add(raw);
        ordered.push(raw);
      }
    }
  }
  for (const t of defaultTabs) {
    if (!seen.has(t)) {
      seen.add(t);
      ordered.push(t);
    }
  }

  const hiddenSet = new Set<T>();
  if (Array.isArray(prefs?.hidden)) {
    for (const h of prefs!.hidden) {
      if (validSet.has(h)) hiddenSet.add(h);
    }
  }

  // 保底至少保留 1 个可见页签
  if (ordered.length > 0 && hiddenSet.size >= ordered.length) {
    hiddenSet.delete(ordered[0]);
  }

  const allOrdered = ordered.map((tab) => ({
    tab,
    visible: !hiddenSet.has(tab),
  }));

  const visibleTabs = allOrdered.filter((x) => x.visible).map((x) => x.tab);
  const displayTabs =
    activeTab && validSet.has(activeTab) && hiddenSet.has(activeTab)
      ? ordered.filter((t) => !hiddenSet.has(t) || t === activeTab)
      : visibleTabs;

  const isCustomOrder =
    ordered.length === defaultTabs.length &&
    ordered.some((t, idx) => t !== defaultTabs[idx]);

  return {
    allOrdered,
    visibleTabs,
    displayTabs,
    isCustomOrder,
    hasHidden: hiddenSet.size > 0,
  };
}

export function moveGlobalTab<T extends string>(
  defaultTabs: readonly T[],
  prefs: GlobalTabPrefs<T> | undefined,
  tab: T,
  dir: -1 | 1,
): GlobalTabPrefs<T> {
  const resolved = resolveOrderedGlobalTabs(defaultTabs, prefs);
  const nextOrder = resolved.allOrdered.map((x) => x.tab);
  const idx = nextOrder.indexOf(tab);
  const targetIdx = idx + dir;
  if (idx < 0 || targetIdx < 0 || targetIdx >= nextOrder.length) {
    return {
      order: nextOrder,
      hidden: resolved.allOrdered.filter((x) => !x.visible).map((x) => x.tab),
      updatedAt: new Date().toISOString(),
    };
  }
  const tmp = nextOrder[idx];
  nextOrder[idx] = nextOrder[targetIdx];
  nextOrder[targetIdx] = tmp;

  const matchesDefault =
    nextOrder.length === defaultTabs.length &&
    nextOrder.every((t, i) => t === defaultTabs[i]);

  const hidden = resolved.allOrdered.filter((x) => !x.visible).map((x) => x.tab);
  return {
    ...(matchesDefault ? {} : { order: nextOrder }),
    ...(hidden.length ? { hidden } : {}),
    updatedAt: new Date().toISOString(),
  };
}

export function toggleGlobalTabVisible<T extends string>(
  defaultTabs: readonly T[],
  prefs: GlobalTabPrefs<T> | undefined,
  tab: T,
  wantVisible?: boolean,
): { prefs: GlobalTabPrefs<T>; blockedLast: boolean } {
  const resolved = resolveOrderedGlobalTabs(defaultTabs, prefs);
  const curEntry = resolved.allOrdered.find((x) => x.tab === tab);
  if (!curEntry) {
    return { prefs: prefs ?? {}, blockedLast: false };
  }
  const nextVisible = wantVisible ?? !curEntry.visible;
  if (!nextVisible && resolved.visibleTabs.length <= 1 && curEntry.visible) {
    return { prefs: prefs ?? {}, blockedLast: true };
  }
  const hiddenSet = new Set(resolved.allOrdered.filter((x) => !x.visible).map((x) => x.tab));
  if (nextVisible) hiddenSet.delete(tab);
  else hiddenSet.add(tab);

  const nextOrder = resolved.allOrdered.map((x) => x.tab);
  const matchesDefault =
    nextOrder.length === defaultTabs.length &&
    nextOrder.every((t, i) => t === defaultTabs[i]);

  return {
    blockedLast: false,
    prefs: {
      ...(matchesDefault ? {} : { order: nextOrder }),
      ...(hiddenSet.size ? { hidden: [...hiddenSet] } : {}),
      updatedAt: new Date().toISOString(),
    },
  };
}
