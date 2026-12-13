// Playwright test with every request to node-hnapi served from recorded fixtures.
const base = require('@playwright/test');
const { mockApi, manifest, readFixture } = require('./mock-api');

const test = base.test.extend({
  context: async ({ context }, use) => {
    await mockApi(context);
    await use(context);
  },
});

async function open(page, path) {
  await page.goto(path);
  await base.expect(page.locator('app-loader')).toHaveCount(0);
}

module.exports = { test, expect: base.expect, open, manifest, readFixture };
