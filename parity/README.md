# Parity suite

The same Playwright specs run against a baseline (`baseline`) and the Angular 21 app in `angular-app/` (`angular`).
The baseline is the Angular 9 app on `master`, or the React build from PR #966 (point `BASELINE_URL` at it).
Both HN APIs are served from `fixtures/` (recorded from node-hnapi and HNPWA), so runs are deterministic and offline.

```bash
# baseline: Angular 9 needs Node 12 to build
git worktree add ../angular2-hn-baseline origin/master
(cd ../angular2-hn-baseline && nvm exec 12 npm install && nvm exec 12 npx ng build --prod)   # master has no lockfile
node parity/serve.mjs ../angular2-hn-baseline/dist/angular-hnpwa 4000

# angular
(cd angular-app && npm ci && npm run build && npm run preview)   # http://localhost:4300

# suite
cd parity && npm ci && npx playwright install chromium
npx playwright test            # both projects; or --project=baseline / --project=angular
npm run report                 # side-by-side screenshots + pixel diff in report/
```

Specs assert what a user sees (text, counts, links, computed theme colors, localStorage keys), never component internals.
