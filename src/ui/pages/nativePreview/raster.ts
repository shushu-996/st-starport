import type {BatchPictures} from './assets';
import type {StTheme} from '../../../look/look';
import type {PreviewPalette} from '../ThemePreviewStyle';
import {nativeDocument, hasLens} from './index';
import {preparePreview} from './prepare';

type Ready = {displayImages?:readonly {url:string;slot:number}[]; noPictures?:boolean; css:string; missing?:string; artwork?:number; hasPalette?:boolean; partial:boolean; remote?:boolean; hasStyle?:boolean; custom?:boolean; cssApplied?:boolean};
const maxBytes=36*1024;
// Tall portrait crop: at 390 px a photo-style avatar can fill a whole
// 480 px card. Keep both chrome bars and several messages visible together.
const width=390, height=936;

// SVG foreignObject gets a nested HTML viewport rather than a browser root.
// Keep its dimensions explicit: Luker otherwise paints an empty canvas.
// Do not mutate the real preview, remove its CSP, or insert a live DOM node.
function snapshotImage(markup:string) {
  const doc=new DOMParser().parseFromString(markup,'text/html');
  const sizing=doc.createElement('style');
  sizing.textContent=`svg:root{width:${width}px!important;height:${height}px!important;display:block!important;position:static!important;overflow:hidden!important}foreignObject{width:${width}px!important;height:${height}px!important;display:block!important}html{--stn-snapshot-vw:${width/100}px;width:${width}px;height:${height}px}`;
  doc.head.append(sizing);
  const page=new XMLSerializer().serializeToString(doc.documentElement);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <foreignObject width="${width}" height="${height}">${page}</foreignObject></svg>`;
  const img=new Image();
  img.referrerPolicy='no-referrer';
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  return img;
}

async function encode(img:HTMLImageElement,signal:AbortSignal,detail:boolean) {
  const canvas=document.createElement('canvas');
  // Use the exact mobile viewport at native 1:1 size. Enlarging the SVG's
  // viewport to 2x fires desktop media queries and crops the phone layout.
  canvas.width=detail ? width : 150;canvas.height=detail ? height : 360;
  const g=canvas.getContext('2d',{willReadFrequently:true});
  if (!g) return;
  g.imageSmoothingQuality='high';
  g.drawImage(img,0,0,canvas.width,canvas.height);
  const data=g.getImageData(0,0,canvas.width,canvas.height).data;
  // Some WebViews don't paint foreignObject content. Never cache a blank
  // or transparent result or substitute an unrelated illustration.
  let min=255,max=0,count=0;
  for (let i=0;i<data.length;i+=4) {
    if (data[i+3]<16) continue;
    const value=(data[i]*3+data[i+1]*6+data[i+2])/10;
    min=Math.min(min,value);max=Math.max(max,value);count++;
  }
  if (count<1000 || max-min<8) return;
  for (const quality of detail ? [.94,.84,.72] : [.84,.68,.5]) {
    if (signal.aborted) return;
    const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',quality));
    if (blob && blob.size>0 && blob.size<=(detail ? 1536*1024 : maxBytes)) return blob;
  }
}

export async function rasterizePreview(theme:StTheme, mods:Partial<PreviewPalette>|undefined,
  signal:AbortSignal, displayedHosts:readonly string[], prepared?:Ready, detail=false, includeHD=false,batch?:BatchPictures):Promise<{online?:boolean; image?:Blob; hd?:Blob; issue?:string; artwork?:number}|undefined> {
  if (signal.aborted) return;
  const style=prepared ?? await preparePreview(theme,mods,signal,displayedHosts,'thumbnail',batch);
  if (!style || signal.aborted) return;
  // A failed font, icon or secondary background must not discard a usable
  // native scene. Keep the exact same sanitized output as the open viewer.
  const issue=style.partial ? (style.missing || '部分素材')+'未载入' : undefined;
  // A display-only source may supply the decorations in an isolated viewer.
  // Save only a local base thumbnail in that case, never a fake HD capture.
  const online=!!style.displayImages?.length && !!style.cssApplied &&
    'credentialless' in document.createElement('iframe');
  if ((style.noPictures && (!online || detail)) || (!hasLens(theme) && !style.hasStyle)) {
    return {issue:issue || '未识别到可预览的样式'};
  }
  const trt=Boolean((window as Window & {__TAURITAVERN__?:unknown}).__TAURITAVERN__);
  const markup=await nativeDocument(theme,style.css,0,trt);
  if (signal.aborted) return;
  const img=snapshotImage(markup);
  const stop=()=>img.removeAttribute('src');
  const timer=setTimeout(stop,12000);
  signal.addEventListener('abort',stop,{once:true});
  try {
    await img.decode();
    if (!signal.aborted) {
      const image=await encode(img,signal,detail);
      if (image) {
        // Use the same decoded scene for both sizes, even with slow fonts.
        const hd=includeHD && !online && !signal.aborted ? await encode(img,signal,true).catch(()=>undefined) : undefined;
        return {image,hd,online,issue,artwork:style.artwork};
      }
    }
  } catch { return; }
  finally { clearTimeout(timer); signal.removeEventListener('abort',stop); stop(); }
}
