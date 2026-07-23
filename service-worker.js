/* Caches app shell so iPhone/Desktop PWA works offline with local IndexedDB vault. */
const CACHE = 'namb-vault-v2';

const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './public/icons/icon.svg',
  './public/icons/icon-192.png',
  './public/icons/icon-512.png',
  './src/main.js',
  './src/styles/main.css',
  './src/styles/tokens.css',
  './src/styles/base.css',
  './src/styles/components.css',
  './src/styles/layout.css',
  './src/crypto/encoding.js',
  './src/crypto/random.js',
  './src/crypto/wipe.js',
  './src/crypto/kdf.js',
  './src/crypto/aes.js',
  './src/crypto/vaultCrypto.js',
  './src/storage/db.js',
  './src/storage/settingsStore.js',
  './src/storage/vaultStore.js',
  './src/items/schemas.js',
  './src/items/registry.js',
  './src/utils/id.js',
  './src/utils/passwordStrength.js',
  './src/services/session.js',
  './src/services/vaultService.js',
  './src/services/searchService.js',
  './src/services/generator.js',
  './src/services/clipboard.js',
  './src/services/autoLock.js',
  './src/services/importExport.js',
  './src/auth/googleAuth.js',
  './src/sync/driveApi.js',
  './src/sync/syncService.js',
  './src/ui/copy.js',
  './src/ui/theme.js',
  './src/ui/toast.js',
  './src/ui/icons.js',
  './src/pages/welcome.js',
  './src/pages/createVault.js',
  './src/pages/unlock.js',
  './src/pages/appShell.js',
  './src/pages/settings.js',
  './src/pages/generator.js',
  './src/pages/itemEditor.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.hostname.includes('googleapis.com') || url.hostname.includes('google.com')) return;

  // Offline-first for app files; vault data itself lives in IndexedDB on device.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
