import { Page, TestInfo } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const FIXTURES = path.join(__dirname, '..', 'fixtures');

export async function stubApi(page: Page) {
  await page.route('https://node-hnapi.herokuapp.com/**', async route => {
    const url = new URL(route.request().url());
    const [kind, id] = url.pathname.split('/').filter(Boolean);
    const name = id ? `${kind}-${id}` : `${kind}-${url.searchParams.get('page') || 1}`;
    const file = path.join(FIXTURES, `${name}.json`);
    if (!/^[\w-]+$/.test(name) || !fs.existsSync(file)) {
      return route.abort('failed');
    }
    await route.fulfill({ body: fs.readFileSync(file), contentType: 'application/json' });
  });
}

export async function shot(page: Page, info: TestInfo, name: string) {
  const dir = path.join(__dirname, '..', 'report', 'shots', info.project.name);
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, `${name}.png`), fullPage: true, animations: 'disabled' });
}

export function fixture(name: string) {
  return JSON.parse(fs.readFileSync(path.join(FIXTURES, `${name}.json`), 'utf8'));
}
