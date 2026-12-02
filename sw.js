// Dia 5: Service Worker que mantém o Café Mobile disponível offline.
// Ao publicar uma mudança, altere CACHE_VERSION para atualizar as cópias.
const CACHE_VERSION = 'cafe-mobile-recuperacao-tema-v5';
const PRECACHE = [
  './', './index.html', './css/style.css', './js/dados.js',
  './js/app.js', './js/camera.js', './js/pwa.js', './js/dia6.js', './js/tema.js',
  './manifest.json', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', evento => {
  evento.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener('activate', evento => {
  evento.waitUntil((async () => {
    const chaves = await caches.keys();
    await Promise.all(chaves.filter(k => k.startsWith('cafe-mobile-') && k !== CACHE_VERSION)
      .map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Rede primeiro para ver as edições publicadas; sem rede, usa o cache.
// Nunca intercepta outros sites, outros repositórios ou requisições POST.
self.addEventListener('fetch', evento => {
  const req = evento.request;
  const url = new URL(req.url);
  const base = new URL(self.registration.scope);
  if (req.method !== 'GET' || url.origin !== base.origin ||
      !url.pathname.startsWith(base.pathname)) return;

  evento.respondWith((async () => {
    try {
      const response = await fetch(req);
      if (response.ok) {
        const cache = await caches.open(CACHE_VERSION);
        await cache.put(req, response.clone());
      }
      return response;
    } catch (erro) {
      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) return cached;
      if (req.mode === 'navigate') {
        const fallback = await caches.match(new URL('./index.html', base).href);
        if (fallback) return fallback;
      }
      return new Response('Recurso indisponível sem internet', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
