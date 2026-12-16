# Contributing

Thank you for your interest in contributing! Please feel free to put up a PR for any issue or feature request.
Even if you have little to no experience with Angular, I'll be more than happy to help. :)

## Setup

1. Fork the repo
2. Clone your fork
3. Make a branch for your feature or bug fix
4. `nvm use` (Node 24, see `.nvmrc`) and `npm ci`
5. Run `npm start` and open `localhost:4200` in a browser
6. Work your magic
7. Run `npm run lint`, `npm test -- --watch=false` and `npm run build -- --configuration production` to make sure nothing is broken
8. To test service worker changes, serve the production build in `dist/angular-hnpwa/browser` with a static server that falls back to `index.html` (e.g. `npx serve -s dist/angular-hnpwa/browser`); the service worker is only enabled in production builds
9. Add yourself to the [contributor's list](https://github.com/hdjirdeh/angular2-hn#contributors) in the README!
10. Commit your changes and reference the issue you're addressing (for example: `git commit -am 'Commit message. Closes #5'`)
11. Push your branch to your fork
12. Create a pull request from your branch on your fork to `master` on this repo
13. Have your branch get merged in! :star2:

If you experience a problem at any point, please don't hesitate to file an issue or send me a message!
