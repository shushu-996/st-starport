// Build a second, static stylesheet from CSSOM. The source sheet is never
// adopted, attached, or used as HTML. Constructed sheets discard @import.
// Keep this safe even in the thumbnail path, which does not rely on frame CSP.
export const previewCssLimit = 524288;
const properties = /^(?:--[\w\u0080-\uffff-]+|(?:(?:-webkit-)?mask|background|border|margin|padding|outline|font|text|flex|grid|overflow|inset|align|justify|place|list-style|scrollbar|column|row|object|word|transform|box)(?:-[a-z-]+)?|(?:min-|max-)?(?:width|height|inline-size|block-size)|color|opacity|display|visibility|position|top|bottom|right|left|z-index|float|clear|order|gap|line-height|letter-spacing|white-space|white-space-collapse|container(?:-name|-type)?|contain|content-visibility|contain-intrinsic-width|contain-intrinsic-height|backface-visibility|-webkit-box-orient|vertical-align|aspect-ratio|content|quotes|accent-color|caret-color|appearance|resize|isolation|mix-blend-mode|filter|backdrop-filter|clip-path|rotate|scale|translate|fill|stroke|(?:-webkit-)(?:text-fill-color|text-stroke|backdrop-filter|background-clip|line-clamp))$/;
const functions = /^(?:var|calc|min|max|clamp|round|rgba?|hsla?|hwb|oklch|oklab|lab|lch|color|color-mix|light-dark|(?:repeating-)?(?:linear|radial|conic)-gradient|(?:translate|scale|rotate|skew)(?:x|y|z|3d)?|matrix|inset|polygon|circle|ellipse|minmax|fit-content|repeat|blur|brightness|contrast|drop-shadow|grayscale|hue-rotate|invert|opacity|saturate|sepia)$/i;
const shorthands = ['background','background-position','mask','mask-position','-webkit-mask','border','border-top','border-bottom','border-left','border-right','border-radius','border-color','padding','margin','inset','font','flex','flex-flow','grid','gap','outline','text-decoration'];
// Only a complete, size-limited inline background; never preserve a URL
// outside this grammar. Bound both encoded length and decoded dimensions.
function inlinePhoto(value:string) {
  if (value.length>131072) return false;
  const match=/^url\((["']?)data:image\/(png|jpeg);base64,([a-zA-Z0-9+/]+={0,2})\1\)$/.exec(value);
  if (!match) return false;
  try {
    const data=atob(match[3]);
    const n=(i:number)=>data.charCodeAt(i)*256+data.charCodeAt(i+1);
    const valid=(w:number,h:number)=>w>0&&h>0&&w<=2048&&h<=2048&&w*h<=2097152;
    if (match[2]==='png') {
      return data.startsWith('\x89PNG\r\n\x1a\n\x00\x00\x00\x0dIHDR') && !data.includes('acTL')
        && data.endsWith('IEND\xaeB\x60\x82') && !n(16)&&!n(20)&&valid(n(18),n(22));
    }
    if (!data.startsWith('\xff\xd8') || !data.endsWith('\xff\xd9')) return false;
    for (let i=2;i<data.length-9 && data.charCodeAt(i)===255;) {
      const marker=data.charCodeAt(i+1), size=n(i+2);
      if (size<2 || size+i+2>data.length) return false;
      if (marker===192 || marker===194) return size>=8&&valid(n(i+7),n(i+5));
      if (marker===218 || marker===217) return false;
      i+=size+2;
    }
  } catch { /* malformed data */ }
  return false;
}

// Only icons present in both local preview fonts (including the
// bundled media subset) may replace a native icon. Never load author fonts
// for an unknown private glyph or replace a working icon with a tofu box.
const localIcon = /^"[\ue209\ue494\ue55d\ue561\uf001\uf002\uf004\uf008\uf009\uf00c\uf00d\uf023\uf024\uf025\uf02e\uf031\uf03e\uf044\uf048\uf049\uf04a\uf04b\uf04c\uf04d\uf04e\uf050\uf051\uf053\uf054\uf058\uf059\uf05a\uf061\uf062\uf06a\uf06e\uf070\uf071\uf074\uf077\uf078\uf09c\uf0a1\uf0c1\uf0c5\uf0c6\uf0c7\uf0c9\uf0ca\uf0eb\uf0ed\uf118\uf11e\uf126\uf13a\uf141\uf142\uf15c\uf1ab\uf1b3\uf1d8\uf1da\uf1de\uf1f8\uf1fc\uf21b\uf234\uf28d\uf2bb\uf2ed\uf2f6\uf303\uf31e\uf4fe\uf509\uf518\uf521\uf558\uf560\uf56b\uf56e\uf56f\uf58d\uf682\uf6e2\uf78c\uf87c]"$/;
// Some themes combine multiple toolbar glyphs in one pseudo-element.
// Every glyph must already exist in the bundled subset, never a new font.
function localIcons(value:string) {
  if (localIcon.test(value)) return true;
  if (value.length>32 || !/^"[\ue000-\uf8ff \u00a0]+"$/.test(value)) return false;
  const glyphs=value.slice(1,-1).replace(/[ \u00a0]/g,'');
  return glyphs.length>=2 && glyphs.length<=4 && Array.from(glyphs).every(g=>localIcon.test('"'+g+'"'));
}
export function staticDeclaration(key:string, value:string):boolean {
  if (!properties.test(key) || key.length>120 || !value || value.length>1500) return false;
  if (key==='content' && /[\ue000-\uf8ff]/.test(value)) return localIcons(value);
  // CSSOM serializes line breaks in captions as \a. Ignore only LF escapes
  // inside a single quoted string for validation; the original is emitted.
  if ((key==='content'||key.startsWith('--')) && value.length<=512 && /^(?:"[^"\r\n\f]*"|'[^'\r\n\f]*')$/.test(value)) {
    value=value.replace(/\\(?:00000a|0{0,4}a(?![a-f0-9]))/gi,' ');
  }
  if (/[{};<>@\\\x00-\x08\x0b\x0e-\x1f]/.test(value) || /\/\*|\*\/|:\/\/|(?:javascript|data|blob):/i.test(value)) return false;
  for (const m of value.matchAll(/([\w\u0080-\uffff-]+)\s*\(/g)) {
    // Only synthetic message numbers, never arbitrary attributes or URLs.
    if (key==='content' && m[1]==='attr' && /^attr\(\s*mesid\s*\)/i.test(value.slice(m.index))) continue;
    // Keep mobile safe-area calculations, not arbitrary env() fallbacks.
    if (m[1]==='env' && /^env\(\s*safe-area-inset-(?:top|right|bottom|left)\s*(?:,\s*(?:0|\d{1,3}px)\s*)?\)/.test(value.slice(m.index))) continue;
    if (!functions.test(m[1])) return false;
  }
  return !/repeat\(\s*\d{3}|\b\d{5,}(?:px|em|rem|vh|vw|%)/i.test(value);
}
// Only expire snapshots that could contain a full-screen entry layer.
export function hasIntroCandidate(css:string) {
  return /@(?:-webkit-)?keyframes\b/i.test(css) && /\b(?:forwards|both)\b/i.test(css) && /position\s*:\s*fixed\b/i.test(css)
    && /(?:visibility\s*:\s*hidden|display\s*:\s*none|opacity\s*:\s*0(?:\.0+)?\s*[;}!])/i.test(css);
}

function exitAnimations(rules:CSSRuleList, names=new Set<string>(), depth=0) {
  if (depth>5) return names;
  for (const rule of rules) {
    if (rule.type===7) {
      const frames=rule as CSSKeyframesRule;
      for (const frame of Array.from(frames.cssRules) as CSSKeyframeRule[]) {
        if (!/(?:^|,)\s*(?:to|100%)\s*(?:,|$)/.test(frame.keyText)) continue;
        if (frame.style.visibility==='hidden' || frame.style.opacity==='0' || frame.style.display==='none')
          names.add(frames.name);
      }
    } else if ('cssRules' in rule) exitAnimations((rule as CSSGroupingRule).cssRules,names,depth+1);
  }
  return names;
}

function isIntroOverlay(style:CSSStyleDeclaration,names:Set<string>) {
  if (!names.size || style.getPropertyValue('position')!=='fixed') return false;
  const full=['top','left','right','bottom'].every(k=>/^0(?:px|%)?$/.test(style.getPropertyValue(k))) ||
    (/^100(?:%|[dls]?vw)$/.test(style.getPropertyValue('width')) && /^100(?:%|[dls]?vh)$/.test(style.getPropertyValue('height')));
  if (!full) return false;
  const repeat=style.getPropertyValue('animation-iteration-count').split(',').map(x=>x.trim());
  const fill=style.getPropertyValue('animation-fill-mode').split(',').map(x=>x.trim());
  return style.getPropertyValue('animation-name').split(',').some((n,i)=>
    names.has(n.trim()) && repeat[i%repeat.length]!=='infinite' && /^(forwards|both)$/.test(fill[i%fill.length]));
}

export function staticThemeCss(source:string) {
  const colors = new Map<string,string>();
  if (!source || typeof CSSStyleSheet === 'undefined' || !CSSStyleSheet.prototype.replaceSync) return {css:'',colors};
  let exits=new Set<string>();
  let remaining=2400, bytes=640*1024, photos=0;
  // Map the legacy background picker icon only in the preview.
  const legacyLogo = !/#backgrounds-(?:button|drawer-toggle)\b/.test(source.slice(0,previewCssLimit).replace(/\/\*[\s\S]*?\*\//g,''));
  function walk(rules:CSSRuleList, depth=0):string {
    if (depth>5) return '';
    const result:string[]=[];
    for (const rule of rules) {
      if (--remaining<0 || bytes<0) break;
      if (rule.type===1) {
        const {selectorText,style,cssRules} = rule as CSSStyleRule;
        const sel=legacyLogo && /^#logo_block \.drawer-icon(?:::?before)?$/.test(selectorText)
          ? selectorText.replace('#logo_block','#backgrounds-button') : selectorText;
        if (!sel || sel.length>1100 || /[{};<@\\\x00-\x1f]|:\s*(?:visited|host|part|slotted)\b/i.test(sel)) continue;
        const declarations:string[]=[];
        const isRoot = depth===0 && /^(?::root|html|body)$/.test(sel);
        // CSSOM may expose only empty longhands for a shorthand using var().
        const keys=new Set(Array.from(style).slice(0,192));
        for (const k of shorthands) {
          if (style.getPropertyValue(k).includes('var(')) keys.add(k);
        }
        for (const k of keys) {
          const v=style.getPropertyValue(k).trim()
            .replace(/url\("data:,stn-gradient-([\w-]{1,100})"\)/g,'var(--$1)')
            .replace(/url\("data:,stn-(img|art)-(\d{1,3})(-fallback)?"\)/g,
            (_,kind,slot,fallback)=>'var(--stn-preview-'+kind+'-'+slot+(fallback?',none':'')+')');
          // CSS masks require CORS even for display. Keep the sample portrait
          // visible when there is only a direct-display background.
          if (k.endsWith('mask-image') && v.includes(',none)')) {
            if (sel.includes('.avatar')) declarations.push('clip-path:ellipse(36% 37% at center)');
            continue;
          }
          if (!staticDeclaration(k,v)) {
            if (photos>=4 || !(k==='background-image'||k==='background'||/^--[\w-]{1,80}$/.test(k)) || !inlinePhoto(v)) continue;
            photos++;
          }
          // In the isolated example, author icon rules cannot find the host's
          // Font Awesome face. Point its solid family at our bundled subset.
          if (k==='font-family' && /::?before|::?after/.test(sel) && /"Font Awesome [56] Free"/i.test(v)) {
            declarations.push(k+':'+v.replace(/"Font Awesome [56] Free"/gi,'"StarPort Symbols"')+(style.getPropertyPriority(k)?'!important':''));
            continue;
          }
          if (isRoot && k.startsWith('--SmartTheme')) colors.set(k,v);
          declarations.push(k+':'+v+(style.getPropertyPriority(k)?'!important':''));
        }
        if (localIcons(style.getPropertyValue('content').trim())) {
          declarations.push('font-family:"StarPort Symbols"!important','font-weight:900!important');
        }
        // The static scene omits animations. Render a one-shot intro in
        // its finished state instead of freezing its opaque first frame.
        if (isIntroOverlay(style,exits)) declarations.push('display:none!important');
        const nested = cssRules?.length ? walk(cssRules,depth+1) : '';
        if (declarations.length || nested) {
          const body=declarations.join(';');
          bytes-=body.length+sel.length+3;
          if (bytes>=0) result.push(sel+'{'+body+';'+nested+'}');
        }
      } else if (rule.type===4 || rule.type===12 || (typeof CSSContainerRule!=='undefined' && rule instanceof CSSContainerRule)) {
        const query=(rule as CSSConditionRule).conditionText;
        if (!query || query.length>400 || /[{};<@\\]|url\s*\(|\/\*/i.test(query)) continue;
        const body=walk((rule as CSSConditionRule).cssRules,depth+1);
        if (body) result.push((rule.type===4?'@media ':rule.type===12?'@supports ':'@container ')+query+'{'+body+'}');
      } else if (typeof CSSLayerBlockRule!=='undefined' && rule instanceof CSSLayerBlockRule) {
        result.push(walk(rule.cssRules,depth+1));
      }
    }
    return result.join('');
  }
  try {
    const sheet = new CSSStyleSheet();
    // A var() in a shorthand followed by background-size loses its
    // background-image during CSSOM serialization. Parse a non-network
    // sentinel instead and recover only our constrained variables above.
    // A later background-clip:text resets CSSOM's pending shorthand,
    // leaving transparent glyphs without their gradient. Preserve the image
    // slot only for simple gradient variables, never for plain color vars.
    const input=source.slice(0,previewCssLimit);
    // Preserve aliases such as --frame:var(--stn-preview-art-0) in
    // background and mask shorthands followed by size or position overrides.
    const aliases=new Set(Array.from(input.matchAll(/--([\w-]{1,100})\s*:\s*var\(--stn-preview-(?:img|art)-\d{1,3}\)\s*(?=[;!}])/gi),m=>m[1]));
    const gradients=new Set(Array.from(input.matchAll(/--([\w-]{1,100})\s*:\s*(?:repeating-)?(?:linear|radial|conic)-gradient\(/gi),m=>m[1]));
    const normalized=input.replace(/(\b(?:background|mask)\s*:[^;{}]{0,800}?)var\(\s*--([\w-]{1,100})\s*\)/gi,
      (full,key,name)=>aliases.has(name)?key+'url("data:,stn-gradient-'+name+'")':full).replace(/(\bbackground\s*:\s*)var\(\s*--([\w-]{1,100})\s*\)(?=\s*[;!}])/gi,
      (full,key,name)=>gradients.has(name)?key+'url("data:,stn-gradient-'+name+'")':full);
    sheet.replaceSync(normalized.replace(/var\(--stn-preview-(img|art)-(\d{1,3})(,none)?\)/g,
      (_,kind,slot,fallback)=>'url("data:,stn-'+kind+'-'+slot+(fallback?'-fallback':'')+'")'));
    if (hasIntroCandidate(input)) exits=exitAnimations(sheet.cssRules);
    return {css:walk(sheet.cssRules),colors};
  } catch { return {css:'',colors:new Map<string,string>()}; }
}
