import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { BehaviorSubject, Subject, of, throwError } from 'rxjs';

import { FeedComponent } from './feed.component';
import { ItemComponent } from '../item/item.component';
import { HackerNewsAPIService } from '../../shared/services/hackernews-api.service';

function story(id: number) {
  return { id, title: `Story ${id}`, points: id, user: 'pg', time_ago: '1 hour ago', type: 'link',
    url: `https://example.com/${id}`, domain: 'example.com', comments_count: 2 };
}

describe('FeedComponent', () => {
  let fixture: ComponentFixture<FeedComponent>;
  let api: jasmine.SpyObj<HackerNewsAPIService>;

  const page = (start: number) => Array.from({ length: 30 }, (_, i) => story(start + i));

  function setup(page: string | Subject<any>, result: any = of(Array.from({ length: 30 }, (_, i) => story(i + 1)))) {
    api = jasmine.createSpyObj('HackerNewsAPIService', ['fetchFeed']);
    api.fetchFeed.and.returnValue(result as any);
    const params = typeof page === 'string' ? of({ page }) : page;
    TestBed.configureTestingModule({
    imports: [FeedComponent, ItemComponent],
    providers: [
        provideRouter([]),
        { provide: HackerNewsAPIService, useValue: api },
        { provide: ActivatedRoute, useValue: { data: of({ feedType: 'news' }), params } },
    ],
});
    fixture = TestBed.createComponent(FeedComponent);
    fixture.detectChanges();
  }

  it('fetches the requested page and renders 30 items', () => {
    spyOn(window, 'scrollTo');
    setup('2');
    expect(api.fetchFeed).toHaveBeenCalledWith('news', 2);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('li.post').length).toBe(30);
    expect(el.querySelector('ol').getAttribute('start')).toBe('31');
    expect(el.querySelector('a.prev')).not.toBeNull();
    expect(el.querySelector('a.more')).not.toBeNull();
  });

  it('shows an error message when the feed fails to load', () => {
    setup('1', throwError(new Error('boom')));
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('app-error-message').textContent).toContain('Could not load news stories.');
  });

  it('ignores a slower response for a page the user already left', () => {
    spyOn(window, 'scrollTo');
    const params = new BehaviorSubject<any>({ page: '1' });
    const page1 = new Subject<any>();
    const page2 = new Subject<any>();
    setup(params);
    api.fetchFeed.and.callFake((_type: string, n: number) => (n === 1 ? page1 : page2) as any);
    params.next({ page: '1' });
    params.next({ page: '2' });
    expect(page1.observed).toBe(false);
    page2.next(page(31));
    page2.complete();
    page1.next(page(1));
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('ol').getAttribute('start')).toBe('31');
    expect(el.querySelector('li.post a.title').textContent.trim()).toBe('Story 31');
    expect(el.querySelector('a.prev')).not.toBeNull();
  });

  it('does not scroll when destroyed while a request is pending', () => {
    const scroll = spyOn(window, 'scrollTo');
    const pending = new Subject<any>();
    setup('1', pending);
    expect(pending.observed).toBe(true);
    fixture.destroy();
    expect(pending.observed).toBe(false);
    expect(scroll).not.toHaveBeenCalled();
  });
});
