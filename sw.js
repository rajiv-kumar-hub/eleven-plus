/* sw.js: the "service worker" that lets the app work offline.
   The browser runs it in the background, separately from the page.

   How it works ("network first"):
   - When online, it always fetches the newest files and keeps a copy.
   - When offline, it uses the saved copy instead.
   So updates arrive automatically, and the app still opens with no internet. */

const CACHE = '11plus-practice';
const APP_FILES = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];

// 1. Install: save the app's files straight away.
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

// 2. Activate: take control of open pages immediately.
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

// 3. Fetch: try the internet first; if that fails, use the saved copy.
self.addEventListener('fetch', event => {
  const request = event.request;
  const sameSite = new URL(request.url).origin === self.location.origin;
  if (request.method !== 'GET' || !sameSite) return; // leave anything else alone

  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request, { ignoreSearch: true })
          .then(saved => saved || caches.match('./index.html'))
      )
  );
});
