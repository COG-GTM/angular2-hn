const { test, expect } = require('../fixtures');
const { routes } = require('../routes');

const sections = [
  { tab: 'Featured', path: '/news/1' },
  { tab: 'S&P Global Daily Update', path: '/newest/1' },
  { tab: 'Special Reports', path: '/show/1' },
  { tab: 'Leaders', path: '/ask/1' },
  { tab: 'Careers', path: '/jobs/1' },
];

test.describe('shell and navigation', () => {
  test('root redirects to the Featured feed', async ({ page }) => {
    await page.goto(routes.home);
    await expect(page).toHaveURL(/\/news\/1$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Featured');
    await expect(page).toHaveTitle('S&P Global Research & Insights');
  });

  test('S&P Global header and footer are shown', async ({ page }) => {
    await page.goto(routes.news());
    await expect(page.getByRole('img', { name: 'S&P Global' }).first()).toBeVisible();
    for (const label of ['Explore S&P Global', 'Search', 'EN', 'Support', 'Find Products', 'Research & Insights', 'Who We Are']) {
      await expect(page.locator('header').getByText(label, { exact: false }).first()).toBeVisible();
    }
    await expect(page.getByRole('link', { name: 'Contact Us' })).toBeVisible();
    const footer = page.locator('#footer');
    for (const division of ['S&P Global Market Intelligence', 'S&P Global Ratings', 'S&P Global Energy', 'S&P Dow Jones Indices', 'S&P Global Mobility']) {
      await expect(footer.getByText(division)).toBeVisible();
    }
    for (const product of ['Capital IQ Pro', 'Credit ratings & research', 'Platts price assessments', 'S&P 500', 'Automotive forecasts']) {
      await expect(footer.getByText(product, { exact: true })).toBeVisible();
    }
    await expect(footer).toContainText('© 2026 S&P Global. Essential Intelligence.');
    await expect(footer).toContainText('Demo only, not affiliated with S&P Global.');
  });

  for (const { tab, path } of sections) {
    test(`section tab "${tab}" opens ${path}`, async ({ page }) => {
      await page.goto(tab === 'Featured' ? routes.newest() : routes.news());
      const nav = page.getByRole('navigation', { name: 'Research sections' });
      await nav.getByRole('link', { name: tab, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(tab);
      await expect(nav.getByRole('link', { name: tab, exact: true })).toHaveClass(/active/);
    });
  }

  test('logo returns to the Featured feed', async ({ page }) => {
    await page.goto(routes.jobs());
    await page.getByRole('link', { name: 'S&P Global' }).first().click();
    await expect(page).toHaveURL(/\/news\/1$/);
  });
});
