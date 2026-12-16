import { expect, it } from 'vitest';
import postcss from 'postcss';
import { paperMenu } from '../../scripts/paperMenu';

const compile = (css: string) => postcss([paperMenu]).process(css, { from: undefined }).css;

it('maps legacy desktop labels without replacing the original compact and non-paper sizes', () => {
  const css = compile('.st-pw-info{font-size:.75rem!important}.st-ps-row{font-size:13px}.stm-xz-card{& b{font-size:16px}}');
  expect(css).toContain('var(--stn-paper-note,.75rem)!important');
  expect(css).toContain('var(--stn-paper-tool,13px)');
  expect(css).toContain('var(--stn-paper-label,16px)');
  expect(compile(css)).toBe(css);
});

it('leaves host, message, mixed selectors, artwork, and explicit sizing alone', () => {
  const css = [
    'body', '.menu_button', '#chat .stn-item', '.stn-card .mes_text', '.stm-btn,button',
    '.stm-header::after', '.stn-home-btn i', '.stm-xz-icon', '.st-ps-btn .fa-solid',
  ].map(s => s + '{font-size:14px}').join('') + '.stm-title{font-size:var(--page-menu)}.stm-badge{font-size:0px}';
  expect(compile(css)).toBe(css);
});
