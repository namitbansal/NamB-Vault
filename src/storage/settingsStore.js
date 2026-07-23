import { kvGet, kvSet } from './db.js';

const KEY = 'settings';

export const DEFAULT_SETTINGS = {
  theme: 'system',
  storageMode: 'hybrid',
  autoLockMinutes: 5,
  clipboardClearSeconds: 30,
  googleClientId: '',
  driveFolderId: '',
  lastSyncedAt: null,
  vaultRevision: 0,
  installedAt: null,
};

export async function loadSettings() {
  const saved = await kvGet(KEY);
  return { ...DEFAULT_SETTINGS, ...(saved || {}) };
}

export async function saveSettings(partial) {
  const current = await loadSettings();
  const next = { ...current, ...partial };
  await kvSet(KEY, next);
  return next;
}
