# Testing & QA

## Manual checklist

- [ ] Create vault, unlock, lock
- [ ] Wrong password shows friendly error
- [ ] CRUD each item type
- [ ] Collections, tags, favorites, search
- [ ] Password generator options
- [ ] Theme switch persists
- [ ] Auto-lock fires
- [ ] Clipboard clears
- [ ] Encrypted export / import round-trip
- [ ] Hybrid sync with valid Client ID
- [ ] Offline after install (PWA)
- [ ] Mobile layout usable

## Automated (practical)

Unit tests for crypto round-trip and search filters can live under `tests/` (optional Node/browser runner). Prefer pure functions in `utils/` and `crypto/` for testability.
