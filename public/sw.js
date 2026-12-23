// Conserva los archivos de la interfaz; las peticiones API nunca se almacenan aquí.
const CACHE = 'gestor-academico-v1';
const ARCHIVOS = ['/', '/index.html', '/registro.html', '/materias.html',
    '/css/estilos.css', '/js/funciones.js', '/js/validaciones_registro.js',
    '/js/pwa.js', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];
self.addEventListener('install', evento => {
    evento.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ARCHIVOS)));
    self.skipWaiting();
});
self.addEventListener('activate', evento => {
    evento.waitUntil(caches.keys().then(claves => Promise.all(
        claves.filter(c => c.startsWith('gestor-academico-') && c !== CACHE)
            .map(c => caches.delete(c))
    )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', evento => {
    const url = new URL(evento.request.url);
    if (evento.request.method !== 'GET' || url.origin !== location.origin ||
        url.pathname.startsWith('/api/') || !ARCHIVOS.includes(url.pathname)) return;
    evento.respondWith(fetch(evento.request).catch(() =>
        caches.match(url.pathname)
    ));
});
