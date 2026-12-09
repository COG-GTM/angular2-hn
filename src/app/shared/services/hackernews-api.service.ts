import { Injectable } from '@angular/core';
import { EMPTY, Observable, merge, of } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';

import { Story } from '../models/story';
import { User } from '../models/user';
import { PollResult } from '../models/poll-result';

@Injectable({ providedIn: 'root' })
export class HackerNewsAPIService {
  readonly baseUrl = 'https://node-hnapi.herokuapp.com';

  fetchFeed(feedType: string, page: number): Observable<Story[]> {
    return lazyFetch(`${this.baseUrl}/${feedType}?page=${page}`);
  }

  // Emits the story at once, then an updated copy as each poll option's votes arrive.
  fetchItemContent(id: number): Observable<Story> {
    return lazyFetch<Story>(`${this.baseUrl}/item/${id}`).pipe(
      switchMap(story => {
        if (story.type !== 'poll') {
          return of(story);
        }
        story.poll_votes_count = 0;
        let latest = story;
        const pollResults = story.poll.map((_, i) =>
          this.fetchPollContent(story.id + i + 1).pipe(
            map(result => {
              const poll = [...latest.poll];
              poll[i] = result;
              latest = { ...latest, poll, poll_votes_count: latest.poll_votes_count + result.points };
              return latest;
            }),
            catchError(() => EMPTY)
          )
        );
        return merge(...pollResults).pipe(startWith(story));
      })
    );
  }

  fetchPollContent(id: number): Observable<PollResult> {
    return lazyFetch(`${this.baseUrl}/item/${id}`);
  }

  fetchUser(id: string): Observable<User> {
    return lazyFetch(`${this.baseUrl}/user/${id}`);
  }
}

// Wraps fetch in a cold Observable; unsubscribing ignores a late response.
function lazyFetch<T>(url: string, options?: RequestInit): Observable<T> {
  return new Observable<T>(fetchObserver => {
    let cancelToken = false;
    fetch(url, options)
      .then(res => {
        if (!cancelToken) {
          return res.json().then(data => {
            fetchObserver.next(data);
            fetchObserver.complete();
          });
        }
      })
      .catch(err => fetchObserver.error(err));
    return () => {
      cancelToken = true;
    };
  });
}
