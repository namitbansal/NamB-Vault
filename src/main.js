import { initAutoLock } from './services/autoLock.js';
import { createVault, lockVault, unlockVault, vaultExists } from './services/vaultService.js';
import { applyTheme, watchSystemTheme } from './ui/theme.js';
import { renderWelcome } from './pages/welcome.js';
import { renderCreateVault } from './pages/createVault.js';
import { renderUnlock } from './pages/unlock.js';
import { renderAppShell } from './pages/appShell.js';

const app = document.getElementById('app');

async function showWelcome() {
  const hasVault = await vaultExists();
  renderWelcome(app, {
    hasVault,
    onCreate: () => showCreate(),
    onUnlock: () => showUnlock(),
  });
}

function showCreate() {
  renderCreateVault(app, {
    onBack: () => showWelcome(),
    onSubmit: async ({ password, storageMode }) => {
      await createVault({ password, storageMode });
      await showApp();
    },
  });
}

function showUnlock() {
  renderUnlock(app, {
    onBack: () => showWelcome(),
    onSubmit: async (password) => {
      await unlockVault(password);
      await showApp();
    },
  });
}

async function showApp() {
  await renderAppShell(app, {
    onLock: () => {
      lockVault();
      showUnlock();
    },
  });
}

async function boot() {
  await applyTheme();
  watchSystemTheme();
  initAutoLock(() => showUnlock());

  const hasVault = await vaultExists();
  if (hasVault) showUnlock();
  else showWelcome();

  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('./service-worker.js');
    } catch {
      // Optional offline shell — ignore registration failures in file:// etc.
    }
  }
}

boot();
