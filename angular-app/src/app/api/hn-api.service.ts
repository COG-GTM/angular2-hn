import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { FeedType, PollResult, Story, User } from './types';

export const HN_API_URL = 'https://node-hnapi.herokuapp.com';
// node-hnapi no longer serves /user/:id, so profiles come from HNPWA.
export const HNPWA_API_URL = 'https://api.hnpwa.com/v0';

export function pollVotes(poll: PollResult[]): number {
  return poll.reduce((total, option) => total + option.points, 0);
}

@Injectable({ providedIn: 'root' })
export class HackerNewsApiService {
  private readonly http = inject(HttpClient);

  fetchFeed(feedType: FeedType, page: number): Observable<Story[]> {
    return this.getJson<Story[]>(`${HN_API_URL}/${feedType}?page=${page}`);
  }

  /** Fetches an item. Poll options start from the feed entry (`item` text, points) until `fetchPollContent` loads each one. */
  fetchItemContent(id: number): Observable<Story> {
    return this.getJson<Story>(`${HN_API_URL}/item/${id}`).pipe(
      map((story) =>
        story.poll
          ? { ...story, poll: story.poll.map(({ points, content, item }) => ({ points, content: content ?? item ?? '' })) }
          : story,
      ),
    );
  }

  fetchPollContent(id: number): Observable<PollResult> {
    return this.getJson<PollResult>(`${HN_API_URL}/item/${id}`);
  }

  fetchUser(id: string): Observable<User> {
    return this.getJson<User>(`${HNPWA_API_URL}/user/${encodeURIComponent(id)}.json`);
  }

  private getJson<T>(url: string): Observable<T> {
    return this.http.get<T | null>(url).pipe(
      map((body) => {
        // node-hnapi answers a missing item with 200 `{ error }`; HNPWA answers a missing user with 200 `null`.
        if (body === null || (typeof body === 'object' && 'error' in body)) throw new Error(`Not found: ${url}`);
        return body as T;
      }),
    );
  }
}
