import { test, expect } from '@playwright/test';
import { stubApi, shot, fixture } from './helpers';

test.beforeEach(async ({ page }) => stubApi(page));

test('comments link opens item details with comments', async ({ page }, info) => {
  const item = fixture('item-50906352');
  await page.goto('/news/1');
  await page.locator('a[href="/item/50906352"]:visible').first().click();
  await expect(page).toHaveURL(/\/item\/50906352$/);
  await expect(page.locator('body')).toContainText(item.title);
  await expect(page.locator('body')).toContainText(item.comments[0].user);
  await shot(page, info, 'item');
});

test('user link opens profile', async ({ page }, info) => {
  const user = fixture('user-akyuu');
  await page.goto('/item/50906352');
  await page.locator('a[href="/user/akyuu"]:visible').first().click();
  await expect(page).toHaveURL(/\/user\/akyuu$/);
  await expect(page.locator('.main-details .name')).toHaveText(user.id);
  await expect(page.locator('.main-details .right')).toContainText(String(user.karma));
  await expect(page.locator('.other-details')).toContainText('Synthetic profile');
  await shot(page, info, 'user');
});

test('unknown user shows error message', async ({ page }, info) => {
  await page.goto('/user/nobody-here');
  await expect(page.locator('app-error-message')).toBeVisible();
  await shot(page, info, 'user-error');
});

test('comment collapse toggle hides and restores the thread', async ({ page }, info) => {
  const item = fixture('item-50906352');
  await page.goto('/item/50906352');
  const first = page.locator('app-comment').first();
  const toggle = first.locator('.meta .collapse').first();
  const text = first.locator('.comment-text').first();
  await expect(text).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveText('[+]');
  await expect(text).toBeHidden();
  await shot(page, info, 'comment-collapsed');
  await toggle.click();
  await expect(toggle).toHaveText('[-]');
  await expect(text).toBeVisible();
  await expect(first).toContainText(item.comments[0].user);
});
