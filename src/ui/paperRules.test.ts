import { expect, it, vi } from 'vitest';
import postcss from 'postcss';
import { paperRules } from '../../scripts/paperRules';
import { syncPaperRules } from './paperRules';

it('only gates paper-qualified blocks and keeps the original cascade and layers', async () => {
  const css = [
    '.plugin { color: red }',
    'html[data-stn-template="paper"] body.stn-shell { color: green }',
    '@property --stn-ime-limit { syntax:"<length>";inherits:true;initial-value:0px }',
    '@layer edges { html[data-stn-template=paper][data-stn-controls=shared] body.stn-shell { & :not(:where(.native, .native *)) { &:where(.card) { border: none } } } }',
    'html[data-stn-template=paper][data-stn-dock=framed] body { left:0 }',
    'html[data-stn-template=paper] body, .external { color: blue }',
  ].join('\n');
  const result = await postcss([paperRules]).process(css, {from:'src/look/paperFrames.css'});
  expect(result.root.nodes.map(n => n.type === 'atrule' ? n.params : n.type)).toEqual([
    'rule', 'not stn-paper-base', '--stn-ime-limit', 'not stn-paper-shared', 'not stn-paper-framed', 'rule',
  ]);
  expect(result.css).toContain('@layer edges');
  expect(result.css).toContain('& :where(.card):not(:where(.native, .native *))');
});

it('switches the cached stylesheet both ways without changing other media queries', () => {
  const names = ['not stn-paper-base', 'not stn-paper-shared', 'not stn-paper-floating', 'not stn-paper-framed', '(max-width: 700px)'];
  const cssRules = names.map(mediaText => ({type:4, media:{mediaText}}));
  const sheet = {cssRules} as unknown as CSSStyleSheet;
  const root = {dataset:{}} as HTMLElement;
  vi.stubGlobal('CSSRule', {MEDIA_RULE:4});
  try {
    const read = () => {
      syncPaperRules(sheet, root);
      return cssRules.map(r => r.media.mediaText);
    };
    const off = names.map(n => n.replace(/^not /, ''));
    expect(read()).toEqual(off);
    Object.assign(root.dataset, {stnTemplate:'paper', stnControls:'shared', stnDock:'floating'});
    expect(read()).toEqual([names[0], names[1], names[2], off[3], names[4]]);
    delete root.dataset.stnControls;
    root.dataset.stnDock = 'framed';
    expect(read()).toEqual([names[0], off[1], off[2], names[3], names[4]]);
    delete root.dataset.stnTemplate;
    expect(read()).toEqual(off);
    const opaque = { get cssRules() { throw new Error('opaque'); } } as unknown as CSSStyleSheet;
    expect(() => syncPaperRules(opaque, root)).not.toThrow();
  } finally { vi.unstubAllGlobals(); }
});
