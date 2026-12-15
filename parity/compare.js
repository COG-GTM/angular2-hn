// Composes baseline (left) vs upgraded (right) screenshots and writes report/README.md with pixel-diff %.
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');
const { chromium } = require('@playwright/test');

const shots = path.join(__dirname, 'report', 'shots');
const out = path.join(__dirname, 'report', 'compare');

function pad(png, w, h) {
  if (png.width === w && png.height === h) return png;
  const p = new PNG({ width: w, height: h });
  p.data.fill(255);
  PNG.bitblt(png, p, 0, 0, png.width, png.height, 0, 0);
  return p;
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const names = fs.readdirSync(path.join(shots, 'baseline')).filter(f => f.endsWith('.png')).sort();
  const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {});
  const page = await browser.newPage({ viewport: { width: 1400, height: 800 } });
  const rows = [];
  for (const name of names) {
    const upPath = path.join(shots, 'upgraded', name);
    if (!fs.existsSync(upPath)) { rows.push([name, 'missing']); continue; }
    const a = PNG.sync.read(fs.readFileSync(path.join(shots, 'baseline', name)));
    const b = PNG.sync.read(fs.readFileSync(upPath));
    const w = Math.max(a.width, b.width), h = Math.max(a.height, b.height);
    const diff = pixelmatch(pad(a, w, h).data, pad(b, w, h).data, null, w, h, { threshold: 0.1 });
    const pct = ((diff / (w * h)) * 100).toFixed(2);
    rows.push([name, `${pct}%`]);
    const img = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
    await page.setContent(`<html><body style="margin:0;background:#fff;font-family:Inter,Arial,sans-serif;color:#000">
      <div style="padding:40px;display:inline-block">
        <div style="font-weight:500;font-size:20px;line-height:24px;margin-bottom:24px">${name.replace('.png', '')}: pixel diff ${pct}%</div>
        <div style="display:flex;gap:24px;align-items:flex-start">
          ${[['Baseline (Angular 9)', path.join(shots, 'baseline', name)], ['Upgraded (Angular 21)', upPath]].map(([l, f]) => `
          <div><div style="font-size:14px;line-height:20px;color:#666;margin-bottom:12px">${l}</div>
          <img src="${img(f)}" style="width:640px;border:1px solid rgba(0,0,0,.12);display:block"></div>`).join('')}
        </div></div></body></html>`);
    await page.locator('body > div').screenshot({ path: path.join(out, name) });
  }
  await browser.close();
  const md = ['# Parity report', '', 'Baseline: Angular 9 (master) on :4000. Upgraded: this branch on :4200. API responses are stubbed from `fixtures/` so both apps render identical data.', '',
    '| Screen | Pixel diff | Side by side |', '|---|---|---|',
    ...rows.map(([n, p]) => `| ${n.replace('.png', '')} | ${p} | [compare](compare/${n}) |`), ''];
  fs.writeFileSync(path.join(__dirname, 'report', 'README.md'), md.join('\n'));
  console.log(md.join('\n'));
})();
