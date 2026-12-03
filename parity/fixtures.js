// Shared test fixture: blocks analytics and serves the recorded research-desk contributor profile on every page.
const base = require('@playwright/test');
const { mockUser, blockAnalytics } = require('./mock');

const test = base.test.extend({
  page: async ({ page }, use) => {
    await blockAnalytics(page);
    await mockUser(page);
    await use(page);
  },
});

module.exports = { test, expect: base.expect };
