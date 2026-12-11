// PA Assistant - service worker (PWA install + font cache to prevent FOUT layout shift; app files stay network-fresh)
const FONT_CACHE = 'pa-fonts-v1';

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== FONT_CACHE; }).map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var url = e.request.url || '';
  var isFontAsset =
    url.indexOf('https://fonts.googleapis.com/') === 0 ||
    url.indexOf('https://fonts.gstatic.com/') === 0 ||
    url.indexOf('https://cdn.jsdelivr.net/gh/orioncactus/pretendard') === 0;

  if (isFontAsset && e.request.method === 'GET') {
    e.respondWith(
      caches.open(FONT_CACHE).then(function (cache) {
        return cache.match(e.request).then(function (cached) {
          if (cached) return cached;
          return fetch(e.request).then(function (resp) {
            if (resp && resp.ok) cache.put(e.request, resp.clone());
            return resp;
          });
        });
      })
    );
    return;
  }

  e.respondWith(fetch(e.request));
});
