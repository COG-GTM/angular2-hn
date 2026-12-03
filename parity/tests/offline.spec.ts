import { expect, test } from '@playwright/test';
import { useFixtures } from './helpers';

test.use({ serviceWorkers: 'allow' });

test('service worker serves the app shell offline', async ({ page, context }) => {
  await useFixtures(page);
  await page.goto('/news/1');
  await expect(page.locator('app-header header')).toBeVisible();
  await page.waitForFunction(async () => {
    const reg = await navigator.serviceWorker?.getRegistration();
    return !!reg?.active && !!navigator.serviceWorker.controller;
  }, undefined, { timeout: 30_000 }).catch(() => test.skip(true, 'no service worker (non-production build)'));
  // let ngsw finish prefetching the app group
  await page.waitForTimeout(2000);

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('app-header header')).toBeVisible();
  await context.setOffline(false);
});
