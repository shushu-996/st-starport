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
  // These rules are class-gated by the performance switches and must
  // survive suspension of the shell stylesheet in native mode.
  result.append(postcss.parse(readFileSync(new URL('../src/tools/perf.css', import.meta.url), 'utf8')));
  result.walkComments(c => { c.remove(); });
  return result.toString();
}
