// Serves node-hnapi requests from fixtures/api/ (recorded by record-fixtures.js).
// PARITY_LIVE=1 passes unrecorded requests through to the live API instead of failing them.
const fs = require('fs');
const path = require('path');

const FIXTURES = path.join(__dirname, '..', 'fixtures', 'api');
const manifest = JSON.parse(fs.readFileSync(path.join(FIXTURES, 'manifest.json'), 'utf8'));

function fixturePath(url) {
  const u = new URL(url);
  const name = (u.pathname + u.search).replace(/^\//, '').replace(/[^A-Za-z0-9_-]/g, '_') + '.json';
  return path.join(FIXTURES, name);
}

function readFixture(name) {
  return JSON.parse(fs.readFileSync(path.join(FIXTURES, name), 'utf8'));
}

async function mockApi(context) {
  await context.route(/google-analytics\.com/, (route) => route.fulfill({ status: 204, body: '' }));
  await context.route('https://node-hnapi.herokuapp.com/**', async (route) => {
    const file = fixturePath(route.request().url());
    if (fs.existsSync(file)) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
        body: fs.readFileSync(file),
      });
    }
    if (process.env.PARITY_LIVE === '1') return route.continue();
    // Unrecorded URLs behave like an unreachable API, which drives the app's error message.
    return route.abort('internetdisconnected');
  });
}

module.exports = { mockApi, manifest, readFixture };
