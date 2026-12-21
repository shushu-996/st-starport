import { syncPaperRules } from './paperRules';
import { setViewportSurfaceActive } from '../core/mobileViewportGuard';
import { effect } from '@preact/signals';
import { shellActive, sheetOpen } from './views';
import { panelOpen } from './Panel';

declare const __STN_NATIVE_CSS__: string;

// Only these standalone tools have their complete rules in nativeEntry.mjs.
// New views default to the full sheet until their styling has been checked.
const lightweight = [
  '.sp-compass', '.stm-voice-player.is-floating', '.stm-pure-controls',
  '.stm-catalog-backdrop', '.stm-catalog-sheet', '.stm-sel-pill', '.stm-multisel-bar',
  '.stm-para-backdrop', '.stm-para-sheet', '.stm-lightbox', 'dialog.stm-compare',
  'dialog.stm-selection-dialog', 'dialog.stn-composer-dialog', 'dialog.stn-choice-dialog',
  '.stn-asheet-wrap', '.stn-float-menu', '#st_pw_return_pill', '#stn-theme-undo-stack',
  'dialog.stn-paper-upgrade', '.stm-pw-modal-backdrop',
].join(',');
const portal = '[data-stn-part],.stn-scope,.stn-menu-portal,.stn-float-menu,.stn-float-asheet,.sp-im-sheet,.stm-modal-backdrop,dialog[id^="stm_"],dialog[id^="st_pw_"]';

function isOpen(el: Element) {
  return !el.matches('[hidden],.st-pw-hidden,dialog:not([open])');
}

// Only manage the manifest's own stylesheet. The host may add it after the JS
// entry, replace it on reload, or add a new cache key to the same asset.
export function installSurfaceStyles(panel: HTMLElement, shell: HTMLElement, version: string) {
  if (!version || typeof __STN_NATIVE_CSS__ !== 'string') return;
  const url = new URL('./style-' + version + '.css', import.meta.url);
  const links = new Set<HTMLLinkElement>();
  const entry = document.createElement('style');
  entry.id = 'stn-native-entry';
  entry.textContent = __STN_NATIVE_CSS__;
  const viewport = document.getElementById('stn-viewport-height') as HTMLStyleElement | null;
  const portals = new Set<Element>();

  const update = () => {
    if (!entry.sheet) return;
    const active = shellActive.peek() || panelOpen.peek() || sheetOpen.peek() ||
      !!panel.childElementCount || Array.from(portals).some(isOpen);
    setViewportSurfaceActive(active);
    const idle = !active;
    for (const link of links) {
      if (link.sheet && active) syncPaperRules(link.sheet, document.documentElement);
      if (link.sheet && link.sheet.disabled !== idle) link.sheet.disabled = idle;
    }
    if (viewport?.sheet && viewport.sheet.disabled !== idle) viewport.sheet.disabled = idle;
    if (entry.sheet.disabled !== active) entry.sheet.disabled = active;
  };

  function owns(link: HTMLLinkElement) {
    if (!link.relList.contains('stylesheet')) return false;
    try {
      const candidate = new URL(link.href, document.baseURI);
      return candidate.origin === url.origin && candidate.pathname === url.pathname;
    } catch { return false; }
  }

  function syncLink(node: Node) {
    if (!(node instanceof HTMLLinkElement)) return;
    if (!node.isConnected || !owns(node)) { links.delete(node); return; }
    if (!links.has(node) && (node.disabled || node.hasAttribute('disabled'))) return;
    links.add(node);
    if (!entry.isConnected) node.before(entry);
    update();
  }

  const template = new MutationObserver(update);
  template.observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-stn-template', 'data-stn-controls', 'data-stn-dock'],
  });

  const head = new MutationObserver(records => {
    for (const r of records) {
      for (const node of r.removedNodes) if (!node.isConnected && node instanceof HTMLLinkElement) links.delete(node);
      for (const node of r.addedNodes) if (node.isConnected) syncLink(node);
    }
  });
  head.observe(document.head, { childList: true });
  document.head.addEventListener('load', e => {
    if (e.target instanceof HTMLLinkElement) syncLink(e.target);
  }, true);
  document.querySelectorAll('link[rel~="stylesheet"]').forEach(syncLink);

  // Wardrobe and stitcher reuse closed overlays. Watch only the portal roots,
  // never host drawer subtrees, chat contents or computed layout.
  const visibility = new MutationObserver(update);
  function watchVisibility() {
    visibility.disconnect();
    for (const el of portals) visibility.observe(el, {
      attributes: true, attributeFilter: ['hidden', 'open', 'class'],
    });
  }
  function addPortal(node: Node) {
    if (!(node instanceof Element) || (node.parentNode !== shell &&
        (node.parentNode !== document.body || !node.matches(portal))) || node.matches(lightweight)) return false;
    portals.add(node);
    return true;
  }
  for (const parent of [document.body, shell]) for (const node of parent.children) addPortal(node);
  watchVisibility();
  const observer = new MutationObserver(records => {
    let rootsChanged = false, portalsChanged = false;
    for (const r of records) {
      if (r.target === panel) { rootsChanged = true; continue; }
      for (const n of r.removedNodes) if (n instanceof Element && portals.delete(n)) portalsChanged = true;
      for (const n of r.addedNodes) if (addPortal(n)) portalsChanged = true;
    }
    if (portalsChanged) watchVisibility();
    if (rootsChanged || portalsChanged) update();
  });
  for (const root of [panel, shell, document.body]) observer.observe(root, { childList: true });
  effect(() => {
    void shellActive.value;
    void panelOpen.value;
    void sheetOpen.value;
    update();
  });
}
