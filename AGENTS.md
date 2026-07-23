# NamB Vault – Agent Guide

This file tells AI coding agents (Cursor, etc.) how to work on NamB Vault.

## Mission

Build and maintain **NamB Vault**: a production-quality, open-source, offline-first, zero-knowledge **Digital Memory** web app (not a demo or tutorial).

**Brand:** Your Digital Memory · Save it. Forget it. · Everything you need is just a click away. · Your Data. Your Drive. Your Control.

## Non-negotiable principles

- Open source, no vendor lock-in, user owns data
- No backend server, no user database, no tracking, no ads, no subscriptions
- Client-side encryption only; never store or upload plaintext vault secrets
- Offline-first; Hybrid sync encrypts locally then syncs ciphertext to Google Drive
- Vanilla HTML/CSS/JS (ES modules); avoid frameworks unless strongly justified
- Keep the app runnable after every change

## Stack

HTML5 · CSS3 · Vanilla JS (ES Modules) · Web Crypto API · IndexedDB · Google Drive API · Google OAuth · PWA · GitHub Pages

## Architecture rules

1. Separate UI (`src/pages`, `src/components`, `src/ui`) from business logic (`src/services`, `src/crypto`, `src/storage`, `src/sync`).
2. Item types live in `src/items/` via a registry — add types without changing core vault logic.
3. Prefer small, focused modules; no global mutable state except a single app store/session.
4. Use async/await; meaningful errors with calm, friendly copy.
5. Document only where it adds value; no placeholder stubs when a real implementation is feasible.

## Security rules

- AES-256-GCM for data at rest
- PBKDF2-SHA-256 (high iterations) for KDF unless Argon2id is added as an optional upgrade path
- Master password never leaves the device; wipe keys from memory on lock
- Auto-lock, clipboard auto-clear, secure random generator
- Only encrypted blobs go to Drive (`vault.enc`, encrypted attachments, `config.json` without secrets)

## UX rules

Calm, minimal, premium (Apple / Linear / Notion / Raycast / 1Password). Light + dark themes. 8px spacing grid, ~12px radii, ~200ms transitions. Accessible, keyboard-friendly, mobile-first responsive.

Friendly errors, e.g. “We couldn't unlock your Digital Memory.” not “Authentication failed.”

## Workflow for agents

1. Read `docs/` and this file before large changes.
2. Implement in vertical slices; leave the project runnable.
3. Do not invent a backend or cloud DB.
4. Prefer extending the item registry over hardcoding types in UI.
5. Update CHANGELOG.md for user-visible changes when asked to release.

## Key docs

| Doc | Purpose |
|-----|---------|
| `docs/00-Product-Vision.md` | Why / identity |
| `docs/01-Requirements.md` | Functional requirements |
| `docs/02-Architecture.md` | Modules & data flow |
| `docs/03-UI-UX.md` | Design system |
| `docs/04-Security.md` | Crypto & threat model |
| `docs/05-Storage.md` | IndexedDB & modes |
| `docs/06-Google-Drive.md` | Sync layout |
| `docs/07-PWA.md` | Manifest & SW |
| `docs/08-Testing.md` | QA checklist |
| `docs/09-Roadmap.md` | Future |
| `docs/10-Coding-Standards.md` | Style |

## Acceptance bar

A contributor can clone, serve locally (or open via static server), create a vault, CRUD items, search, generate passwords, export/import encrypted backup, install as PWA, and (with OAuth client ID) sync encrypted vault to Drive.
