// Guards against CVE-2026-137200 (Engine.IO process crash, fixed in engine.io 6.6.12).
const fs = require('fs');
const path = require('path');

const MIN = [6, 6, 12];
const root = path.join(__dirname, '..');

function isFixed(version) {
    const parts = version.split(/[.-]/).slice(0, 3).map(Number);
    for (let i = 0; i < MIN.length; i++) {
        if (parts[i] !== MIN[i]) {
            return parts[i] > MIN[i];
        }
    }
    return true;
}

const found = [];

const yarnLock = path.join(root, 'yarn.lock');
if (fs.existsSync(yarnLock)) {
    const re = /^"?engine\.io@[^\n]*\n\s+version "([^"]+)"/gm;
    let match;
    while ((match = re.exec(fs.readFileSync(yarnLock, 'utf8')))) {
        found.push({ source: 'yarn.lock', version: match[1] });
    }
}

const npmLock = path.join(root, 'package-lock.json');
if (fs.existsSync(npmLock)) {
    const { packages = {}, dependencies = {} } = JSON.parse(fs.readFileSync(npmLock, 'utf8'));
    for (const [key, pkg] of Object.entries(packages)) {
        if (key === 'node_modules/engine.io' || key.endsWith('/node_modules/engine.io')) {
            found.push({ source: `package-lock.json (${key})`, version: pkg.version });
        }
    }
    if (dependencies['engine.io']) {
        found.push({ source: 'package-lock.json (dependencies)', version: dependencies['engine.io'].version });
    }
}

const installed = path.join(root, 'node_modules', 'engine.io', 'package.json');
if (fs.existsSync(installed)) {
    found.push({ source: 'node_modules', version: require(installed).version });
}

if (found.length === 0) {
    console.error('check-engine-io: no engine.io entry found in yarn.lock, package-lock.json or node_modules');
    process.exit(1);
}

const vulnerable = found.filter(entry => !isFixed(entry.version));
for (const entry of found) {
    console.log(`check-engine-io: ${entry.source} engine.io ${entry.version}`);
}
if (vulnerable.length > 0) {
    console.error(`check-engine-io: engine.io < ${MIN.join('.')} is vulnerable to CVE-2026-137200`);
    process.exit(1);
}
