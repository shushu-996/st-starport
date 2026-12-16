import type { Plugin } from 'postcss';

// Pre-120 Chromium accepts mask declarations but needs the WebKit form on HTML.
// Keep the standard rule last, including resets for indeterminate checkboxes.
export const webkitMasks: Plugin = {
  postcssPlugin: 'starport-webkit-masks',
  Declaration(decl) {
    if (decl.prop !== 'mask' && decl.prop !== 'mask-image') return;
    const prop = '-webkit-' + decl.prop;
    const previous = decl.prev();
    if (previous?.type === 'decl' && previous.prop === prop) return;
    decl.cloneBefore({ prop });
  },
};
