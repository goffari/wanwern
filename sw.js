const CACHE_NAME = 'wanwern-app-v1.4.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './guide.html',
  './manifest.json',
  './tailwind.css',
  './fonts/fonts.css',
  './launchericon-192x192.png',
  './launchericon-512x512.png',
  './fonts/anuphan-latin-400-normal.woff2',
  './fonts/anuphan-latin-500-normal.woff2',
  './fonts/anuphan-latin-600-normal.woff2',
  './fonts/anuphan-latin-700-normal.woff2',
  './fonts/anuphan-thai-400-normal.woff2',
  './fonts/anuphan-thai-500-normal.woff2',
  './fonts/anuphan-thai-600-normal.woff2',
  './fonts/anuphan-thai-700-normal.woff2',
  './fonts/plus-jakarta-sans-latin-500-normal.woff2',
  './fonts/plus-jakarta-sans-latin-600-normal.woff2',
  './fonts/plus-jakarta-sans-latin-700-normal.woff2',
  './fonts/plus-jakarta-sans-latin-800-normal.woff2'
];

// ติดตั้ง Service Worker และแคชไฟล์หลักของแอป
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

// ล้างแคชเวอร์ชันเก่าเมื่อมีการอัปเดตเวอร์ชันใหม่
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// กลยุทธ์ Network-first พร้อม fallback เป็น Cache เพื่อให้ใช้งานออฟไลน์ได้
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // ไม่แตะ request ข้าม origin (ntfy.sh, CDN, ฟอนต์) เพื่อไม่ให้แคชข้อมูลซิงก์หรือไฟล์ opaque
  if (new URL(event.request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
