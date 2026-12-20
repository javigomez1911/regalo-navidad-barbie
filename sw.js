// Service worker: juega sin conexión. Se regenera con tools/build_meta.py
const CACHE = 'tocador-barbie-1797805863';
const FILES = [
 "./",
 "index.html",
 "config.js",
 "manifest.webmanifest",
 "css/style.css",
 "vendor/gsap.min.js",
 "assets/games/puzzle.webp",
 "assets/prizes/blush.webp",
 "assets/prizes/brushes.webp",
 "assets/prizes/concealer.webp",
 "assets/prizes/eyeliner.webp",
 "assets/prizes/foundation.webp",
 "assets/prizes/gloss.webp",
 "assets/prizes/highlighter.webp",
 "assets/prizes/lipstick.webp",
 "assets/prizes/mascara.webp",
 "assets/prizes/palette.webp",
 "assets/prizes/powder.webp",
 "assets/foto.webp",
 "assets/icon-192.png",
 "assets/icon-512.png",
 "assets/icon-maskable-512.png",
 "fonts/cormorant-garamond-latin-500-italic.woff2",
 "fonts/jost-latin-300-normal.woff2",
 "fonts/jost-latin-400-normal.woff2",
 "fonts/jost-latin-500-normal.woff2",
 "fonts/playfair-display-latin-400-italic.woff2",
 "fonts/playfair-display-latin-400-normal.woff2",
 "fonts/playfair-display-latin-700-normal.woff2",
 "js/games/brand.js",
 "js/games/lips.js",
 "js/games/memory.js",
 "js/games/puzzle.js",
 "js/games/rain.js",
 "js/games/simon.js",
 "js/art.js",
 "js/audio.js",
 "js/bag.js",
 "js/dev.js",
 "js/final.js",
 "js/fx.js",
 "js/hub.js",
 "js/intro.js",
 "js/main.js",
 "js/shell.js",
 "js/state.js",
 "js/ui.js",
 "js/wheel.js",
 "assets/prizes/manifest.json"
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match('index.html'))));
});
