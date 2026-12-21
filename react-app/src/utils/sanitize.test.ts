import { describe, expect, it } from 'vitest';
import { sanitizedHtml } from './sanitize';

describe('sanitizedHtml', () => {
    it('strips styles and form controls but keeps ordinary formatting', () => {
        const { __html } = sanitizedHtml(
            '<p style="color:red">Hi <a href="https://example.com">link</a> <i>it</i></p>' +
            '<style>p{display:none}</style><form action="https://evil.test"><input name="pw"><button>Sign in</button></form>' +
            '<pre><code>x</code></pre>',
        );
        expect(__html).toBe('<p>Hi <a href="https://example.com">link</a> <i>it</i></p>Sign in<pre><code>x</code></pre>');
    });

    it('returns an empty string for missing HTML', () => {
        expect(sanitizedHtml(undefined).__html).toBe('');
    });
});
