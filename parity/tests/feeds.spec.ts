import { test, expect } from '@playwright/test';
import { mockApi, fixture, shot, collectErrors, expectNoConsoleErrors } from './helpers';

const feeds = ['news', 'newest', 'show', 'ask', 'jobs'];

test.describe('feeds', () => {
  test.beforeEach(async ({ page }) => mockApi(page));

  test('root redirects to /news/1', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/news\/1$/);
    await expect(page.locator('li.post')).toHaveCount(30);
  });

  for (const feed of feeds) {
    test(`${feed} page 1 lists stories`, async ({ page }, testInfo) => {
      const errors = collectErrors(page);
      const data = fixture<any[]>(`${feed}-1.json`);
      await page.goto(`/${feed}/1`);
      await expect(page.locator('li.post')).toHaveCount(data.length);
      await expect(page.locator('li.post').first().locator('a.title')).toHaveText(data[0].title.trim());
      await expect(page.locator('ol')).toHaveAttribute('start', '1');
      if (feed === 'jobs') {
        await expect(page.locator('.job-header')).toContainText('funded by Y Combinator');
      } else {
        await expect(page.locator('li.post').first().locator('.subtext-laptop')).toContainText(`${data[0].points} points by ${data[0].user}`);
      }
      await expect(page.locator('a.prev')).toHaveCount(0);
      await expect(page.locator('a.more')).toHaveCount(data.length === 30 ? 1 : 0);
      await shot(page, testInfo, `feed-${feed}`);
      await expectNoConsoleErrors(errors);
    });
  }

  test('pagination: More and Prev', async ({ page }, testInfo) => {
    const p2 = fixture<any[]>('news-2.json');
    await page.goto('/news/1');
    await page.locator('a.more').click();
    await expect(page).toHaveURL(/\/news\/2$/);
    await expect(page.locator('ol')).toHaveAttribute('start', '31');
    await expect(page.locator('li.post').first().locator('a.title')).toHaveText(p2[0].title.trim());
    await shot(page, testInfo, 'feed-news-page2');
    await page.locator('a.prev').click();
    await expect(page).toHaveURL(/\/news\/1$/);
    await expect(page.locator('ol')).toHaveAttribute('start', '1');
  });

  test('header navigation between feeds', async ({ page }) => {
    await page.goto('/news/1');
    for (const feed of ['newest', 'show', 'ask', 'jobs']) {
      await page.locator('.header-nav a', { hasText: feed === 'newest' ? 'new' : feed }).first().click();
      await expect(page).toHaveURL(new RegExp(`/${feed}/1$`));
      await expect(page.locator('li.post').first()).toBeVisible();
    }
    await page.locator('a.home-link').click();
    await expect(page).toHaveURL(/\/news\/1$/);
  });

  test('feed API failure shows error message', async ({ page }) => {
    await page.goto('/news/9');
    await expect(page.locator('app-error-message')).toContainText('Could not load news stories.');
  });
});
