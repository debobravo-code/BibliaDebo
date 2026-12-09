// Permite abrir la app sin internet.
// Primero intenta traer lo más nuevo; si no hay conexión, usa lo guardado.
const CACHE = 'biblia-resumida';
const BASICOS = ['./', 'index.html', 'css/estilos.css', 'js/app.js', 'manifest.json', 'data/libros.json', 'data/libros/genesis.json', 'icons/icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASICOS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((resp) => {
        const copia = resp.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));
        return resp;
      })
      .catch(() => caches.match(e.request))
  );
});
