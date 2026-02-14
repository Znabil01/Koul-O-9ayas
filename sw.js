
const CACHE_NAME = 'koul-o9ayas-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  'https://cdn-icons-png.flaticon.com/512/2917/2917995.png'
];

// Installation : Mise en cache des ressources statiques
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activation : Nettoyage des anciens caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Stratégie de cache : Stale-While-Revalidate
// On sert le cache rapidement, puis on met à jour en arrière-plan
self.addEventListener('fetch', (event) => {
  // On ne cache pas les appels API Gemini
  if (event.request.url.includes('generativelanguage.googleapis.com')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchedResponse = fetch(event.request).then((networkResponse) => {
        // On ne met en cache que les requêtes réussies de notre propre origine ou CDNs de confiance
        if (networkResponse && networkResponse.status === 200 && 
           (event.request.url.startsWith(self.location.origin) || event.request.url.includes('cdn.tailwindcss.com') || event.request.url.includes('fonts.googleapis.com'))) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        // En cas d'échec réseau total, on retourne la réponse du cache si elle existe
        return cachedResponse;
      });

      return cachedResponse || fetchedResponse;
    })
  );
});
