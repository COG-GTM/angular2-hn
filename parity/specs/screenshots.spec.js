// Full-page screenshot per page per project for the side-by-side report (node compose-report.js).
const path = require('path');
const { test, expect, open } = require('../support/fixtures');
const { pages } = require('../support/pages');

for (const p of pages) {
  test(`screenshot ${p.key}`, async ({ page }, info) => {
    await open(page, p.path);
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('app-error-message')).toHaveCount(0);
    await page.screenshot({
      path: path.join(__dirname, '..', 'report', 'screenshots', info.project.name, `${p.key}.png`),
      fullPage: true,
      animations: 'disabled',
    });
  });
}
