# Contributing

Thank you for your interest in contributing! Please feel free to put up a PR for any issue or feature request.
Even if you have little to no experience with Angular, I'll be more than happy to help. :)

## Setup

1. Fork the repo
2. Clone your fork
3. Make a branch for your feature or bug fix
4. Use a supported Node version (`^22.22.3`, `^24.15.0` or `>=26`)
5. `npm ci` to install the locked dependencies
6. Run `npm start` and open `localhost:4200` in a browser
7. Work your magic
8. Run `npm run lint`, `npm test` and `npm run e2e` (run `npx playwright install chromium` once first)
9. Run `npm run build` for a production build and make sure nothing is broken
10. To test service worker changes, serve the production build with an SPA fallback, e.g. `npx serve -s dist/angular-hnpwa/browser`
11. Add yourself to the [contributor's list](https://github.com/hdjirdeh/angular2-hn#contributors) in the README!
12. Commit your changes and reference the issue you're addressing (for example: `git commit -am 'Commit message. Closes #5'`)
13. Push your branch to your fork
14. Create a pull request from your branch on your fork to `master` on this repo
15. Have your branch get merged in! :star2:

If you experience a problem at any point, please don't hesitate to file an issue or send me a message!
