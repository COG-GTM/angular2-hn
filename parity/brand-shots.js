// Usage: node brand-shots.js <label> <baseURL>  -> report/brand/<label>-<page>.png
const { chromium } = require('@playwright/test');
const path = require('path');
const { routes } = require('./routes');
const { mockUser, blockAnalytics } = require('./mock');

const [label, baseURL] = process.argv.slice(2);
const pages = [
  ['news', routes.news()],
  ['newest', routes.newest()],
  ['show', routes.show()],
  ['ask', routes.ask()],
  ['jobs', routes.jobs()],
  ['item', routes.item()],
  ['user', routes.user()],
  ['settings', routes.news(), true],
];

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'light' });
  for (const [name, url, openSettings] of pages) {
    const page = await context.newPage();
    await blockAnalytics(page);
    await mockUser(page);
    await page.goto(baseURL + url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    if (openSettings) {
      await page.locator('img[alt="Settings"], [data-test="settings-toggle"], button[aria-label="Settings"]').first().click();
      await page.waitForTimeout(400);
    }
    const file = path.join(__dirname, 'report', 'brand', `${label}-${name}.png`);
    await page.screenshot({ path: file, fullPage: !openSettings });
    console.log('saved', file);
    await page.close();
  }
  await browser.close();
})();
