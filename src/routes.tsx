import { redirect, type RouteObject } from 'react-router';

import { App } from './App';
import { Feed } from './feeds/Feed';
import type { FeedType } from './shared/models';

export const FEED_TYPES: FeedType[] = ['news', 'newest', 'show', 'ask', 'jobs'];

export const routes: RouteObject[] = [
    {
        path: '/',
        element: <App />,
        children: [
            { index: true, loader: ({ request }) => redirect(`/news/1${new URL(request.url).search}`) },
            ...FEED_TYPES.map((feedType) => ({
                path: `${feedType}/:page`,
                element: <Feed key={feedType} feedType={feedType} />,
            })),
            {
                path: 'item/:id',
                lazy: async () => ({ Component: (await import('./item-details/ItemDetails')).default }),
            },
            {
                path: 'user/:id',
                lazy: async () => ({ Component: (await import('./user/User')).default }),
            },
            { path: '*', element: null },
        ],
    },
];
