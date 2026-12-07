const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { isPatched, findWsEntries } = require('./check-ws-lockfile');

for (const version of ['3.3.3', '4.1.0', '5.2.7', '6.2.1', '6.2.6', '7.4.6', '7.5.13', '8.17.1', '8.22.2']) {
    assert.strictEqual(isPatched(version), false, `${version} should be flagged`);
}
for (const version of ['5.2.8', '6.2.7', '7.5.14', '7.6.0', '8.23.0', '8.23.1', '9.0.0']) {
    assert.strictEqual(isPatched(version), true, `${version} should pass`);
}

const sample = [
    'ws@^6.2.1:',
    '  version "6.2.1"',
    '',
    'ws@~3.3.1:',
    '  version "3.3.3"',
    '',
    '"ws@^7.0.0", ws@~7.5.10:',
    '  version "7.5.14"',
    '',
    'wsrun@^1.0.0:',
    '  version "1.0.0"',
    '',
].join('\n');
assert.deepStrictEqual(findWsEntries(sample).map((entry) => entry.version), ['6.2.1', '3.3.3', '7.5.14']);

const crlfLockfile = path.join(os.tmpdir(), `check-ws-lockfile-${process.pid}.lock`);
fs.writeFileSync(crlfLockfile, sample.replace(/\n/g, '\r\n'));
const crlfRun = spawnSync(process.execPath, [path.join(__dirname, 'check-ws-lockfile.js'), crlfLockfile], { encoding: 'utf8' });
fs.unlinkSync(crlfLockfile);
assert.strictEqual(crlfRun.status, 1, 'CRLF lockfile with vulnerable ws should fail');
assert.ok(crlfRun.stdout.includes('FAIL ws@~3.3.1 -> 3.3.3'), 'CRLF lockfile entries should be parsed');

console.log('check-ws-lockfile tests passed');
