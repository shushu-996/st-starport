// Only called for StarPort's own manifest stylesheet. The original template
// selectors stay in place even if a browser leaves the default media intact.
type PaperGroup = 'base' | 'shared' | 'floating' | 'framed';
type Section = { media: MediaList; group: PaperGroup };
const sections = new WeakMap<CSSStyleSheet, Section[]>();
const applied = new WeakMap<CSSStyleSheet, string>();

function paperSections(sheet: CSSStyleSheet): Section[] {
  const cached = sections.get(sheet);
  if (cached) return cached;
  const found: Section[] = [];
  for (const rule of sheet.cssRules) {
    if (rule.type !== CSSRule.MEDIA_RULE) continue;
    const media = (rule as CSSMediaRule).media;
    const match = /^(?:not )?stn-paper-(base|shared|floating|framed)$/.exec(media.mediaText);
    if (match) found.push({ media, group: match[1] as PaperGroup });
  }
  sections.set(sheet, found);
  return found;
}

export function syncPaperRules(sheet: CSSStyleSheet, root: HTMLElement) {
  const { stnTemplate, stnControls, stnDock } = root.dataset;
  const mode = stnTemplate === 'paper' ? 'paper/' + stnControls + '/' + stnDock : 'native';
  if (applied.get(sheet) === mode) return;
  try {
    for (const { media, group } of paperSections(sheet)) {
      const active = stnTemplate === 'paper' && (group === 'base' ||
        (group === 'shared' ? stnControls === 'shared' : stnDock === group));
      const query = (active ? 'not ' : '') + 'stn-paper-' + group;
      if (media.mediaText !== query) media.mediaText = query;
    }
    applied.set(sheet, mode);
  } catch { /* Read-only or opaque stylesheet. Its normal selectors still apply. */ }
}
