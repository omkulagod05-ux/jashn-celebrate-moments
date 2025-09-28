const CACHE_NAME = 'jashn-v1';
const STATIC_CACHE = 'jashn-static-v1';
const DYNAMIC_CACHE = 'jashn-dynamic-v1';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/src/main.tsx',
  '/src/index.css',
  '/jashn-logo.png',
  '/placeholder.svg'
];

const DYNAMIC_CACHE_LIMIT = 50;

// Install event - cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => {
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        return self.skipWaiting();
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames
            .filter(cacheName => 
              cacheName !== STATIC_CACHE && 
              cacheName !== DYNAMIC_CACHE
            )
            .map(cacheName => caches.delete(cacheName))
        );
      })
      .then(() => {
        return self.clients.claim();
      })
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  
  // Skip non-GET requests
  if (request.method !== 'GET') return;
  
  // Skip external requests
  if (!request.url.startsWith(self.location.origin)) return;

  event.respondWith(
    caches.match(request)
      .then(response => {
        if (response) {
          return response;
        }

        return fetch(request)
          .then(fetchResponse => {
            // Clone the response
            const responseClone = fetchResponse.clone();
            
            // Cache dynamic content
            if (request.url.includes('/api/') || 
                request.url.includes('.js') || 
                request.url.includes('.css') ||
                request.url.includes('.png') ||
                request.url.includes('.jpg') ||
                request.url.includes('.svg')) {
              
              caches.open(DYNAMIC_CACHE)
                .then(cache => {
                  cache.put(request, responseClone);
                  
                  // Limit cache size
                  limitCacheSize(DYNAMIC_CACHE, DYNAMIC_CACHE_LIMIT);
                });
            }
            
            return fetchResponse;
          })
          .catch(() => {
            // Return offline fallback for navigation requests
            if (request.destination === 'document') {
              return caches.match('/');
            }
          });
      })
  );
});

// Helper function to limit cache size
function limitCacheSize(name, size) {
  caches.open(name)
    .then(cache => {
      cache.keys()
        .then(keys => {
          if (keys.length > size) {
            cache.delete(keys[0])
              .then(() => limitCacheSize(name, size));
          }
        });
    });
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-inquiries') {
    event.waitUntil(
      // Handle offline inquiry submissions
      syncInquiries()
    );
  }
});

async function syncInquiries() {
  // Implementation for syncing offline inquiries
  console.log('Syncing offline inquiries...');
}