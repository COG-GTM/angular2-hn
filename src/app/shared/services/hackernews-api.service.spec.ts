import { HackerNewsAPIService } from './hackernews-api.service';

describe('HackerNewsAPIService', () => {
  let service: HackerNewsAPIService;
  let fetchSpy: jasmine.Spy;

  const respond = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body)));

  beforeEach(() => {
    service = new HackerNewsAPIService();
    fetchSpy = spyOn(window, 'fetch');
  });

  it('fetches a feed page with native fetch', done => {
    fetchSpy.and.returnValue(respond([{ id: 1, title: 'Hello' }]));
    service.fetchFeed('news', 2).subscribe(items => {
      expect(fetchSpy).toHaveBeenCalledWith('https://node-hnapi.herokuapp.com/news?page=2', jasmine.objectContaining({ signal: jasmine.any(AbortSignal) }));
      expect(items[0].title).toBe('Hello');
      done();
    });
  });

  it('fetches a user', done => {
    fetchSpy.and.returnValue(respond({ id: 'pg', karma: 1 }));
    service.fetchUser('pg').subscribe(user => {
      expect(fetchSpy).toHaveBeenCalledWith('https://node-hnapi.herokuapp.com/user/pg', jasmine.objectContaining({ signal: jasmine.any(AbortSignal) }));
      expect(user.id).toBe('pg');
      done();
    });
  });

  it('aborts the request when unsubscribed', () => {
    fetchSpy.and.returnValue(new Promise(() => {}));
    service.fetchFeed('news', 1).subscribe().unsubscribe();
    const signal: AbortSignal = fetchSpy.calls.mostRecent().args[1].signal;
    expect(signal.aborted).toBeTrue();
  });

  it('reports network errors', done => {
    fetchSpy.and.returnValue(Promise.reject(new TypeError('offline')));
    service.fetchItemContent(1).subscribe({ error: err => {
      expect(err.message).toBe('offline');
      done();
    } });
  });

  it('re-emits a poll story as each poll option loads', done => {
    fetchSpy.and.callFake((url: string) => {
      if (url.endsWith('/item/10')) {
        return respond({ id: 10, type: 'poll', poll: [{}, {}] });
      }
      return respond({ points: url.endsWith('/item/11') ? 3 : 5, content: url });
    });
    const emissions = [];
    service.fetchItemContent(10).subscribe({
      next: story => emissions.push(story),
      complete: () => {
        expect(emissions.length).toBe(3);
        const last = emissions[2];
        expect(last.poll_votes_count).toBe(8);
        expect(last.poll.map(p => p.points)).toEqual([3, 5]);
        expect(emissions[0]).not.toBe(last);
        expect(emissions[0].poll_votes_count).toBe(0);
        expect(emissions[0].poll.map(p => p.points)).toEqual([undefined, undefined]);
        done();
      },
    });
  });
});
