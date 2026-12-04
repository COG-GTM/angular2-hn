// Returning visitors still have Angular's service worker registered at this URL. This stand-in
// replaces it on the next update check: it drops the ngsw caches and unregisters, so the next
// load reaches the React app and its Workbox worker.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) => Promise.all(keys.filter((key) => key.startsWith('ngsw:')).map((key) => caches.delete(key))))
            .then(() => self.registration.unregister())
            .then(() => self.clients.matchAll({ type: 'window' }))
            .then((clients) => clients.forEach((client) => client.navigate(client.url)))
    );
});
