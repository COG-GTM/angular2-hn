import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from './routes';
import { SettingsProvider } from './settings';

function renderAt(path: string) {
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    render(
        <SettingsProvider>
            <RouterProvider router={router} />
        </SettingsProvider>
    );
    return router;
}

afterEach(() => vi.unstubAllGlobals());

describe('routes', () => {
    it('redirects / to /news/1', async () => {
        const router = renderAt('/');
        await screen.findByTestId('feed-page');
        expect(vi.mocked(fetch).mock.calls.map(([url]) => url)).toContain(
            'https://node-hnapi.herokuapp.com/news?page=1'
        );
        expect(router.state.location.pathname).toBe('/news/1');
    });

    it.each(['news', 'newest', 'show', 'ask', 'jobs'])('serves the %s feed', async (feed) => {
        renderAt(`/${feed}/3`);
        await screen.findByTestId('feed-page');
        expect(vi.mocked(fetch).mock.calls.map(([url]) => url)).toContain(
            `https://node-hnapi.herokuapp.com/${feed}?page=3`
        );
    });

    it('lazy-loads the item page', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(
                new Response(
                    JSON.stringify({
                        id: 8863,
                        title: 'My YC app: Dropbox',
                        points: 100,
                        user: 'dhouston',
                        time: 1,
                        time_ago: '1h ago',
                        type: 'link',
                        content: '',
                        url: 'https://www.getdropbox.com/',
                        domain: 'getdropbox.com',
                        comments: [],
                        comments_count: 0,
                    }),
                    { status: 200 }
                )
            )
        );
        renderAt('/item/8863');
        expect((await screen.findAllByText('My YC app: Dropbox')).length).toBeGreaterThan(0);
    });

    it('serves the user page', async () => {
        renderAt('/user/pg');
        expect(await screen.findByTestId('user-page')).toHaveTextContent('user pg');
    });

    it('applies the theme class', async () => {
        localStorage.setItem('theme', 'night');
        const { container } = render(
            <SettingsProvider>
                <RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/news/1'] })} />
            </SettingsProvider>
        );
        await screen.findByTestId('feed-page');
        expect(container.firstChild).toHaveClass('night');
    });
});
