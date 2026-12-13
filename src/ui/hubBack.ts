// 标题菜单通过 portal 挂在 body，不属于详情栈。只为当前展开的实例保留一次返回。
let closeActive: (() => void) | undefined;

export function registerHubMenu(close: () => void): () => void {
  closeActive = close;
  return () => { if (closeActive === close) closeActive = undefined; };
}

/** 无菜单时交还星港原返回链；若另有原生弹窗盖在菜单上，先交还宿主。 */
export function handleHubMenuBack(nativeBack?: () => boolean): boolean | undefined {
  const close = closeActive;
  if (!close) return undefined;
  if (document.querySelector('dialog[open]:not(.ugd-main)')) {
    return typeof nativeBack === 'function' ? Boolean(nativeBack()) : false;
  }
  closeActive = undefined;
  close();
  return true;
}
