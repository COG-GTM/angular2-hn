const { test, expect } = require('../fixtures');
const { routes } = require('../routes');

const openSettings = async (page) => {
  await page.getByText('Settings', { exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
};

test.describe('settings', () => {
  test('opens and closes', async ({ page }) => {
    await page.goto(routes.news());
    await openSettings(page);
    await expect(page.getByText('Reader preferences')).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Default' })).toBeChecked();
    await page.getByText('×').click();
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  });

  test('Night theme darkens the page and persists after reload', async ({ page }) => {
    await page.goto(routes.news());
    await openSettings(page);
    await page.getByRole('radio', { name: 'Night' }).click();
    const bg = () => page.locator('.wrapper').evaluate((el) => getComputedStyle(el).backgroundColor);
    await expect.poll(bg).toBe('rgb(26, 26, 26)');
    await page.reload();
    await expect.poll(bg).toBe('rgb(26, 26, 26)');
    await openSettings(page);
    await expect(page.getByRole('radio', { name: 'Night' })).toBeChecked();
    await page.getByRole('radio', { name: 'Default' }).click();
    await expect.poll(bg).toBe('rgb(255, 255, 255)');
  });

  test('font size changes story titles', async ({ page }) => {
    await page.goto(routes.news());
    await expect(page.locator('li.post').first()).toBeVisible();
    await openSettings(page);
    const input = page.getByLabel('Font size:');
    await expect(input).toHaveValue('16');
    await input.fill('22');
    await input.press('End'); // the app reads the value on keyup
    const size = () => page.locator('li.post .title').first().evaluate((el) => getComputedStyle(el).fontSize);
    await expect.poll(size).toBe('22px');
  });

  test('open links in a new tab', async ({ page }) => {
    await page.goto(routes.news());
    const external = page.locator('li.post a.title[href^="http"]').first();
    await expect(external).toBeVisible();
    await expect(external).not.toHaveAttribute('target', '_blank');
    await openSettings(page);
    await page.getByRole('checkbox').check();
    await expect(external).toHaveAttribute('target', '_blank');
  });
});
