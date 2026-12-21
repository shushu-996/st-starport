import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { transformSync } from 'esbuild';

// Compile from the same sources as the full UI. Filter selector lists individually,
// retaining source order, media/container queries and complete referenced animations.
// No CSSOM scans or per-floor stylesheet changes in the browser.
function subset(file, select, animations = []) {
  const css = postcss.parse(readFileSync(new URL('../src/' + file, import.meta.url), 'utf8'));
  function prune(container) {
    container.each(node => {
      if (node.type === 'rule') {
        const selectors = node.selectors.map(s => select(s, node)).filter(Boolean);
        if (selectors.length) node.selectors = selectors;
        else node.remove();
      } else if (node.type === 'atrule' && ['media', 'container', 'supports'].includes(node.name)) {
        prune(node);
        if (!node.nodes.length) node.remove();
      } else if (node.type !== 'atrule' || node.name !== 'keyframes' || !animations.some(re => re.test(node.params))) {
        node.remove();
      }
    });
  }
  prune(css);
  css.walkComments(c => c.remove());
  return css;
}

function controls(s) {
  if (s === ':root') return ':where(.stn-scope)';
  if (/^(?::is\(#stm_settings, #stn_settings\)|#stn_settings) /.test(s)) return s;
  if (s.startsWith(':where(#stn-root,') && s.includes('input:not(')) return s;
  if (s.startsWith(':is(.mes_text, .TH-streaming)') && s.includes('custom-stn-think')) return s;
  if (s.startsWith('#toast-container .stn-up-') || s.startsWith('#chat .mes .mes_text .stm-para-')) return s;
  if (/^body:not\(\.stn-shell\) \.stm-(?:multisel-bar|voice-player)/.test(s)) return s;
  if (s.startsWith('#stn-theme-undo-stack') || s.startsWith('.stn-theme-undo-')) return s;
  if (/^\.stm-(?:voice-player|tts-mes-btn|para-|subapi-|sel-|multisel-|text-btn|rsp-scope-seg|search-box|search-clear)/.test(s)) return s;
  if (/^\.stn-(?:titlebar|dialog-bar|dialog-actions|menu\b|spin\b|think-spin|task-progress|action-feedback|card-section|field\b|check-text|check-row)/.test(s)) return s;
  if (s === '.stn-scope' || s.startsWith('input.stn-cb') || s.startsWith('.stn-scope input:not(')) return s;
  if (s === ':is(.stn-panel, .stn-scope)') return '.stn-scope';
  if (s.startsWith('.stn-more') || s === '.stn-asheet-wrap') return s;
  if (/^\.stn-(btn\b|iconbtn\b|input\b|select\b|muted\b|tag\b|hint\b|close\b)/.test(s)) return ':where(.stn-scope) ' + s;
  if (/^(?:\.stn-scope |:is\(\.stn-panel, \.stn-scope\))/.test(s) &&
      /(?:stn-(btn|iconbtn|card-section|dialog-actions)|text_pole|select)/.test(s)) return s;
  if (s.startsWith(':is(.stn-panel, .stn-sheet, .stm-modal-card, .stm-nai-sheet, .stm-para-sheet,')) {
    return ':is(.stm-para-sheet,.stn-menu-portal,.stn-asheet,.stn-float-menu,.stm-pw-modal-card)';
  }
  // The composer uses the shared API dialog frame, not the API workbench.
  if (s.includes('.stm-api-v5-dialog') && !s.startsWith('html') && !s.includes('.stm-navb-')) return s;
}

// Embedded illustrations and status strips, including the editor, lightbox,
// version picker, quota and all three bonus decks. Never include gallery/studio pages.
function artwork(s) {
  if (/^\.stm-(?:mes-illust-btn|illust-(?:mount|status-mount|card|img-wrap|bar|meta|caption|actions|edit|raw-preview|collapsed)|img-|orb-star|card-regen-status|ver-|floor-|stop-btn|card-quota-|lightbox|bbx-)/.test(s)) return s;
  if (/^\.stm-nai-(?:card-spend|quota-items|quota-strip|q-|tier-badge)/.test(s)) return s;
  if (s.startsWith(':is(.stm-illust-studio, .stm-illust-editor-grid,')) {
    return s.replace(/^:is\([^)]+\)/, '.stm-illust-editor-grid');
  }
  if (/^\.stm-(?:folder-pills|pill\b)/.test(s)) return ':where(.stn-scope) ' + s;
}

export function nativeEntryCss() {
  const result = postcss.root();
  const append = (...args) => result.append(subset(...args));
  append('style.css', controls, [/^stn-think-spin$/, /^stm-voice-pulse$/, /^stn-theme-undo-count$/]);
  append('ui/StarSelect.css', s => s.includes('dialog.stn-choice-dialog') && s);
  append('shell/shell.css', s => {
    if (s === ':root') return '.stn-scope';
    if (/^\.stn-(?:asheet|float-menu|action-pop)/.test(s)) return s;
    if (s.includes('.stn-wand-close')) return s;
    if (s.startsWith('.stn-icon-btn')) return ':where(.stm-catalog-sheet) ' + s;
  });
  append('look/look.css', (s, rule) => {
    if (s === ':where(:root)') {
      // Keep the user's accent from look.ts and don't set variables on the host.
      rule.walkDecls('--stnd-accent', d => d.remove());
      return ':where(#stm_settings,#stn_settings,.stn-scope,.stn-asheet,.stn-float-menu,#stn-shell-root > .sp-compass,#st_pw_return_pill,#stn-theme-undo-stack)';
    }
    if (s.includes('body.stn-ink-') && s.endsWith('.stn-scope)')) return s;
  });
  append('ui/illust.css', artwork, [/^stm-(pulse|rail-unfurl|bbx-)/]);
  append('ui/starmem.css', s => /stm-mem-mes-omit|stn-classic-summary|stn-sjc-clock/.test(s) && s);
  append('ui/navigationRefresh.css', s => s.startsWith('.stm-rsp-scope-seg') && s);
  append('ui/studioMobile.css', s => (s.includes('.stm-sel-illust-') || s === '.stn-scope button.stm-subapi-select') && s);
  // Keep command sizing local. The full sheet declares the cap on the host body.
  const commands = subset('shell/commands.css', s => s === 'body' && '.stn-scope');
  commands.first.each(node => {
    if (node.type !== 'rule') return;
    const command = node.selectors.find(s => s.startsWith('& :is(') && s.includes('.stn-scope'));
    if (!command) { node.remove(); return; }
    node.selector = command.replace(/^& :is\([^)]+\)/, 'body .stn-scope');
    result.append(node);
  });
  result.append(commands);
  append('shell/compass.css', s => s.startsWith('.sp-') && ':where(#stn-shell-root) ' + s);
  append('ui/viewportHeight.css', s => (s === '.sp-compass' || s === '.sp-pin .sp-dial') && ':where(#stn-shell-root) ' + s);
  append('ui/paperUpgrade.css', s => s);
  append('ui/personaWeaver.css', s => (/^\.stm-pw-(modal-|mode-seg|link-btn|diff-|action-foot)/.test(s) ||
    s.includes('.stm-pw-modal-card') || s === 'body:not(.stn-shell) .stm-pw-modal-backdrop') && s);
  append('ui/versionCompare.css', s => s);
  append('ui/illustMobileSheet.css', s => s);
  append('ui/pages/AppearanceFold.css', s => /^(?:details\.stm-appearance-fold|\.stm-(?:appearance-|fold-actions))/.test(s) && s);
  append('ui/pages/pluginDetail.css', s => s === '#stm_settings .stm-plugin-short' && s);
  append('tools/composer.css', s => s);
  append('tools/perf.css', s => s);
  append('bundled/wardrobe.css', s => {
    if (s === ':root') return ':where(#st_pw_return_pill)';
    if (s === ':root[data-st-pw-theme="light"]') return s + ' :where(#st_pw_return_pill)';
    if (s.startsWith('.st-pw-return-pill') || s === '.st-pw-hidden') return s;
  });
  append('bundled/stitcher.css', s => s === '.st-ps-modal-root[hidden]' && s);
  return transformSync(result.toString(), { loader: 'css', minify: true, charset: 'utf8' }).code;
}
