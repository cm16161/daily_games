import { describe, expect, it } from 'vitest';
import { BLANK } from '../src/logic/cards';
import { highlightCpp } from '../src/ui/code';

describe('highlightCpp', () => {
  it('escapes HTML in code', () => {
    expect(highlightCpp('a < b && c > d')).toBe('a &#60; b &#38;&#38; c &#62; d');
  });

  it('marks keywords, types, functions, strings, numbers and comments', () => {
    const html = highlightCpp('vector<int> v; return f(42, "x"); // done');
    expect(html).toContain('<span class="tok-type">vector</span>');
    expect(html).toContain('<span class="tok-type">int</span>');
    expect(html).toContain('<span class="tok-kw">return</span>');
    expect(html).toContain('<span class="tok-fn">f</span>(');
    expect(html).toContain('<span class="tok-num">42</span>');
    expect(html).toContain('<span class="tok-str">&#34;x&#34;</span>');
    expect(html).toContain('<span class="tok-com">// done</span>');
  });

  it('highlights the key-line blank', () => {
    expect(highlightCpp(`    ${BLANK}`)).toBe('    <span class="tok-blank">/* ??? */</span>');
  });

  it('does not treat identifier digits as numbers', () => {
    expect(highlightCpp('dp2 = x1;')).toBe('dp2 = x1;');
  });
});
