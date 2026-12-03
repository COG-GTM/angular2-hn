// Shared test fixture: blocks analytics, caches the live API (fixture fallback on 429) and serves the recorded research-desk contributor profile on every page.
const base = require('@playwright/test');
const { mockUser, blockAnalytics, liveApi } = require('./mock');

const test = base.test.extend({
  page: async ({ page }, use) => {
    await blockAnalytics(page);
    await liveApi(page);
    await mockUser(page);
    await use(page);
  },
});

module.exports = { test, expect: base.expect };
