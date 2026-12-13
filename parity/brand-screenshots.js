// Full-page screenshot of every page for the rebrand before/after record.
// Usage: node brand-screenshots.js <baseUrl> <before|after>
const path = require('path');
const { chromium } = require('@playwright/test');
const { mockApi } = require('./support/mock-api');
const { pages } = require('./support/pages');

const [baseUrl = 'http://localhost:4000', label = 'after'] = process.argv.slice(2);
const OUT = path.join(__dirname, 'report', 'brand');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'light' });
  await mockApi(context);
  const page = await context.newPage();
  const shot = (key) => page.screenshot({ path: path.join(OUT, `${key}-${label}.png`), fullPage: true });
  for (const p of pages) {
    await page.goto(baseUrl + p.path);
    await page.waitForSelector('app-loader', { state: 'detached', timeout: 20000 }).catch(() => {});
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);
    await shot(p.key);
  }
  await page.goto(baseUrl + '/news/1');
  await page.waitForLoadState('networkidle');
  await page.locator('img.settings, [alt="Settings"]').first().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, `settings-${label}.png`) });
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
