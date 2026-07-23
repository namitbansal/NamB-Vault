# Google Drive Sync

## Folder layout

```
NamB Vault/
  vault.enc
  attachments/
  backups/
  config.json
```

## Auth

Google Identity Services / OAuth 2.0 for SPA. Scopes: `drive.file` (app-created files only). Client ID configured in Settings (not hardcoded secrets).

## Sync behavior

- Push encrypted vault after local save (debounced)
- Pull on unlock / manual sync / visibility regain
- Conflict: compare `updatedAt` + revision; keep newer, offer “keep both” backup in `backups/`
- Offline queue with retry + status indicator

## config.json (example, no secrets)

```json
{
  "app": "NamB Vault",
  "version": 1,
  "storageMode": "hybrid",
  "lastSyncedAt": "ISO-8601",
  "vaultRevision": 1
}
```
