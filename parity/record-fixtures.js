// Records node-hnapi responses into fixtures/api/ so parity runs are deterministic.
// The live API rate-limits (429) and returns 404 for /user/:id, so profiles are
// rebuilt from the official HN Firebase API in node-hnapi's response shape.
const fs = require('fs');
const path = require('path');

const API = 'https://node-hnapi.herokuapp.com';
const FIREBASE = 'https://hacker-news.firebaseio.com/v0';
const OUT = path.join(__dirname, 'fixtures', 'api');
const FEEDS = [['news', 1], ['news', 2], ['newest', 1], ['show', 1], ['ask', 1], ['jobs', 1]];

const fixtureName = (urlPath) => urlPath.replace(/^\//, '').replace(/[^A-Za-z0-9_-]/g, '_') + '.json';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url);
    if (res.ok) return res.json();
    if (res.status !== 429) throw new Error(`${res.status} ${url}`);
    await sleep(2000 * (attempt + 1));
  }
  throw new Error(`rate limited: ${url}`);
}

function save(urlPath, data) {
  fs.writeFileSync(path.join(OUT, fixtureName(urlPath)), JSON.stringify(data, null, 1));
  console.log('saved', urlPath);
}

async function recordUser(id) {
  const u = await getJson(`${FIREBASE}/user/${id}.json`);
  const years = Math.floor((Date.now() / 1000 - u.created) / (365.25 * 24 * 3600));
  save(`/user/${id}`, {
    id: u.id,
    created_time: u.created,
    created: years > 0 ? `${years} year${years === 1 ? '' : 's'} ago` : 'this year',
    karma: u.karma,
    avg: null,
    about: u.about || '',
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const feeds = {};
  for (const [type, page] of FEEDS) {
    const urlPath = `/${type}?page=${page}`;
    feeds[urlPath] = await getJson(API + urlPath);
    save(urlPath, feeds[urlPath]);
  }
  const news = feeds['/news?page=1'];
  const ask = feeds['/ask?page=1'];
  const jobs = feeds['/jobs?page=1'];
  const byComments = (min, max) => (i) => i.comments_count >= min && i.comments_count <= max;
  const linkItem = news.find((i) => i.type === 'link' && i.url.startsWith('http') && byComments(15, 120)(i));
  const askItem = ask.find((i) => byComments(5, 80)(i));
  const items = [linkItem, askItem, jobs[0]].filter(Boolean);
  const manifest = { recorded_at: new Date().toISOString(), items: {}, users: [] };
  for (const item of items) {
    const urlPath = `/item/${item.id}`;
    const full = await getJson(API + urlPath);
    save(urlPath, full);
    manifest.items[item.type === 'job' ? 'job' : item === askItem ? 'ask' : 'link'] = item.id;
  }
  for (const item of [linkItem, askItem]) {
    await recordUser(item.user);
    manifest.users.push(item.user);
  }
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
