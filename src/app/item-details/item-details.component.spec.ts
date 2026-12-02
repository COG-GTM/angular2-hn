import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { ItemDetailsComponent } from './item-details.component';
import { CommentComponent } from './comment/comment.component';
import { HackerNewsAPIService } from '../shared/services/hackernews-api.service';
import { SharedComponentsModule } from '../shared/components/shared-components.module';
import { PipesModule } from '../shared/pipes/pipes.module';

describe('ItemDetailsComponent', () => {
  let fixture: ComponentFixture<ItemDetailsComponent>;

  beforeEach(() => {
    spyOn(window, 'scrollTo');
    const api = jasmine.createSpyObj('HackerNewsAPIService', ['fetchItemContent']);
    api.fetchItemContent.and.returnValue(of({
      id: 1, title: 'Ask HN: Test', points: 10, user: 'pg', time_ago: '2 hours ago', type: 'ask',
      url: 'item?id=1', comments_count: 3, content: '<p>Body</p>',
      comments: [
        { id: 2, user: 'a', time_ago: '1 hour ago', content: '<p>First</p>', comments: [
          { id: 3, user: 'b', time_ago: '1 hour ago', content: '<p>Reply</p>', comments: [] },
        ] },
        { id: 4, deleted: true, comments: [] },
      ],
    }));
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, SharedComponentsModule, PipesModule],
      declarations: [ItemDetailsComponent, CommentComponent],
      providers: [
        { provide: HackerNewsAPIService, useValue: api },
        { provide: ActivatedRoute, useValue: { params: of({ id: '1' }) } },
      ],
    });
    fixture = TestBed.createComponent(ItemDetailsComponent);
    fixture.detectChanges();
  });

  it('renders the story with nested and deleted comments', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.laptop .title').textContent).toContain('Ask HN: Test');
    expect(el.querySelector('.laptop .subtext').textContent).toContain('3 comments');
    expect(el.querySelectorAll('app-comment').length).toBe(3);
    expect(el.querySelector('.deleted-meta').textContent).toContain('Comment Deleted');
  });

  it('collapses a comment subtree', () => {
    const el: HTMLElement = fixture.nativeElement;
    const toggle = el.querySelector('.meta .collapse') as HTMLElement;
    toggle.click();
    fixture.detectChanges();
    expect(toggle.textContent).toBe('[+]');
    expect((el.querySelector('.comment-tree > div') as HTMLElement).hidden).toBe(true);
  });
});
