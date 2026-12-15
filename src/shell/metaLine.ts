/** Reconcile host fields again after a swipe or a delayed header update. */
const META = 'stn-mes-meta';
const STATS = ['.mesIDDisplay', '.mes_timer', '.tokenCounterDisplay'];

export function metaLine(mes: Element, on: boolean) {
  const line = mes.querySelector(':scope > .mes_block > .ch_name .alignItemsBaseline');
  if (!line) return;
  const meta = line.querySelector(`:scope > .${META}`);
  if (on) {
    const m = meta ?? document.createElement('div');
    if (!meta) m.className = META;
    const ts = line.querySelector(':scope > .timestamp');
    if (ts) {
      m.querySelector(':scope > .timestamp')?.remove();
      m.append(ts);
    }
    for (const sel of STATS) {
      const el = mes.querySelector(`.mesAvatarWrapper > ${sel}`);
      if (el) {
        m.querySelector(':scope > ' + sel)?.remove();
        m.append(el);
      }
    }
    if (!meta) line.append(m);
    return m as HTMLElement;
  } else if (!on && meta) {
    const ts = meta.querySelector(':scope > .timestamp');
    if (ts) line.append(ts);
    const wrap = mes.querySelector('.mesAvatarWrapper');
    for (const sel of STATS) {
      const el = meta.querySelector(`:scope > ${sel}`);
      if (el && wrap) wrap.append(el);
    }
    meta.remove();
  }
}
