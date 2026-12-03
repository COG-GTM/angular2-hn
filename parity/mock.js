const path = require('path');
const fs = require('fs');
const { USER_ID, API } = require('./routes');

const recordedDir = path.join(__dirname, 'fixtures', 'api');
const cacheDir = path.join(__dirname, '.api-cache');
const CACHE_TTL_MS = 15 * 60 * 1000;
const limitMarker = path.join(cacheDir, 'rate-limited');
const LIMIT_BACKOFF_MS = 5 * 60 * 1000;

const userFixture = fs.readFileSync(path.join(__dirname, 'fixtures', 'user.json'), 'utf8');

// The public node-hnapi /user/:id endpoint returns 404, so the profile page is fed a fixture.
async function mockUser(page) {
  await page.route(`**/user/${USER_ID}`, (route) => {
    if (route.request().resourceType() === 'document') return route.continue();
    return route.fulfill({ status: 200, contentType: 'application/json', body: userFixture });
  });
}

// Google Analytics is loaded from index.html; block it so tests don't depend on it.
async function blockAnalytics(page) {
  await page.route('**/www.google-analytics.com/**', (route) => route.abort());
}

// node-hnapi rate-limits (HTTP 429) after ~500 requests. Live responses are cached for 15 minutes so
// baseline and upgraded see the same data with half the traffic; on 429/5xx the recorded fixture
// (or the last cached copy) is served instead, and live calls pause for 5 minutes so the limit can reset.
async function liveApi(page) {
  fs.mkdirSync(cacheDir, { recursive: true });
  await page.route(`${API}/**`, async (route) => {
    const key = route.request().url().slice(API.length + 1).replace(/[^A-Za-z0-9_.-]/g, '_') + '.json';
    const cached = path.join(cacheDir, key);
    const fresh = fs.existsSync(cached) && Date.now() - fs.statSync(cached).mtimeMs < CACHE_TTL_MS;
    if (fresh) return route.fulfill({ status: 200, contentType: 'application/json', body: fs.readFileSync(cached) });

    const limited = fs.existsSync(limitMarker) && Date.now() - fs.statSync(limitMarker).mtimeMs < LIMIT_BACKOFF_MS;
    const response = limited ? null : await route.fetch().catch(() => null);
    if (response && response.status() === 429) fs.writeFileSync(limitMarker, '');
    if (response && response.ok()) {
      const body = await response.body();
      fs.writeFileSync(`${cached}.${process.pid}`, body);
      fs.renameSync(`${cached}.${process.pid}`, cached);
      return route.fulfill({ response, body });
    }
    const fallback = [path.join(recordedDir, key), cached].find((file) => fs.existsSync(file));
    if (fallback && (!response || response.status() === 429 || response.status() >= 500)) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: fs.readFileSync(fallback) });
    }
    return response ? route.fulfill({ response }) : route.abort();
  });
}

module.exports = { mockUser, blockAnalytics, liveApi };
