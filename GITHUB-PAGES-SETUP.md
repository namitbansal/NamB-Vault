# Publish NamB Vault on GitHub Pages

Your bridge opens:

`https://namitbansal.github.io/NamB-Vault/`

That page appears only **after** you create the repo and turn Pages on.

## A) Create the repository on GitHub (website)

1. Open [https://github.com/new](https://github.com/new)
2. Owner: **namitbansal**
3. Repository name: **`NamB-Vault`** (exact spelling)
4. Public
5. **Do not** add README / .gitignore / license (folder already has them)
6. Click **Create repository**

## B) Upload / push this folder

### Option 1 — GitHub website (easiest)

1. Open the new empty repo
2. Click **uploading an existing file**
3. Drag **everything inside** `NamB-Vault`  
   (especially `index.html`, `src/`, `manifest.json`, `service-worker.js`, `public/`, `.nojekyll`)
4. Commit

### Option 2 — Git commands (from this folder)

```bash
cd c:\Users\naba0222\Project\CSRD\NamB-Vault
git init
git add .
git commit -m "Publish NamB Vault for GitHub Pages"
git branch -M main
git remote add origin https://github.com/namitbansal/NamB-Vault.git
git push -u origin main
```

(Sign in when GitHub asks.)

## C) Turn on GitHub Pages

1. Repo → **Settings** → **Pages** (left sidebar)
2. **Build and deployment** → Source: **Deploy from a branch**
3. Branch: **`main`**
4. Folder: **`/ (root)`**
5. Save

Wait 1–2 minutes, then open:

**https://namitbansal.github.io/NamB-Vault/**

You should see the NamB Vault welcome / unlock screen (not the “There isn’t a GitHub Pages site here” message).

## D) Desktop / iPhone

- Desktop: open `NamB-Vault.html` (bridge) or bookmark the Pages URL  
- iPhone: Safari → Pages URL → Share → **Add to Home Screen** (works offline after first visit)
