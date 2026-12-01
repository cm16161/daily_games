import { BLANK } from '../logic/cards';
import { esc } from './text';

const KEYWORDS = new Set(
  (
    'auto break case catch class const constexpr continue default delete do else enum explicit false for friend ' +
    'goto if inline mutable namespace new noexcept nullptr operator private protected public return sizeof static ' +
    'static_cast struct switch template this throw true try typedef typename union using virtual while'
  ).split(' '),
);

const TYPES = new Set(
  (
    'bool char double float int long short signed unsigned void size_t string vector unordered_map unordered_set ' +
    'map set multiset pair queue deque stack priority_queue list array tuple greater less ListNode TreeNode Node ' +
    'uint32_t int64_t uint64_t'
  ).split(' '),
);

const TOKEN =
  /(\/\*\s*\?\?\?\s*\*\/)|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d[\d'.]*(?:[eE][+-]?\d+)?[uUlLfF]*\b)|([A-Za-z_]\w*)(\s*\()?/g;

/** Minimal C++ syntax highlighting; returns HTML. */
export function highlightCpp(code: string): string {
  let out = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    out += esc(code.slice(last, m.index));
    last = m.index! + m[0].length;
    const [, blank, comment, str, num, ident, call] = m;
    if (blank) out += `<span class="tok-blank">${esc(BLANK)}</span>`;
    else if (comment) out += `<span class="tok-com">${esc(comment)}</span>`;
    else if (str) out += `<span class="tok-str">${esc(str)}</span>`;
    else if (num) out += `<span class="tok-num">${esc(num)}</span>`;
    else if (ident) {
      const cls = KEYWORDS.has(ident) ? 'tok-kw' : TYPES.has(ident) ? 'tok-type' : call ? 'tok-fn' : '';
      out += cls ? `<span class="${cls}">${ident}</span>` : ident;
      if (call) out += esc(call);
    }
  }
  return out + esc(code.slice(last));
}

export function codeBlock(code: string, label = 'C++ code'): string {
  return `<pre class="code" tabindex="0" aria-label="${esc(label)}"><code>${highlightCpp(code)}</code></pre>`;
}
