import { syncShopStyle } from './shopLive';
import { PAPER_MEDIA } from '../core/paperViewport';
import { batch, effect, untracked } from '@preact/signals';
import { currentStTheme, lookShown, themeTick, stThemeHasCss } from './look';
import { appliedCardTheme } from './cardLook';
import { ctx, settings } from '../st/st';
import { shellOn } from '../shell/Shell';
import { applyActiveThemeModsToDom, applyBigAvatarToDom } from '../tools/studio/themeStudio';
import { paperProfile, syncCustomPaper } from './paperLayout';
import { policy, policyTick, pauseAvatars, pauseThoughts } from './storePolicy';
import { isPaperDocument, readMissingPaper } from './paperRecovery';

// Watch only the host, per-character, and optional studio overlay sheets.
// Rebinding on id/media changes also handles a cached per-character sheet.
function watchSheets(update: (source: boolean) => void) {
  if (typeof MutationObserver === 'undefined' || !document.head) return () => {};
  const overlay = 'stm-studio-covers-style';
  const selector = '#custom-style,#stn-card-look,#' + overlay;
  const sources = new MutationObserver(records => {
    change(records.some(r => (r.target instanceof Element ? r.target : r.target.parentElement)?.id !== overlay));
  });
  const head = new MutationObserver(records => {
    const hits = records.flatMap(r => [...r.addedNodes,...r.removedNodes])
      .filter((node): node is Element => node instanceof Element && node.matches(selector));
    if (hits.length) change(hits.some(node => node.id !== overlay));
  });
  function bind() {
    sources.disconnect();
    document.querySelectorAll(selector).forEach(node => sources.observe(node, {
      childList:true, characterData:true, subtree:true, attributes:true, attributeFilter:['media','id','disabled'],
    }));
  }
  function change(source: boolean) { bind(); update(source); }
  bind();
  head.observe(document.head,{childList:true});
  return () => { sources.disconnect(); head.disconnect(); };
}

export function installStorePolicy() {
  const c = ctx();
  const refresh = () => { syncShopStyle(); themeTick.value++; };
  for (const key of ['UI_THEME_CHANGED','APP_READY','SETTINGS_LOADED_AFTER']) {
    if (c.eventTypes[key]) c.eventSource.on(c.eventTypes[key],refresh);
  }
  let seenHostSheet = !!document.getElementById('custom-style');
  const stopWatching = watchSheets(source => {
    if (source) syncShopStyle();
    seenHostSheet ||= !!document.getElementById('custom-style');
    if (source && document.getElementById('stm-studio-covers-style')) applyActiveThemeModsToDom();
    policyTick.value++;
  });
  const dispose = effect(() => {
    void policyTick.value;
    const card = appliedCardTheme.value, name = card || currentStTheme();
    const builtin = lookShown(), enabled = shellOn.value && !builtin;
    return untracked(() => {
      const root = document.documentElement;
      const selected = document.querySelector<HTMLSelectElement>('#themes')?.selectedOptions[0];
      const native = selected?.dataset.themeSource === 'builtin' && (selected.dataset.themeName || selected.value) === name;
      const external = !!card || (!native && (selected?.dataset.themeSource === 'user' || stThemeHasCss()));
      const media = enabled && typeof matchMedia === 'function' ? matchMedia(PAPER_MEDIA) : null;
      const sync = () => batch(() => {
        const prev = paperProfile.peek();
        const p = syncCustomPaper(!!media?.matches,root,enabled);
        const next = policy(builtin,settings(),external,p);
        if (prev.portrait !== p.portrait || next.avatar !== pauseAvatars.peek()) {
          pauseAvatars.value = next.avatar;
          applyBigAvatarToDom();
        }
        if (prev.clock !== p.clock || prev.cycle !== p.cycle || next.thought !== pauseThoughts.peek()) {
          pauseThoughts.value = next.thought;
          document.getElementById('chat')?.dispatchEvent(new Event('stm-thought-apply'));
        }
      });
      sync();
      media?.addEventListener('change',sync);
      // Some hosts restore the active account before they create its style
      // node. Only fill a missing sheet. An empty/disabled editor is deliberate.
      let closed = false, fallback: HTMLStyleElement | undefined;
      const missing = () => !document.getElementById('custom-style') && !document.getElementById('stn-card-look');
      const mayRestore = () => {
        if (seenHostSheet || !missing() || !document.head) return false;
        const active = c.themes?.getActive?.();
        const current = String(c.powerUserSettings?.custom_css ?? '');
        // A known user theme may be selected before its document arrives.
        return isPaperDocument(current) || (!current.trim() &&
          (selected?.dataset.themeSource === 'user' || (active?.name === name && active.source === 'user')));
      };
      if (enabled && !card && !native && name && mayRestore()) {
        void readMissingPaper(name).then(css => {
          if (closed || !css || !mayRestore()) return;
          fallback = document.createElement('style');
          fallback.textContent = css;
          document.head.append(fallback);
          sync();
        }).catch(() => { /* The host will retry through its normal ready event. */ });
      }
      return () => {
        closed = true;
        fallback?.remove();
        media?.removeEventListener('change',sync);
      };
    });
  });
  return () => {
    stopWatching();
    dispose();
    for (const key of ['UI_THEME_CHANGED','APP_READY','SETTINGS_LOADED_AFTER']) {
      if (c.eventTypes[key]) c.eventSource.off?.(c.eventTypes[key],refresh);
    }
    syncCustomPaper(false,document.documentElement,false);
  };
}
