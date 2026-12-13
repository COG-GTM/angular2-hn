const { test, expect, open, manifest, readFixture } = require('../support/fixtures');

test.describe('Contributor profile (user page)', () => {
  const [withAbout, recent] = manifest.users.map((u) => readFixture(`user_${u}.json`));

  test('shows karma, membership and about', async ({ page }) => {
    await open(page, `/user/${withAbout.id}`);
    await expect(page.getByText('Contributor profile', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(withAbout.id);
    await expect(page.getByText(`${withAbout.karma} points`)).toBeVisible();
    await expect(page.getByText(`Created ${withAbout.created}`)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
    await expect(page.getByText(withAbout.about)).toBeVisible();
  });

  test('profile without about hides the About section', async ({ page }) => {
    await open(page, `/user/${recent.id}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(recent.id);
    await expect(page.getByText(`${recent.karma} points`)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'About' })).toHaveCount(0);
  });

  test('author link in a feed opens the profile', async ({ page }) => {
    await open(page, '/news/1');
    const story = readFixture('news_page_1.json')[0];
    await page.locator('li.post').first().getByRole('link', { name: story.user, exact: true }).last().click();
    await expect(page).toHaveURL(new RegExp(`/user/${story.user}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(story.user);
  });

  test('an unknown profile shows the error message', async ({ page }) => {
    await page.goto('/user/unrecorded-analyst');
    await expect(page.getByText(/Could not load/)).toBeVisible();
  });
});
