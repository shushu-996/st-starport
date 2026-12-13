import type {StTheme} from '../../../look/look';
import {previewStyle, type PreviewPalette} from '../ThemePreviewStyle';
import {previewCssLimit} from '../ThemePreviewCss';
import {inlineOrnaments} from './ornaments';
import {loadPreviewAssets} from './assets';

// Only explicit preview actions call this. The iframe and the thumbnail
// receive the exact same sanitized CSS, local art, and checked fonts.
export async function preparePreview(theme: StTheme, mods: Partial<PreviewPalette>|undefined, signal: AbortSignal, displayedHosts: readonly string[]) {
  const source=typeof theme.custom_css==='string' ? theme.custom_css.slice(0,previewCssLimit) : '';
  try {
    const assets=await loadPreviewAssets(source,signal,displayedHosts);
    if (signal.aborted) return;
    const art=await inlineOrnaments(assets.css,signal);
    if (signal.aborted) return;
    const style=previewStyle({...theme,custom_css:art.css},mods);
    return {...style, custom:!!source.trim() || style.custom, css:art.styles+assets.fonts+style.css,
      partial:!!(assets.skipped || art.skipped), remote:assets.loaded>0};
  } catch {
    if (!signal.aborted) return {...previewStyle(theme,mods),partial:true,remote:false};
  }
}
