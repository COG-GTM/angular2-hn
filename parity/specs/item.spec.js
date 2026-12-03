const { test, expect } = require('../fixtures');
const { routes, ITEM_ID } = require('../routes');

test.describe('item page (S&P article layout)', () => {
  test('shows the story headline, meta and discussion', async ({ page }) => {
    await page.goto(routes.item());
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('My YC app: Dropbox - Throw away your USB drive');
    await expect(page.getByText('Research & Insights — External research')).toBeVisible();
    await expect(page.locator('.item-header .meta')).toContainText('— getdropbox.com');
    await expect(page.locator('.item-header')).toContainText(/\d+ points by dhouston/);
    await expect(page.locator('.item-header').getByRole('link', { name: /\d+ comments/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Discussion' })).toBeVisible();
    expect(await page.locator('app-comment').count()).toBeGreaterThan(10);
  });

  test('collapsing a comment hides its text', async ({ page }) => {
    await page.goto(routes.item());
    const first = page.locator('app-comment').first();
    const text = first.locator('.comment-text').first();
    await expect(text).toBeVisible();
    await first.locator('.collapse').first().click();
    await expect(first.locator('.collapse').first()).toHaveText('[+]');
    await expect(text).toBeHidden();
    await first.locator('.collapse').first().click();
    await expect(first.locator('.collapse').first()).toHaveText('[-]');
    await expect(text).toBeVisible();
  });

  test('comment author link opens the contributor page', async ({ page }) => {
    await page.goto(routes.item());
    const author = page.locator('app-comment .meta a').first();
    const name = (await author.innerText()).trim();
    await author.click();
    await expect(page).toHaveURL(new RegExp(`/user/${name}$`));
  });

  test('back returns to the previous page', async ({ page }) => {
    await page.goto(routes.news());
    await page.goto(routes.item(ITEM_ID));
    await page.getByText('‹ Back').click();
    await expect(page).toHaveURL(/\/news\/1$/);
  });

  test('unknown item shows the unavailable message', async ({ page }) => {
    await page.route('**/item/1', (route) =>
      route.request().resourceType() === 'document' ? route.continue() : route.fulfill({ status: 500, body: 'Service Unavailable' }));
    await page.goto(routes.item(1));
    await expect(page.getByText('Content unavailable')).toBeVisible();
    await expect(page.getByText('Could not load item comments.')).toBeVisible();
  });
});
