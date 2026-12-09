# Parity suite

Runs the same Playwright specs against the Angular 9 baseline and the upgraded app, with the HN API
served from `fixtures/` so both render identical data.

```bash
# baseline: a checkout of master (Angular 9) on Node 12
git worktree add ../angular2-hn-baseline origin/master
(cd ../angular2-hn-baseline && nvm use 12 && npm install && npx ng serve --port 4000)
# upgraded: this branch (Node 22.22.3+, yarn.lock)
yarn install && npx ng serve --port 4200

cd parity && npm ci && npx playwright install chromium
npm test            # both projects; --project=baseline or --project=upgraded for one
npm run report      # report/README.md + report/side-by-side/*.png
```
