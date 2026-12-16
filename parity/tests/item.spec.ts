import { test, expect } from '@playwright/test';
import { mockApi, fixture, shot, ITEM_ID, collectErrors, expectNoConsoleErrors } from './helpers';

test.describe('item details', () => {
  test.beforeEach(async ({ page }) => mockApi(page));

  test('shows story and comment tree', async ({ page }, testInfo) => {
    const errors = collectErrors(page);
    const item = fixture(`item-${ITEM_ID}.json`);
    await page.goto(`/item/${ITEM_ID}`);
    await expect(page.locator('.laptop a.title')).toHaveText(item.title.trim());
    await expect(page.locator('.laptop .subtext')).toContainText(`${item.points} points by ${item.user}`);
    await expect(page.locator('.laptop .subtext')).toContainText(`${item.comments_count} comments`);
    await expect(page.locator('ul.comment-list > li')).toHaveCount(item.comments.length);
    await expect(page.locator('app-comment')).toHaveCount(item.comments_count);
    await shot(page, testInfo, 'item');
    await expectNoConsoleErrors(errors);
  });

  test('collapse and expand a comment', async ({ page }) => {
    await page.goto(`/item/${ITEM_ID}`);
    const first = page.locator('ul.comment-list > li').first();
    const toggle = first.locator('.meta .collapse').first();
    await expect(toggle).toHaveText('[-]');
    await expect(first.locator('.comment-text').first()).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveText('[+]');
    await expect(first.locator('.comment-text').first()).toBeHidden();
    await toggle.click();
    await expect(first.locator('.comment-text').first()).toBeVisible();
  });

  test('feed -> item via comments link, then back', async ({ page }) => {
    const feed = fixture<any[]>('news-1.json');
    const idx = feed.findIndex(s => s.id === ITEM_ID);
    await page.goto('/news/1');
    await page.locator('li.post').nth(idx).locator('.subtext-laptop a[href^="/item/"]').click();
    await expect(page).toHaveURL(new RegExp(`/item/${ITEM_ID}$`));
    await expect(page.locator('app-comment').first()).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/news\/1$/);
  });

  test('item API failure shows error', async ({ page }) => {
    await page.goto('/item/1');
    await expect(page.locator('app-error-message')).toContainText('Could not load item comments.');
  });
});
