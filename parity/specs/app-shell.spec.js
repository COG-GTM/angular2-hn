// Ported from the Protractor e2e (e2e/src/app.e2e-spec.ts): the app shell renders its heading
// and the browser logs no errors while it loads.
const { test, expect, open } = require('../support/fixtures');

test('app shell renders the Featured heading without browser errors', async ({ page }) => {
  const errors = [];
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', (err) => errors.push(err.message));
  await open(page, '/');
  await expect(page.locator('app-root h1')).toHaveText('Featured');
  expect(errors).toEqual([]);
});
