// Import/upgrade boundary for pre-v2 paper files and local preferences.
// None of these old identifiers can enable a layout or install artwork.
const plain = /--fv-(\w+):url\((data:image\/webp;base64,[\w+/=]+)\)/g;
const saved = /--ff-tint-(\w+):"(data:image\/svg\+xml,[^"]*?)__FF_IMAGE__([^"]*)";/g;
const indexRule = /:root\{--ff-asset-keys:([\w ]+);\}/;
export function expandLegacyPaper(css: string) {
  if (!indexRule.test(css)) return css;
  const images = new Map(Array.from(css.matchAll(plain), m => [m[1], m[2]] as const));
  let size = css.length;
  return css.replace(saved, (all, key, prefix, suffix) => {
    const image = images.get(key);
    if (!image) return all;
    if ((size += image.length) > 8 * 1024 * 1024) throw Error('主题过大');
    return '--fv-' + key + ':url("' + prefix + image + suffix + '");';
  }).replace(indexRule, '');
}

export function oldPaperSheet(css: Pick<CSSStyleDeclaration, 'getPropertyValue'>) {
  const has = (key: string) => !!css.getPropertyValue(key).trim();
  return has('--stn-fufu-package') || (has('--fv-hero') && has('--fv-scope') && has('--fv-cotton'));
}

// A host may swap the picker value before it replaces the previous sheet.
// Only the two names with a same-name migration may claim the old CSS.
export function legacyPaperName(name:string) {
  return name === '芙芙的手账 · 清晰版' || name === '芙芙的手账 · 轻量版';
}
const oldId = 'fufu';
export function legacyPaperId() { return oldId; }
export function legacyPortrait(raw: unknown) {
  return (raw as {fufuPortrait?: unknown} | null)?.fufuPortrait === 'photo' ? oldId : undefined;
}
export function legacyPreferences(id: string, storage?: Storage) {
  if (id !== oldId || !storage) return;
  const key = 'st-starport.ff.ink';
  const names = ['海盐蓝', '莓果粉', '松叶绿', '丁香紫', '月夜蓝'];
  return {
    tone: storage.getItem(key + '.paper') || ['seasalt', 'sakura', 'sage', 'lilac', 'dark'][names.indexOf(storage.getItem(key) || '')],
    header: storage.getItem(key + '.header.v2'),
    quiet: storage.getItem(key + '.smooth') === '1',
  };
}
export function legacyChoicePrefix(id: string) {
  return id === oldId ? 'st-starport' : '';
}
// The original palette already owns this key in saved typography and harmony maps.
export function paperColorKey(id: string, tone: string) {
  return 'paper:' + (id === oldId ? '' : id + ':') + tone;
}

// A v2 package still contains legacy illustration keys. Check its template
// before looking for v1 markers; ordinary user themes are not store packages.
export function needsPaperUpgrade(css: string,latest='2.0.4'): boolean {
  if (/--stn-paper-id\s*:\s*fufu\s*[;}]/.test(css)) {
    const version=/--stn-paper-version\s*:\s*([0-9.]+)\s*[;}]/.exec(css)?.[1];
    return !version || ['2.0.4',latest].some(v=>version.localeCompare(v,'en',{numeric:true})<0);
  }
  if (!css || /--stn-template\s*:\s*paper\s*(?:!important\s*)?[;}]/.test(css)) return false;
  return /--stn-fufu-package\s*:/.test(css) ||
    (/--fv-hero\s*:/.test(css) && /--fv-scope\s*:/.test(css) && /--fv-cotton\s*:/.test(css));
}
