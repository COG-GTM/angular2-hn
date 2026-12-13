const { test, expect, open, readFixture } = require('../support/fixtures');

test.describe('Pagination', () => {
  const page1 = readFixture('news_page_1.json');
  const page2 = readFixture('news_page_2.json');

  test('first page has More research but no Previous', async ({ page }) => {
    await open(page, '/news/1');
    await expect(page.getByRole('link', { name: 'More research ›' })).toBeVisible();
    await expect(page.getByRole('link', { name: '‹ Previous' })).toHaveCount(0);
    await expect(page.locator('ol')).toHaveAttribute('start', '1');
  });

  test('More research loads page 2 and Previous returns to page 1', async ({ page }) => {
    await open(page, '/news/1');
    await page.getByRole('link', { name: 'More research ›' }).click();
    await expect(page).toHaveURL(/\/news\/2$/);
    await expect(page.locator('li.post').first().locator('a.title')).toHaveText(page2[0].title);
    await expect(page.locator('li.post')).toHaveCount(page2.length);
    await expect(page.locator('ol')).toHaveAttribute('start', '31');
    await page.getByRole('link', { name: '‹ Previous' }).click();
    await expect(page).toHaveURL(/\/news\/1$/);
    await expect(page.locator('li.post').first().locator('a.title')).toHaveText(page1[0].title);
  });

  test('a page the API cannot serve shows the error message', async ({ page }) => {
    await page.goto('/news/40');
    await expect(page.getByText('Could not load news stories.')).toBeVisible();
    await expect(page.locator('li.post')).toHaveCount(0);
  });
});
