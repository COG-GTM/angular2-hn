# Parity report: Angular 9 (baseline) vs Angular 21 (upgraded)

Both apps are production builds with the HN API mocked from `parity/fixtures` so the data is identical.

## Specs

| Spec | baseline | upgraded |
| --- | --- | --- |
| feeds.spec.ts › feeds › root redirects to /news/1 | pass | pass |
| feeds.spec.ts › feeds › news page 1 lists stories | pass | pass |
| feeds.spec.ts › feeds › newest page 1 lists stories | pass | pass |
| feeds.spec.ts › feeds › show page 1 lists stories | pass | pass |
| feeds.spec.ts › feeds › ask page 1 lists stories | pass | pass |
| feeds.spec.ts › feeds › jobs page 1 lists stories | pass | pass |
| feeds.spec.ts › feeds › pagination: More and Prev | pass | pass |
| feeds.spec.ts › feeds › header navigation between feeds | pass | pass |
| feeds.spec.ts › feeds › feed API failure shows error message | pass | pass |
| item.spec.ts › item details › shows story and comment tree | pass | pass |
| item.spec.ts › item details › collapse and expand a comment | pass | pass |
| item.spec.ts › item details › feed -> item via comments link, then back | pass | pass |
| item.spec.ts › item details › item API failure shows error | pass | pass |
| pwa.spec.ts › pwa › manifest and ngsw.json are served | pass | pass |
| pwa.spec.ts › pwa › service worker controls the page and serves the app shell offline | pass | pass |
| settings.spec.ts › settings › open settings, change theme, persists across reload | pass | pass |
| settings.spec.ts › settings › font size and list spacing apply to items | pass | pass |
| settings.spec.ts › settings › open links in new tab toggle | pass | pass |
| user.spec.ts › user profile › shows profile | pass | pass |
| user.spec.ts › user profile › item -> user via author link | pass | pass |
| user.spec.ts › user profile › unknown user shows error | pass | pass |

## Screenshots (baseline left, upgraded right)

| Page | Pixel diff | Image |
| --- | --- | --- |
| feed-ask | 0.00% | [feed-ask](side-by-side/feed-ask.png) |
| feed-jobs | 0.00% | [feed-jobs](side-by-side/feed-jobs.png) |
| feed-newest | 0.00% | [feed-newest](side-by-side/feed-newest.png) |
| feed-news-page2 | 0.00% | [feed-news-page2](side-by-side/feed-news-page2.png) |
| feed-news | 0.00% | [feed-news](side-by-side/feed-news.png) |
| feed-show | 0.00% | [feed-show](side-by-side/feed-show.png) |
| item | 0.00% | [item](side-by-side/item.png) |
| settings-open | 0.00% | [settings-open](side-by-side/settings-open.png) |
| theme-night | 0.00% | [theme-night](side-by-side/theme-night.png) |
| user-error | 0.00% | [user-error](side-by-side/user-error.png) |
| user | 0.00% | [user](side-by-side/user.png) |
