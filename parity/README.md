# Parity suite

Compares the Angular 9 baseline with the upgraded app, using stubbed HN API fixtures. The suite does not start the apps, so start both servers first.

1. Baseline (Angular 9, Node 12): `git worktree add ../angular2-hn-baseline f6cc578` (the last Angular 9 commit), then in that worktree run `npm install && npx ng serve --port 4000`. It only has a `yarn.lock`, so `npm ci` does not work there.
2. Upgraded (this branch, Node 20): run `npm ci && npx ng serve --port 4200` from the repo root.
3. In `parity/`, run `npm ci && npm test`, then `npm run report` for side-by-side screenshots in `report/compare/`.

Set `BASELINE_URL` / `UPGRADED_URL` to use other ports, and `CHROME_BIN` to use an existing Chrome instead of `npx playwright install chromium`.
