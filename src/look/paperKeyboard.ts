import { virtualChat } from '../tools/hostPerf';

// With resizes-content the layout viewport already ends above the keyboard.
// In a panned WebView the visible bottom includes its offset. Do not treat
// pinch zoom or small changes in browser chrome as a keyboard.
export function keyboardEdge(layout: number, height: number, offset: number, scale: number) {
  if (![layout, height, offset, scale].every(Number.isFinite) || height <= 0 ||
      Math.abs(scale - 1) > 0.02 || layout - height < 80) return null;
  return Math.min(layout, Math.round(height + Math.max(0, offset)));
}

export function watchPaperKeyboard(editor: HTMLTextAreaElement, chat: HTMLElement) {
  const shell = editor.closest<HTMLElement>('#sheld');
  if (!shell) return;
  const pane = shell.style;
  const vv = window.visualViewport;
  let frame = 0;
  let closing: number | undefined;
  let anchor: ResizeObserver | undefined;
  let active = false;

  function releaseAnchor() {
    anchor?.disconnect();
    anchor = undefined;
  }

  function fit() {
    frame = 0;
    if (!vv || !active) return;
    const edge = keyboardEdge(window.innerHeight, vv.height, vv.offsetTop + window.scrollY, vv.scale);
    if (edge === null) {
      clearEdge();
      return;
    }
    // Only the two affected elements receive a local value. Never write a
    // per-frame keyboard height to the root or to the installed theme.
    const limit = Math.round(vv.height * .4) + 'px';
    if (editor.style.getPropertyValue('--stn-ime-limit') !== limit) editor.style.setProperty('--stn-ime-limit', limit);
    const value = edge + 'px';
    if (pane.getPropertyValue('--stn-ime-bottom') !== value) pane.setProperty('--stn-ime-bottom', value);
  }

  function queueFit() {
    if (!frame) frame = requestAnimationFrame(fit);
  }

  function clearEdge() {
    pane.removeProperty('--stn-ime-bottom');
    editor.style.removeProperty('--stn-ime-limit');
  }

  function start() {
    window.clearTimeout(closing);
    if (active) { queueFit(); return; }
    active = true;
    const last = chat.lastElementChild;
    let previous = chat.clientHeight;
    // Only help a host that did not already keep the last line visible.
    // A touch or wheel gesture hands the scroll position back to the reader.
    if (last && previous && !virtualChat() && typeof ResizeObserver === 'function'
        && chat.scrollHeight - previous - chat.scrollTop <= 8) {
      anchor = new ResizeObserver((_, observer) => {
        if (observer !== anchor) return;
        if (last !== chat.lastElementChild || !chat.isConnected) return releaseAnchor();
        const height = chat.clientHeight;
        if (height === previous || !height) return;
        const delta = previous - height;
        previous = height;
        const bottom = chat.scrollHeight - height;
        const gap = bottom - chat.scrollTop;
        if (gap > Math.max(0, delta) + 24) return releaseAnchor();
        if (gap > 1) chat.scrollTo({ top: bottom, behavior: 'instant' });
      });
      anchor.observe(chat);
    }
    chat.addEventListener('touchstart', releaseAnchor, { passive: true });
    chat.addEventListener('pointerdown', releaseAnchor, { passive: true });
    chat.addEventListener('wheel', releaseAnchor, { passive: true });
    vv?.addEventListener('resize', queueFit, { passive: true });
    vv?.addEventListener('scroll', queueFit, { passive: true });
    queueFit();
  }

  function stop() {
    window.clearTimeout(closing);
    if (!active) return;
    active = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    releaseAnchor();
    chat.removeEventListener('touchstart', releaseAnchor);
    chat.removeEventListener('pointerdown', releaseAnchor);
    chat.removeEventListener('wheel', releaseAnchor);
    vv?.removeEventListener('resize', queueFit);
    vv?.removeEventListener('scroll', queueFit);
    clearEdge();
  }

  function blur() {
    // Let a closing keyboard finish before removing its remaining inset.
    closing = window.setTimeout(stop, 360);
  }

  function resume() {
    if (document.activeElement === editor) start();
  }
  editor.addEventListener('focus', start);
  editor.addEventListener('blur', blur);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', resume);
  resume();
  return () => {
    stop();
    editor.removeEventListener('focus', start);
    editor.removeEventListener('blur', blur);
    window.removeEventListener('pagehide', stop);
    window.removeEventListener('pageshow', resume);
  };
}
