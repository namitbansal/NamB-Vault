# Architecture

## Style

Feature-based modular SPA. No framework. ES modules. Single entry `index.html` → `src/main.js`.

## Layers

```
UI (pages/components) → Services → Crypto / Storage / Sync
                              ↓
                    IndexedDB  ·  Google Drive (ciphertext only)
```

## Core modules

| Module | Responsibility |
|--------|----------------|
| `crypto/` | KDF, AES-GCM, random, wipe helpers |
| `storage/` | IndexedDB vault blob, settings, queue |
| `items/` | Type registry + field schemas |
| `services/vault.js` | Unlock, lock, CRUD, search |
| `sync/` | Drive folder layout, push/pull, conflicts |
| `auth/` | Google OAuth token lifecycle |
| `ui/` + `pages/` | Rendering, routing, themes |

## Vault ciphertext envelope

```json
{
  "version": 1,
  "kdf": { "algo": "PBKDF2", "hash": "SHA-256", "iterations": 600000, "salt": "<b64>" },
  "cipher": { "algo": "AES-GCM", "iv": "<b64>", "ciphertext": "<b64>" }
}
```

Plaintext (only in memory while unlocked): `{ meta, collections, items, tags }`.

## Extensibility

New item type = new file in `src/items/` registered in `registry.js`. UI forms generated from schema.
