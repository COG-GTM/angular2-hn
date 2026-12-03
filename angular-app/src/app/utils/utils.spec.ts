import { commentLabel } from './comment-label';
import { hasUrl } from './has-url';
import { sanitizeHtml } from './sanitize-html';

describe('commentLabel', () => {
  it('pluralizes and falls back to discuss', () => {
    expect([0, 1, 2].map(commentLabel)).toEqual(['discuss', '1 comment', '2 comments']);
  });
});

describe('hasUrl', () => {
  it('is true only for absolute URLs', () => {
    expect([hasUrl('https://a.b'), hasUrl('item?id=1'), hasUrl(undefined)]).toEqual([true, false, false]);
  });
});

describe('sanitizeHtml', () => {
  it('keeps HN formatting markup', () => {
    const html = '<i>hi</i><p><a href="https://example.com" rel="nofollow">link</a></p><pre><code>x</code></pre>';
    expect(sanitizeHtml(html)).toBe(html);
  });

  it('removes scripts, event handlers, javascript: URLs, styles and forms', () => {
    const out = sanitizeHtml(
      '<p style="position:fixed">ok</p><style>body{}</style><img src="x" onerror="alert(1)"><script>alert(2)</script><a href="javascript:alert(3)">x</a><form><input><button>b</button></form>',
    );
    expect(out).not.toMatch(/onerror|<script|javascript:|<style|style=|<form|<input|<button/);
    expect(out).toContain('ok');
  });
});
