const CACHE_NAME = 'neon-code-city-v8';
const APP_SHELL = ['./', './index.html', './assets/styles.css?v=6', './assets/app.js?v=6', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('neon-code-city-') && key !== CACHE_NAME).map(key => caches.delete(key))
  )));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;

  const freshAsset = request.mode === 'navigate' || /\/assets\/(app\.js|styles\.css)$/.test(url.pathname);
  if (freshAsset) {
    const cacheKey = request.mode === 'navigate' ? './index.html' : request;
    const network = fetch(request);
    event.waitUntil(network.then(response => {
      if (response.ok) return caches.open(CACHE_NAME).then(cache => cache.put(cacheKey, response.clone()));
    }).catch(() => {}));
    event.respondWith(network.catch(() => caches.match(cacheKey)));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
});


