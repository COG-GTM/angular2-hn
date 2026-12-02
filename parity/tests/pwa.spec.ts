import { test, expect } from '@playwright/test';
import { fixture, mockApi } from './helpers';

test.describe('pwa', () => {
  test.use({ serviceWorkers: 'allow' });

  test('manifest and ngsw.json are served', async ({ request }) => {
    const manifest = await request.get('/manifest.json');
    expect(manifest.ok()).toBeTruthy();
    expect((await manifest.json()).name).toBeTruthy();
    const ngsw = await request.get('/ngsw.json');
    expect(ngsw.ok()).toBeTruthy();
    expect((await ngsw.json()).index).toBe('/index.html');
  });

  test('service worker controls the page and serves the app shell offline', async ({ page, context }) => {
    await mockApi(page);
    await page.goto('/news/1');
    await expect(page.locator('li.post').first()).toBeVisible();
    await page.waitForFunction(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      return !!reg && !!reg.active;
    }, null, { timeout: 20_000 });
    await page.reload();
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 15_000 }).toBe(true);
    // feed data fetched through the service worker still comes from the fixtures
    await expect(page.locator('li.post').first().locator('a.title')).toHaveText(fixture('news-1.json')[0].title.trim());
    // let ngsw finish prefetching the app group
    await page.waitForTimeout(2000);
    await context.setOffline(true);
    await page.goto('/ask/1');
    await expect(page.locator('#header')).toBeVisible();
    await expect(page.locator('app-feed')).toBeAttached();
    await expect(page.locator('.header-nav a.active')).toHaveText('ask');
    await context.setOffline(false);
  });
});
