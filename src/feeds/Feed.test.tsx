import { screen, within } from '@testing-library/react';

import { makeStory, mockFetch } from '../test/fixtures';
import { renderAt } from '../test/render';

const fullPage = Array.from({ length: 30 }, (_, i) => makeStory({ id: i + 100, title: `Story ${i + 100}` }));

describe('Feed', () => {
    it('redirects / to /news/1 and renders stories with pagination', async () => {
        const fetchSpy = mockFetch(() => ({ body: fullPage }));
        const { router } = renderAt('/');
        expect(await screen.findByText('Story 100')).toBeInTheDocument();
        expect(router.state.location.pathname).toBe('/news/1');
        expect(fetchSpy.mock.calls[0][0]).toBe('https://node-hnapi.herokuapp.com/news?page=1');
        expect(screen.getByRole('link', { name: 'More ›' })).toHaveAttribute('href', '/news/2');
        expect(screen.queryByText('‹ Prev')).not.toBeInTheDocument();
        expect(screen.getByRole('list')).toHaveAttribute('start', '1');
    });

    it('keeps the query string when redirecting from /', async () => {
        mockFetch(() => ({ body: fullPage }));
        const { router } = renderAt('/?utm_source=web_app_manifest');
        await screen.findByText('Story 100');
        expect(router.state.location.pathname).toBe('/news/1');
        expect(router.state.location.search).toBe('?utm_source=web_app_manifest');
    });

    it('numbers later pages and shows Prev, hiding More on a short page', async () => {
        mockFetch(() => ({ body: [makeStory({ id: 7, title: 'Last one' })] }));
        renderAt('/newest/2');
        expect(await screen.findByText('Last one')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: '‹ Prev' })).toHaveAttribute('href', '/newest/1');
        expect(screen.queryByText('More ›')).not.toBeInTheDocument();
        expect(screen.getByRole('list')).toHaveAttribute('start', '31');
    });

    it('renders the jobs header and job items without points', async () => {
        mockFetch(() => ({ body: [makeStory({ type: 'job', title: 'Hiring', user: '' })] }));
        renderAt('/jobs/1');
        expect(await screen.findByText(/jobs at startups that were funded by Y Combinator/)).toBeInTheDocument();
        expect(screen.queryByText(/points by/)).not.toBeInTheDocument();
    });

    it('links internal items to the item route and shows comment counts', async () => {
        mockFetch(() => ({ body: [makeStory({ id: 9, url: 'item?id=9', title: 'Ask HN: x' })] }));
        renderAt('/ask/1');
        const post = (await screen.findAllByText('Ask HN: x'))[0].closest('li')!;
        expect(within(post).getByRole('link', { name: 'Ask HN: x' })).toHaveAttribute('href', '/item/9');
        expect(within(post).getAllByRole('link', { name: /3 comments/ }).length).toBeGreaterThan(0);
    });

    it('shows an error message when the feed fails to load', async () => {
        mockFetch(() => ({ status: 500, body: {} }));
        renderAt('/show/1');
        expect(await screen.findByText('Could not load show stories.')).toBeInTheDocument();
    });
});
