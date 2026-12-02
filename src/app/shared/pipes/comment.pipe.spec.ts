import { CommentPipe } from './comment.pipe';

describe('CommentPipe', () => {
  const pipe = new CommentPipe();

  it('pluralizes comment counts', () => {
    expect(pipe.transform(1)).toBe('1 comment');
    expect(pipe.transform(5)).toBe('5 comments');
  });

  it('shows "discuss" when there are no comments', () => {
    expect(pipe.transform(0)).toBe('discuss');
  });
});
