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

// Push event - handle push notifications
self.addEventListener('push', event => {
  console.log('Push event received:', event);
  
  let notificationData = {};
  
  if (event.data) {
    try {
      notificationData = event.data.json();
    } catch (e) {
      notificationData = {
        title: 'Jashn Notification',
        body: event.data.text() || 'You have a new notification',
        icon: '/jashn-logo.png',
        badge: '/jashn-logo.png'
      };
    }
  }

  const options = {
    title: notificationData.title || 'Jashn',
    body: notificationData.body || 'You have a new notification',
    icon: notificationData.icon || '/jashn-logo.png',
    badge: notificationData.badge || '/jashn-logo.png',
    tag: notificationData.tag || 'jashn-notification',
    data: notificationData.data || {},
    actions: notificationData.actions || [
      {
        action: 'view',
        title: 'View',
        icon: '/jashn-logo.png'
      },
      {
        action: 'dismiss',
        title: 'Dismiss'
      }
    ],
    requireInteraction: notificationData.requireInteraction || false,
    silent: notificationData.silent || false,
    timestamp: Date.now()
  };

  event.waitUntil(
    self.registration.showNotification(options.title, options)
  );
});

// Notification click event
self.addEventListener('notificationclick', event => {
  console.log('Notification clicked:', event);
  
  event.notification.close();

  if (event.action === 'dismiss') {
    return;
  }

  // Handle different notification types
  let urlToOpen = '/';
  
  if (event.notification.data) {
    const data = event.notification.data;
    
    if (data.type === 'new_inquiry' && data.inquiry_id) {
      urlToOpen = `/dashboard?tab=inquiries&inquiry=${data.inquiry_id}`;
    } else if (data.type === 'inquiry_update' && data.inquiry_id) {
      urlToOpen = `/dashboard?tab=inquiries&inquiry=${data.inquiry_id}`;
    } else if (data.type === 'booking_confirmed' && data.listing_id) {
      urlToOpen = `/dashboard?tab=bookings`;
    } else if (data.url) {
      urlToOpen = data.url;
    }
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(clientList => {
        // Check if app is already open
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            client.focus();
            client.postMessage({
              type: 'notification_click',
              url: urlToOpen,
              data: event.notification.data
            });
            return;
          }
        }
        
        // Open new window/tab if app is not open
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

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

// Handle push subscription changes
self.addEventListener('pushsubscriptionchange', event => {
  console.log('Push subscription changed:', event);
  
  event.waitUntil(
    // Re-subscribe to push notifications
    self.registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(
        'BEl62iUYgUivxIkv69yViEuiBIa40HI80xGSaEyfTFiVmP2p3MzX3QI2SXOtKdPZHRU2IJI4pP5lx0dCLs4Dy8K0'
      )
    }).then(subscription => {
      // Send new subscription to server
      return fetch('/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(subscription)
      });
    })
  );
});

// Message event - handle messages from main thread
self.addEventListener('message', event => {
  console.log('Service worker received message:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Utility function to convert VAPID key
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}