import { clearGoogleAuth } from '../auth/googleAuth.js';
import { loadSettings, saveSettings } from '../storage/settingsStore.js';
import { loadEnvelope, saveEnvelope } from '../storage/vaultStore.js';
import { nowIso } from '../utils/id.js';
import {
  backupEnvelope,
  downloadVaultEnc,
  ensureDriveLayout,
  readConfig,
  uploadVaultEnc,
  writeConfig,
} from './driveApi.js';

/** @type {{ status: string, message: string, lastSyncedAt: string|null }} */
let syncState = {
  status: 'idle',
  message: 'Not synced yet',
  lastSyncedAt: null,
};

const listeners = new Set();

function emit() {
  listeners.forEach((fn) => fn({ ...syncState }));
}

export function getSyncState() {
  return { ...syncState };
}

export function onSyncState(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function setState(partial) {
  syncState = { ...syncState, ...partial };
  emit();
}

/**
 * Push local encrypted envelope to Drive. Never uploads plaintext.
 */
export async function pushSync() {
  const settings = await loadSettings();
  if (settings.storageMode === 'device') {
    setState({ status: 'idle', message: 'Device-only mode' });
    return { ok: true, skipped: true };
  }
  if (!settings.googleClientId) {
    setState({ status: 'error', message: 'Add a Google Client ID in Settings' });
    return { ok: false, reason: 'NO_CLIENT_ID' };
  }

  setState({ status: 'syncing', message: 'Uploading encrypted vault…' });
  try {
    const layout = await ensureDriveLayout(settings.googleClientId);
    const envelope = await loadEnvelope();
    if (!envelope) throw new Error('No local vault');

    const remoteConfig = await readConfig(settings.googleClientId, layout.rootId);
    const localRev = settings.vaultRevision || envelope.meta?.revision || 0;
    const remoteRev = remoteConfig?.vaultRevision || 0;

    if (remoteRev > localRev) {
      // Conflict: remote newer — backup local then still allow explicit pull
      await backupEnvelope(settings.googleClientId, layout.backupsId, envelope, `local-${Date.now()}`);
      setState({
        status: 'conflict',
        message: 'Remote vault is newer. Pull to download, or push to overwrite after backup.',
      });
      await saveSettings({ driveFolderId: layout.rootId });
      return { ok: false, reason: 'CONFLICT', layout };
    }

    await uploadVaultEnc(settings.googleClientId, layout.rootId, envelope);
    const syncedAt = nowIso();
    await writeConfig(settings.googleClientId, layout.rootId, {
      app: 'NamB Vault',
      version: 1,
      storageMode: settings.storageMode,
      lastSyncedAt: syncedAt,
      vaultRevision: settings.vaultRevision || 1,
    });
    await saveSettings({ driveFolderId: layout.rootId, lastSyncedAt: syncedAt });
    setState({ status: 'ok', message: 'Vault synced', lastSyncedAt: syncedAt });
    return { ok: true };
  } catch (err) {
    setState({ status: 'error', message: err.message || 'Sync failed' });
    return { ok: false, error: err };
  }
}

/**
 * Pull encrypted vault from Drive into local IndexedDB.
 * Caller must lock / re-unlock after import.
 */
export async function pullSync({ force = false } = {}) {
  const settings = await loadSettings();
  if (settings.storageMode === 'device') {
    return { ok: true, skipped: true };
  }
  if (!settings.googleClientId) {
    setState({ status: 'error', message: 'Add a Google Client ID in Settings' });
    return { ok: false, reason: 'NO_CLIENT_ID' };
  }

  setState({ status: 'syncing', message: 'Downloading encrypted vault…' });
  try {
    const layout = await ensureDriveLayout(settings.googleClientId);
    const remote = await downloadVaultEnc(settings.googleClientId, layout.rootId);
    if (!remote) {
      setState({ status: 'ok', message: 'No remote vault yet — push to create one' });
      return { ok: true, empty: true };
    }

    const local = await loadEnvelope();
    const remoteConfig = await readConfig(settings.googleClientId, layout.rootId);
    const localRev = settings.vaultRevision || 0;
    const remoteRev = remoteConfig?.vaultRevision || 0;

    if (local && localRev > remoteRev && !force) {
      await backupEnvelope(settings.googleClientId, layout.backupsId, remote, `remote-${Date.now()}`);
      setState({
        status: 'conflict',
        message: 'Local vault is newer. Push to upload, or force pull.',
      });
      return { ok: false, reason: 'CONFLICT' };
    }

    if (local && force) {
      await backupEnvelope(settings.googleClientId, layout.backupsId, local, `pre-pull-${Date.now()}`);
    }

    await saveEnvelope(remote);
    const syncedAt = nowIso();
    await saveSettings({
      driveFolderId: layout.rootId,
      lastSyncedAt: syncedAt,
      vaultRevision: remoteRev || settings.vaultRevision,
    });
    setState({ status: 'ok', message: 'Downloaded encrypted vault', lastSyncedAt: syncedAt });
    return { ok: true, imported: true };
  } catch (err) {
    setState({ status: 'error', message: err.message || 'Pull failed' });
    return { ok: false, error: err };
  }
}

export async function disconnectDrive() {
  clearGoogleAuth();
  setState({ status: 'idle', message: 'Disconnected' });
}

let debounceTimer = null;

/** Debounced auto-push after local saves (Hybrid / Drive modes). */
export function scheduleAutoSync() {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    loadSettings().then((s) => {
      if (s.storageMode === 'hybrid' || s.storageMode === 'drive') {
        pushSync();
      }
    });
  }, 1500);
}
