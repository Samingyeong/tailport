// Tailport service worker: app shell is cached on install, fonts are cached as they load.
const VERSION = 'tailport-v10';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'assets/chief.webp', 'assets/display.woff2', 'css/gate.css', 'js/gate.js', 'js/cases.js', 'js/report.js',
  'js/app.js?v=10', 'js/art.js', 'js/festive.js', 'js/look-editor.js', 'js/config.js', 'js/store.js', 'js/passport.js', 'js/story.js', 'js/themes.js', 'js/ui.js', 'js/cutout.js', 'js/birth.js', 'js/photo.js', 'js/survey.js', 'js/heic-worker.js', 'js/video.js',
  'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'apple-touch-icon.png', 'sample-pet.jpg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map(path => new Request(path, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('tailport-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'storage.googleapis.com'].includes(url.host);
  if (url.origin !== location.origin && !isFont) return;
  if (req.mode === 'navigate') {
    // Network first for the page so a new version shows up, cache when offline.
    e.respondWith(fetch(req).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put('index.html', copy)); return r; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((r) => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});
