import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { HN_API_URL, HNPWA_API_URL, HackerNewsApiService, pollVotes } from './hn-api.service';

describe('HackerNewsApiService', () => {
  let api: HackerNewsApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(HackerNewsApiService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('fetches a feed page from node-hnapi', async () => {
    const result = firstValueFrom(api.fetchFeed('show', 2));
    http.expectOne(`${HN_API_URL}/show?page=2`).flush([{ id: 1 }]);
    expect(await result).toEqual([{ id: 1 }]);
  });

  it('fills poll options from the poll feed entry', async () => {
    const result = firstValueFrom(api.fetchItemContent(10));
    http.expectOne(`${HN_API_URL}/item/10`).flush({ id: 10, type: 'poll', poll: [{ item: 'feed a', points: 2 }, { item: 'feed b', points: 6 }] });
    const item = await result;
    expect(item.poll).toEqual([{ points: 2, content: 'feed a' }, { points: 6, content: 'feed b' }]);
    expect(pollVotes(item.poll!)).toBe(8);
  });

  it('fetches users from HNPWA', async () => {
    const result = firstValueFrom(api.fetchUser('pg'));
    http.expectOne(`${HNPWA_API_URL}/user/pg.json`).flush({ id: 'pg', karma: 1 });
    expect(await result).toMatchObject({ id: 'pg' });
  });

  it('rejects on HTTP errors, network errors and HTTP 200 non-JSON bodies', async () => {
    const user = firstValueFrom(api.fetchUser('nobody'));
    http.expectOne(`${HNPWA_API_URL}/user/nobody.json`).flush('<pre>Cannot GET</pre>', { status: 404, statusText: 'Not Found' });
    await expect(user).rejects.toBeTruthy();
    const feed = firstValueFrom(api.fetchFeed('news', 1));
    http.expectOne(`${HN_API_URL}/news?page=1`).error(new ProgressEvent('error'));
    await expect(feed).rejects.toBeTruthy();
    const html = firstValueFrom(api.fetchFeed('news', 2));
    http.expectOne(`${HN_API_URL}/news?page=2`).flush('<!doctype html><p>Application error</p>', { status: 200, statusText: 'OK' });
    await expect(html).rejects.toBeTruthy();
  });

  it('rejects the 200 "not found" bodies of node-hnapi and HNPWA', async () => {
    const item = firstValueFrom(api.fetchItemContent(1));
    http.expectOne(`${HN_API_URL}/item/1`).flush({ error: 'Item 1 not found' });
    await expect(item).rejects.toThrow('Not found');
    const user = firstValueFrom(api.fetchUser('nobody'));
    http.expectOne(`${HNPWA_API_URL}/user/nobody.json`).flush(null, { status: 200, statusText: 'OK' });
    await expect(user).rejects.toThrow('Not found');
  });
});
