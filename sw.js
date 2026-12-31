// Saves every file on the phone so the app opens with no internet.
// Change the number whenever any file changes, or phones keep the old version.
const V = 'iot-trainer-1';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'lessons.js', 'practice.js', 'sim.js', 'worker.js', 'manifest.webmanifest', 'icons/180.png', 'icons/192.png', 'icons/512.png',
  ...['button', 'dht', 'i2c', 'joy', 'led', 'leds3', 'pot', 'symbols', 'twobtn', 'ultra'].map(f => `s/${f}.svg`)];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('iot-trainer-') && k !== V).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))) });
