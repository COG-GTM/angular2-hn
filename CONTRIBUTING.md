# Contributing

Thank you for your interest in contributing! Please feel free to put up a PR for any issue or feature request.
Even if you have little to no experience with Angular, I'll be more than happy to help. :)

## Setup

1. Fork the repo
2. Clone your fork
3. Make a branch for your feature or bug fix
4. `yarn install` (Node 22.22.3+ or 24.15+)
5. Run `yarn start` and open `localhost:4200` in a browser
6. Work your magic
7. Run `yarn lint`, `yarn test` and `yarn build` to make sure nothing is broken
8. To test service worker changes: `yarn build`, then serve `dist/angular-hnpwa` with a static server that falls back to `index.html` for app routes (for example `npx serve -s dist/angular-hnpwa`); the service worker only registers in production builds
9. Add yourself to the [contributor's list](https://github.com/hdjirdeh/angular2-hn#contributors) in the README!
10. Commit your changes and reference the issue you're addressing (for example: `git commit -am 'Commit message. Closes #5'`)
11. Push your branch to your fork
12. Create a pull request from your branch on your fork to `master` on this repo
13. Have your branch get merged in! :star2:

If you experience a problem at any point, please don't hesitate to file an issue or send me a message!
