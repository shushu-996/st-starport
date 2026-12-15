import type { Plugin } from 'postcss';

// Only single-colour UI surfaces. Existing illustrations, masks, gradients,
// accent fills and background-color declarations keep their own image layer.
const surfaces = new Set(`
  g1 g2 g3 g2h g2-hover stnd-bg1 stnd-bg2 stnd-bg3 stnd-bg2-hover stnd-canvas stnd-canvas-solid
  stm-surface-1 stm-surface-2 stm-surface-2h stm-surface-3 stn-soft drawer-wash
  stm-dw-card stm-dw-card-h stm-ft-wash studio-card studio-soft api-panel api-soft
  mem-card mem-soft mem-tint mem-seg im-card im-soft im-tint im-seg bb-card bb-soft bb-tint
  sp-paper sp-card sp-field tr-bg tr-card tr-tint td-bg td-soft vc-card dir-field dir-tint
  psf-surface psf-soft psf-editor ps-mob-card ps-mob-soft manage-surface manage-soft
  ps-bg-input ps-bg-input-focus ps-bg-canvas ps-bg-card ps-bg-track ps-bg-button ps-bg-button-hover
  ps-bg-surface ps-bg-surface-raised ps-bg-header ps-bg-footer ps-bg-popover-head
  st-pw-dialog-bg st-pw-card-bg st-pw-card-inner-bg st-pw-header-bg st-pw-input-bg st-pw-hover-bg
  st-pw-selected-bg st-pw-badge-bg st-pw-pill-bg pw-quiet-fill pw-mob-card pw-mob-soft
`.trim().split(/\s+/));

export const paperGrain: Plugin = {
  postcssPlugin: 'starport-paper-surfaces',
  Declaration: {
    background(decl) {
      const token = /^var\(--([\w-]+)(?:,\s*(?:#[\da-f]{3,8}|var\(--[\w-]+\)))?\)$/i.exec(decl.value)?.[1];
      if (!token || !surfaces.has(token)) return;
      // Empty fallback leaves the original shorthand unchanged on all other themes.
      decl.value = 'var(--stn-surface-grain,) ' + decl.value;
    },
  },
};
