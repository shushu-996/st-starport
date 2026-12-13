// A narrow subset of embedded, percent-encoded stationery decorations.
// Parse inert XML only. Never mount/import nodes into the host or the example;
// only an independently re-encoded PNG crosses the preview boundary.
const svg = 'http://www.w3.org/2000/svg';
const shapes = new Set(['svg','g','defs','path','circle','polyline','text','textPath']);
const numbers = new Set(['height','width','x','y','r','cx','cy','stroke-width','opacity','font-size','letter-spacing','startOffset']);
const scalar = /^[-+]?(?:\d{1,4}(?:\.\d{1,6})?|\.\d{1,6})%?$/;
function allowed(key:string, v:string, tag:string) {
  if (numbers.has(key)) return scalar.test(v);
  switch (key) {
    case 'xmlns': return tag==='svg' && v===svg;
    case 'viewBox': return tag==='svg' && /^0\s+0\s+\d{1,4}\s+\d{1,4}$/.test(v);
    case 'fill': case 'stroke': return /^(?:none|#[\da-f]{3,8})$/i.test(v);
    case 'id': return tag==='path' && /^[\w-]{1,60}$/.test(v);
    case 'href': return tag==='textPath' && /^#[\w-]{1,60}$/.test(v);
    case 'stroke-linecap': case 'stroke-linejoin': case 'font-style':
    case 'font-family': case 'font-weight': case 'text-anchor': return /^[a-zA-Z0-9 ,_-]{1,90}$/.test(v);
    case 'stroke-dasharray': case 'points': return /^[0-9., +\s-]{1,768}$/.test(v);
    case 'd': return /^[MmZzLlHhVvCcSsQqTtAa0-9., +\s-]{1,12000}$/.test(v) && !/\d{6}/.test(v);
    default: return false;
  }
}

export function ornamentSource(encoded:string) {
  if (encoded.length>32768) return;
  const xml=decodeURIComponent(encoded);
  if (/<[!?]|&(?!amp;)|[()\\]|(?:javascript|data):/i.test(xml) || !xml.startsWith('<svg ')) return;
  const root=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
  const nodes=[root,...Array.from(root.querySelectorAll('*'))];
  if (root.localName!=='svg' || nodes.length>64 || (root.textContent?.length||0)>500) return;
  for (const node of nodes) {
    if (node.namespaceURI!==svg || !shapes.has(node.tagName) || (node!==root && node.tagName==='svg')) return;
    for (const a of Array.from(node.attributes)) {
      if (!allowed(a.name,a.value,node.tagName)) return;
    }
  }
  const [, ,w,h]=(root.getAttribute('viewBox')||'').split(/\s+/).map(Number);
  if (!(w>0&&h>0&&w<=512&&h<=512)) return;
  root.setAttribute('width',String(2*w));root.setAttribute('height',String(2*h));
  return {src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(root)),w:2*w,h:2*h};
}

async function raster(encoded:string, signal:AbortSignal) {
  const shape=ornamentSource(encoded);
  if (!shape || signal.aborted) return;
  const image=new Image();
  image.referrerPolicy='no-referrer';
  image.src=shape.src;
  await image.decode();
  if (signal.aborted) return;
  const canvas=document.createElement('canvas');
  canvas.width=shape.w;canvas.height=shape.h;
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  ctx.drawImage(image,0,0);
  const data=canvas.toDataURL('image/png');
  if (data.startsWith('data:image/png;base64,') && data.length<320000) return data;
}

export async function inlineOrnaments(css:string, signal:AbortSignal) {
  const entries:string[]=[];
  const rewritten=css.replace(/url\(\s*(["'])data:image\/svg\+xml(?:;charset=utf-8|;utf8)?,([^\r\n]{1,32768}?)\1\s*\)/gi,(_s, _quote, encoded:string)=>{
    if (entries.length>=8) return 'none';
    const i=entries.push(encoded)-1;
    return 'var(--stn-preview-art-'+i+')';
  });
  let vars='',loaded=0;
  for (const [i,encoded] of entries.entries()) {
    if (signal.aborted) break;
    try {
      const png=await raster(encoded,signal);
      if (png) {vars+='--stn-preview-art-'+i+':url("'+png+'");';loaded++;}
    } catch { /* A bad ornament must not prevent the remaining sheet from loading. */ }
  }
  return {css:rewritten, styles:vars?':root{'+vars+'}':'',loaded,skipped:entries.length-loaded};
}
