// Builds side-by-side (baseline | upgraded) images with a pixel-diff % and a README table.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const root = path.dirname(fileURLToPath(import.meta.url));
const shots = path.join(root, 'report', 'shots');
const out = path.join(root, 'report', 'side-by-side');
fs.mkdirSync(out, { recursive: true });

const pad = (img, w, h) => {
  const p = new PNG({ width: w, height: h });
  p.data.fill(255);
  PNG.bitblt(img, p, 0, 0, img.width, img.height, 0, 0);
  return p;
};

const rows = [];
for (const file of fs.readdirSync(path.join(shots, 'baseline')).sort()) {
  const upPath = path.join(shots, 'upgraded', file);
  if (!fs.existsSync(upPath)) { rows.push([file, 'missing', '']); continue; }
  const a = PNG.sync.read(fs.readFileSync(path.join(shots, 'baseline', file)));
  const b = PNG.sync.read(fs.readFileSync(upPath));
  const w = Math.max(a.width, b.width), h = Math.max(a.height, b.height);
  const pa = pad(a, w, h), pb = pad(b, w, h);
  const diff = pixelmatch(pa.data, pb.data, null, w, h, { threshold: 0.1 });
  const pct = ((diff / (w * h)) * 100).toFixed(2);
  const gap = 16;
  const combo = new PNG({ width: w * 2 + gap, height: h });
  combo.data.fill(200);
  PNG.bitblt(pa, combo, 0, 0, w, h, 0, 0);
  PNG.bitblt(pb, combo, 0, 0, w, h, w + gap, 0);
  fs.writeFileSync(path.join(out, file), PNG.sync.write(combo));
  rows.push([file.replace('.png', ''), `${pct}%`, `side-by-side/${file}`]);
}

const results = JSON.parse(fs.readFileSync(path.join(root, 'report', 'results.json'), 'utf8'));
const tests = new Map();
const label = { expected: 'pass', unexpected: 'FAIL', flaky: 'flaky', skipped: 'skipped' };
const walk = (suite, prefix) => {
  for (const s of suite.suites || []) walk(s, prefix ? `${prefix} › ${s.title}` : s.title);
  for (const spec of suite.specs || []) {
    const key = `${prefix} › ${spec.title}`;
    const row = tests.get(key) || { baseline: '-', upgraded: '-' };
    for (const t of spec.tests) row[t.projectName] = label[t.status] || t.status;
    tests.set(key, row);
  }
};
walk(results, '');

const md = [
  '# Parity report: Angular 9 (baseline) vs Angular 21 (upgraded)',
  '',
  'Both apps are production builds with the HN API mocked from `parity/fixtures` so the data is identical.',
  '',
  '## Specs',
  '',
  '| Spec | baseline | upgraded |',
  '| --- | --- | --- |',
  ...[...tests].map(([k, r]) => `| ${k} | ${r.baseline} | ${r.upgraded} |`),
  '',
  '## Screenshots (baseline left, upgraded right)',
  '',
  '| Page | Pixel diff | Image |',
  '| --- | --- | --- |',
  ...rows.map(r => `| ${r[0]} | ${r[1]} | ${r[2] ? `[${r[0]}](${r[2]})` : ''} |`),
  '',
];
fs.writeFileSync(path.join(root, 'report', 'README.md'), md.join('\n'));
console.log(md.join('\n'));
