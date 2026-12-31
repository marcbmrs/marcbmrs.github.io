// Rede primeiro; a copia guardada so entra quando nao ha internet.
const C = 'random-legion';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'styles/main.css', 'scripts/sprites.js', 'assets/images/logo.webp', 'assets/icons/icon.svg', 'assets/icons/icon-192.png', 'scripts/data.js', 'scripts/engine.js', 'scripts/icons.js', 'scripts/render.js', 'scripts/ui.js', 'manifest.webmanifest']))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request)));
});
