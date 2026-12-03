import { Page, Route } from '@playwright/test';

const API = 'https://node-hnapi.herokuapp.com';

export function story(id: number, overrides: Record<string, unknown> = {}) {
  return {
    id,
    title: `Story number ${id}`,
    points: 100 + id,
    user: `user${id}`,
    time: 1700000000,
    time_ago: '2 hours ago',
    comments_count: id % 5,
    type: 'link',
    url: `https://example.com/story/${id}`,
    domain: 'example.com',
    ...overrides,
  };
}

export function feed(feedType: string, page: number) {
  return Array.from({ length: 30 }, (_, i) => {
    const id = (page - 1) * 30 + i + 1;
    const base = story(id, { title: `${feedType} story ${id}` });
    if (feedType === 'ask') {
      return { ...base, url: `item?id=${id}`, domain: undefined, title: `Ask HN: question ${id}` };
    }
    if (feedType === 'jobs') {
      return { ...base, type: 'job', title: `Startup ${id} is hiring`, user: undefined, points: null };
    }
    return base;
  });
}

export const itemDetail = {
  ...story(4242, { title: 'An item with comments', comments_count: 3 }),
  content: '<p>Item body text</p>',
  comments: [
    {
      id: 1,
      user: 'alice',
      time_ago: '1 hour ago',
      content: '<p>Top level comment</p>',
      level: 0,
      comments: [
        { id: 2, user: 'bob', time_ago: '50 minutes ago', content: '<p>Nested reply</p>', level: 1, comments: [] },
      ],
    },
    { id: 3, user: 'carol', time_ago: '30 minutes ago', content: '<p>Second thread</p>', level: 0, comments: [] },
  ],
};

export const userProfile = {
  id: 'alice',
  created: '10 years ago',
  karma: 12345,
  avg: null,
  about: '<p>Hello from the profile page</p>',
};

export async function mockApi(page: Page, options: { failFeeds?: boolean } = {}) {
  await page.route(`${API}/**`, async (route: Route) => {
    const url = new URL(route.request().url());
    const [, first, second] = url.pathname.split('/');
    if (first === 'item') {
      return route.fulfill({ json: { ...itemDetail, id: Number(second) } });
    }
    if (first === 'user') {
      return route.fulfill({ json: { ...userProfile, id: second } });
    }
    if (options.failFeeds) {
      return route.abort('failed');
    }
    return route.fulfill({ json: feed(first, Number(url.searchParams.get('page') || 1)) });
  });
  await page.route(/google-analytics\.com|googletagmanager\.com/, (route) => route.abort());
}
