import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Location } from '@angular/common';
import { Subject, of, throwError } from 'rxjs';
import { HackerNewsApiService, pollVotes } from '../../api/hn-api.service';
import { PollResult, Story } from '../../api/types';
import { story as makeStory, stubMatchMedia, text } from '../../testing';
import { ItemDetails } from './item-details';

@Component({ template: '<p>news page</p>' })
class News {}

const story = makeStory({
  id: 42, points: 100, time_ago: '3 hours ago', comments_count: 2,
  comments: [
    { id: 1, level: 0, user: 'alice', time: 0, time_ago: '2 hours ago', content: 'first', comments: [
      { id: 2, level: 1, user: 'bob', time: 0, time_ago: '1 hour ago', content: 'second', comments: [] },
    ] },
    { id: 3, level: 0, user: '', time: 0, time_ago: '', content: '', deleted: true, comments: [] },
  ],
});
const fetchItemContent = vi.fn();
const fetchPollContent = vi.fn();

async function setup(item: Story | Error, entries = ['/item/42']) {
  stubMatchMedia();
  vi.stubGlobal('scrollTo', vi.fn());
  fetchItemContent.mockReturnValue(item instanceof Error ? throwError(() => item) : of(item));
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'item/:id', component: ItemDetails }, { path: 'news/1', component: News }], withComponentInputBinding()),
      { provide: HackerNewsApiService, useValue: { fetchItemContent, fetchPollContent } },
    ],
  });
  const harness = await RouterTestingHarness.create();
  for (const url of entries) await harness.navigateByUrl(url);
  return { harness, el: harness.fixture.nativeElement as HTMLElement };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  localStorage.clear();
});

describe('ItemDetails', () => {
  it('shows the header, subtext and comment tree, and scrolls to top', async () => {
    const { el } = await setup(story);
    expect(fetchItemContent).toHaveBeenCalledWith(42);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    const laptop = el.querySelector('.laptop')!;
    expect(laptop.classList).toContain('item-header');
    expect(laptop.querySelector('a.title')!.getAttribute('href')).toBe('https://example.com/a');
    expect(laptop.querySelector('a.title')!.hasAttribute('target')).toBe(false);
    expect(text(laptop.querySelector('.domain'))).toBe('(example.com)');
    expect(text(laptop.querySelector('.subtext'))).toBe('100 points by pg 3 hours ago | 2 comments');
    expect(text(laptop.querySelector('.subtext a[href="/item/42"]'))).toBe('2 comments');
    expect(el.querySelectorAll('ul.comment-list > li')).toHaveLength(2);
    expect(el.querySelectorAll('.comment-list .meta')).toHaveLength(2);
    expect(el.querySelectorAll('.comment-list .deleted-meta')).toHaveLength(1);
  });

  it('shows the loader while loading', async () => {
    stubMatchMedia();
    const { harness, el } = await setup(story);
    fetchItemContent.mockReturnValue(new Subject());
    await harness.navigateByUrl('/item/43');
    expect(el.querySelector('.loader')).not.toBeNull();
  });

  it('opens external titles in a new tab when the setting is on', async () => {
    localStorage.setItem('openLinkInNewTab', 'true');
    const { el } = await setup(story);
    const titles = el.querySelectorAll('a.title');
    expect(titles).toHaveLength(2);
    titles.forEach((a) => expect([a.getAttribute('target'), a.getAttribute('rel')]).toEqual(['_blank', 'noopener']));
  });

  it('routes ask posts internally and renders their HTML content', async () => {
    const { el } = await setup({ ...story, type: 'ask', url: 'item?id=42', domain: undefined, content: '<p>Ask <i>body</i></p>', comments_count: 0, comments: [] });
    expect(el.querySelector('.laptop a.title')!.getAttribute('href')).toBe('/item/42');
    expect(el.querySelector('.laptop .domain')).toBeNull();
    expect(el.querySelector('.laptop')!.classList).not.toContain('item-header');
    expect(text(el.querySelector('.laptop .subtext'))).toContain('discuss');
    expect(text(el.querySelector('.subject i'))).toBe('body');
  });

  it('shows job posts without points, author or comments', async () => {
    const { el } = await setup({ ...story, type: 'job', comments_count: 0, comments: [] });
    expect(text(el.querySelector('.laptop .subtext'))).toBe('3 hours ago');
    expect(el.querySelector('.laptop .item-details')).toBeNull();
    expect(el.querySelector('.laptop')!.classList).toContain('item-header');
  });

  it('draws poll options with bars proportional to their votes', async () => {
    fetchPollContent.mockImplementation((id: number) => of(id === 43 ? { points: 30, content: 'Yes' } : { points: 10, content: 'No' }));
    const { el } = await setup({ ...story, type: 'poll', poll: [{ points: 30, content: 'Yes' }, { points: 10, content: 'No' }] });
    const rows = el.querySelectorAll<HTMLElement>('.pollResults .pollContent');
    expect(rows).toHaveLength(2);
    expect(text(rows[0])).toBe('Yes30 points');
    expect(rows[0].querySelector<HTMLElement>('.pollBar')!.style.width).toBe('75%');
    expect(rows[1].querySelector<HTMLElement>('.pollBar')!.style.width).toBe('25%');
  });

  it('shows the discussion with the feed poll entries, then each option as it loads', async () => {
    const first = new Subject<PollResult>();
    fetchPollContent.mockImplementation((id: number) => (id === 43 ? first : throwError(() => new Error('stalled option'))));
    const { harness, el } = await setup({ ...story, type: 'poll', poll: [{ points: 1, content: 'feed yes' }, { points: 1, content: 'feed no' }] });
    expect(text(el.querySelector('.comment-text'))).toBe('first');
    expect(text(el.querySelector('.pollResults'))).toBe('feed yes1 pointsfeed no1 points');
    first.next({ points: 3, content: 'Yes' });
    await harness.fixture.whenStable();
    expect(text(el.querySelector('.pollResults'))).toBe('Yes3 pointsfeed no1 points');
    expect(el.querySelector<HTMLElement>('.pollBar')!.style.width).toBe('75%');
    expect(pollVotes([{ points: 3, content: '' }, { points: 1, content: '' }])).toBe(4);
  });

  it('shows the error message when the item fails to load', async () => {
    const { el } = await setup(new Error('404'));
    expect(text(el.querySelector('.error-section .strong'))).toBe('Could not load item comments.');
  });

  it('the back button goes back in history, also from the keyboard', async () => {
    const { el } = await setup(story);
    const back = vi.spyOn(TestBed.inject(Location), 'back');
    (el.querySelector('[aria-label=Back]') as HTMLElement).click();
    el.querySelector('[aria-label=Back]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    el.querySelector('[aria-label=Back]')!.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    expect(back).toHaveBeenCalledTimes(3);
  });
});
