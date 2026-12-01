/* Aurum Pre-Academy: service worker (permite instalar la web y abrirla sin conexión) */
var VERSION = 'aurum-v3';
var BASICOS = ['./', 'index.html', 'historia.html', 'equipo.html', 'estilos.css', 'app.js', 'pwa.js',
  'content.json', 'logo.png', 'historia-logo.jpg', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(BASICOS.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;       // solo archivos propios
  if (url.pathname.slice(-4) === '.apk') return;                               // la descarga va directa
  if (url.pathname.slice(-10) === 'admin.html') return;                      // el editor va siempre en vivo

  // Páginas y content.json: primero la red (para ver los cambios del editor), si falla, lo guardado
  var fresco = req.mode === 'navigate' || url.pathname.slice(-12) === 'content.json';
  if (fresco) {
    e.respondWith(fetch(req).then(function (r) {
      var copia = r.clone();
      caches.open(VERSION).then(function (c) { c.put(url.pathname.slice(-12) === 'content.json' ? 'content.json' : req, copia); });
      return r;
    }).catch(function () {
      return caches.match(url.pathname.slice(-12) === 'content.json' ? 'content.json' : req, { ignoreSearch: true })
        .then(function (r) { return r || caches.match('index.html'); });
    }));
    return;
  }
  // Imágenes, letras, estilos: lo guardado al instante y se actualiza en segundo plano
  e.respondWith(caches.match(req).then(function (hit) {
    var red = fetch(req).then(function (r) {
      if (r && r.ok) { var copia = r.clone(); caches.open(VERSION).then(function (c) { c.put(req, copia); }); }
      return r;
    }).catch(function () { return hit; });
    return hit || red;
  }));
});
