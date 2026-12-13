const { test, expect, open, readFixture } = require('../support/fixtures');

const feeds = [
  { path: '/news/1', fixture: 'news_page_1.json', heading: 'Featured' },
  { path: '/newest/1', fixture: 'newest_page_1.json', heading: 'S&P Global Daily Update' },
  { path: '/show/1', fixture: 'show_page_1.json', heading: 'Special Reports' },
  { path: '/ask/1', fixture: 'ask_page_1.json', heading: 'Leaders' },
  { path: '/jobs/1', fixture: 'jobs_page_1.json', heading: 'Careers' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const metaLine = (s) => {
  const d = new Date(s.time * 1000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()} — ${s.domain || 'Hacker News'}`;
};

for (const feed of feeds) {
  test.describe(`Research section ${feed.heading} (${feed.path})`, () => {
    const stories = readFixture(feed.fixture);

    test('lists every story with title and date — source meta', async ({ page }) => {
      await open(page, feed.path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(feed.heading);
      await expect(page.getByText('Research & Insights', { exact: true }).nth(1)).toBeVisible();
      const posts = page.locator('li.post');
      await expect(posts).toHaveCount(stories.length);
      for (const i of [0, 1, stories.length - 1]) {
        const post = posts.nth(i);
        await expect(post.locator('a.title')).toHaveText(stories[i].title);
        await expect(post.getByText(metaLine(stories[i]), { exact: true })).toBeVisible();
      }
    });

    test('shows points, author and comment counts as published', async ({ page }) => {
      await open(page, feed.path);
      const first = stories[0];
      const post = page.locator('li.post').first();
      if (first.type === 'job') {
        await expect(post.getByText(`${first.points} points`)).toHaveCount(0);
        await expect(post.locator('.subtext-laptop')).toContainText(first.time_ago);
      } else {
        await expect(post.getByText(`${first.points} points by`)).toBeVisible();
        await expect(post.getByRole('link', { name: first.user, exact: true }).last()).toBeVisible();
        const comments = first.comments_count > 1 ? `${first.comments_count} comments` : first.comments_count === 1 ? '1 comment' : 'discuss';
        await expect(post.getByRole('link', { name: comments, exact: true }).last()).toBeVisible();
      }
    });
  });
}
