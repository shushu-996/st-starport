// The parent owns data-module. Themes use a single image map regardless
// of where the component is mounted. Plain themes keep the native glyph.
export function ModuleArt({fallback}: {fallback?: string}) {
  return <i data-stn-part="module-art" aria-hidden="true"
    class={'stm-paper-module-art' + (fallback ? ' fa-solid fa-fw ' + fallback : '')}/>;
}
