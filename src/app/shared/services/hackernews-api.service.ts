import { Injectable } from '@angular/core';
import { EMPTY, Observable, catchError, map, merge, of, startWith, switchMap } from 'rxjs';

import { Story } from '../models/story';
import { User } from '../models/user';
import { PollResult } from '../models/poll-result';

// wrap fetch in observable so we can keep it chill
@Injectable({ providedIn: 'root' })
export class HackerNewsAPIService {
  baseUrl: string;

  constructor() {
    this.baseUrl = 'https://node-hnapi.herokuapp.com';
  }

  fetchFeed(feedType: string, page: number): Observable<Story[]> {
    return lazyFetch(`${this.baseUrl}/${feedType}?page=${page}`);
  }

  fetchItemContent(id: number): Observable<Story> {
    return lazyFetch<Story>(`${this.baseUrl}/item/${id}`).pipe(switchMap(story => {
      if (story.type !== 'poll') {
        return of(story);
      }
      story.poll_votes_count = 0;
      const pollResults = story.poll.map((_, i) => this.fetchPollContent(story.id + i + 1).pipe(
        map(pollResult => {
          story.poll[i] = pollResult;
          story.poll_votes_count += pollResult.points;
          return { ...story, poll: [...story.poll] };
        }),
        catchError(() => EMPTY),
      ));
      return merge(...pollResults).pipe(startWith({ ...story }));
    }));
  }

  fetchPollContent(id: number): Observable<PollResult> {
    return lazyFetch(`${this.baseUrl}/item/${id}`);
  }

  fetchUser(id: string): Observable<User> {
    return lazyFetch(`${this.baseUrl}/user/${id}`);
  }
}

function lazyFetch<T>(url, options?) {
  return new Observable<T>(fetchObserver => {
    let cancelToken = false;
    fetch(url, options)
      .then(res => {
        if (!cancelToken) {
          return res.json()
            .then(data => {
              fetchObserver.next(data);
              fetchObserver.complete();
            });
        }
      }).catch(err => fetchObserver.error(err));
    return () => {
      cancelToken = true;
    };
  });
}

