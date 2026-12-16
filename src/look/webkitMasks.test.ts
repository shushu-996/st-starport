import { expect, it } from 'vitest';
import postcss from 'postcss';
import { webkitMasks } from '../../scripts/webkitMasks';

const compile = (css: string) => postcss([webkitMasks]).process(css, {from: undefined}).css;

it('keeps prefixed and standard masks in sync for icons and checkbox resets', () => {
  const value = 'var(--icon) center/contain no-repeat!important';
  const css = compile('.a{mask:' + value + ';&:indeterminate{mask:none}}');
  expect(css).toBe('.a{-webkit-mask:' + value + ';mask:' + value + ';&:indeterminate{-webkit-mask:none;mask:none}}');
  expect(compile(css)).toBe(css);
});

it('preserves existing fallback artwork and leaves other properties alone', () => {
  const css = '.a{-webkit-mask-image:url(old.svg);mask-image:url(new.svg);background:red}';
  expect(compile(css)).toBe(css);
  expect(compile('.b{mask-image:url(a)}')).toBe('.b{-webkit-mask-image:url(a);mask-image:url(a)}');
});
