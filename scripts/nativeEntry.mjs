import { readFileSync } from 'node:fs';
import postcss from 'postcss';

// Build the small native-mode sheet from the same rules as the settings page.
// Don't duplicate the full stylesheet or parse the CSSOM on a phone.
export function nativeEntryCss() {
  const result = postcss.root();
  for (const file of ['style.css', 'look/look.css', 'shell/shell.css']) {
    const css = postcss.parse(readFileSync(new URL('../src/' + file, import.meta.url), 'utf8'));
    css.walkRules(rule => {
      const selector = rule.selector;
      // The main sheet sleeps when all StarPort panels are closed. Scope the
      // few shared progress rules to this task, never to the host's controls.
      if (file === 'style.css' && rule.parent.type === 'root' &&
          /^(?:\.stn-task-progress(?: > progress)?|\.stn-action-feedback(?: > span)?|\.stm-text-btn(?::hover)?)$/.test(selector)) {
        result.append(rule.clone({ selector: '#stn-memory-progress ' + selector }));
        return;
      }
      if (selector.startsWith('.stm-tts-mes-btn') || (rule.parent.type === 'root' &&
          selector.startsWith(':is(.mes_text, .TH-streaming)') && selector.includes('custom-stn-think'))) result.append(rule.clone());
      if (selector === ':where(:root)') {
        result.append(rule.clone({ selector: ':where(#stm_settings, #stn_settings)' }));
        return;
      }
      if (file === 'shell/shell.css') {
        if (selector.includes('.stn-wand-close')) result.append(rule.clone());
        return;
      }
      if (!/^(?:(:is\(#stm_settings, #stn_settings\)|#stn_settings) |input\.stn-cb\b|\.stn-check-(?:text|row)\b)/.test(selector)) return;
      const parent = rule.parent;
      if (parent.type === 'root') result.append(rule.clone());
      else if (parent.type === 'atrule' && parent.name === 'media' && parent.parent.type === 'root') {
        result.append(parent.clone({ nodes: [rule.clone()] }));
      }
    });
  }
  const composer = postcss.parse(readFileSync(new URL('../src/tools/composer.css', import.meta.url), 'utf8'));
  composer.walkRules(rule => {
    if (rule.selector.includes('#stn-memory-progress') || rule.selector.includes('#stn-composer-entry') ||
        rule.selector.includes('#stn-composer-bar')) result.append(rule.clone());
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
