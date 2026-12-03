import { defineConfig } from '@playwright/test';

const executablePath = process.env.CHROME_BIN || undefined;

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  // the live specs hit the public HN API, which is occasionally slow
  retries: 1,
  reporter: [['list']],
  use: {
    viewport: { width: 1280, height: 900 },
    launchOptions: executablePath ? { executablePath, args: ['--no-sandbox'] } : {},
    serviceWorkers: 'block',
  },
  // without UPGRADED_URL, serve the production build on a dedicated port so a running `ng serve` is never reused
  webServer: process.env.UPGRADED_URL ? undefined : {
    command: 'node serve.mjs ../dist/angular-hnpwa 4201',
    url: 'http://localhost:4201',
    reuseExistingServer: false,
  },
  projects: [
    { name: 'baseline', use: { baseURL: process.env.BASELINE_URL || 'http://localhost:4000' } },
    { name: 'upgraded', use: { baseURL: process.env.UPGRADED_URL || 'http://localhost:4201' } },
  ],
});
