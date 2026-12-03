// Logical page -> URL path. Both apps share the same routes today; change here if they diverge.
const ITEM_ID = 8863; // "My YC app: Dropbox" - old, stable, has comments
const USER_ID = 'sp_research_desk'; // served from fixtures/user.json (live /user endpoint returns 404)

const routes = {
  home: '/',
  news: (page = 1) => `/news/${page}`,
  newest: (page = 1) => `/newest/${page}`,
  show: (page = 1) => `/show/${page}`,
  ask: (page = 1) => `/ask/${page}`,
  jobs: (page = 1) => `/jobs/${page}`,
  item: (id = ITEM_ID) => `/item/${id}`,
  user: (id = USER_ID) => `/user/${id}`,
};

module.exports = { routes, ITEM_ID, USER_ID, API: 'https://node-hnapi.herokuapp.com' };
