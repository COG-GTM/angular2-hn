# Contributing

Thank you for your interest in contributing! Please feel free to put up a PR for any issue or feature request.
Even if you have little to no experience with Angular, I'll be more than happy to help. :)

## Setup

1. Fork the repo
2. Clone your fork
3. Make a branch for your feature or bug fix
4. Use the Node version in `.nvmrc` (`nvm use`) and run `npm ci`
5. Run `npm start` and open `localhost:4200` in a browser
6. Work your magic
7. Run `npm test -- --watch=false` to run the unit tests
8. Run `npm run build -- --configuration production` to kick off a production build (plain `ng build` is a development build without the service worker) and make sure nothing is broken
9. To test service worker changes, stop `npm start` and serve the production build on port 4200 with an SPA fallback, e.g. `npx serve -s -l 4200 dist/angular-hnpwa/browser`
10. With that production build on 4200, run the parity suite against it (once: `cd parity && npm ci && npx playwright install chromium`; then `npm run parity -- --project=upgraded` from the repo root; the `baseline` project also needs a reference build on port 4000, see `parity/README.md`) if you changed visible behaviour
11. Add yourself to the [contributor's list](https://github.com/hdjirdeh/angular2-hn#contributors) in the README!
12. Commit your changes and reference the issue you're addressing (for example: `git commit -am 'Commit message. Closes #5'`)
13. Push your branch to your fork
14. Create a pull request from your branch on your fork to `master` on this repo
15. Have your branch get merged in! :star2:

If you experience a problem at any point, please don't hesitate to file an issue or send me a message!
