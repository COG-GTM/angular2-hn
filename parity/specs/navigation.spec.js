const { test, expect, open } = require('../support/fixtures');

const sections = [
  { tab: 'Featured', url: /\/news\/1$/, heading: 'Featured' },
  { tab: 'Daily Update', url: /\/newest\/1$/, heading: 'S&P Global Daily Update' },
  { tab: 'Special Reports', url: /\/show\/1$/, heading: 'Special Reports' },
  { tab: 'Leaders', url: /\/ask\/1$/, heading: 'Leaders' },
  { tab: 'Careers', url: /\/jobs\/1$/, heading: 'Careers' },
];

test.describe('Navigation and S&P Global shell', () => {
  test('root redirects to the Featured research section', async ({ page }) => {
    await open(page, '/');
    await expect(page).toHaveURL(/\/news\/1$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Featured');
    await expect(page).toHaveTitle('S&P Global Research & Insights');
  });

  test('header shows the S&P Global logo, utility links and Contact Us', async ({ page }) => {
    await open(page, '/news/1');
    const header = page.locator('header');
    await expect(header.getByRole('img', { name: 'S&P Global' })).toBeVisible();
    for (const label of ['Explore S&P Global', 'Search', 'EN', 'Support', 'Find Products', 'Research & Insights', 'Who We Are']) {
      await expect(header.getByText(label, { exact: false }).first()).toBeVisible();
    }
    const contact = header.getByRole('link', { name: 'Contact Us' });
    await expect(contact).toBeVisible();
    await expect(contact).toHaveAttribute('href', 'https://www.spglobal.com/en/contact-us');
  });

  test('footer lists the S&P Global divisions', async ({ page }) => {
    await open(page, '/news/1');
    const footer = page.locator('footer, app-footer').first();
    for (const division of ['S&P Global Market Intelligence', 'S&P Global Ratings', 'S&P Global Energy', 'S&P Dow Jones Indices', 'S&P Global Mobility']) {
      await expect(footer.getByText(division, { exact: true })).toBeVisible();
    }
    await expect(footer.getByText('© 2026 S&P Global. Essential Intelligence.')).toBeVisible();
    await expect(footer.getByText(/Demo only, not affiliated with S&P Global/)).toBeVisible();
  });

  test('research section tabs navigate to every feed', async ({ page }) => {
    await open(page, '/news/1');
    const nav = page.getByRole('navigation', { name: 'Research & Insights sections' });
    for (const s of sections) {
      await nav.getByRole('link', { name: s.tab, exact: true }).click();
      await expect(page).toHaveURL(s.url);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(s.heading);
      await expect(nav.getByRole('link', { name: s.tab, exact: true })).toHaveClass(/active/);
    }
  });

  test('logo returns to Featured', async ({ page }) => {
    await open(page, '/jobs/1');
    await page.locator('header').getByRole('img', { name: 'S&P Global' }).click();
    await expect(page).toHaveURL(/\/news\/1$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Featured');
  });
});
