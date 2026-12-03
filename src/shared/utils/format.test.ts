import { formatComments, hasExternalUrl, linkTargetProps } from './format';

describe('format utils', () => {
    it('formats comment counts like the Angular CommentPipe', () => {
        expect(formatComments(0)).toBe('discuss');
        expect(formatComments(1)).toBe('1 comment');
        expect(formatComments(5)).toBe('5 comments');
    });

    it('detects external urls', () => {
        expect(hasExternalUrl('https://a.com')).toBe(true);
        expect(hasExternalUrl('item?id=1')).toBe(false);
        expect(hasExternalUrl(undefined)).toBe(false);
    });

    it('returns link target props', () => {
        expect(linkTargetProps(true)).toEqual({ target: '_blank', rel: 'noopener' });
        expect(linkTargetProps(false)).toEqual({});
    });
});
