const { test, expect, open, manifest, readFixture } = require('../support/fixtures');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const metaLine = (s) => {
  const d = new Date(s.time * 1000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()} — ${s.domain || 'Hacker News'}`;
};

test.describe('Article page (item details)', () => {
  const link = readFixture(`item_${manifest.items.link}.json`);
  const ask = readFixture(`item_${manifest.items.ask}.json`);
  const job = readFixture(`item_${manifest.items.job}.json`);

  test('linked story uses the S&P article layout with discussion', async ({ page }) => {
    await open(page, `/item/${link.id}`);
    const head = page.locator('article');
    await expect(head.getByText(`Research & Insights — ${link.domain}`)).toBeVisible();
    await expect(head.getByRole('heading', { level: 1 })).toHaveText(link.title);
    await expect(head.getByRole('link', { name: link.title })).toHaveAttribute('href', link.url);
    await expect(head.getByText(metaLine(link), { exact: true })).toBeVisible();
    await expect(head.getByText(`${link.points} points by`)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Discussion' })).toBeVisible();
    await expect(page.locator('ul.comment-list > li')).toHaveCount(link.comments.length);
    const first = link.comments[0];
    await expect(page.locator('ul.comment-list > li').first().getByRole('link', { name: first.user, exact: true }).first()).toBeVisible();
  });

  test('collapsing a comment hides its thread and expanding restores it', async ({ page }) => {
    await open(page, `/item/${link.id}`);
    const firstComment = page.locator('ul.comment-list > li').first();
    const toggle = firstComment.getByText('[-]').first();
    const text = firstComment.locator('.comment-text').first();
    await expect(text).toBeVisible();
    await toggle.click();
    await expect(firstComment.getByText('[+]').first()).toBeVisible();
    await expect(text).toBeHidden();
    await firstComment.getByText('[+]').first().click();
    await expect(text).toBeVisible();
  });

  test('question post shows its text and discussion', async ({ page }) => {
    await open(page, `/item/${ask.id}`);
    await expect(page.locator('article').getByRole('heading', { level: 1 })).toHaveText(ask.title);
    await expect(page.locator('article').getByText(metaLine(ask), { exact: true })).toBeVisible();
    await expect(page.locator('p.subject')).toContainText(ask.content.replace(/<[^>]+>/g, '').slice(0, 40));
    await expect(page.locator('ul.comment-list > li')).toHaveCount(ask.comments.length);
  });

  test('careers post has no discussion or points', async ({ page }) => {
    await open(page, `/item/${job.id}`);
    const head = page.locator('article');
    await expect(head.getByText(/^Careers/)).toBeVisible();
    await expect(head.getByRole('heading', { level: 1 })).toHaveText(job.title);
    await expect(page.getByRole('heading', { name: 'Discussion' })).toHaveCount(0);
    await expect(head.getByText(/points by/)).toHaveCount(0);
  });

  test('comments link in a feed opens the article page', async ({ page }) => {
    await open(page, '/news/1');
    const story = readFixture('news_page_1.json')[0];
    await page.locator('li.post').first().getByRole('link', { name: `${story.comments_count} comments` }).last().click();
    await expect(page).toHaveURL(new RegExp(`/item/${story.id}$`));
    await expect(page.locator('article').getByRole('heading', { level: 1 })).toHaveText(story.title);
  });

  test('an unknown article shows the error message', async ({ page }) => {
    await page.goto('/item/1');
    await expect(page.getByText('Could not load item comments.')).toBeVisible();
  });
});
