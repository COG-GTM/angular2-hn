import { CommentPipe } from './comment.pipe';

describe('CommentPipe', () => {
  const pipe = new CommentPipe();

  it('shows "discuss" when there are no comments', () => {
    expect(pipe.transform(0)).toBe('discuss');
  });

  it('uses singular for one comment', () => {
    expect(pipe.transform(1)).toBe('1 comment');
  });

  it('uses plural for many comments', () => {
    expect(pipe.transform(42)).toBe('42 comments');
  });
});
