import { CommentPipe } from './comment.pipe';

describe('CommentPipe', () => {
  const pipe = new CommentPipe();

  it('labels stories without comments as "discuss"', () => {
    expect(pipe.transform(0)).toBe('discuss');
  });

  it('uses the singular for one comment', () => {
    expect(pipe.transform(1)).toBe('1 comment');
  });

  it('uses the plural for several comments', () => {
    expect(pipe.transform(12)).toBe('12 comments');
  });
});
