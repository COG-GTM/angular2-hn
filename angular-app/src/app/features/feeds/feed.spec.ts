import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Subject, of, throwError } from 'rxjs';
import { HackerNewsApiService } from '../../api/hn-api.service';
import { FEED_TYPES, Story } from '../../api/types';
import { story, stubMatchMedia, text } from '../../testing';
import { Feed } from './feed';

const page = (n: number, count = 30) => Array.from({ length: count }, (_, i) => story({ id: n * 100 + i, title: `Story ${n}-${i}` }));
const fetchFeed = vi.fn();

async function setup(path: string) {
  stubMatchMedia();
  vi.stubGlobal('scrollTo', vi.fn());
  TestBed.configureTestingModule({
    providers: [
      provideRouter(FEED_TYPES.map((feedType) => ({ path: `${feedType}/:page`, component: Feed, data: { feedType } })), withComponentInputBinding()),
      { provide: HackerNewsApiService, useValue: { fetchFeed } },
    ],
  });
  const harness = await RouterTestingHarness.create(path);
  return { harness, el: harness.routeNativeElement as HTMLElement };
}

beforeEach(() => fetchFeed.mockImplementation((_feed: string, n: number) => of(page(n))));
afterEach(() => {
  vi.unstubAllGlobals();
  fetchFeed.mockReset();
  localStorage.clear();
});

describe('Feed', () => {
  it('shows the loader, then the list, and scrolls to top', async () => {
    const pending = new Subject<Story[]>();
    fetchFeed.mockReturnValue(pending);
    const { harness, el } = await setup('/news/1');
    expect(el.querySelector('.loader')).not.toBeNull();
    pending.next(page(1));
    await harness.fixture.whenStable();
    expect(fetchFeed).toHaveBeenCalledWith('news', 1);
    expect(el.querySelectorAll('li.post')).toHaveLength(30);
    expect(el.querySelector('ol')!.getAttribute('start')).toBe('1');
    expect(el.querySelector('ol')!.classList).toContain('list-margin');
    expect(el.querySelector('.job-header')).toBeNull();
    expect(el.querySelector('.nav .prev')).toBeNull();
    expect(el.querySelector('.nav .more')!.getAttribute('href')).toBe('/news/2');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('pages with More and Prev', async () => {
    const { harness, el } = await setup('/news/1');
    (el.querySelector('.nav .more') as HTMLElement).click();
    await harness.fixture.whenStable();
    expect(text(el.querySelector('a.title'))).toBe('Story 2-0');
    expect(el.querySelector('ol')!.getAttribute('start')).toBe('31');
    expect(el.querySelector('.nav .prev')!.getAttribute('href')).toBe('/news/1');
    (el.querySelector('.nav .prev') as HTMLElement).click();
    await harness.fixture.whenStable();
    expect(el.querySelector('ol')!.getAttribute('start')).toBe('1');
  });

  it('hides More when the page has fewer than 30 items', async () => {
    fetchFeed.mockReturnValue(of(page(3, 12)));
    const { el } = await setup('/show/3');
    expect(el.querySelector('ol')!.getAttribute('start')).toBe('61');
    expect(el.querySelector('.nav .more')).toBeNull();
    expect(el.querySelector('.nav .prev')!.getAttribute('href')).toBe('/show/2');
  });

  it('shows the jobs header without the list margin', async () => {
    fetchFeed.mockReturnValue(of(page(1, 5).map((s) => ({ ...s, type: 'job' as const }))));
    const { el } = await setup('/jobs/1');
    expect(text(el.querySelector('.job-header'))).toContain('These are jobs at startups that were funded by Y Combinator.');
    expect(el.querySelector('ol')!.classList).not.toContain('list-margin');
  });

  it('shows the error message when the feed fails to load', async () => {
    fetchFeed.mockReturnValue(throwError(() => new Error('500')));
    const { el } = await setup('/ask/1');
    expect(text(el.querySelector('.error-section .strong'))).toBe('Could not load ask stories.');
    expect(el.querySelector('.loader')).toBeNull();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});
