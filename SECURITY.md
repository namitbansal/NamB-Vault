# Security Policy

## Principles

- Zero-knowledge: the app cannot read your vault without your Master Password
- Client-side encryption only (Web Crypto API)
- No server-side user database
- Only encrypted payloads may be synced to Google Drive

## Cryptography (v1)

| Concern | Choice |
|---------|--------|
| KDF | PBKDF2-HMAC-SHA-256, 600,000 iterations, 16-byte salt |
| Cipher | AES-256-GCM, 12-byte IV per seal |
| RNG | `crypto.getRandomValues` |

## Reporting

If you discover a vulnerability, please open a private advisory on GitHub or contact the maintainers. Do not file public issues with exploit details until a fix is available.

## Threat model notes

NamB Vault protects data at rest against offline attackers who lack the Master Password. It does not protect a unlocked session against malware on the same device.
