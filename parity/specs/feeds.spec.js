const { test, expect } = require('../fixtures');
const { routes } = require('../routes');

const feeds = [
  { name: 'news', title: 'Featured', full: true, intro: 'Essential Intelligence' },
  { name: 'newest', title: 'S&P Global Daily Update', full: true, intro: 'latest research' },
  { name: 'show', title: 'Special Reports', full: false, intro: 'Big Picture Outlook 2027' },
  { name: 'ask', title: 'Leaders', full: false, intro: 'industry leaders' },
  { name: 'jobs', title: 'Careers', full: false, intro: 'Talent and hiring signals' },
];

const stories = (page) => page.locator('li.post');

test.describe('research feeds', () => {
  for (const feed of feeds) {
    test(`${feed.name}: lists stories with "date — source" meta`, async ({ page }) => {
      await page.goto(routes[feed.name]());
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(feed.title);
      await expect(page.locator('.section-intro')).toContainText(feed.intro);
      await expect(stories(page).first()).toBeVisible();
      const count = await stories(page).count();
      expect(count).toBeGreaterThan(0);
      expect(count).toBeLessThanOrEqual(30);
      if (feed.full) expect(count).toBe(30);
      const meta = await stories(page).first().locator('.meta').innerText();
      expect(meta).toMatch(/^.+ago — \S+/);
      if (feed.name === 'jobs') {
        await expect(page.getByText('Open roles sourced from Hacker News job listings')).toBeVisible();
        await expect(stories(page).first().getByText('Careers', { exact: true })).toBeVisible();
      } else {
        await expect(stories(page).first().getByText(/\d+ points by/)).toBeVisible();
        await expect(stories(page).first().getByRole('link', { name: /comment|discuss/ })).toBeVisible();
      }
      await expect(page.getByRole('link', { name: '‹ Previous' })).toHaveCount(0);
    });
  }

  test('pagination: More research and Previous', async ({ page }) => {
    await page.goto(routes.news(1));
    await expect(stories(page)).toHaveCount(30);
    const firstOnPage1 = await stories(page).first().locator('.title').innerText();

    await page.getByRole('link', { name: 'More research ›' }).click();
    await expect(page).toHaveURL(/\/news\/2$/);
    await expect(page.getByRole('link', { name: '‹ Previous' })).toBeVisible();
    await expect(stories(page).first().locator('.title')).not.toHaveText(firstOnPage1);

    await page.getByRole('link', { name: '‹ Previous' }).click();
    await expect(page).toHaveURL(/\/news\/1$/);
    await expect(page.getByRole('link', { name: '‹ Previous' })).toHaveCount(0);
  });

  test('deep link to page 2 shows Previous', async ({ page }) => {
    await page.goto(routes.newest(2));
    await expect(stories(page).first()).toBeVisible();
    await expect(page.getByRole('link', { name: '‹ Previous' })).toBeVisible();
  });

  test('comments link opens the item page', async ({ page }) => {
    await page.goto(routes.news());
    const link = stories(page).first().getByRole('link', { name: /comment|discuss/ });
    await link.click();
    await expect(page).toHaveURL(/\/item\/\d+$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('author link opens the contributor page', async ({ page }) => {
    await page.goto(routes.news());
    const author = stories(page).first().locator('.subtext a').first();
    const name = (await author.innerText()).trim();
    await author.click();
    await expect(page).toHaveURL(new RegExp(`/user/${name}$`));
  });
});
