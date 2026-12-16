/** Mobile browsers may restore the scroll offset before long messages finish
 * layout. Remember only a bottom position, never a stale pixel offset. */
export function installChatResume(chat: HTMLElement, identity: () => string, mobile: () => boolean) {
  let saved = '';
  let hidden = false;
  let frame = 0;
  let timers: number[] = [];

  function cancel() {
    saved = '';

    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    for (const id of timers) window.clearTimeout(id);
    timers = [];
  }

  function hide() {
    // pagehide and visibilitychange can describe the same transition.
    if (hidden) return;
    hidden = true;
    cancel();
    if (!mobile() || !chat.isConnected || !chat.clientHeight || !chat.querySelector(':scope > .mes')) return;
    const gap = chat.scrollHeight - chat.clientHeight - chat.scrollTop;
    if (gap <= 8) saved = identity();
  }

  function show() {
    if (document.hidden || !hidden) return;
    hidden = false;
    if (!saved) return;
    function align() {
      if (!saved || document.hidden || !chat.isConnected || identity() !== saved) {
        cancel();
        return;
      }
      if (!chat.clientHeight) return;
      const bottom = chat.scrollHeight - chat.clientHeight;
      if (bottom - chat.scrollTop > 1) chat.scrollTo({ top: bottom, behavior: 'instant' });
    }
    // Cover the first paint, delayed floor layout and viewport settling.
    // No observers or geometry reads during normal scrolling.
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      align();
      if (!saved) return;
      timers = [80, 240, 520, 900].map(ms => window.setTimeout(() => {
        align();
        if (ms === 900) cancel();
      }, ms));
    });
  }

  document.addEventListener('visibilitychange', () => document.hidden ? hide() : show(), true);
  window.addEventListener('pagehide', hide);
  window.addEventListener('pageshow', show);
  for (const type of ['pointerdown', 'touchstart', 'wheel', 'keydown']) {
    document.addEventListener(type, () => { if (saved) cancel(); }, { capture: true, passive: true });
  }
  return cancel;
}
