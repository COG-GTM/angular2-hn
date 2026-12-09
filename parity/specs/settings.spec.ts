import { test, expect, snap } from './fixtures';

test('settings popup opens and closes', async ({ page }, testInfo) => {
  await page.goto('/news/1');
  await page.locator('img.settings').click();
  const popup = page.locator('.popup');
  await expect(popup.locator('h1')).toHaveText('Settings');
  await expect(popup.locator('input[value="default"]')).toBeChecked();
  await snap(page, testInfo, 'settings');
  await popup.locator('.close').click();
  await expect(popup).toHaveCount(0);
});

for (const theme of ['night', 'amoledblack']) {
  test(`${theme} theme applies and persists across reload`, async ({ page }, testInfo) => {
    await page.goto('/news/1');
    await page.locator('img.settings').click();
    await page.locator(`.popup input[value="${theme}"]`).click();
    await expect(page.locator('app-root > div').first()).toHaveClass(theme);
    await page.locator('.popup .close').click();
    await page.reload();
    await expect(page.locator('li.post')).toHaveCount(30);
    await expect(page.locator('app-root > div').first()).toHaveClass(theme);
    await snap(page, testInfo, `theme-${theme}`);
  });
}

test('system dark preference picks the night theme when none is saved', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ colorScheme: 'dark', baseURL });
  const page = await context.newPage();
  const { mockApi } = await import('./fixtures');
  await mockApi(page);
  await page.goto('/news/1');
  await expect(page.locator('app-root > div').first()).toHaveClass('night');
  await context.close();
});

test('font size and list spacing change the feed and persist', async ({ page }) => {
  await page.goto('/news/1');
  await page.locator('img.settings').click();
  const font = page.locator('.popup label', { hasText: 'Font size' }).locator('input');
  const spacing = page.locator('.popup label', { hasText: 'List spacing' }).locator('input');
  await font.fill('22');
  await font.dispatchEvent('keyup');
  await spacing.fill('12');
  await spacing.dispatchEvent('keyup');
  const title = page.locator('li.post').first().locator('a.title');
  await expect(title).toHaveCSS('font-size', '22px');
  await expect(page.locator('li.post').first().locator('.item-block > div')).toHaveCSS('margin-bottom', '12px');
  await page.reload();
  await expect(title).toHaveCSS('font-size', '22px');
});

test('open links in a new tab sets target on story links', async ({ page }) => {
  await page.goto('/news/1');
  const title = page.locator('li.post').first().locator('a.title');
  await expect(title).not.toHaveAttribute('target', /.+/);
  await page.locator('img.settings').click();
  await page.locator('.popup input[type="checkbox"]').click();
  await expect(title).toHaveAttribute('target', '_blank');
  await expect(title).toHaveAttribute('rel', 'noopener');
  await page.reload();
  await expect(title).toHaveAttribute('target', '_blank');
});
