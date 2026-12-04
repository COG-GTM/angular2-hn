// Returning visitors still have Angular's service worker registered at this URL. This stand-in
// replaces it on the next update check: it drops the ngsw and Workbox 2 caches and unregisters,
// so the next load reaches the React app and its Workbox worker.
const LEGACY_CACHE_PREFIXES = ['ngsw:', 'workbox-precaching-', 'workbox-runtime-caching-'];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => LEGACY_CACHE_PREFIXES.some((prefix) => key.startsWith(prefix)))
                        .map((key) => caches.delete(key))
                )
            )
            .then(() => self.registration.unregister())
            .then(() => self.clients.matchAll({ type: 'window' }))
            .then((clients) => clients.forEach((client) => client.navigate(client.url)))
    );
});
