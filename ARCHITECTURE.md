# Architecture Overview

See also [docs/02-Architecture.md](./docs/02-Architecture.md).

```
index.html
  └─ src/main.js
       ├─ pages/          UI screens
       ├─ components/     (shared UI building blocks as needed)
       ├─ services/       vault, search, clipboard, generator, session
       ├─ crypto/         KDF, AES-GCM, encoding
       ├─ storage/        IndexedDB
       ├─ items/          item-type registry
       ├─ sync/ + auth/   Google Drive (ciphertext only)
       └─ ui/ + styles/   theme, toasts, icons, CSS tokens
```

**Rule:** UI never talks to Drive or IndexedDB directly for vault mutations — go through `services/` and `crypto/`.
