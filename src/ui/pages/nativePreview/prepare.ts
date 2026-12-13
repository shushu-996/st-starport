import type {BatchPictures} from './assets';
import type {StTheme} from '../../../look/look';
import {previewStyle, type PreviewPalette} from '../ThemePreviewStyle';
import {previewCssLimit} from '../ThemePreviewCss';
import {inlineOrnaments} from './ornaments';
import {loadPreviewAssets} from './assets';

// Only explicit preview actions call this. The iframe and the thumbnail
// receive the exact same sanitized CSS, local art, and checked fonts.
export async function preparePreview(theme: StTheme, mods: Partial<PreviewPalette>|undefined, signal: AbortSignal, displayedHosts: readonly string[], mode:'viewer'|'thumbnail'|'draft'='thumbnail', batch?:BatchPictures) {
  const source=typeof theme.custom_css==='string' ? theme.custom_css.slice(0,previewCssLimit) : '';
  try {
    const assets=await loadPreviewAssets(source,signal,displayedHosts,mode,batch);
    if (signal.aborted) return;
    const art=await inlineOrnaments(assets.css,signal);
    if (signal.aborted) return;
    const style=previewStyle({...theme,custom_css:art.css},mods);
    const incomplete=assets.loadedImages<assets.totalImages;
    const pictureNote=incomplete ? '外链图片 '+assets.loadedImages+'/'+assets.totalImages+(assets.limited?'（图床限流 429）':assets.timedOut?'（超时）':'') : '图片';
    const missing=[assets.missingImage && pictureNote,assets.missingFont && '字体',art.skipped && '装饰'].filter(Boolean).join('、');
    return {...style, noPictures:incomplete && !assets.loadedImages, outage:assets.outage, displayImages:assets.displayImages, missing, artwork:assets.imageCount+art.loaded, custom:!!source.trim() || style.custom, css:art.styles+assets.fonts+style.css,
      partial:!!(assets.skipped || art.skipped), remote:assets.loaded>0};
  } catch {
    if (!signal.aborted) return {...previewStyle(theme,mods),noPictures:true,outage:false,displayImages:[],partial:true,remote:false,missing:'主题素材',artwork:0};
  }
}
