// نسخه را با هر تغییر در فایل‌ها یک واحد بالا ببرید تا کاربران نسخه جدید را بگیرند
const VERSION = 'v5';
const CACHE = 'winding-' + VERSION;
const ASSETS = [
  './',
  './index.html',
  './app.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-192.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.concat('./fonts/Vazirmatn-Variable.woff2'))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('winding-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // صفحه اصلی: اول شبکه (برای گرفتن نسخه جدید)، در حالت آفلاین از کش
  if (req.mode === 'navigate' || url.pathname.endsWith('.webmanifest')) {
    const key = req.mode === 'navigate' ? './index.html' : req;
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(key, copy));
        return res;
      }).catch(() => caches.match(key, { ignoreSearch: true }))
    );
    return;
  }

  // بقیه فایل‌ها (فونت، آیکون...): اول کش، بعد شبکه
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
