import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Comment as CommentModel } from '../../../api/types';
import { text } from '../../../testing';
import { Comment } from './comment';

const reply: CommentModel = { id: 2, level: 1, user: 'bob', time: 0, time_ago: '1 hour ago', content: '<p>reply text</p>', comments: [] };
const root: CommentModel = {
  id: 1, level: 0, user: 'alice', time: 0, time_ago: '2 hours ago',
  content: 'root <a href="https://example.com">text</a>', comments: [reply],
};

async function render(comment: CommentModel) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Comment);
  fixture.componentRef.setInput('comment', comment);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

const hidden = (el: Element) => !!el.closest('[hidden]');

describe('Comment', () => {
  it('renders author, time, HTML content and nested replies', async () => {
    const { el } = await render(root);
    expect(el.querySelector('.meta a')!.getAttribute('href')).toBe('/user/alice');
    expect(text(el.querySelector('.meta .time'))).toBe('2 hours ago');
    expect(el.querySelector('.comment-text a')!.getAttribute('href')).toBe('https://example.com');
    const subtree = el.querySelector('.subtree')!;
    expect(subtree.querySelector('.meta a')!.getAttribute('href')).toBe('/user/bob');
    expect(text(subtree.querySelector('.comment-text'))).toBe('reply text');
  });

  it('[-] collapses the text and replies, [+] expands them, also from the keyboard', async () => {
    const { el, fixture } = await render(root);
    const toggle = el.querySelector('.collapse') as HTMLElement;
    expect([text(toggle), toggle.getAttribute('aria-expanded')]).toEqual(['[-]', 'true']);
    toggle.click();
    await fixture.whenStable();
    expect([text(toggle), toggle.getAttribute('aria-expanded')]).toEqual(['[+]', 'false']);
    expect(el.querySelector('.meta')!.classList).toContain('meta-collapse');
    expect(hidden(el.querySelector('.comment-text')!)).toBe(true);
    toggle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await fixture.whenStable();
    expect(text(toggle)).toBe('[-]');
    expect(hidden(el.querySelector('.comment-text')!)).toBe(false);
  });

  it('collapsing a reply leaves its parent expanded', async () => {
    const { el, fixture } = await render(root);
    const [parentToggle, replyToggle] = el.querySelectorAll<HTMLElement>('.collapse');
    replyToggle.click();
    await fixture.whenStable();
    expect([text(parentToggle), text(replyToggle)]).toEqual(['[-]', '[+]']);
    const [rootText, replyText] = el.querySelectorAll('.comment-text');
    expect([hidden(rootText), hidden(replyText)]).toEqual([false, true]);
  });

  it('renders a comment whose replies are missing', async () => {
    const { el } = await render({ ...root, comments: null });
    expect(el.querySelector('.subtree')!.children).toHaveLength(0);
  });

  it('shows a placeholder for deleted comments', async () => {
    const { el } = await render({ ...root, deleted: true });
    expect(text(el.querySelector('.deleted-meta'))).toBe('[deleted] | Comment Deleted');
    expect(el.querySelector('.meta')).toBeNull();
    expect(el.textContent).not.toContain('alice');
  });

  it('sanitizes comment HTML', async () => {
    const { el } = await render({
      ...root, comments: [],
      content: '<p style="position:fixed">ok</p><style>body{display:none}</style><img src="x" onerror="alert(1)"><script>alert(2)</script><a href="javascript:alert(3)">x</a><form action="https://evil.example"><input name="password"><button>Log in</button></form>',
    });
    const content = el.querySelector('.comment-text')!;
    expect(content.querySelector('script, style, [style], form, input, button')).toBeNull();
    expect(content.querySelector('img')!.getAttribute('onerror')).toBeNull();
    expect(content.querySelector('a')!.getAttribute('href')).toBeNull();
    expect(text(content)).toContain('ok');
  });
});
