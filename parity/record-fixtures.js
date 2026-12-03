// Records API responses once so screenshot specs render identical data on both apps.
// Usage: node record-fixtures.js   (re-run to refresh fixtures/api/*.json)
const fs = require('fs');
const path = require('path');
const { API, ITEM_ID } = require('./routes');

const endpoints = ['news?page=1', 'newest?page=1', 'show?page=1', 'ask?page=1', 'jobs?page=1', 'news?page=2', 'newest?page=2', `item/${ITEM_ID}`];
const dir = path.join(__dirname, 'fixtures', 'api');
fs.mkdirSync(dir, { recursive: true });

(async () => {
  for (const ep of endpoints) {
    const res = await fetch(`${API}/${ep}`);
    if (!res.ok) throw new Error(`${ep}: HTTP ${res.status}`);
    const file = path.join(dir, ep.replace(/[^A-Za-z0-9_.-]/g, '_') + '.json');
    fs.writeFileSync(file, JSON.stringify(await res.json()));
    console.log('recorded', file);
  }
  // The "comments link opens the item page" spec follows the first Featured story.
  const [first] = JSON.parse(fs.readFileSync(path.join(dir, 'news_page_1.json'), 'utf8'));
  if (!Number.isInteger(first.id)) throw new Error(`unexpected item id: ${first.id}`);
  const res = await fetch(`${API}/item/${first.id}`);
  if (!res.ok) throw new Error(`item/${first.id}: HTTP ${res.status}`);
  fs.writeFileSync(path.join(dir, `item_${first.id}.json`), JSON.stringify(await res.json()));
  console.log('recorded', `item_${first.id}.json`);
})();
