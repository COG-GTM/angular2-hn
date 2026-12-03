const path = require('path');
const fs = require('fs');
const { USER_ID } = require('./routes');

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

module.exports = { mockUser, blockAnalytics };
