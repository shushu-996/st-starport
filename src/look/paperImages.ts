// SVG image layers can share a single local raster. Only values of existing
// CSS custom properties cross this boundary. No arbitrary selectors, remote
// resources, scripts or markup are inserted into the document.
const LIMIT = 8 * 1024 * 1024;
const sheets = new WeakMap<HTMLElement, HTMLStyleElement>();
type Props = Pick<CSSStyleDeclaration, 'getPropertyValue'>;

export function resolvePaperImages(css: Props) {
  const props = new Map<string, string>();
  const names = css.getPropertyValue('--stn-image-keys').trim().split(/\s+/, 128);
  let budget = LIMIT;
  for (const name of new Set(names)) {
    if (!/^[\w-]{1,64}$/.test(name)) continue;
    const template = css.getPropertyValue('--stn-wrap-' + name).trim();
    if (template.length > 65536 || !/^"data:image\/svg\+xml,[^"\\\r\n<>]*"$/.test(template)) continue;
    const parts = template.slice(1,-1).split('__STN_IMAGE__');
    if (parts.length !== 2) continue;
    const source = css.getPropertyValue('--stn-source-' + name).trim();
    const image = source.match(/^url\((["']?)(data:image\/(?:webp|png|jpeg);base64,[a-zA-Z0-9+/]+={0,2})\1\)$/)?.[2];
    if (!image || (budget -= image.length + template.length) < 0) continue;
    props.set('--stn-painted-' + name, 'url("' + parts[0] + image + parts[1] + '")');
  }
  return props;
}

export function syncPaperImages(root: HTMLElement, css: Props | null) {
  let sheet = sheets.get(root);
  if (!css?.getPropertyValue('--stn-image-keys').trim()) {
    sheet?.remove();
    sheets.delete(root);
    return;
  }
  if (!sheet?.isConnected) {
    sheet = root.ownerDocument.createElement('style');
    sheet.id = 'stn-paper-images';
    sheet.textContent = 'html[data-stn-template=paper]{}';
    root.ownerDocument.head.append(sheet);
    sheets.set(root, sheet);
  }
  const rule = sheet.sheet?.cssRules[0] as CSSStyleRule | undefined;
  if (!rule) return;
  const props = resolvePaperImages(css);
  for (const key of Array.from(rule.style)) if (!props.has(key)) rule.style.removeProperty(key);
  for (const [key, value] of props) {
    if (rule.style.getPropertyValue(key) !== value) rule.style.setProperty(key, value);
  }
}
