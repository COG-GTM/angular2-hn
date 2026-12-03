// Replaces service workers registered by earlier Angular builds so installed
// clients drop the old app shell and load the React build on next navigation.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            await self.registration.unregister();
            const keys = await caches.keys();
            await Promise.all(keys.filter((key) => key.startsWith('ngsw:') || key.startsWith('sw-precache')).map((key) => caches.delete(key)));
            const clients = await self.clients.matchAll({ type: 'window' });
            clients.forEach((client) => client.navigate(client.url));
        })()
    );
});
