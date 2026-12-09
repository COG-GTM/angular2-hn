import { test as base, expect, Page, TestInfo } from '@playwright/test';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const fixturesDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'fixtures');
const screensDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'report', 'screens');

export const API = 'https://node-hnapi.herokuapp.com';

export function fixture<T = any>(name: string): T {
  return JSON.parse(readFileSync(join(fixturesDir, `${name}.json`), 'utf8'));
}

function fixtureNameFor(url: URL): string | null {
  const page = url.searchParams.get('page') ?? '1';
  const [kind, id] = url.pathname.replace(/^\//, '').split('/');
  if (['news', 'newest', 'show', 'ask', 'jobs'].includes(kind) && /^\d+$/.test(page)) return `${kind}-${page}`;
  if ((kind === 'item' || kind === 'user') && id && /^[\w-]+$/.test(id)) return `${kind}-${id}`;
  return null;
}

/** Serves the HN API from parity/fixtures; anything without a fixture gets the API's own 404 page. */
export async function mockApi(page: Page, failing: RegExp[] = []) {
  await page.route('**/*google-analytics.com/**', route => route.abort());
  await page.route(`${API}/**`, route => {
    const url = new URL(route.request().url());
    if (failing.some(re => re.test(url.pathname))) {
      return route.fulfill({ status: 500, contentType: 'text/html', body: '<pre>Internal Server Error</pre>' });
    }
    const name = fixtureNameFor(url);
    if (name && existsSync(join(fixturesDir, `${name}.json`))) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
        body: readFileSync(join(fixturesDir, `${name}.json`), 'utf8'),
      });
    }
    return route.fulfill({ status: 404, contentType: 'text/html', body: `<pre>Cannot GET ${url.pathname}</pre>` });
  });
}

export async function snap(page: Page, testInfo: TestInfo, name: string) {
  const dir = join(screensDir, testInfo.project.name);
  mkdirSync(dir, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(0, 0);
  await page.screenshot({ path: join(dir, `${name}.png`), fullPage: true, animations: 'disabled' });
}

export const test = base.extend<{ api: void }>({
  api: [async ({ page }, use) => { await mockApi(page); await use(); }, { auto: true }],
});
export { expect };
