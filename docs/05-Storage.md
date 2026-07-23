# Storage

## Modes

| Mode | Local IndexedDB | Google Drive |
|------|-----------------|--------------|
| Device Only | Yes | No |
| Google Drive Only | Minimal cache optional | Yes |
| Hybrid (recommended) | Yes | Yes (auto sync) |

## IndexedDB stores

- `meta` — vault envelope present flag, salt/kdf params (in envelope), settings
- `vault` — encrypted vault blob
- `attachments` — encrypted attachment blobs + metadata
- `syncQueue` — pending ops when offline
- `settings` — theme, lock timeout, storage mode, Drive client config (non-secret)

## Versioning

Envelope `version` field; migrations in `storage/migrate.js`.
