# Parity suite

Playwright specs that run unchanged against the pre-upgrade app (`baseline`, port 4000) and the upgraded app (`upgraded`, port 4200). The HN API is mocked from `fixtures/` so both apps render the same data.

```bash
npm ci && npx playwright install chromium
npx playwright test                 # both projects
node compose.mjs                    # side-by-side screenshots + report/README.md
```

`compose.mjs` reads `report/results.json` from the last run, so run it right after a full both-project run. A single-project run (`npx playwright test --project=upgraded`) is handy while iterating but overwrites that file.

Serve each app as a production build with an SPA fallback, e.g. `npx serve -s -l 4000 dist/angular-hnpwa` (Angular 9) and `npx serve -s -l 4200 dist/angular-hnpwa/browser` (Angular 21).
