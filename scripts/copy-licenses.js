// Firebase Hosting predeploy: publish the production license file alongside the app.
// A script file (not `node -e`) so it also runs under the standalone Firebase CLI's node shim.
const fs = require('fs');

fs.copyFileSync('dist/angular-hnpwa/3rdpartylicenses.txt', 'dist/angular-hnpwa/browser/3rdpartylicenses.txt');
