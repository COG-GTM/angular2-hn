import { test, expect } from '@playwright/test';
import { stubApi, shot, fixture } from './helpers';

test.beforeEach(async ({ page }) => stubApi(page));

test('root redirects to news page 1 with 30 stories', async ({ page }, info) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/news\/1$/);
  const items = page.locator('li.post');
  await expect(items).toHaveCount(30);
  await expect(items.first().locator('a.title')).toHaveText(fixture('news-1')[0].title);
  await expect(page.locator('ol')).toHaveAttribute('start', '1');
  await expect(page.locator('a.prev')).toHaveCount(0);
  await shot(page, info, 'news-1');
});

test('More goes to page 2 and Prev returns', async ({ page }, info) => {
  await page.goto('/news/1');
  await page.locator('a.more').click();
  await expect(page).toHaveURL(/\/news\/2$/);
  await expect(page.locator('ol')).toHaveAttribute('start', '31');
  await expect(page.locator('li.post').first().locator('a.title')).toHaveText(fixture('news-2')[0].title);
  await shot(page, info, 'news-2');
  await page.locator('a.prev').click();
  await expect(page).toHaveURL(/\/news\/1$/);
});

for (const feed of ['newest', 'show', 'ask', 'jobs']) {
  test(`header nav opens ${feed}`, async ({ page }, info) => {
    await page.goto('/news/1');
    const label = feed === 'newest' ? 'new' : feed;
    await page.locator('.header-nav a', { hasText: new RegExp(`^${label}$`) }).click();
    await expect(page).toHaveURL(new RegExp(`/${feed}/1$`));
    const data = fixture(`${feed}-1`);
    await expect(page.locator('li.post')).toHaveCount(data.length);
    await expect(page.locator('li.post').first().locator('a.title')).toHaveText(data[0].title);
    if (feed === 'jobs') {
      await expect(page.locator('.job-header')).toContainText('Y Combinator');
    }
    await shot(page, info, `${feed}-1`);
  });
}
