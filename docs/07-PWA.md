# PWA Specification

- `manifest.json`: name, short_name, theme/background colors, display standalone, icons 192/512
- `service-worker.js`: cache app shell; network-first for navigations where sensible; never cache Drive tokens
- Offline: unlock + CRUD against IndexedDB works without network
- Installable from Chromium / supported browsers
