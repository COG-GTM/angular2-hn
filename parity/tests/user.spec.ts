import { test, expect } from '@playwright/test';
import { mockApi, fixture, shot, USER_ID, ITEM_ID } from './helpers';

test.describe('user profile', () => {
  test.beforeEach(async ({ page }) => mockApi(page));

  test('shows profile', async ({ page }, testInfo) => {
    const user = fixture(`user-${USER_ID}.json`);
    await page.goto(`/user/${USER_ID}`);
    await expect(page.locator('.main-details .name')).toHaveText(USER_ID);
    await expect(page.locator('.main-details .right')).toHaveText(`${user.karma} ★`);
    await expect(page.locator('.main-details .age')).toHaveText(`Created ${user.created}`);
    await expect(page.locator('.other-details')).toContainText('github.com/mgechev');
    await shot(page, testInfo, 'user');
  });

  test('item -> user via author link', async ({ page }) => {
    await page.goto(`/item/${ITEM_ID}`);
    await page.locator(`.laptop .subtext a[href="/user/${USER_ID}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/user/${USER_ID}$`));
    await expect(page.locator('.main-details .name')).toHaveText(USER_ID);
  });

  test('unknown user shows error', async ({ page }, testInfo) => {
    await page.goto('/user/nobody-here');
    await expect(page.locator('app-error-message')).toContainText('Could not load user nobody-here.');
    await shot(page, testInfo, 'user-error');
  });
});
