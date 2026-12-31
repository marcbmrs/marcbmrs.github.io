// Rede primeiro; a copia guardada so entra quando nao ha internet.
const C = 'random-legion';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'styles/main.css', 'scripts/sprites.js', 'scripts/music.js', 'assets/scenes/reino.webp', 'assets/scenes/monstro.webp', 'assets/scenes/bandido.webp', 'assets/scenes/mercenario.webp', 'assets/scenes/cultista.webp', 'assets/scenes/camp.webp', 'assets/images/logo.webp', 'assets/icons/icon.svg', 'assets/icons/icon-192.png', 'assets/units/medieval_tank.webp', 'assets/units/arcano_ranged.webp', 'assets/units/futurista_melee.webp', 'assets/units/morto_melee.webp', 'assets/units/fera_melee.webp', 'assets/units/reino_tank.webp', 'assets/units/reino_melee.webp', 'assets/units/reino_ranged.webp', 'assets/units/reino_special.webp', 'assets/units/reino_boss.webp', 'scripts/data.js', 'scripts/engine.js', 'scripts/icons.js', 'scripts/render.js', 'scripts/audio.js', 'scripts/ui.js', 'manifest.webmanifest']))));
self.addEventListener('fetch', e => {
  // Musica vai direto para a rede: o navegador pede em pedacos, e pedaco nao pode ser guardado.
  if (e.request.method !== 'GET' || /\.mp3$/.test(new URL(e.request.url).pathname)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request)));
});
