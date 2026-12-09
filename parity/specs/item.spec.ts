import { test, expect, fixture, snap } from './fixtures';

const LINK_ITEM = 50745221;
const ASK_ITEM = 50779728;

test('link item shows title, domain, meta and the comment tree', async ({ page }, testInfo) => {
  const item = fixture(`item-${LINK_ITEM}`);
  await page.goto(`/item/${LINK_ITEM}`);
  const header = page.locator('.laptop');
  await expect(header.locator('a.title')).toHaveText(item.title);
  await expect(header.locator('a.title')).toHaveAttribute('href', item.url);
  await expect(header.locator('.domain')).toHaveText(`(${item.domain})`);
  await expect(header.locator('.subtext')).toContainText(`${item.points} points by ${item.user}`);
  await expect(header.locator('.subtext')).toContainText(`${item.comments_count} comments`);
  await expect(page.locator('ul.comment-list > li')).toHaveCount(item.comments.length);
  await expect(page.locator('ul.comment-list > li').first().locator('.meta a').first()).toHaveText(item.comments[0].user);
  await snap(page, testInfo, 'item-link');
});

test('collapsing a comment hides its text and replies', async ({ page }) => {
  await page.goto(`/item/${LINK_ITEM}`);
  const first = page.locator('ul.comment-list > li').first().locator('app-comment').first();
  const text = first.locator('.comment-text').first();
  await expect(text).toBeVisible();
  await first.locator('.collapse').first().click();
  await expect(first.locator('.collapse').first()).toHaveText('[+]');
  await expect(text).toBeHidden();
  await first.locator('.collapse').first().click();
  await expect(first.locator('.collapse').first()).toHaveText('[-]');
  await expect(text).toBeVisible();
});

test('self post shows its text and links the title to itself', async ({ page }, testInfo) => {
  const item = fixture(`item-${ASK_ITEM}`);
  await page.goto(`/item/${ASK_ITEM}`);
  await expect(page.locator('.laptop a.title')).toHaveText(item.title);
  await expect(page.locator('.laptop a.title')).toHaveAttribute('href', `/item/${ASK_ITEM}`);
  await expect(page.locator('p.subject')).toContainText('My taxonomy');
  await snap(page, testInfo, 'item-self-post');
});

test('feed -> item -> back keeps the feed', async ({ page }) => {
  await page.goto('/news/1');
  const post = page.locator('li.post').nth(18);
  await post.locator('.subtext-laptop a[href^="/item/"]').click();
  await expect(page).toHaveURL(new RegExp(`/item/${LINK_ITEM}$`));
  await expect(page.locator('.laptop a.title')).toHaveText(fixture(`item-${LINK_ITEM}`).title);
  await page.goBack();
  await expect(page).toHaveURL(/\/news\/1$/);
  await expect(page.locator('li.post')).toHaveCount(30);
});

test('unknown item shows the error page', async ({ page }, testInfo) => {
  await page.goto('/item/1');
  await expect(page.locator('.error-section .strong')).toHaveText('Could not load item comments.');
  await snap(page, testInfo, 'item-error');
});
