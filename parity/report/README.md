# Parity report

Baseline: rebranded Angular 9 app served on http://localhost:4000 from a worktree at the `feat(brand)` commit.
Upgraded: the working tree served on http://localhost:4200. All node-hnapi responses come from recorded fixtures in `parity/fixtures/api/` (`retries: 1`).

Upgraded label for this run: Angular 21.

## Specs

Baseline 43/43 passed, upgraded 43/43 passed.

| Spec | Baseline | Upgraded |
|---|---|---|
| app shell renders the Featured heading without browser errors | passed | passed |
| Research section Featured (/news/1) › lists every story with title and date — source meta | passed | passed |
| Research section Featured (/news/1) › shows points, author and comment counts as published | passed | passed |
| Research section S&P Global Daily Update (/newest/1) › lists every story with title and date — source meta | passed | passed |
| Research section S&P Global Daily Update (/newest/1) › shows points, author and comment counts as published | passed | passed |
| Research section Special Reports (/show/1) › lists every story with title and date — source meta | passed | passed |
| Research section Special Reports (/show/1) › shows points, author and comment counts as published | passed | passed |
| Research section Leaders (/ask/1) › lists every story with title and date — source meta | passed | passed |
| Research section Leaders (/ask/1) › shows points, author and comment counts as published | passed | passed |
| Research section Careers (/jobs/1) › lists every story with title and date — source meta | passed | passed |
| Research section Careers (/jobs/1) › shows points, author and comment counts as published | passed | passed |
| Article page (item details) › linked story uses the S&P article layout with discussion | passed | passed |
| Article page (item details) › collapsing a comment hides its thread and expanding restores it | passed | passed |
| Article page (item details) › question post shows its text and discussion | passed | passed |
| Article page (item details) › careers post has no discussion or points | passed | passed |
| Article page (item details) › comments link in a feed opens the article page | passed | passed |
| Article page (item details) › an unknown article shows the error message | passed | passed |
| Navigation and S&P Global shell › root redirects to the Featured research section | passed | passed |
| Navigation and S&P Global shell › header shows the S&P Global logo, utility links and Contact Us | passed | passed |
| Navigation and S&P Global shell › footer lists the S&P Global divisions | passed | passed |
| Navigation and S&P Global shell › research section tabs navigate to every feed | passed | passed |
| Navigation and S&P Global shell › logo returns to Featured | passed | passed |
| Pagination › first page has More research but no Previous | passed | passed |
| Pagination › More research loads page 2 and Previous returns to page 1 | passed | passed |
| Pagination › a page the API cannot serve shows the error message | passed | passed |
| screenshot news-1 | passed | passed |
| screenshot news-2 | passed | passed |
| screenshot newest-1 | passed | passed |
| screenshot show-1 | passed | passed |
| screenshot ask-1 | passed | passed |
| screenshot jobs-1 | passed | passed |
| screenshot item-link | passed | passed |
| screenshot item-ask | passed | passed |
| screenshot item-job | passed | passed |
| screenshot user | passed | passed |
| Settings › opens with defaults and closes | passed | passed |
| Settings › open in new tab applies to article links and persists | passed | passed |
| Settings › Night theme switches colours and persists across reloads | passed | passed |
| Settings › headline size and list spacing apply to the feed | passed | passed |
| Contributor profile (user page) › shows karma, membership and about | passed | passed |
| Contributor profile (user page) › profile without about hides the About section | passed | passed |
| Contributor profile (user page) › author link in a feed opens the profile | passed | passed |
| Contributor profile (user page) › an unknown profile shows the error message | passed | passed |

## Screenshots (baseline left, upgraded right)

| Page | Pixel diff | Side by side |
|---|---|---|
| `/news/1` | 0.01% | [news-1](side-by-side/news-1.png) |
| `/news/2` | 0.01% | [news-2](side-by-side/news-2.png) |
| `/newest/1` | 0.01% | [newest-1](side-by-side/newest-1.png) |
| `/show/1` | 0.01% | [show-1](side-by-side/show-1.png) |
| `/ask/1` | 0.01% | [ask-1](side-by-side/ask-1.png) |
| `/jobs/1` | 0.01% | [jobs-1](side-by-side/jobs-1.png) |
| `/item/50875702` | 0.00% | [item-link](side-by-side/item-link.png) |
| `/item/50876719` | 0.00% | [item-ask](side-by-side/item-ask.png) |
| `/item/50844617` | 0.02% | [item-job](side-by-side/item-job.png) |
| `/user/sandebert` | 0.02% | [user](side-by-side/user.png) |

## Commands

```bash
# baseline (:4000), Node 12
git worktree add ../baseline <feat(brand) sha> && cd ../baseline
nvm use 12 && npm i -g yarn@1 && yarn install --frozen-lockfile   # never run npm install in this yarn tree: it prunes rxjs/tslib
npx ng serve --port 4000
# upgraded (:4200): npx ng serve --port 4200 in the main checkout (Node per Angular version)
# suite, Node 20
cd parity && nvm use 20 && npm ci && npx playwright install chromium
npx playwright test            # both projects; --project=baseline for one
node compose-report.js
```
