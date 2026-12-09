import { TestBed } from '@angular/core/testing';
import { firstValueFrom, lastValueFrom } from 'rxjs';

import { HackerNewsAPIService } from './hackernews-api.service';

describe('HackerNewsAPIService', () => {
  let service: HackerNewsAPIService;
  let fetchMock: ReturnType<typeof vi.fn>;

  const respond = (body: unknown) => Promise.resolve({ json: () => Promise.resolve(body) } as Response);

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    service = TestBed.inject(HackerNewsAPIService);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('fetches a feed page', async () => {
    fetchMock.mockReturnValue(respond([{ id: 1 }]));
    const items = await firstValueFrom(service.fetchFeed('news', 2));
    expect(fetchMock).toHaveBeenCalledWith('https://node-hnapi.herokuapp.com/news?page=2', undefined);
    expect(items).toEqual([{ id: 1 }]);
  });

  it('fills in poll results and the vote total', async () => {
    fetchMock
      .mockReturnValueOnce(respond({ id: 10, type: 'poll', poll: [{}, {}] }))
      .mockReturnValueOnce(respond({ points: 3, content: 'a' }))
      .mockReturnValueOnce(respond({ points: 4, content: 'b' }));
    const story = await lastValueFrom(service.fetchItemContent(10));
    expect(story.poll_votes_count).toBe(7);
    expect(fetchMock).toHaveBeenCalledWith('https://node-hnapi.herokuapp.com/item/11', undefined);
    expect(story.poll.map(p => p.content)).toEqual(['a', 'b']);
  });

  it('errors when the request fails', async () => {
    fetchMock.mockReturnValue(Promise.reject(new Error('offline')));
    await expect(firstValueFrom(service.fetchUser('pg'))).rejects.toThrow('offline');
  });
});
