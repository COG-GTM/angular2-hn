import { test, expect, fixture, snap } from './fixtures';

const feeds = [
  { type: 'news', nav: null },
  { type: 'newest', nav: 'new' },
  { type: 'show', nav: 'show' },
  { type: 'ask', nav: 'ask' },
  { type: 'jobs', nav: 'jobs' },
];

test('root redirects to the first news page', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/news\/1$/);
  await expect(page.locator('li.post')).toHaveCount(30);
});

for (const { type } of feeds) {
  test(`${type} feed lists 30 stories with titles, points and comment links`, async ({ page }, testInfo) => {
    const stories = fixture<any[]>(`${type}-1`);
    await page.goto(`/${type}/1`);
    const posts = page.locator('li.post');
    await expect(posts).toHaveCount(30);
    await expect(posts.first().locator('a.title')).toHaveText(stories[0].title);
    await expect(posts.last().locator('a.title')).toHaveText(stories[29].title);
    await expect(page.locator('ol')).toHaveAttribute('start', '1');
    await expect(page.locator('.nav .more')).toBeVisible();
    await expect(page.locator('.nav .prev')).toHaveCount(0);
    if (type === 'jobs') {
      await expect(page.locator('.job-header')).toContainText('funded by Y Combinator');
      await expect(posts.first().locator('.subtext-laptop')).not.toContainText('points by');
    } else {
      await expect(page.locator('.job-header')).toHaveCount(0);
      const first = stories[0];
      await expect(posts.first().locator('.subtext-laptop')).toContainText(`${first.points} points by ${first.user}`);
    }
    await snap(page, testInfo, `feed-${type}`);
  });
}

test('header links switch feeds', async ({ page }) => {
  await page.goto('/news/1');
  for (const { type, nav } of feeds.filter(f => f.nav)) {
    await page.locator('.header-nav a', { hasText: new RegExp(`^${nav}$`) }).click();
    await expect(page).toHaveURL(new RegExp(`/${type}/1$`));
    await expect(page.locator('li.post').first().locator('a.title')).toHaveText(fixture<any[]>(`${type}-1`)[0].title);
  }
  await page.locator('a.home-link').click();
  await expect(page).toHaveURL(/\/news\/1$/);
});

test('More and Prev page through the feed', async ({ page }, testInfo) => {
  await page.goto('/news/1');
  await page.locator('.nav .more').click();
  await expect(page).toHaveURL(/\/news\/2$/);
  await expect(page.locator('ol')).toHaveAttribute('start', '31');
  await expect(page.locator('li.post').first().locator('a.title')).toHaveText(fixture<any[]>('news-2')[0].title);
  await expect(page.locator('.nav .prev')).toBeVisible();
  await snap(page, testInfo, 'feed-news-page-2');
  await page.locator('.nav .prev').click();
  await expect(page).toHaveURL(/\/news\/1$/);
  await expect(page.locator('ol')).toHaveAttribute('start', '1');
});

test('feed API failure shows the error page', async ({ page }, testInfo) => {
  await page.unroute('https://node-hnapi.herokuapp.com/**');
  const { mockApi } = await import('./fixtures');
  await mockApi(page, [/^\/news$/]);
  await page.goto('/news/1');
  await expect(page.locator('.error-section .strong')).toHaveText('Could not load news stories.');
  await snap(page, testInfo, 'feed-error');
});
