import { test, expect } from '@playwright/test';
import { stubApi, shot } from './helpers';

test.beforeEach(async ({ page }) => stubApi(page));

const themeBg = (page) => page.locator('.body-cover').evaluate(el => getComputedStyle(el).backgroundColor);

test('settings popup switches to night theme and it persists after reload', async ({ page }, info) => {
  await page.goto('/news/1');
  await expect(page.locator('li.post')).toHaveCount(30);
  const before = await themeBg(page);
  await page.locator('img.settings').click();
  await expect(page.locator('app-settings h1')).toHaveText('Settings');
  await expect(page.locator('input[value="default"]')).toBeChecked();
  await shot(page, info, 'settings');
  await page.locator('input[value="night"]').click();
  await page.locator('app-settings .close').click();
  await expect(page.locator('app-settings')).toHaveCount(0);
  await expect.poll(() => themeBg(page)).not.toBe(before);
  const night = await themeBg(page);
  await page.reload();
  await expect(page.locator('li.post')).toHaveCount(30);
  expect(await themeBg(page)).toBe(night);
  await shot(page, info, 'news-night');
});

test('title font size setting changes story titles', async ({ page }) => {
  await page.goto('/news/1');
  await expect(page.locator('li.post')).toHaveCount(30);
  await page.locator('img.settings').click();
  const input = page.locator('app-settings input[type="number"]').first();
  await input.fill('22');
  await input.press('End');
  await expect(page.locator('a.title').first()).toHaveCSS('font-size', '22px');
});
