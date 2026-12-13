// Composes baseline (left) vs upgraded (right) screenshots with a pixel-diff % and writes report/README.md.
// Run after the parity suite: node compose-report.js
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');
const { chromium } = require('@playwright/test');
const { pages } = require('./support/pages');

const REPORT = path.join(__dirname, 'report');
const SHOTS = path.join(REPORT, 'screenshots');
const SIDE = path.join(REPORT, 'side-by-side');
const UPGRADED_LABEL = process.env.UPGRADED_LABEL || ':4200';

function diffPercent(a, b) {
  const width = Math.max(a.width, b.width);
  const height = Math.max(a.height, b.height);
  const pad = (img) => {
    const out = new PNG({ width, height, fill: true });
    out.data.fill(255);
    PNG.bitblt(img, out, 0, 0, img.width, img.height, 0, 0);
    return out;
  };
  const changed = pixelmatch(pad(a).data, pad(b).data, null, width, height, { threshold: 0.1 });
  return (changed / (width * height)) * 100;
}

function suiteResults() {
  const file = path.join(REPORT, 'results.json');
  if (!fs.existsSync(file)) return [];
  const rows = new Map();
  const walk = (suite, prefix) => {
    for (const s of suite.suites || []) walk(s, s.title.endsWith('.spec.js') ? s.title : `${prefix}${prefix ? ' › ' : ''}${s.title}`);
    for (const spec of suite.specs || []) {
      const title = `${prefix ? prefix + ' › ' : ''}${spec.title}`;
      const row = rows.get(title) || { spec: title };
      for (const t of spec.tests) {
        const last = t.results[t.results.length - 1];
        row[t.projectName] = !last ? 'not run' : last.status === 'passed' && t.results.length > 1 ? 'passed (retry)' : last.status;
      }
      rows.set(title, row);
    }
  };
  for (const s of JSON.parse(fs.readFileSync(file, 'utf8')).suites) walk(s, '');
  return [...rows.values()];
}

(async () => {
  fs.mkdirSync(SIDE, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  const visual = [];
  for (const p of pages) {
    const files = ['baseline', 'upgraded'].map((proj) => path.join(SHOTS, proj, `${p.key}.png`));
    if (!files.every((f) => fs.existsSync(f))) {
      visual.push({ key: p.key, path: p.path, diff: null });
      continue;
    }
    const [a, b] = files.map((f) => PNG.sync.read(fs.readFileSync(f)));
    const diff = diffPercent(a, b);
    visual.push({ key: p.key, path: p.path, diff });
    const img = (f) => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
    await page.setContent(`<!doctype html><html><head>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap" rel="stylesheet">
      <style>
        body{margin:0;padding:40px;background:#fff;color:#000;font-family:Inter,Arial,sans-serif}
        h1{font-weight:500;font-size:20px;line-height:24px;margin:0 0 24px}
        .row{display:flex;gap:24px;align-items:flex-start}
        .col{width:628px}
        .label{font-size:14px;line-height:20px;margin-bottom:12px;color:#000}
        .label span{color:#666}
        img{width:628px;display:block;border:1px solid rgba(0,0,0,.12)}
      </style></head><body>
      <h1>${p.path} — pixel diff ${diff.toFixed(2)}%</h1>
      <div class="row">
        <div class="col"><div class="label">Baseline <span>:4000, rebranded Angular 9</span></div><img src="${img(files[0])}"></div>
        <div class="col"><div class="label">Upgraded <span>${UPGRADED_LABEL}</span></div><img src="${img(files[1])}"></div>
      </div></body></html>`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(SIDE, `${p.key}.png`), fullPage: true });
  }
  await browser.close();

  const results = suiteResults();
  const passed = (proj) => results.filter((r) => (r[proj] || '').startsWith('passed')).length;
  const lines = [
    '# Parity report',
    '',
    'Baseline: rebranded Angular 9 app served on http://localhost:4000 from a worktree at the `feat(brand)` commit.',
    'Upgraded: the working tree served on http://localhost:4200. All node-hnapi responses come from recorded fixtures in `parity/fixtures/api/` (`retries: 1`).',
    '',
    `Upgraded label for this run: ${UPGRADED_LABEL}.`,
    '',
    '## Specs',
    '',
    `Baseline ${passed('baseline')}/${results.length} passed, upgraded ${passed('upgraded')}/${results.length} passed.`,
    '',
    '| Spec | Baseline | Upgraded |',
    '|---|---|---|',
    ...results.map((r) => `| ${r.spec} | ${r.baseline || 'not run'} | ${r.upgraded || 'not run'} |`),
    '',
    '## Screenshots (baseline left, upgraded right)',
    '',
    '| Page | Pixel diff | Side by side |',
    '|---|---|---|',
    ...visual.map((v) => `| \`${v.path}\` | ${v.diff === null ? 'missing' : v.diff.toFixed(2) + '%'} | ${v.diff === null ? '' : `[${v.key}](side-by-side/${v.key}.png)`} |`),
    '',
    '## Commands',
    '',
    '```bash',
    '# baseline (:4000), Node 12',
    'git worktree add ../baseline <feat(brand) sha> && cd ../baseline',
    'nvm use 12 && npm i -g yarn@1 && yarn install --frozen-lockfile   # never run npm install in this yarn tree: it prunes rxjs/tslib',
    'npx ng serve --port 4000',
    '# upgraded (:4200): npx ng serve --port 4200 in the main checkout (Node per Angular version)',
    '# suite, Node 20',
    'cd parity && nvm use 20 && npm ci && npx playwright install chromium',
    'npx playwright test            # both projects; --project=baseline for one',
    'node compose-report.js',
    '```',
    '',
  ];
  fs.writeFileSync(path.join(REPORT, 'README.md'), lines.join('\n'));
  console.log(visual.map((v) => `${v.key}: ${v.diff === null ? 'missing' : v.diff.toFixed(2) + '%'}`).join('\n'));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
