// Static stationery decorations and small vector icons.
// Parse inert XML only. Never mount/import nodes into the host or the example;
// inline artwork stays a self-contained image. Downloads are still rasterized.
const svg = 'http://www.w3.org/2000/svg';
const shapes = new Set(['svg','g','use','clipPath','defs','path','circle','ellipse','rect','polygon','line','linearGradient','radialGradient','stop','polyline','text','textPath']);
const numbers = new Set(['height','width','x','y','x1','x2','y1','y2','offset','stop-opacity','r','cx','cy','rx','ry','fill-opacity','stroke-opacity','stroke-width','opacity','font-size','letter-spacing','startOffset']);
const scalar = /^[-+]?(?:\d{1,4}(?:\.\d{1,6})?|\.\d{1,6})%?$/;
function allowed(key:string, v:string, tag:string) {
  if (numbers.has(key)) return scalar.test(v);
  switch (key) {
    case 'xmlns': return tag==='svg' && v===svg;
    case 'viewBox': return tag==='svg' && /^0\s+0\s+\d{1,4}(?:\.\d{1,6})?\s+\d{1,4}(?:\.\d{1,6})?$/.test(v);
    case 'preserveAspectRatio': return tag==='svg' && v==='none';
    case 'vector-effect': return v==='non-scaling-stroke';
    case 'transform': {
      const parts=v.trim().split(/(?<=\))\s*/);
      return parts.length<=4 && parts.every(part=>{
        const op=/^(translate|rotate|scale)\(([^()]{1,48})\)$/.exec(part);
        if (!op) return false;
        const args=op[2].trim().split(/[ ,]+/);
        return (args.length===1 || args.length===(op[1]==='rotate'?3:2)) &&
          args.every(n=>scalar.test(n) && !n.endsWith('%'));
      });
    }
    case 'fill': case 'stroke':
      if (/^url\(#[a-zA-Z_][\w-]{0,59}\)$/.test(v)) return true;
      // Fall through to solid colours.
    case 'stop-color': return /^(?:none|black|white|currentColor|rgba?\([\d.% ,]{3,60}\)|#[\da-f]{3,8})$/i.test(v);
    case 'clip-path': return /^url\(#[\w-]{1,60}\)$/.test(v);
    case 'id': return ['g','clipPath','path','linearGradient','radialGradient'].includes(tag) && /^[\w-]{1,60}$/.test(v);
    case 'href': return (tag==='textPath' || tag==='use') && /^#[\w-]{1,60}$/.test(v);
    case 'dominant-baseline': case 'fill-rule': case 'clip-rule': case 'stroke-linecap': case 'stroke-linejoin': case 'font-style':
    case 'font-family': case 'font-weight': case 'text-anchor': return /^[a-zA-Z0-9 ,_-]{1,90}$/.test(v);
    case 'stroke-dasharray': case 'points': return /^[0-9., +\s-]{1,768}$/.test(v);
    case 'd': return /^[MmZzLlHhVvCcSsQqTtAa0-9., +\s-]{1,12000}$/.test(v) && !/\d{6}/.test(v);
    default: return false;
  }
}

export function ornamentSource(encoded:string, base64=false, side=1024) {
  if (base64) {
    if (encoded.length>43692) return;
    const data=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    if (data.length>32768) return;
    return staticVector(new TextDecoder('utf-8',{fatal:true}).decode(data),side);
  }
  if (encoded.length>32768) return;
  return staticVector(decodeURIComponent(encoded.replace(/%(?![\da-f]{2})/gi,'%25')),side);
}

// Resolve only simple editor-generated .class{fill:#hex} paints. Strip the
// stylesheet before decoding. Never retain arbitrary selectors or CSS.
function staticVector(xml:string,side=1024) {
  xml=xml.trim();
  if (/<[!?]|&(?!amp;)|\\|(?:javascript|data):/i.test(xml) || !xml.startsWith('<svg ')) return;
  const root=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
  // Capture the base pose, never run author animations.
  for (const motion of root.querySelectorAll('animate,animateTransform,animateMotion')) motion.remove();
  const nodes=[root,...Array.from(root.querySelectorAll('*'))];
  if (root.localName!=='svg' || nodes.length>192 || (root.textContent?.length||0)>500) return;
  const fills=new Map<string,string>();
  for (const style of root.querySelectorAll('style')) {
    if (style.namespaceURI!==svg || style.attributes.length || style.children.length) return;
    const unknown=(style.textContent||'').replace(/\.([\w-]{1,64})\s*\{\s*fill\s*:\s*(#[\da-f]{3,8})\s*;?\s*\}/gi,
      (_,name,paint)=>{fills.set(name,paint);return '';});
    if (unknown.trim()) return;
    style.remove();
  }
  // Purely descriptive editor metadata has no effect on a raster image.
  for (const key of ['role','aria-label','aria-hidden']) root.removeAttribute(key);
  if (!fills.size) root.removeAttribute('class');
  root.removeAttribute('id');
  root.removeAttribute('data-name');
  for (const node of nodes) {
    if (node.tagName==='style') continue;
    if (node.hasAttribute('class')) {
      const paint=fills.get(node.getAttribute('class')!);
      if (!paint) return;
      node.removeAttribute('class');
      node.setAttribute('fill',paint);
    }
    if (node.namespaceURI!==svg || !shapes.has(node.tagName) || (node!==root && node.tagName==='svg')) return;
    for (const a of Array.from(node.attributes)) {
      if (!allowed(a.name,a.value,node.tagName)) return;
    }
  }
  // References never leave this SVG. Bound expansion and exclude cycles
  // (including indirect ones through a group or clip path).
  let expanded=nodes.length;
  for (const node of nodes) {
    const clip=node.getAttribute('clip-path');
    if (clip) {
      const target=root.querySelectorAll('clipPath');
      const mask=Array.from(target).find(n=>n.id===clip.slice(5,-1));
      if (!mask || mask.querySelector('use,[clip-path]') || mask.hasAttribute('clip-path')) return;
      expanded+=mask.querySelectorAll('*').length;
    }
    if (node.tagName==='use') {
      const id=node.getAttribute('href')?.slice(1);
      const target=id && nodes.find(n=>n.id===id);
      if (!target || !['g','path'].includes(target.tagName) || target.querySelector('use')) return;
      expanded+=1+target.querySelectorAll('*').length;
    }
    if (expanded>1024) return;
  }
  if (!root.hasAttribute('viewBox')) {
    const w=root.getAttribute('width'),h=root.getAttribute('height');
    if (!w || !h || !/^\d{1,3}$/.test(w) || !/^\d{1,3}$/.test(h)) return;
    root.setAttribute('viewBox','0 0 '+w+' '+h);
  }
  const [, ,w,h]=(root.getAttribute('viewBox')||'').split(/\s+/).map(Number);
  if (!(w>0&&h>0&&w<=4096&&h<=4096)) return;
  const scale=Math.min(2,side/Math.max(w,h));
  const width=Math.ceil(w*scale),height=Math.ceil(h*scale);
  root.setAttribute('width',String(width));root.setAttribute('height',String(height));
  return {src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(root)),w:width,h:height};
}

export async function rasterVector(data:Uint8Array,signal:AbortSignal) {
  if (data.length>32768 || signal.aborted) return;
  return raster(staticVector(new TextDecoder('utf-8',{fatal:true}).decode(data)),signal);
}
async function raster(shape:ReturnType<typeof ornamentSource>, signal:AbortSignal) {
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
  // A complete toolbar, message controls and borders can use dozens of
  // different icons. Share duplicates and bound both count and raster cost.
  const entries=new Map<string,number>();
  let skipped=0;
  const rewritten=css.replace(/url\(\s*(["']?)data:image\/svg\+xml(?:;charset=utf-8|;utf8)?(;base64)?,([^\r\n]{1,43692}?)\1\s*\)/gi,
    (_,quote,base64,encoded:string)=>{
      const key=(base64?'b':'u')+encoded;
      if (!entries.has(key)) {
        if (entries.size>=320) { skipped++; return 'none'; }
        entries.set(key,entries.size);
      }
      return 'var(--stn-preview-art-'+entries.get(key)+')';
    });
  let vars='',loaded=0,pixels=0;
  // Share pixels across a whole icon set, including 200+ glyph themes.
  const side=Math.min(1024,Math.floor(Math.sqrt(8*1024*1024/Math.max(1,entries.size))));
  for (const [key,i] of entries) {
    if (signal.aborted) break;
    try {
      const shape=ornamentSource(key.slice(1),key[0]==='b',side);
      if (!shape || pixels+shape.w*shape.h>8*1024*1024) continue;
      pixels+=shape.w*shape.h;
      // Preserve vector edges and local references until the final scene is
      // painted. No per-icon image, canvas, PNG or asynchronous decode.
      vars+='--stn-preview-art-'+i+':url("'+shape.src+'");';
      loaded++;
    } catch { /* A bad ornament must not prevent the remaining sheet from loading. */ }
  }
  return {css:rewritten, styles:vars?':root{'+vars+'}':'',loaded,skipped:skipped+entries.size-loaded};
}
