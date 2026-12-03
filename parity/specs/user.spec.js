const { test, expect } = require('../fixtures');
const { routes, USER_ID } = require('../routes');

test.describe('contributor page', () => {
  test('shows the profile from the fixture', async ({ page }) => {
    await page.goto(routes.user());
    await expect(page.getByText('Contributor profile')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(USER_ID);
    await expect(page.getByText('Joined 8 years ago — Hacker News')).toBeVisible();
    await expect(page.locator('.stats')).toContainText('1860');
    await expect(page.locator('.stats')).toContainText(/karma/i);
    await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
    await expect(page.getByText('Big Picture Outlook 2027', { exact: false })).toBeVisible();
    await expect(page.getByText('S&P Global Research & Insights editorial desk', { exact: false })).toBeVisible();
  });

  // The live node-hnapi /user/:id endpoint returns 404, so both apps show the error state.
  test('live profile request is handled (profile or unavailable message)', async ({ page }) => {
    await page.goto(routes.user('pg'));
    const profile = page.getByRole('heading', { level: 1, name: 'pg' });
    const error = page.getByText('Could not load user pg.');
    await expect(profile.or(error)).toBeVisible();
  });
});
