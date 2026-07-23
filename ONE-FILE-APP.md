# Bridge + offline iPhone

## `NamB-Vault.html` = tiny bridge only

- **Online:** opens your hosted app URL  
- **Offline:** does **not** hold the vault — tells you to use the Home Screen app icon  

Set `APP_URL` inside the file once.

## iPhone offline (local DB on phone)

Vault data is always in the **phone’s browser storage** (IndexedDB), not in the HTML file.

### One-time setup (needs network once)

1. Host the real app (GitHub Pages) — the full project with `index.html` + `src/` + service worker.  
2. On iPhone, open that URL in **Safari** (online).  
3. Unlock / create vault once so data is saved on the phone.  
4. Share → **Add to Home Screen**.  

### When there is no network

1. Tap the **Home Screen NamB Vault** icon (not the bridge file).  
2. App opens from cache (PWA).  
3. Unlock with Master Password → uses the **DB already on the phone**.  

No network required after that first install.

## Desktop

- Shortcut to bridge HTML or directly to the app URL.  
- Same idea: after one online visit, PWA/cache can work offline in that browser too.

## Summary

| Thing | Role |
|-------|------|
| Bridge HTML | Launcher when online |
| Hosted app + Home Screen icon | Real app, works offline |
| IndexedDB on phone | Your encrypted vault |
