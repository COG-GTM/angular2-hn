// Replaces the service worker (/sw.js) that the React build registered. Browsers fetch this on their next
// update check; it unregisters right away, so the next navigation loads the Angular app, which registers
// /ngsw-worker.js. React tabs that are still open keep this worker until they reload: it serves their lazy
// chunks from the old caches, because this deployment no longer has them. Those caches are kept, since
// another tab may still be running the React build.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim().then(() => self.registration.unregister()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.mode === 'navigate' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then((cached) => cached ?? fetch(request)));
});
