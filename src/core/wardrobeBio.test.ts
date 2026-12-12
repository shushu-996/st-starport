import { describe, expect, it } from 'vitest';
import { wardrobeBioSnippet } from './wardrobeBio';

describe('active wardrobe persona excerpt', () => {
  it('shows description text, not formatting, link targets, comments or scripts', () => {
    expect(wardrobeBioSnippet('<简介>\n**书店店员**\n 喜欢 [散步](https://example.com) </简介>\n<!--hidden--><script>hidden()</script>')).toBe('书店店员 喜欢 散步');
    expect(wardrobeBioSnippet('<style>b {color:red}</style>\n<img src="unused">')).toBe('');
    expect(wardrobeBioSnippet('1 < 2，3 > 2')).toBe('1 < 2，3 > 2');
  });

  it('limits long descriptions without splitting an emoji or including the rest', () => {
    expect(wardrobeBioSnippet('人'.repeat(63) + '😺再见')).toBe('人'.repeat(63) + '😺…');
    expect(wardrobeBioSnippet(' \n\t ')).toBe('');
  });
});
