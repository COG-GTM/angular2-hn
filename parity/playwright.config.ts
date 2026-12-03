import { defineConfig } from '@playwright/test';

const executablePath = process.env.CHROME_BIN || undefined;
// `npm run e2e` (parity script test:e2e) serves the production build itself on a dedicated port
const serveBuild = !process.env.UPGRADED_URL && process.env.npm_lifecycle_event === 'test:e2e';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  // the live specs hit the public HN API, which is occasionally slow
  retries: 1,
  reporter: [['list']],
  use: {
    viewport: { width: 1280, height: 900 },
    // keep Chrome's sandbox unless CHROME_NO_SANDBOX=1 (e.g. containers running as root)
    launchOptions: { executablePath, args: process.env.CHROME_NO_SANDBOX === '1' ? ['--no-sandbox'] : [] },
    serviceWorkers: 'block',
  },
  webServer: serveBuild ? {
    command: 'node serve.mjs ../dist/angular-hnpwa 4201',
    url: 'http://localhost:4201',
    reuseExistingServer: false,
  } : undefined,
  projects: [
    { name: 'baseline', use: { baseURL: process.env.BASELINE_URL || 'http://localhost:4000' } },
    { name: 'upgraded', use: { baseURL: process.env.UPGRADED_URL || (serveBuild ? 'http://localhost:4201' : 'http://localhost:4200') } },
  ],
});
