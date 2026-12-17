# Contributing

Thank you for your interest in contributing! Please feel free to put up a PR for any issue or feature request.
Even if you have little to no experience with Angular, I'll be more than happy to help. :)

## Setup

1. Fork the repo
2. Clone your fork
3. Make a branch for your feature or bug fix
4. Use Node.js 22.22.2+, 24.15+ or 26+ (see `.nvmrc`) and run `yarn install` (Yarn 1; npm ignores the `resolutions` in `package.json` that pin patched transitive versions)
5. Run `npm start` and open `localhost:4200` in a browser
6. Work your magic
7. Run `npm test -- --watch=false`, `npm run lint` and `npm run build` to make sure nothing is broken
8. To test service worker changes, serve the production build in `dist/angular-hnpwa/browser` with any static server (for example `npx serve -s dist/angular-hnpwa/browser`, where `-s` serves `index.html` for deep links like `/news/1`)
11. Add yourself to the [contributor's list](https://github.com/hdjirdeh/angular2-hn#contributors) in the README!
12. Commit your changes and reference the issue you're addressing (for example: `git commit -am 'Commit message. Closes #5'`)
13. Push your branch to your fork
14. Create a pull request from your branch on your fork to `master` on this repo
15. Have your branch get merged in! :star2:

If you experience a problem at any point, please don't hesitate to file an issue or send me a message!
