// Service Worker for OSRS Farming Profit Calculator
// Keeps the app available offline without allowing an old app shell to take over online.

const CACHE_PREFIX = 'osrs-herb-calc-';
const CACHE_NAME = `${CACHE_PREFIX}v10`;
const APP_SHELL = [
    './',
    './index.html',
    './style.css',
    './app.js',
    './manifest.json'
];

async function cacheSuccessfulResponse(request, response) {
    if (!response || !response.ok) return;
    try {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
    } catch (error) {
        console.warn('Unable to update offline cache:', error);
    }
}

// Install the current shell and activate it immediately instead of leaving it waiting
// behind a tab still controlled by the previous version.
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

// Remove only this app's obsolete caches, then take control of open pages.
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(cacheNames => Promise.all(
                cacheNames
                    .filter(cacheName => cacheName.startsWith(CACHE_PREFIX) && cacheName !== CACHE_NAME)
                    .map(cacheName => caches.delete(cacheName))
            ))
            .then(() => self.clients.claim())
    );
});

// Lets the page promote a waiting worker as a fallback for browsers that found the
// update before this version's automatic skipWaiting behaviour was installed.
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET') return;

    const requestUrl = new URL(request.url);

    // GE prices should be live when possible, with the last successful response as
    // an offline fallback.
    if (requestUrl.hostname === 'prices.runescape.wiki') {
        event.respondWith(
            fetch(request)
                .then(async response => {
                    await cacheSuccessfulResponse(request, response);
                    return response;
                })
                .catch(() => caches.match(request))
        );
        return;
    }

    // Do not cache unrelated third-party requests.
    if (requestUrl.origin !== self.location.origin) return;

    // Navigations are network-first so returning to the site cannot resurrect an old
    // index.html. The cached shell remains available when offline.
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then(async response => {
                    await cacheSuccessfulResponse(request, response);
                    return response;
                })
                .catch(async () => (
                    await caches.match(request) ||
                    await caches.match('./index.html') ||
                    await caches.match('./')
                ))
        );
        return;
    }

    // App assets also prefer the deployed version. Cache is only the offline fallback.
    event.respondWith(
        fetch(request)
            .then(async response => {
                await cacheSuccessfulResponse(request, response);
                return response;
            })
            .catch(() => caches.match(request))
    );
});
