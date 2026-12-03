// Full-page screenshot per page per project, rendered from recorded API fixtures
// so baseline and upgraded show the same data. compose.js builds the side-by-side report.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('../fixtures');
const { routes, API } = require('../routes');

const apiDir = path.join(__dirname, '..', 'fixtures', 'api');
const pages = [
  { name: 'news', url: routes.news(), ready: 'li.post' },
  { name: 'newest', url: routes.newest(), ready: 'li.post' },
  { name: 'show', url: routes.show(), ready: 'li.post' },
  { name: 'ask', url: routes.ask(), ready: 'li.post' },
  { name: 'jobs', url: routes.jobs(), ready: 'li.post' },
  { name: 'item', url: routes.item(), ready: 'app-comment' },
  { name: 'user', url: routes.user(), ready: '.profile' },
  { name: 'settings', url: routes.news(), ready: 'li.post', settings: true },
];

async function serveFixtures(page) {
  await page.route(`${API}/**`, (route) => {
    const url = new URL(route.request().url());
    const key = (url.pathname.slice(1) + url.search).replace(/[^A-Za-z0-9_.-]/g, '_');
    const file = path.join(apiDir, `${key}.json`);
    if (!fs.existsSync(file)) return route.fallback();
    return route.fulfill({ status: 200, contentType: 'application/json', body: fs.readFileSync(file, 'utf8') });
  });
}

test.describe('screenshots', () => {
  for (const p of pages) {
    test(`screenshot ${p.name}`, async ({ page }, testInfo) => {
      await serveFixtures(page);
      await page.goto(p.url);
      await expect(page.locator(p.ready).first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      if (p.settings) {
        await page.getByText('Settings', { exact: true }).first().click();
        await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
      }
      const out = path.join(__dirname, '..', 'report', 'shots', testInfo.project.name, `${p.name}.png`);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.rmSync(out, { force: true });
      await page.screenshot({ path: out, fullPage: !p.settings, animations: 'disabled' });
    });
  }
});
