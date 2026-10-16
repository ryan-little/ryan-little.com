const CACHE_NAME = 'ryan-little-v2-6';

const PRECACHE_URLS = [
    '/',
    '/manifest.json',
    '/textures/earth-day.webp',
    '/textures/earth-night.webp',
    '/satellites/satellite1.webp',
    '/satellites/satellite2.webp',
    '/satellites/satellite3.webp',
    '/satellites/satellite4.webp',
    '/shootingstar.webp',
    '/fonts/inter-latin.woff2',
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

// Limit runtime cache size to prevent unbounded growth
const MAX_RUNTIME_ENTRIES = 80;
async function trimCache(cacheName, maxEntries) {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxEntries) {
        await cache.delete(keys[0]);
        return trimCache(cacheName, maxEntries);
    }
}

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    if (!event.request.url.startsWith(self.location.origin)) return;

    // Network-first for navigation so index.html is always fresh after a deploy.
    // Offline fallback is the precached '/' entry (there is no '/index.html' key).
    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request).catch(() => caches.match('/'))
        );
        return;
    }

    const url = new URL(event.request.url);

    // Don't cache content images — they're not hashed and can change without a URL change
    if (url.pathname.startsWith('/images/')) {
        event.respondWith(fetch(event.request));
        return;
    }

    event.respondWith(
        caches.match(event.request).then(cached => {
            if (cached) return cached;
            return fetch(event.request).then(response => {
                if (!response || response.status !== 200 || response.type !== 'basic') return response;
                const clone = response.clone();
                caches.open(CACHE_NAME).then(cache => {
                    cache.put(event.request, clone);
                    trimCache(CACHE_NAME, MAX_RUNTIME_ENTRIES);
                });
                return response;
            });
        })
    );
});
