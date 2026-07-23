# NamB Vault

**Your Digital Memory**

*Save it. Forget it.*

Everything you need is just a click away.

**Your Data. Your Drive. Your Control.**

---

NamB Vault is an open-source, offline-first, zero-knowledge **Digital Memory** web app. Store passwords, notes, cards, identities, keys, Wi‑Fi credentials, and more — encrypted entirely on your device. Optional Hybrid sync uploads **only ciphertext** to your Google Drive.

## Features

- Master Password + AES-256-GCM (Web Crypto)
- PBKDF2-SHA-256 (600,000 iterations)
- Device / Google Drive / Hybrid storage modes
- Extensible item types (passwords, cards, SSH keys, …)
- Collections, tags, favorites, instant search
- Password & passphrase generator
- Auto-lock & clipboard auto-clear
- Encrypted export / import
- PWA (installable, offline shell)
- Light & dark themes

## Quick start

Requires a local static server (ES modules + IndexedDB + Web Crypto).

```bash
cd NamB-Vault
npm start
```

Open [http://localhost:5173](http://localhost:5173).

Or any static server from this folder, e.g. `npx serve .`

## Google Drive sync (optional)

1. Create a Google Cloud OAuth **Client ID** (Web application).
2. Add your origin to Authorized JavaScript origins (e.g. `http://localhost:5173` and your GitHub Pages URL).
3. In NamB Vault → Settings, paste the Client ID.
4. Use **Connect Google**, then **Push sync** / **Pull sync**.

Scope used: `drive.file` (files created by this app only).

Drive layout:

```
NamB Vault/
  vault.enc
  attachments/
  backups/
  config.json
```

## Security

See [SECURITY.md](./SECURITY.md) and [docs/04-Security.md](./docs/04-Security.md).

- Encryption is client-side only
- No backend, no user database, no tracking
- Master Password never leaves the device
- Wrong password never reveals vault contents

## Architecture & AI kit

This repository includes an **AI Development Kit** so Cursor (and humans) stay consistent:

| File | Purpose |
|------|---------|
| [AGENTS.md](./AGENTS.md) | How agents should work |
| [.cursorrules](./.cursorrules) | Cursor conventions |
| [docs/](./docs/) | Vision, requirements, architecture, UX, security, … |

## Deploy to GitHub Pages

1. Push this folder as a repository (or `/docs` / `gh-pages` branch).
2. Enable Pages from the root (or configured folder).
3. Add the Pages URL to your OAuth client origins if using Drive.

## License

MIT — see [LICENSE](./LICENSE).
