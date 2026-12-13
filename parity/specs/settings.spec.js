const { test, expect, open, readFixture } = require('../support/fixtures');

const openSettings = async (page) => {
  await page.getByRole('img', { name: 'Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
};

test.describe('Settings', () => {
  test('opens with defaults and closes', async ({ page }) => {
    await open(page, '/news/1');
    await openSettings(page);
    await expect(page.getByLabel('Open research articles in a new tab')).not.toBeChecked();
    await expect(page.getByLabel('S&P Global (light)')).toBeChecked();
    await expect(page.getByLabel('Night')).not.toBeChecked();
    await expect(page.getByLabel('Black (AMOLED)')).not.toBeChecked();
    await expect(page.getByLabel('Headline size (px):')).toHaveValue('16');
    await expect(page.getByLabel('List spacing (px):')).toHaveValue('0');
    await page.getByText('×').click();
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  });

  test('open in new tab applies to article links and persists', async ({ page }) => {
    await open(page, '/news/1');
    const firstLink = page.locator('li.post').first().locator('a.title');
    await expect(firstLink).not.toHaveAttribute('target', '_blank');
    await openSettings(page);
    await page.getByLabel('Open research articles in a new tab').check();
    await expect(firstLink).toHaveAttribute('target', '_blank');
    await page.reload();
    await expect(page.locator('li.post').first().locator('a.title')).toHaveAttribute('target', '_blank');
  });

  test('Night theme switches colours and persists across reloads', async ({ page }) => {
    await open(page, '/news/1');
    const bg = () => page.locator('app-root .wrapper').evaluate((el) => getComputedStyle(el).backgroundColor);
    const light = await bg();
    await openSettings(page);
    await page.getByLabel('Night').check();
    await expect.poll(bg).not.toBe(light);
    await page.reload();
    await expect(page.locator('li.post').first()).toBeVisible();
    await openSettings(page);
    await expect(page.getByLabel('Night')).toBeChecked();
    await page.getByLabel('S&P Global (light)').check();
    await expect.poll(bg).toBe(light);
  });

  test('headline size and list spacing apply to the feed', async ({ page }) => {
    await open(page, '/news/1');
    const title = page.locator('li.post').first().locator('a.title');
    await expect(title).toHaveCSS('font-size', '16px');
    await openSettings(page);
    const size = page.getByLabel('Headline size (px):');
    await size.fill('22');
    await size.press('ArrowRight');
    await expect(title).toHaveCSS('font-size', '22px');
    const spacing = page.getByLabel('List spacing (px):');
    await spacing.fill('12');
    await spacing.press('ArrowRight');
    await expect(page.locator('li.post .story').first()).toHaveCSS('margin-bottom', '12px');
    await page.reload();
    await expect(page.locator('li.post').first().locator('a.title')).toHaveCSS('font-size', '22px');
  });
});
