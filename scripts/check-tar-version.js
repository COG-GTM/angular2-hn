// Guards against CVE-2026-140238 (node-tar path traversal, fixed in tar 8.0.0).
// Fails if yarn.lock resolves any copy of `tar` below the fixed version.
const fs = require('fs');
const path = require('path');

const MIN_MAJOR = 8;
const lockfile = fs.readFileSync(path.join(__dirname, '..', 'yarn.lock'), 'utf8');
const entries = lockfile.split(/\n(?=\S)/).filter(block => /^"?tar@/.test(block));

if (entries.length === 0) {
    console.error('check-tar-version: no tar entry found in yarn.lock');
    process.exit(1);
}

const vulnerable = entries
    .map(block => ({ spec: block.split('\n')[0], version: (block.match(/^\s+version "([^"]+)"/m) || [])[1] }))
    .filter(({ version }) => !version || parseInt(version.split('.')[0], 10) < MIN_MAJOR);

if (vulnerable.length > 0) {
    vulnerable.forEach(({ spec, version }) => console.error(`check-tar-version: ${spec} resolves to ${version}, need >= ${MIN_MAJOR}.0.0`));
    process.exit(1);
}

console.log(`check-tar-version: OK (${entries.map(block => (block.match(/^\s+version "([^"]+)"/m) || [])[1]).join(', ')})`);
