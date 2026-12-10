/* Sala de Estudio C1 · service worker: la app entera queda guardada en el aparato y funciona sin conexión. */
const CACHE = 'sala-c1-20261201-0820';
const ARCHIVOS = ['./', 'index.html', 'styles.css', 'app.js', 'nube.js', 'vendor/ts-fsrs.umd.js', 'data/contenido.enc', 'data/temario.enc', 'data/llave.json', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'fonts/newsreader.woff2', 'fonts/public-sans.woff2'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Primero la red (para recibir cambios) y, si no hay conexión, lo guardado.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // Ni otras webs (Supabase) ni lo privado del PC (la clave del contenido) pasan por la caché.
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/privado/') || url.pathname.endsWith('/red.json')) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
