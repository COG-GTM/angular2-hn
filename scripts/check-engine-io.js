// Guards against Engine.IO CVE-2026-137200 (process crash, fixed in 6.6.12)
// and CVE-2026-144306 (memory exhaustion, fixed in 6.6.13).
const fs = require('fs');
const path = require('path');

const MIN = [6, 6, 13];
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
    const text = fs.readFileSync(yarnLock, 'utf8');
    let match;
    while ((match = re.exec(text))) {
        found.push({ source: 'yarn.lock', version: match[1] });
    }
}

function scanInstalled(dir) {
    const modules = path.join(dir, 'node_modules');
    if (!fs.existsSync(modules)) {
        return;
    }
    for (const entry of fs.readdirSync(modules, { withFileTypes: true })) {
        if (!entry.isDirectory() || entry.name.startsWith('.')) {
            continue;
        }
        const packageDirs = entry.name.startsWith('@')
            ? fs.readdirSync(path.join(modules, entry.name), { withFileTypes: true })
                .filter(scoped => scoped.isDirectory())
                .map(scoped => path.join(modules, entry.name, scoped.name))
            : [path.join(modules, entry.name)];
        for (const packageDir of packageDirs) {
            const manifest = path.join(packageDir, 'package.json');
            if (entry.name === 'engine.io' && fs.existsSync(manifest)) {
                const version = JSON.parse(fs.readFileSync(manifest, 'utf8')).version;
                found.push({ source: path.relative(root, packageDir), version });
            }
            scanInstalled(packageDir);
        }
    }
}

scanInstalled(root);

if (found.length === 0) {
    console.error('check-engine-io: no engine.io entry found in yarn.lock or node_modules');
    process.exit(1);
}

const vulnerable = found.filter(entry => !isFixed(entry.version));
for (const entry of found) {
    console.log(`check-engine-io: ${entry.source} engine.io ${entry.version}`);
}
if (vulnerable.length > 0) {
    console.error(`check-engine-io: engine.io < ${MIN.join('.')} is vulnerable (CVE-2026-137200, CVE-2026-144306)`);
    process.exit(1);
}
