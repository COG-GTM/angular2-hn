# Parity suite

Runs the same Playwright specs against the Angular 9 baseline and the upgraded app, with the HN API
served from `fixtures/` so both render identical data.

```bash
# Start each server in its own terminal and leave it running.
# baseline: the last Angular 9 commit on master, on Node 12
git worktree add ../angular2-hn-baseline f6cc578d66c6fa7997f6ef46c7ed4488a85002d8
(cd ../angular2-hn-baseline && nvm use 12 && npm install && npx ng serve --port 4000)
# upgraded: this branch (Node 22.22.3+, yarn.lock)
yarn install && npx ng serve --port 4200

# then, in a third terminal:
cd parity && npm ci && npx playwright install chromium
npm test            # both projects; --project=baseline or --project=upgraded for one
npm run report      # report/README.md + report/side-by-side/*.png
```
