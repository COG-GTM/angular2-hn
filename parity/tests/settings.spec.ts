import { test, expect } from '@playwright/test';
import { mockApi, shot } from './helpers';

test.describe('settings', () => {
  test.beforeEach(async ({ page }) => mockApi(page));

  test('open settings, change theme, persists across reload', async ({ page }, testInfo) => {
    await page.goto('/news/1');
    await expect(page.locator('app-root > div').first()).toHaveClass('default');
    await page.locator('img.settings').click();
    await expect(page.locator('.popup h1')).toHaveText('Settings');
    await shot(page, testInfo, 'settings-open');
    await page.locator('input[value="night"]').click();
    await expect(page.locator('app-root > div').first()).toHaveClass('night');
    await page.locator('.popup .close').click();
    await expect(page.locator('.popup')).toHaveCount(0);
    await shot(page, testInfo, 'theme-night');
    await page.reload();
    await expect(page.locator('app-root > div').first()).toHaveClass('night');
    await page.locator('img.settings').click();
    await page.locator('input[value="amoledblack"]').click();
    await expect(page.locator('app-root > div').first()).toHaveClass('amoledblack');
  });

  test('font size and list spacing apply to items', async ({ page }) => {
    await page.goto('/news/1');
    await page.locator('img.settings').click();
    const font = page.locator('.popup input[type="number"]').nth(0);
    await font.fill('22');
    await font.press('ArrowLeft');
    await expect(page.locator('li.post a.title').first()).toHaveCSS('font-size', '22px');
    const spacing = page.locator('.popup input[type="number"]').nth(1);
    await spacing.fill('10');
    await spacing.press('ArrowLeft');
    await expect(page.locator('li.post item > div').first()).toHaveCSS('margin-bottom', '10px');
    await page.reload();
    await expect(page.locator('li.post a.title').first()).toHaveCSS('font-size', '22px');
  });

  test('open links in new tab toggle', async ({ page }) => {
    await page.goto('/news/1');
    const link = page.locator('li.post a.title[href^="http"]').first();
    await expect(link).not.toHaveAttribute('target', '_blank');
    await page.locator('img.settings').click();
    await page.locator('.popup input[type="checkbox"]').click();
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener');
  });
});
