import { Page, TestInfo, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const FIXTURES = path.join(__dirname, '..', 'fixtures');
export const ITEM_ID = 50735795;
export const USER_ID = 'mgechev';

// Serve the HN API from recorded fixtures so both apps render identical data.
// Routes are registered on the context so requests made by the service worker are mocked too.
export async function mockApi(page: Page) {
  const context = page.context();
  await context.route('https://www.google-analytics.com/**', route => route.abort());
  await context.route('https://node-hnapi.herokuapp.com/**', route => {
    const url = new URL(route.request().url());
    const [, kind, id] = url.pathname.split('/');
    let file: string | undefined;
    if (['news', 'newest', 'show', 'ask', 'jobs'].includes(kind)) {
      file = `${kind}-${parseInt(url.searchParams.get('page') || '1', 10) || 1}.json`;
    } else if ((kind === 'item' || kind === 'user') && /^[\w-]+$/.test(id || '')) {
      file = `${kind}-${id}.json`;
    }
    const full = file && path.join(FIXTURES, file);
    if (full && fs.existsSync(full)) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: fs.readFileSync(full, 'utf8') });
    }
    return route.fulfill({ status: 404, contentType: 'text/html', body: '<pre>Cannot GET</pre>' });
  });
}

export function fixture<T = any>(name: string): T {
  return JSON.parse(fs.readFileSync(path.join(FIXTURES, name), 'utf8'));
}

export async function shot(page: Page, testInfo: TestInfo, name: string) {
  const dir = path.join(__dirname, '..', 'report', 'shots', testInfo.project.name);
  fs.mkdirSync(dir, { recursive: true });
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: path.join(dir, `${name}.png`), fullPage: true, animations: 'disabled' });
}

export async function expectNoConsoleErrors(errors: string[]) {
  expect(errors.filter(e => !/google-analytics|ERR_FAILED|net::/.test(e))).toEqual([]);
}

export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  return errors;
}
