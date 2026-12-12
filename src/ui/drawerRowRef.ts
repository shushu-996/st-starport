import { requestedDrawerRow } from './views';
import type { RowTarget } from '../core/drawerSearch';

/** Never synthesize a click: a search result must not toggle/run a script or open an edit form. */
export function drawerRowRef(tab: RowTarget['tab'], scope: RowTarget['scope'], owner: string, id: string) {
  const target = requestedDrawerRow.peek();
  if (!target || target.tab !== tab || target.scope !== scope || target.owner !== owner || target.id !== id) return;
  return (el: HTMLElement | null) => {
    if (!el) return;
    requestAnimationFrame(() => {
      if (!el.isConnected || requestedDrawerRow.peek() !== target) return;
      requestedDrawerRow.value = null;
      el.scrollIntoView({ block: 'center', inline: 'nearest' });
      el.classList.add('stm-search-revealed');
      window.setTimeout(() => el.classList.remove('stm-search-revealed'), 1650);
    });
  };
}
