/* Service Worker для «Наші спогади» */
const CACHE = 'ourstory-v1';
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  /* чужі сервіси (Firebase, YouTube, Spotify, Piped, шрифти) — лише мережа, не кешуємо */
  if (url.origin !== location.origin) return;

  /* сторінки: спочатку мережа — щоб оновлення сайту доходили одразу; кеш як запасний */
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
          return r;
        })
        .catch(() => caches.match(e.request).then((m) => m || caches.match('index.html')))
    );
    return;
  }

  /* свої файли (іконки, маніфест): спочатку кеш */
  e.respondWith(
    caches.match(e.request).then(
      (m) => m || fetch(e.request).then((r) => {
        const copy = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return r;
      })
    )
  );
});
