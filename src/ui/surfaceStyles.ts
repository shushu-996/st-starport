import { setViewportSurfaceActive } from '../core/mobileViewportGuard';
import { effect } from '@preact/signals';
import { shellActive, sheetOpen } from './views';
import { inlineArtVisible } from '../tools/chatFeatures';
import { panelOpen } from './Panel';

declare const __STN_NATIVE_CSS__: string;

// Only the manifest's own, already-loaded sheet may be suspended. Leave
// injected/combined styles, previews, and other extension copies alone.
export function installSurfaceStyles(panel: HTMLElement, shell: HTMLElement, version: string) {
  if (!version || typeof __STN_NATIVE_CSS__ !== 'string') return;
  const url = new URL('./style-' + version + '.css', import.meta.url);
  const link = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')).find(el => {
    const candidate = new URL(el.href, document.baseURI);
    return candidate.origin === url.origin && candidate.pathname === url.pathname;
  });
  if (!link || link.disabled) return;
  const entry = document.createElement('style');
  entry.id = 'stn-native-entry';
  entry.textContent = __STN_NATIVE_CSS__;
  link.before(entry);

  // The two Preact roots own the dock, overlays and floating tools. A small
  // number of independent dialogs are also mounted as direct body children.
  const portals = new Set<Element>();
  const portal = '[data-stn-part],.stn-scope,.stn-menu-portal,.stn-float-menu,.stn-float-asheet,.sp-im-sheet,.stm-modal-backdrop,dialog[id^="stm_"],dialog[id^="st_pw_"]';
  const viewport = document.getElementById('stn-viewport-height') as HTMLStyleElement | null;
  const update = () => {
    const main = link.sheet;
    if (!main || !entry.sheet) return;
    // The compass (including its shortcuts and editor) has native-mode CSS.
    // Check only direct children so mounting it never wakes the full sheet.
    const active = shellActive.peek() || inlineArtVisible.peek() || panelOpen.peek() || sheetOpen.peek() ||
      !!panel.childElementCount || portals.size > 0 ||
      Array.from(shell.children).some(child => !child.classList.contains('sp-compass'));
    setViewportSurfaceActive(active);
    const idle = !active;
    if (main.disabled !== idle) main.disabled = idle;
    if (viewport?.sheet && viewport.sheet.disabled !== idle) viewport.sheet.disabled = idle;
    if (entry.sheet.disabled !== active) entry.sheet.disabled = active;
  };
  const observer = new MutationObserver(records => {
    let changed = false;
    for (const r of records) {
      if (r.target !== document.body) { changed = true; continue; }
      for (const n of r.removedNodes) if (n instanceof Element && portals.delete(n)) changed = true;
      for (const n of r.addedNodes) if (n instanceof Element && n.matches(portal)) {
        portals.add(n);
        changed = true;
      }
    }
    if (changed) update();
  });
  for (const root of [panel, shell, document.body]) observer.observe(root, { childList: true });
  link.addEventListener('load', update);
  effect(() => {
    void inlineArtVisible.value;
    void shellActive.value;
    void panelOpen.value;
    void sheetOpen.value;
    update();
  });
}
