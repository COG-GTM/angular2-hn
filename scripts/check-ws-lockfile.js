#!/usr/bin/env node
// Fails when yarn.lock resolves a `ws` version affected by CVE-2026-140009
// (memory exhaustion). Patched releases: 8.23.0+, 7.5.14+, 6.2.7+, 5.2.8+;
// 4.x and older have no patched release.
const fs = require('fs');
const path = require('path');

const PATCHED = { 5: [5, 2, 8], 6: [6, 2, 7], 7: [7, 5, 14], 8: [8, 23, 0] };

function isPatched(version) {
    const parts = version.split('-')[0].split('.').map(Number);
    if (parts[0] > 8) {
        return true;
    }
    const min = PATCHED[parts[0]];
    if (!min) {
        return false;
    }
    for (let i = 0; i < 3; i++) {
        if (parts[i] !== min[i]) {
            return parts[i] > min[i];
        }
    }
    return true;
}

function findWsEntries(lockfile) {
    const entries = [];
    const blockPattern = /^((?:"?ws@[^\n]*)):\n  version "([^"]+)"/gm;
    let match;
    while ((match = blockPattern.exec(lockfile))) {
        entries.push({ ranges: match[1], version: match[2] });
    }
    return entries;
}

if (require.main === module) {
    const lockfilePath = process.argv[2] || path.join(__dirname, '..', 'yarn.lock');
    const entries = findWsEntries(fs.readFileSync(lockfilePath, 'utf8').replace(/\r\n/g, '\n'));
    const vulnerable = entries.filter((entry) => !isPatched(entry.version));
    if (entries.length === 0) {
        console.error(`check-ws-lockfile: no ws entries found in ${lockfilePath}`);
        process.exit(1);
    }
    for (const entry of entries) {
        console.log(`${isPatched(entry.version) ? 'ok  ' : 'FAIL'} ${entry.ranges} -> ${entry.version}`);
    }
    if (vulnerable.length > 0) {
        console.error('check-ws-lockfile: ws versions affected by CVE-2026-140009 found; upgrade them.');
        process.exit(1);
    }
}

module.exports = { isPatched, findWsEntries };
