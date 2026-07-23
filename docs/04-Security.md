# Security Specification

## Threat model (summary)

- Protect vault contents at rest on device and in Drive from offline attackers without master password.
- Assume XSS is in scope: minimize innerHTML; sanitize; CSP via meta where possible.
- Not a defense against malware with full device access while unlocked.

## Crypto

- **KDF:** PBKDF2-HMAC-SHA-256, ≥ 600,000 iterations, 16+ byte random salt
- **Cipher:** AES-256-GCM, 12-byte IV per encryption, auth tag
- Master password → KDF → CryptoKey; never persisted
- On lock: clear plaintext vault from memory; abort crypto key references

## Policies

- Auto-lock after configurable idle minutes
- Clipboard clear after configurable seconds
- Secure random via `crypto.getRandomValues`
- Attachments encrypted before local/Drive storage

## Google Drive

Only ciphertext + non-secret config (storage mode, sync timestamps, folder IDs). No master password, no keys.
