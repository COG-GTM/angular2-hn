import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';

import { FeedComponent } from './feed.component';
import { ItemComponent } from '../item/item.component';
import { HackerNewsAPIService } from '../../shared/services/hackernews-api.service';
import { SharedComponentsModule } from '../../shared/components/shared-components.module';
import { PipesModule } from '../../shared/pipes/pipes.module';

function story(id: number) {
  return { id, title: `Story ${id}`, points: id, user: 'pg', time_ago: '1 hour ago', type: 'link',
    url: `https://example.com/${id}`, domain: 'example.com', comments_count: 2 };
}

describe('FeedComponent', () => {
  let fixture: ComponentFixture<FeedComponent>;
  let api: jasmine.SpyObj<HackerNewsAPIService>;

  function setup(page: string, result = of(Array.from({ length: 30 }, (_, i) => story(i + 1)))) {
    api = jasmine.createSpyObj('HackerNewsAPIService', ['fetchFeed']);
    api.fetchFeed.and.returnValue(result as any);
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, SharedComponentsModule, PipesModule],
      declarations: [FeedComponent, ItemComponent],
      providers: [
        { provide: HackerNewsAPIService, useValue: api },
        { provide: ActivatedRoute, useValue: { data: of({ feedType: 'news' }), params: of({ page }) } },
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
});
