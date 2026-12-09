import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';

import { ItemDetailsComponent } from './item-details.component';
import { HackerNewsAPIService } from '../shared/services/hackernews-api.service';
import { SettingsService } from '../shared/services/settings.service';
import { Story } from '../shared/models/story';

describe('ItemDetailsComponent', () => {
  it('redraws poll results as votes arrive', async () => {
    const stream = new Subject<Story>();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { params: of({ id: '10' }) } },
        { provide: HackerNewsAPIService, useValue: { fetchItemContent: () => stream } },
        { provide: SettingsService, useValue: { settings: signal({ openLinkInNewTab: false }) } },
      ],
    });
    const fixture = TestBed.createComponent(ItemDetailsComponent);
    const story = {
      id: 10, title: 'Poll', points: 1, user: 'pg', time: 0, time_ago: '1 hour ago', content: '', deleted: false,
      dead: false, type: 'poll', url: 'item?id=10', domain: '', comments: [], level: 0, comments_count: 0,
      poll: [{}, {}], poll_votes_count: 0,
    } as unknown as Story;
    const pointsText = () =>
      [...fixture.nativeElement.querySelectorAll('.pollContent .subtext')].map((el: Element) => el.textContent);

    stream.next(story);
    await fixture.whenStable();
    expect(pointsText()).toEqual([' points', ' points']);

    stream.next({ ...story, poll: [{ points: 3, content: 'a' }, {}], poll_votes_count: 3 } as Story);
    await fixture.whenStable();
    expect(pointsText()).toEqual(['3 points', ' points']);

    stream.next({ ...story, poll: [{ points: 3, content: 'a' }, { points: 4, content: 'b' }], poll_votes_count: 7 } as Story);
    await fixture.whenStable();
    expect(pointsText()).toEqual(['3 points', '4 points']);
  });
});
