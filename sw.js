const CACHE_NAME = 'iradio-cache-v37';
const RUNTIME_CACHE_NAME = 'iradio-runtime-v37';

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/style.css?v=11',
  '/topnav.css?v=4',
  '/contact.css?v=4',
  '/playerstyle.css?v=6',
  '/nav.css?v=2',
  '/subpages.css?v=4',
  '/news-broadside.css?v=7',
  '/events-terminal.css?v=5',
  '/i18n.js?v=7',
  '/indicator.js?v=5',
  '/webbtn.js?v=3',
  '/header.js?v=3',
  '/scrollhint.js?v=3',
  '/nav.js?v=3',
  '/news-nav.js?v=3',
  '/events-nav.js?v=3',
  '/world.js?v=3',
  '/news.js?v=4',
  '/events.js?v=4',
  '/audioPlayer.js?v=22',
  '/offline.js?v=2',
  '/favicon_io/android-chrome-192x192.png',
  '/favicon_io/favicon-32x32.png',
  '/icon/logotext.png',
  '/icon/logotm.png',
  '/icon/bell.svg',
  '/icon/app.svg',
  '/icon/blog.svg',
  '/icon/search.svg',
  '/image/defaultplayerimg.webp',
  '/image/play.png',
  '/image/pause.png',
  '/image/prev.png',
  '/image/next.png'
];

const STATIC_EXT_RE = /\.(?:css|js|png|jpg|jpeg|webp|gif|svg|ico|woff|woff2|ttf|otf|eot)$/i;

function isCacheableSameOriginResponse(response) {
  return Boolean(response && response.ok && response.status === 200 && response.type === 'basic');
}

async function precacheStationLogos(cache) {
  try {
    let res = await fetch('/api/stations');
    if (!res.ok) {
      res = await fetch('/stations.json');
    }
    if (!res.ok) return;
    await cache.put('/api/stations', res.clone());
    const stations = await res.json();
    if (!Array.isArray(stations)) return;

    const logoUrls = [...new Set(
      stations
        .map(st => st && typeof st.imageUrl === 'string' ? st.imageUrl.trim() : '')
        .filter(u => u && (u.startsWith('./') || u.startsWith('/')) && !u.startsWith('//'))
        .map(u => new URL(u, self.location.origin).href)
    )];

    // Best-effort parallel warm in small batches so one missing logo never breaks SW install
    const batchSize = 8;
    for (let i = 0; i < logoUrls.length; i += batchSize) {
      const batch = logoUrls.slice(i, i + batchSize);
      await Promise.allSettled(
        batch.map(async (url) => {
          const existing = await cache.match(url);
          if (existing) return;
          const imgRes = await fetch(url);
          if (isCacheableSameOriginResponse(imgRes)) {
            await cache.put(url, imgRes);
          }
        })
      );
    }
  } catch (_) {}
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(
      CORE_ASSETS.map(async (url) => {
        try {
          const res = await fetch(url);
          if (isCacheableSameOriginResponse(res)) {
            await cache.put(url, res);
          }
        } catch (_) {}
      })
    );
    // Warm station list and logos without blocking installation failure
    const runtimeCache = await caches.open(RUNTIME_CACHE_NAME);
    precacheStationLogos(runtimeCache);
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([CACHE_NAME, RUNTIME_CACHE_NAME]);
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter(key => !validCaches.has(key)).map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (_) {
    return;
  }

  // Never intercept cross-origin audio streams, HLS playlists, analytics, or live API endpoints (except /api/stations)
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') && url.pathname !== '/api/stations') return;

  // Stale-while-revalidate for /api/stations (and /stations.json fallback)
  if (url.pathname === '/api/stations' || url.pathname === '/stations.json') {
    const normalizedKey = new URL(url.pathname, self.location.origin).href;
    event.respondWith((async () => {
      const cache = await caches.open(RUNTIME_CACHE_NAME);
      const cached = await cache.match(normalizedKey);
      const networkPromise = fetch(request).then((networkRes) => {
        if (isCacheableSameOriginResponse(networkRes)) {
          cache.put(normalizedKey, networkRes.clone());
        }
        return networkRes;
      }).catch(async () => {
        if (cached) return cached;
        const fallback = await caches.match(normalizedKey);
        return fallback || new Response('[]', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
      });

      return cached || networkPromise;
    })());
    return;
  }

  // Network-first with cache fallback for HTML navigations so version updates roll out right away
  if (request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname === '/') {
    event.respondWith((async () => {
      try {
        const networkRes = await fetch(request);
        if (isCacheableSameOriginResponse(networkRes)) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, networkRes.clone());
        }
        return networkRes;
      } catch (_) {
        const cached = await caches.match(request);
        return cached || caches.match('/index.html');
      }
    })());
    return;
  }

  // Cache-first for static CSS, JS, images, icons, and fonts (respects ?v= query strings)
  if (STATIC_EXT_RE.test(url.pathname) || url.pathname === '/manifest.webmanifest') {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;

      const networkRes = await fetch(request);
      if (isCacheableSameOriginResponse(networkRes)) {
        const cache = await caches.open(RUNTIME_CACHE_NAME);
        cache.put(request, networkRes.clone());
      }
      return networkRes;
    })());
  }
});
