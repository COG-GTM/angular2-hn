import { mockFetch } from '../../test/fixtures';
import { fetchFeed, fetchItemContent, fetchUser } from './hackernews-api';

describe('hackernews-api', () => {
    it('requests feeds from node-hnapi with the page number', async () => {
        const fetchSpy = mockFetch(() => ({ body: [] }));
        await fetchFeed('show', 3);
        expect(fetchSpy.mock.calls[0][0]).toBe('https://node-hnapi.herokuapp.com/show?page=3');
    });

    it('requests users from HNPWA', async () => {
        const fetchSpy = mockFetch(() => ({ body: { id: 'pg' } }));
        await fetchUser('pg');
        expect(fetchSpy.mock.calls[0][0]).toBe('https://api.hnpwa.com/v0/user/pg.json');
    });

    it('rejects on HTTP errors, null bodies and error payloads', async () => {
        mockFetch(() => ({ status: 404, body: {} }));
        await expect(fetchItemContent(1)).rejects.toThrow('404');
        vi.restoreAllMocks();
        mockFetch(() => ({ body: null }));
        await expect(fetchItemContent(1)).rejects.toThrow('Not found');
        vi.restoreAllMocks();
        mockFetch(() => ({ body: { error: 'nope' } }));
        await expect(fetchUser('x')).rejects.toThrow('Not found');
    });
});
