import { readFileSync } from 'node:fs';
import postcss from 'postcss';

// Build the small native-mode sheet from the same rules as the settings page.
// Don't duplicate the full stylesheet or parse the CSSOM on a phone.
export function nativeEntryCss() {
  const result = postcss.root();
  function includeRule(rule, selector = rule.selector) {
    const parent = rule.parent;
    const copy = rule.clone({ selector });
    if (parent.type === 'root') result.append(copy);
    else if (parent.type === 'atrule' && parent.name === 'media' && parent.parent.type === 'root') {
      result.append(parent.clone({ nodes: [copy] }));
    }
  }
  for (const file of ['style.css', 'look/look.css', 'shell/shell.css']) {
    const css = postcss.parse(readFileSync(new URL('../src/' + file, import.meta.url), 'utf8'));
    css.walkAtRules('keyframes', rule => {
      if (rule.params === 'stn-think-spin') result.append(rule.clone());
    });
    css.walkRules(rule => {
      const selector = rule.selector;
      // Reuse the shared theme controls, including the larger mobile hit area,
      // but never style another extension's buttons in the host form.
      if (file === 'style.css') {
        const button = selector.match(/^(?:\.stn-panel (?:\.stn-btn(?:-small)?(?::hover)?), \.stn-scope |:is\(\.stn-panel, \.stn-scope\) )?(\.stn-btn(?:-small)?(?::hover|::after)?)$/);
        if (button) {
          includeRule(rule, '#stn-composer-bar ' + button[1]);
          return;
        }
        if (rule.parent.type === 'root' && rule.selectors.includes('.stn-scope')) {
          includeRule(rule, '#stn-composer-bar');
          return;
        }
      }
      // The main sheet sleeps when all StarPort panels are closed. Scope the
      // few shared progress rules to this task, never to the host's controls.
      if (file === 'style.css' && rule.parent.type === 'root' &&
          /^(?:\.stn-task-progress(?: > progress)?|\.stn-action-feedback(?: > span)?|\.stm-text-btn(?::hover)?)$/.test(selector)) {
        result.append(rule.clone({ selector: '#stn-memory-progress ' + selector }));
        return;
      }
      if (selector.startsWith('.stm-tts-mes-btn') ||
          (selector.startsWith(':is(.mes_text, .TH-streaming)') && selector.includes('custom-stn-think'))) {
        includeRule(rule);
        return;
      }
      if (selector === ':where(:root)') {
        result.append(rule.clone({ selector: ':where(#stm_settings, #stn_settings, #stn-composer-bar)' }));
        // Keep the user's accent inherited from the document, not the default blue.
        const palette = rule.clone({ selector: ':where(#stn-shell-root > .sp-compass)' });
        palette.walkDecls(decl => {
          if (!/^--stnd-(bg[123]|text[12]|line|hairline|accent-soft)$/.test(decl.prop)) decl.remove();
        });
        result.append(palette);
        return;
      }
      if (file === 'shell/shell.css') {
        if (selector.includes('.stn-wand-close')) result.append(rule.clone());
        return;
      }
      if (!/^(?:(:is\(#stm_settings, #stn_settings\)|#stn_settings) |input\.stn-cb\b|\.stn-check-(?:text|row)\b)/.test(selector)) return;
      includeRule(rule);
    });
  }
  // A persistent compass must not keep the complete shell stylesheet active.
  // Reuse its own rules, including small keyboards and coarse-pointer tablets.
  for (const file of ['shell/compass.css', 'ui/viewportHeight.css']) {
    const css = postcss.parse(readFileSync(new URL('../src/' + file, import.meta.url), 'utf8'));
    css.walkRules(rule => {
      const selectors = rule.selectors.filter(s => file === 'shell/compass.css'
        ? s.startsWith('.sp-') : s === '.sp-compass' || s === '.sp-pin .sp-dial');
      if (selectors.length) includeRule(rule, selectors.map(s => ':where(#stn-shell-root) ' + s).join(', '));
    });
  }
  result.append('.sp-compass .sp-filter input { -webkit-user-select: text !important; user-select: text !important; }');
  const composer = postcss.parse(readFileSync(new URL('../src/tools/composer.css', import.meta.url), 'utf8'));
  composer.walkRules(rule => {
    if (rule.selector.includes('#stn-memory-progress') || rule.selector.includes('#stn-composer-entry') ||
        rule.selector.includes('#stn-composer-bar')) includeRule(rule);
  });
  const memory = postcss.parse(readFileSync(new URL('../src/ui/starmem.css', import.meta.url), 'utf8'));
  memory.walkRules(rule => {
    if (rule.parent.type === 'root' && /stm-mem-mes-omit|stn-classic-summary|stn-sjc-clock/.test(rule.selector))
      result.append(rule.clone());
  });
  // These rules are class-gated by the performance switches and must
  // survive suspension of the shell stylesheet in native mode.
  result.append(postcss.parse(readFileSync(new URL('../src/tools/perf.css', import.meta.url), 'utf8')));
  result.walkComments(c => { c.remove(); });
  return result.toString();
}
