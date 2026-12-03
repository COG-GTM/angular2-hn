import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { FeedComponent } from './feed.component';
import { HackerNewsAPIService } from '../../shared/services/hackernews-api.service';
import { Story } from '../../shared/models/story';

describe('FeedComponent', () => {
  const stories = Array.from({ length: 30 }, (_, i) => ({
    id: i + 31, title: `Story ${i + 31}`, url: `https://example.com/${i}`, domain: 'example.com',
    user: 'alice', points: 1, comments_count: 0, type: 'story',
  }) as Partial<Story> as Story);
  let api: jasmine.SpyObj<HackerNewsAPIService>;

  function render() {
    TestBed.configureTestingModule({
      imports: [FeedComponent],
      providers: [
        provideRouter([]),
        { provide: HackerNewsAPIService, useValue: api },
        { provide: ActivatedRoute, useValue: { data: of({ feedType: 'news' }), params: of({ page: '2' }) } },
      ],
    });
    const fixture = TestBed.createComponent(FeedComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(() => {
    api = jasmine.createSpyObj<HackerNewsAPIService>('HackerNewsAPIService', ['fetchFeed']);
    spyOn(window, 'scrollTo');
  });

  it('renders the requested page with ranks continuing from previous pages', () => {
    api.fetchFeed.and.returnValue(of(stories));
    const el = render();
    expect(api.fetchFeed).toHaveBeenCalledWith('news', 2);
    expect(el.querySelectorAll('li.post').length).toBe(30);
    expect(el.querySelector('ol')!.getAttribute('start')).toBe('31');
    expect(el.querySelector('a.prev')!.getAttribute('href')).toBe('/news/1');
    expect(el.querySelector('a.more')!.getAttribute('href')).toBe('/news/3');
  });

  it('shows an error message when the feed fails to load', () => {
    api.fetchFeed.and.returnValue(throwError(() => new Error('offline')));
    const el = render();
    expect(el.textContent).toContain('Could not load news stories.');
  });
});
