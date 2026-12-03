# Contributing

Thank you for your interest in contributing! Please feel free to put up a PR for any issue or feature request.
Even if you have little to no experience with Angular, I'll be more than happy to help. :)

## Setup

1. Fork the repo
2. Clone your fork
3. Make a branch for your feature or bug fix
4. `npm install` (Node.js 20.19+, 22.13+ or 24+)
5. Run `npm start` and open `localhost:4200` in a browser
6. Work your magic
7. Run `npm run build -- --configuration production`, `npm test` and `npm run lint` to make sure nothing is broken
8. To test service worker changes:
  * `npm run build -- --configuration production` to create a fresh build in `dist/angular-hnpwa/browser`, including the service worker (`ngsw-worker.js`)
  * serve that folder with any static server, e.g. `npx http-server dist/angular-hnpwa/browser`
  * or run `npm run e2e`, which includes an offline check (first run `npm --prefix parity install` and `npm --prefix parity exec playwright install chromium`)
9. Add yourself to the [contributor's list](https://github.com/hdjirdeh/angular2-hn#contributors) in the README!
10. Commit your changes and reference the issue you're addressing (for example: `git commit -am 'Commit message. Closes #5'`)
11. Push your branch to your fork
12. Create a pull request from your branch on your fork to `master` on this repo
13. Have your branch get merged in! :star2:

If you experience a problem at any point, please don't hesitate to file an issue or send me a message!
