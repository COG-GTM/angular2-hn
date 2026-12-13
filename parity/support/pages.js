// Logical pages shared by the parity specs and the brand screenshot script.
const { manifest } = require('./mock-api');

const pages = [
  { key: 'news-1', path: '/news/1' },
  { key: 'news-2', path: '/news/2' },
  { key: 'newest-1', path: '/newest/1' },
  { key: 'show-1', path: '/show/1' },
  { key: 'ask-1', path: '/ask/1' },
  { key: 'jobs-1', path: '/jobs/1' },
  { key: 'item-link', path: `/item/${manifest.items.link}` },
  { key: 'item-ask', path: `/item/${manifest.items.ask}` },
  { key: 'item-job', path: `/item/${manifest.items.job}` },
  { key: 'user', path: `/user/${manifest.users[0]}` },
];

module.exports = { pages };
