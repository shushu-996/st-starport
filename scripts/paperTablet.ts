import type { Plugin } from 'postcss';

// Reuse Starport's compact layout on touch tablets without changing the
// desktop breakpoints of other themes. Qualify only top-level selectors.
export const paperTablet: Plugin = {
  postcssPlugin: 'starport-paper-tablet',
  AtRule: {
    media(rule) {
      if (!/^(?:screen and )?\(max-width:\s*1000px\)$/.test(rule.params)) return;
      const tablet = rule.clone({params:'(min-width: 1001px) and (max-width: 1440px) and (pointer: coarse)'});
      const scope = ':where([data-stn-template="paper"])';
      tablet.walkRules(child => {
        if (child.parent?.type === 'rule') return;
        child.selectors = child.selectors.map(s =>
          /^(html|:root)\b/.test(s) ? s.replace(/^(html|:root)/, '$1'+scope) : 'html'+scope+' '+s);
      });
      rule.after(tablet);
    },
  },
};
