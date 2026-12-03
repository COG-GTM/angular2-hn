import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { makeStory, mockFetch } from '../test/fixtures';
import { renderAt } from '../test/render';

describe('ItemDetails', () => {
    it('renders sanitized content and collapsible nested comments', async () => {
        mockFetch(() => ({
            body: makeStory({
                id: 5,
                content: '<p>Body<img src=x onerror="alert(1)"></p>',
                comments: [
                    {
                        id: 6,
                        level: 0,
                        user: 'bob',
                        time: 0,
                        time_ago: '1 hour ago',
                        content: '<p>Top comment</p>',
                        comments: [
                            {
                                id: 7,
                                level: 1,
                                user: 'carol',
                                time: 0,
                                time_ago: 'now',
                                content: '<p>Reply</p>',
                                comments: [],
                            },
                        ],
                    },
                    { id: 8, level: 0, user: '', time: 0, time_ago: '', content: '', deleted: true, comments: [] },
                ],
            }),
        }));
        const { container } = renderAt('/item/5');
        expect(await screen.findByText('Top comment')).toBeInTheDocument();
        expect(container.querySelector('[onerror]')).toBeNull();
        expect(screen.getByText('Reply')).toBeVisible();
        expect(screen.getByText(/Comment Deleted/)).toBeInTheDocument();

        await userEvent.click(screen.getAllByText('[-]')[0]);
        expect(screen.getByText('Reply')).not.toBeVisible();
        expect(screen.getByText('[+]')).toBeInTheDocument();
    });

    it('loads poll options and computes vote share', async () => {
        mockFetch((url) => {
            if (url.endsWith('/item/10')) {
                return {
                    body: makeStory({ id: 10, type: 'poll', url: 'item?id=10', poll: [{} as never, {} as never] }),
                };
            }
            if (url.endsWith('/item/11')) return { body: { points: 30, content: 'Option A' } };
            return { body: { points: 10, content: 'Option B' } };
        });
        const { container } = renderAt('/item/10');
        expect(await screen.findByText('Option A')).toBeInTheDocument();
        expect(await screen.findByText('Option B')).toBeInTheDocument();
        const bars = container.querySelectorAll<HTMLElement>('.pollBar');
        expect(bars[0].style.width).toBe('75%');
        expect(bars[1].style.width).toBe('25%');
    });

    it('renders stories whose comment lists are missing', async () => {
        mockFetch(() => ({ body: makeStory({ id: 12, title: 'No comments', comments: undefined }) }));
        renderAt('/item/12');
        expect((await screen.findAllByText('No comments')).length).toBeGreaterThan(0);
    });

    it('shows an error message for missing items', async () => {
        mockFetch(() => ({ body: null }));
        renderAt('/item/404');
        expect(await screen.findByText('Could not load item comments.')).toBeInTheDocument();
    });
});
