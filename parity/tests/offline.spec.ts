import { expect, test } from '@playwright/test';
import { useFixtures } from './helpers';

test.use({ serviceWorkers: 'allow' });

test('service worker serves the app shell offline', async ({ page, context, request }) => {
  // `npm run e2e` always tests the production build; other runs may point at `ng serve`, which has no worker
  if (process.env.npm_lifecycle_event !== 'test:e2e') {
    // SPA servers answer a missing /ngsw.json with index.html, so check that it really is JSON
    const manifest = await request.get('/ngsw.json');
    const isJson = manifest.ok() && (manifest.headers()['content-type'] || '').includes('json');
    test.skip(!isJson, 'target build has no service worker (not a production build)');
  }
  await useFixtures(page);
  await page.goto('/news/1');
  await expect(page.locator('app-header header')).toBeVisible();
  await page.waitForFunction(async () => {
    const reg = await navigator.serviceWorker?.getRegistration();
    return !!reg?.active && !!navigator.serviceWorker.controller;
  }, undefined, { timeout: 30_000 });
  // let ngsw finish prefetching the app group
  await page.waitForTimeout(2000);

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('app-header header')).toBeVisible();
  await context.setOffline(false);
});
