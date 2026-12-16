# Parity suite

Compares the Angular 9 baseline with the upgraded app, using stubbed HN API fixtures. The suite does not start the apps, so start both servers first.

1. Baseline (Angular 9, Node 12): `git worktree add ../angular2-hn-baseline cc5828a` (the last Angular 9 commit on `master`), then in that worktree run `npm install && npx ng serve --port 4000` under Node 12.
2. Upgraded (this branch, Node 24 via `nvm use`): run `npm ci && npx ng serve --port 4200` from the repo root.
3. In `parity/`, run `npm ci && npx playwright install chromium && npm test` (skip the install if `CHROME_BIN` is set), then `npm run report` for side-by-side screenshots in `report/compare/`.

Set `BASELINE_URL` / `UPGRADED_URL` to use other ports, and `CHROME_BIN` to use an existing Chrome instead of Playwright's bundled Chromium.
