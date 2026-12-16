import { expect, it } from 'vitest';
import { hexToHsv, hsvToHex, parseColorCode } from './colorCode';

it('normalizes pasted, abbreviated, full-width and RGB colors', () => {
  for (const text of ['#AaBBcc', ' aabbcc\n', 'ABC', '#AbC', '＃ＡＢＣ', 'rgb(170, 187, 204)']) {
    expect(parseColorCode(text)).toBe('#aabbcc');
  }
  expect(parseColorCode('RGB(0, 10, 255)')).toBe('#000aff');
});

it('rejects incomplete, transparent, out-of-range and mixed input', () => {
  for (const text of ['', '#', '##fff', '#12', 'xyz', '#abcd', '#12345678', 'red', 'rgb(256,0,0)', 'rgb(-1,2,3)', '#fff; color:red']) {
    expect(parseColorCode(text)).toBeNull();
  }
});

it('round trips the spectrum, including neutrals and hue wrap', () => {
  for (const c of ['#000000','#ffffff','#777777','#ff0033','#00ff00','#00ffbb','#0810fc','#fa90ab']) {
    expect(hsvToHex(hexToHsv(c))).toBe(c);
  }
  expect(hsvToHex({h:360,s:1,v:1})).toBe('#ff0000');
});
