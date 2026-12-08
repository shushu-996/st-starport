/**
 * 单层滚动容器 + 分类吸顶（`position: sticky`）收起防跳位纯几何计算：
 * - 当长分类展开上百条词条、玩家已滑到该分类半山腰（`sectionTopBefore < containerTop - 1`）时，
 *   点击吸顶分类头收起会导致下方上千像素高度瞬间消失，若不修正 `scrollTop`，视口会突兀跳飞到下方别的分类深处；
 * - 收起前用 `shouldCompensateStickyCollapse` 记录是否越过顶边，收起渲染后用 `computeStickyCollapseScrollTop`
 *   将容器 `scrollTop` 精准拉回该分类头对齐位置。
 */

export function shouldCompensateStickyCollapse(params: {
  isCollapsing: boolean;
  containerTop: number;
  sectionTopBefore: number;
}): boolean {
  if (!params.isCollapsing) return false;
  return params.sectionTopBefore < params.containerTop - 1;
}

export function computeStickyCollapseScrollTop(params: {
  currentScrollTop: number;
  containerTop: number;
  sectionTopAfter: number;
  topPadding?: number;
}): number {
  const { currentScrollTop, containerTop, sectionTopAfter, topPadding = 4 } = params;
  const delta = sectionTopAfter - containerTop;
  return Math.max(0, Math.round(currentScrollTop + delta - topPadding));
}
