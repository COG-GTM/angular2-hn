// Guards against CVE-2026-140238 (node-tar path traversal, fixed in tar 8.0.0).
// Fails if yarn.lock, or any installed copy under node_modules (including bundled
// dependencies that yarn resolutions / npm overrides cannot reach), has tar below 8.0.0.
const fs = require('fs');
const path = require('path');

const MIN_MAJOR = 8;
const root = path.join(__dirname, '..');
const found = [];

const lockfile = fs.readFileSync(path.join(root, 'yarn.lock'), 'utf8');
lockfile
    .split(/\n(?=\S)/)
    .filter(block => /^"?tar@/.test(block) || /^\s+resolved "[^"]*\/tar\/-\/tar-/m.test(block))
    .forEach(block => {
        const match = block.match(/^\s+version "([^"]+)"/m);
        found.push({ where: `yarn.lock ${block.split('\n')[0].replace(/:$/, '')}`, version: match && match[1] });
    });

function scan(dir) {
    let names;
    try {
        names = fs.readdirSync(dir);
    } catch (e) {
        return;
    }
    names.forEach(name => {
        if (name.startsWith('@')) {
            return scan(path.join(dir, name));
        }
        const pkgDir = path.join(dir, name);
        try {
            const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8'));
            if (pkg.name === 'tar') {
                found.push({ where: path.relative(root, pkgDir), version: pkg.version });
            }
        } catch (e) {}
        scan(path.join(pkgDir, 'node_modules'));
    });
}
scan(path.join(root, 'node_modules'));

if (!found.some(entry => entry.where.startsWith('yarn.lock'))) {
    console.error('check-tar-version: no tar entry found in yarn.lock');
    process.exit(1);
}

const vulnerable = found.filter(({ version }) => !version || parseInt(version.split('.')[0], 10) < MIN_MAJOR || /^8\.0\.0-/.test(version));
if (vulnerable.length > 0) {
    vulnerable.forEach(({ where, version }) => console.error(`check-tar-version: ${where} is ${version}, need >= ${MIN_MAJOR}.0.0`));
    process.exit(1);
}

console.log(`check-tar-version: OK (${found.map(({ where, version }) => `${where}: ${version}`).join('; ')})`);
