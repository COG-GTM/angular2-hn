import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Story } from '../../api/types';
import { story, stubMatchMedia, text } from '../../testing';
import { Item } from './item';

async function render(item: Story) {
  stubMatchMedia();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Item);
  fixture.componentRef.setInput('item', item);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('Item', () => {
  it('links external stories to their URL with the domain', async () => {
    const el = await render(story());
    const title = el.querySelector('a.title')!;
    expect(title.getAttribute('href')).toBe('https://example.com/a');
    expect(title.hasAttribute('target')).toBe(false);
    expect(text(title)).toBe('A story');
    expect(text(el.querySelector('.domain'))).toBe('(example.com)');
    expect(el.querySelector('.hn-item.item-block')).not.toBeNull();
  });

  it('links internal (ask) stories to the item page', async () => {
    const el = await render(story({ id: 7, url: 'item?id=7', domain: undefined }));
    expect(el.querySelector('a.title')!.getAttribute('href')).toBe('/item/7');
    expect(el.querySelector('.domain')).toBeNull();
  });

  it('shows points, user and comment label on laptop and palm subtext', async () => {
    const el = await render(story({ comments_count: 1 }));
    expect(text(el.querySelector('.subtext-laptop'))).toBe('42 points by pg 2 hours ago | 1 comment');
    expect(el.querySelector('.subtext-laptop .item-details a')!.getAttribute('href')).toBe('/item/1');
    expect(text(el.querySelector('.subtext-palm .right'))).toBe('42 ★');
    expect(text(el.querySelector('.subtext-palm .comment-number'))).toBe('• 1 comment');
    expect(el.querySelector('.subtext-palm .name a')!.getAttribute('href')).toBe('/user/pg');
  });

  it('hides points, user and comments for jobs', async () => {
    const el = await render(story({ type: 'job', comments_count: 0 }));
    expect(text(el.querySelector('.subtext-laptop'))).toBe('2 hours ago');
    expect(el.querySelector('.item-details')).toBeNull();
    expect(el.querySelector('.comment-number')).toBeNull();
    expect(el.querySelector('.subtext-palm .name')).toBeNull();
  });

  it('honors titleFontSize, listSpacing and openLinkInNewTab', async () => {
    localStorage.setItem('titleFontSize', '22');
    localStorage.setItem('listSpacing', '12');
    localStorage.setItem('openLinkInNewTab', 'true');
    const el = await render(story());
    const title = el.querySelector<HTMLElement>('a.title')!;
    expect(title.style.fontSize).toBe('22px');
    expect([title.getAttribute('target'), title.getAttribute('rel')]).toEqual(['_blank', 'noopener']);
    expect(el.querySelector<HTMLElement>('.hn-item > div')!.style.marginBottom).toBe('12px');
  });
});
