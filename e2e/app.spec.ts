import { expect, test } from '@playwright/test';
import { mockApi } from './fixtures';

let pageErrors: Error[];

test.beforeEach(async ({ page }) => {
  pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error));
  await mockApi(page);
});

test.afterEach(() => {
  expect(pageErrors).toEqual([]);
});

test('root redirects to the first news page with 30 ranked stories', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/news\/1$/);
  const items = page.locator('ol > li.post');
  await expect(items).toHaveCount(30);
  await expect(page.locator('ol')).toHaveAttribute('start', '1');
  await expect(items.first().locator('a.title')).toHaveText('news story 1');
  await expect(items.first().locator('.domain').first()).toHaveText('(example.com)');
  await expect(page.locator('a.prev')).toHaveCount(0);
  await page.screenshot({ path: `test-results/screens/news.png`, fullPage: true });
});

test('pagination keeps the story rank across pages', async ({ page }) => {
  await page.goto('/news/1');
  await page.locator('a.more').click();
  await expect(page).toHaveURL(/\/news\/2$/);
  await expect(page.locator('ol')).toHaveAttribute('start', '31');
  await expect(page.locator('ol > li.post').first().locator('a.title')).toHaveText('news story 31');
  await page.locator('a.prev').click();
  await expect(page).toHaveURL(/\/news\/1$/);
});

for (const [link, path, firstTitle] of [
  ['new', 'newest', 'newest story 1'],
  ['show', 'show', 'show story 1'],
  ['ask', 'ask', 'Ask HN: question 1'],
  ['jobs', 'jobs', 'Startup 1 is hiring'],
]) {
  test(`header "${link}" link loads the ${path} feed`, async ({ page }) => {
    await page.goto('/news/1');
    await page.locator('.header-nav').getByRole('link', { name: link, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${path}/1$`));
    await expect(page.locator('ol > li.post').first().locator('a.title')).toHaveText(firstTitle);
    if (path === 'jobs') {
      await expect(page.locator('.job-header')).toContainText('funded by Y Combinator');
    }
  });
}

test('item details show the story and nested comments', async ({ page }) => {
  await page.goto('/news/1');
  const itemRequest = page.waitForRequest(req => new URL(req.url()).pathname === '/item/2');
  await page.locator('ol > li.post').nth(1).locator('.subtext-laptop a', { hasText: 'comment' }).click();
  await itemRequest;
  await expect(page).toHaveURL(/\/item\/2$/);
  await expect(page.locator('.laptop a.title')).toHaveText('An item with comments');
  await expect(page.locator('.subject')).toHaveText('Item body text');
  await expect(page.locator('.comment-text')).toHaveText(['Top level comment', 'Nested reply', 'Second thread']);
  await page.locator('.meta .collapse').first().click();
  await expect(page.getByText('Nested reply')).toBeHidden();
  await page.screenshot({ path: `test-results/screens/item.png`, fullPage: true });
});

test('user profile shows id, karma and about', async ({ page }) => {
  await page.goto('/item/2');
  await page.locator('.comment-list .meta a', { hasText: 'alice' }).click();
  await expect(page).toHaveURL(/\/user\/alice$/);
  await expect(page.locator('.main-details .name')).toHaveText('alice');
  await expect(page.locator('.main-details .right')).toHaveText('12345 ★');
  await expect(page.locator('.age')).toHaveText('Created 10 years ago');
  await expect(page.locator('.other-details')).toHaveText('Hello from the profile page');
  await page.screenshot({ path: `test-results/screens/user.png`, fullPage: true });
});

test('settings change theme, font size and persist them', async ({ page }) => {
  await page.goto('/news/1');
  await page.getByAltText('Settings').click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await page.getByLabel('Night').check();
  await expect(page.locator('app-root > div').first()).toHaveClass('night');
  const fontInput = page.getByLabel('Font size:');
  await fontInput.fill('20');
  await fontInput.press('End');
  await expect(page.locator('ol > li.post a.title').first()).toHaveCSS('font-size', '20px');
  await page.screenshot({ path: `test-results/screens/settings.png`, fullPage: true });
  await page.locator('.popup .close').click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  await page.reload();
  await expect(page.locator('app-root > div').first()).toHaveClass('night');
  await expect(page.locator('ol > li.post a.title').first()).toHaveCSS('font-size', '20px');
});

test('feed shows an error message when the API is unreachable', async ({ page }) => {
  await page.unrouteAll();
  await mockApi(page, { failFeeds: true });
  await page.goto('/news/1');
  await expect(page.getByText('Could not load news stories.')).toBeVisible();
});
