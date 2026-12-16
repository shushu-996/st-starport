import type { Plugin, Rule } from 'postcss';

// Map legacy labels at their declaration, so a tool keeps its own specificity
// and portals work outside the sheet. Only the desktop paper shell defines
// these variables. Other layouts get the exact original value.
const component = /\.(?:stm-|stn-|st-ps-|st-pw-|sp-v-|sp-im-|sp-gr\b|mem-|ff-palette-)/;
const artwork = /::(?:before|after)|\.(?:fa[srbld]?\b|fa-)|(?:^|[ >+~])(?:i|svg)\b|-(?:icon|ico|glyph|emoji|art|sticker|chevron|chev)(?:\b|$)/;

export const paperMenu: Plugin = {
  postcssPlugin: 'starport-paper-menu',
  Once(root) {
    root.walkDecls('font-size', decl => {
      const match = /^(\d*\.?\d+)(px|rem)$/.exec(decl.value);
      if (!match) return;
      const px = Number(match[1]) * (match[2] === 'rem' ? 16 : 1);
      if (px < 10 || px > 20 || decl.parent?.type !== 'rule') return;
      let rule: Rule = decl.parent;
      // Resolve nested selectors only as far as their owning component.
      while (rule.selector.includes('&') && rule.parent?.type === 'rule') rule = rule.parent;
      if (!rule.selectors.every(s => component.test(s)) ||
          artwork.test(decl.parent.selector) || /#chat\b|\.mes_text\b/.test(rule.selector)) return;
      const role = px <= 12 ? 'note' : px <= 14 ? 'tool' : 'label';
      decl.value = `var(--stn-paper-${role},${decl.value})`;
    });
  },
};
