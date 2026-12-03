# Parity report: angular2-hn (S&P Global Research & Insights)

Baseline = the S&P-rebranded app on **Angular 9.0.1** (worktree at the single `feat(brand)` commit `5ca1de6`, port 4000).
Upgraded = the working branch on **Angular 21.2** (standalone, built-in control flow, `inject()`, signal inputs, signals, `loadComponent` routes; zone.js change detection kept), port 4200.

Version path: 9 → 10 → 11 → 12 → 13 → 14 → 15 → 16 → 17 → 18 → 19 → 20 → 21; the suite ran on both projects after every hop and every modernization step.

## How to run

```bash
# baseline (Angular 9 needs Node 12)
git worktree add ../angular2-hn-baseline 5ca1de6
cd ../angular2-hn-baseline && nvm install 12 && nvm use 12
npm install                              # no lockfile at that commit
npm install --no-save querystring@0.2.0  # a fresh install pulls url@0.11.4, which dropped querystring; without this ng serve fails with "Can't resolve 'querystring'"
npx ng serve --port 4000
# upgraded / working tree
cd angular2-hn && nvm install 20.19 && npm ci && npx ng serve --port 4200   # Angular 21 needs Node 20.19+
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
