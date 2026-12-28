// Membuat aplikasi bisa dibuka tanpa internet. Unggah satu folder dengan index.html.
const CACHE = 'absensi-ppm-v3';
const BERKAS = ['./', './index.html'];
const LIBRARY = [
  'https://cdn.tailwindcss.com/',
  'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(BERKAS);
    await Promise.all(LIBRARY.map(async u => c.put(u, await fetch(u, { mode: 'no-cors' }))));
    await Promise.all(['./logo.png', './manifest.json', './icon-192.png', './icon-512.png'].map(u => c.add(u).catch(() => {})));
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('absensi-ppm-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (LIBRARY.includes(req.url)) {
    e.respondWith(caches.match(req.url).then(r => r || fetch(req)));
  } else if (req.url.startsWith(self.registration.scope)) {
    // Utamakan versi terbaru; pakai simpanan jika tidak ada internet.
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const salinan = res.clone(); caches.open(CACHE).then(c => c.put(req, salinan)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })));
  }
});
