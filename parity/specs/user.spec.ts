import { test, expect, fixture, snap } from './fixtures';

test('user profile shows name, karma, age and about', async ({ page }, testInfo) => {
  const user = fixture('user-saurabh');
  await page.goto('/user/saurabh');
  await expect(page.locator('.main-details .name')).toHaveText(user.id);
  await expect(page.locator('.main-details .right')).toHaveText(`${user.karma} ★`);
  await expect(page.locator('.main-details .age')).toHaveText(`Created ${user.created}`);
  await expect(page.locator('.other-details')).toContainText('Socials:');
  await snap(page, testInfo, 'user');
});

test('item author link opens the profile', async ({ page }) => {
  await page.goto('/item/50745221');
  await page.locator('.laptop .subtext a[href="/user/saurabh"]').click();
  await expect(page).toHaveURL(/\/user\/saurabh$/);
  await expect(page.locator('.main-details .name')).toHaveText('saurabh');
});

test('unknown user shows the error page', async ({ page }, testInfo) => {
  await page.goto('/user/nosuchuser');
  await expect(page.locator('.error-section .strong')).toHaveText('Could not load user nosuchuser.');
  await snap(page, testInfo, 'user-error');
});
