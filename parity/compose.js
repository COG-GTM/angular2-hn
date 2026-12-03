// Side-by-side (baseline left, upgraded right) with pixel-diff % for each page.
// Run after `npm test`; writes report/side-by-side/*.png and report/README.md.
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');

const shots = path.join(__dirname, 'report', 'shots');
const outDir = path.join(__dirname, 'report', 'side-by-side');
fs.mkdirSync(outDir, { recursive: true });

function pad(img, width, height) {
  const out = new PNG({ width, height });
  out.data.fill(255);
  PNG.bitblt(img, out, 0, 0, img.width, img.height, 0, 0);
  return out;
}

// Halve the composite so committed report images stay small.
function half(img) {
  const out = new PNG({ width: Math.floor(img.width / 2), height: Math.floor(img.height / 2) });
  for (let y = 0; y < out.height; y++) {
    for (let x = 0; x < out.width; x++) {
      for (let c = 0; c < 4; c++) {
        const at = (dx, dy) => img.data[((2 * y + dy) * img.width + 2 * x + dx) * 4 + c];
        out.data[(y * out.width + x) * 4 + c] = (at(0, 0) + at(1, 0) + at(0, 1) + at(1, 1)) >> 2;
      }
    }
  }
  return out;
}

const pngs = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.png')) : []);
const names = [...new Set([...pngs(path.join(shots, 'baseline')), ...pngs(path.join(shots, 'upgraded'))])].sort();
if (!names.length) {
  console.error(`No screenshots in ${shots}; run the screenshot specs first.`);
  process.exit(1);
}
const rows = [];
for (const file of names) {
  const baselineFile = path.join(shots, 'baseline', file);
  const upgradedFile = path.join(shots, 'upgraded', file);
  const missing = [baselineFile, upgradedFile].filter((f) => !fs.existsSync(f)).map((f) => path.basename(path.dirname(f)));
  if (missing.length) {
    rows.push({ page: file.replace('.png', ''), diff: `missing ${missing.join(' + ')}` });
    continue;
  }
  const a = PNG.sync.read(fs.readFileSync(baselineFile));
  const b = PNG.sync.read(fs.readFileSync(upgradedFile));
  const width = Math.max(a.width, b.width);
  const height = Math.max(a.height, b.height);
  const pa = pad(a, width, height);
  const pb = pad(b, width, height);
  const diffPixels = pixelmatch(pa.data, pb.data, null, width, height, { threshold: 0.1 });
  const pct = ((diffPixels / (width * height)) * 100).toFixed(2);

  const gap = 16;
  const sbs = new PNG({ width: width * 2 + gap, height });
  sbs.data.fill(255);
  PNG.bitblt(pa, sbs, 0, 0, width, height, 0, 0);
  PNG.bitblt(pb, sbs, 0, 0, width, height, width + gap, 0);
  fs.writeFileSync(path.join(outDir, file), PNG.sync.write(half(sbs)));
  rows.push({ page: file.replace('.png', ''), diff: `${pct}%`, size: `${a.width}x${a.height} / ${b.width}x${b.height}` });
}

const table = rows
  .map((r) => `| ${r.page} | ${r.size || ''} | ${r.diff} | [side-by-side](side-by-side/${r.page}.png) |`)
  .join('\n');
const readmePath = path.join(__dirname, 'report', 'README.md');
const readme = fs.readFileSync(readmePath, 'utf8');
const start = '<!-- screenshots:start -->';
const end = '<!-- screenshots:end -->';
const block = `${start}\n| Page | Size (baseline / upgraded) | Pixel diff | Image |\n|---|---|---|---|\n${table}\n${end}`;
fs.writeFileSync(readmePath, readme.replace(new RegExp(`${start}[\\s\\S]*${end}`), block));
console.log(block);
