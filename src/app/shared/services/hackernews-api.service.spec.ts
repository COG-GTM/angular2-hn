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
      expect(fetchSpy).toHaveBeenCalledWith('https://node-hnapi.herokuapp.com/news?page=2', undefined);
      expect(items[0].title).toBe('Hello');
      done();
    });
  });

  it('fetches a user', done => {
    fetchSpy.and.returnValue(respond({ id: 'pg', karma: 1 }));
    service.fetchUser('pg').subscribe(user => {
      expect(fetchSpy).toHaveBeenCalledWith('https://node-hnapi.herokuapp.com/user/pg', undefined);
      expect(user.id).toBe('pg');
      done();
    });
  });

  it('reports network errors', done => {
    fetchSpy.and.returnValue(Promise.reject(new TypeError('offline')));
    service.fetchItemContent(1).subscribe({ error: err => {
      expect(err.message).toBe('offline');
      done();
    } });
  });
});
