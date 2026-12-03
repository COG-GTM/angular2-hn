# Parity report: angular2-hn (S&P Global Research & Insights)

Baseline = the S&P-rebranded app on **Angular 9.0.1** (worktree at the single `feat(brand)` commit `5ca1de6`, port 4000).
Upgraded = the working branch on **Angular 21.2** (standalone, built-in control flow, `inject()`, signal inputs, signals, `loadComponent` routes; zone.js change detection kept), port 4200.

Version path: 9 → 10 → 11 → 12 → 13 → 14 → 15 → 16 → 17 → 18 → 19 → 20 → 21. Build, unit tests and the `upgraded` project ran after every hop and every modernization step; the final run covers both projects.

## How to run

```bash
# baseline (Angular 9 needs Node 12)
git worktree add ../angular2-hn-baseline 5ca1de6
cd ../angular2-hn-baseline && nvm install 12 && nvm use 12
npm install                              # no lockfile at that commit
npm install --no-save querystring@0.2.0  # a fresh install pulls url@0.11.4, which dropped querystring
npx ng serve --port 4000
# upgraded / working tree (Angular 21 needs Node 20.19+)
cd angular2-hn && nvm use 20 && npm ci && npx ng serve --port 4200
# suite (Playwright needs Node 18+)
cd parity && nvm use 20 && npm ci && npx playwright install chromium
npm test            # both projects
npm run compose     # side-by-side images + table below
```

## Results (Angular 9 baseline vs Angular 21 upgraded)

| Spec / flow | Tests | baseline | upgraded |
|---|---|---|---|
| navigation: root redirect, S&P header/footer, 5 research section tabs, logo | 8 | pass | pass |
| feeds: 5 feeds (counts, `date — source` meta), pagination, deep link page 2, comments link, author link | 9 | pass | pass |
| item: article layout, comment collapse, comment author link, back, unknown item error | 5 | pass | pass |
| user: contributor profile (fixture), live profile request error handling | 2 | pass | pass |
| settings: open/close, Night theme persists after reload, font size, open links in new tab | 4 | pass | pass |
| screenshots: full page per page per project | 8 | pass | pass |
| **Total** | **36** | **36/36** | **36/36** |

## Per-hop results

| Step | Node | `ng build` (prod) | Initial bundle (raw) | `ng test` | Parity (upgraded) |
|---|---|---|---|---|---|
| v9 baseline | 12 | 72s | main-es2015 277 kB | 6/6 | 36/36 |
| v10 | 12 | 55s | main-es2015 295 kB | 6/6 | 36/36 |
| v11 | 12 | 43s | main-es2015 292 kB | 6/6 | 36/36 |
| v12 | 14 | 31s | main-es2015 293 kB | 6/6 | 36/36 |
| v13 | 14 | 15s | 323 kB | 6/6 | 36/36 |
| v14 | 14 | 18s | 329 kB | 6/6 | 36/36 |
| v15 | 18 | 20s | 333 kB | 6/6 | 36/36 |
| v16 | 18 | 23s | 340 kB | 6/6 | 36/36 |
| v17 | 18 | 20s | 347 kB | 6/6 | 36/36 |
| v17 application builder | 18 | 6s | 343 kB | 6/6 | 36/36 |
| v18 | 20 | 6s | 358 kB | 6/6 | 36/36 |
| v19 | 20 | 7s | 360 kB | 6/6 | 36/36 |
| v20 | 20 | 6s | 367 kB | 6/6 | 36/36 |
| v21 | 20 | 7s | 382 kB | 6/6 | 36/36 |
| standalone | 20 | 6s | 376 kB | 6/6 | 36/36 |
| control flow | 20 | 7s | 363 kB | 6/6 | 36/36 |
| inject() | 20 | 5s | 363 kB | 6/6 | 36/36 |
| signal inputs | 20 | 6s | 363 kB | 6/6 | 36/36 |
| signals + toSignal | 20 | 4s | 364 kB | 6/6 | 36/36 |
| loadComponent routes | 20 | 7s | 351 kB (95 kB transfer) | 6/6 | 36/36 |

v15–v18 lockfiles keep `jasmine-core ~3.6` next to `karma-jasmine-html-reporter@1.7` (peer `>=3.8`), so npm 8+ needs `npm ci --legacy-peer-deps` for those hops; v19+ installs cleanly.

## Screenshots (baseline left, upgraded right)

Rendered from recorded API responses in `fixtures/api/` (refresh with `node record-fixtures.js`) so both sides show the same data.

<!-- screenshots:start -->
| Page | Size (baseline / upgraded) | Pixel diff | Image |
|---|---|---|---|
| ask | 1280x3875 / 1280x3875 | 0.00% | [side-by-side](side-by-side/ask.png) |
| item | 1280x15379 / 1280x15379 | 0.00% | [side-by-side](side-by-side/item.png) |
| jobs | 1280x4632 / 1280x4632 | 0.00% | [side-by-side](side-by-side/jobs.png) |
| newest | 1280x5190 / 1280x5190 | 0.00% | [side-by-side](side-by-side/newest.png) |
| news | 1280x5193 / 1280x5193 | 0.00% | [side-by-side](side-by-side/news.png) |
| settings | 1280x900 / 1280x900 | 0.00% | [side-by-side](side-by-side/settings.png) |
| show | 1280x5214 / 1280x5214 | 0.00% | [side-by-side](side-by-side/show.png) |
| user | 1280x1246 / 1280x1246 | 0.00% | [side-by-side](side-by-side/user.png) |
<!-- screenshots:end -->

## Notes

- **Public backend:** feeds and items come live from `https://node-hnapi.herokuapp.com`, so `retries: 2` is set in `playwright.config.js`. Story counts and titles change; specs assert counts/patterns, not titles (except the stable item 8863).
- **Rate limit:** the public API allows 500 requests, then answers HTTP 429 for 30+ minutes. `mock.js` caches live responses for 15 minutes in `.api-cache/` (gitignored, shared by both projects) and, on 429/5xx, serves the recorded copy from `fixtures/api/` (refresh with `node record-fixtures.js`). Both projects always get the same data.
- **`/user/:id` returns 404** on the public API. The profile spec mocks `/user/sp_research_desk` with `fixtures/user.json` (an S&P Research & Insights desk profile, no personal data); a second spec only asserts that a live profile request shows either the profile or the "Content unavailable" message.
- Google Analytics requests are blocked in tests; service workers are blocked.
- Brand before/after screenshots are in `brand/`.
