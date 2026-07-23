import { loadSettings, saveSettings } from '../storage/settingsStore.js';
import { updateMasterPassword } from '../services/vaultService.js';
import { disconnectDrive, getSyncState, pullSync, pushSync } from '../sync/syncService.js';
import { connectGoogle } from '../auth/googleAuth.js';
import { setThemePreference } from '../ui/theme.js';
import { toast } from '../ui/toast.js';
import { COPY } from '../ui/copy.js';

export async function openSettingsModal(host, { onClose, onLock, onImported }) {
  const settings = await loadSettings();
  const sync = getSyncState();

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <h2 id="settings-title">Settings</h2>
      <p class="hint">${COPY.trust}</p>

      <div class="field">
        <label for="theme">Appearance</label>
        <select id="theme">
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>

      <div class="field">
        <label for="storageMode">Storage mode</label>
        <select id="storageMode">
          <option value="hybrid">Hybrid (Recommended)</option>
          <option value="device">Device Only</option>
          <option value="drive">Google Drive Only</option>
        </select>
      </div>

      <div class="field">
        <label for="autoLock">Auto-lock (minutes, 0 = off)</label>
        <input id="autoLock" type="number" min="0" max="240" />
      </div>

      <div class="field">
        <label for="clipClear">Clipboard auto-clear (seconds, 0 = off)</label>
        <input id="clipClear" type="number" min="0" max="300" />
      </div>

      <div class="field">
        <label for="clientId">Google OAuth Client ID</label>
        <input id="clientId" type="text" placeholder="xxxx.apps.googleusercontent.com" />
      </div>

      <p class="hint">Sync: <span id="sync-status">${sync.message}</span></p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px">
        <button type="button" class="btn btn--ghost" data-act="connect">Connect Google</button>
        <button type="button" class="btn btn--ghost" data-act="push">Push sync</button>
        <button type="button" class="btn btn--ghost" data-act="pull">Pull sync</button>
        <button type="button" class="btn btn--ghost" data-act="disconnect">Disconnect</button>
      </div>

      <h2 style="font-size:1rem;margin:8px 0">Change Master Password</h2>
      <div class="field"><label for="oldMp">Current</label><input id="oldMp" type="password" autocomplete="current-password" /></div>
      <div class="field"><label for="newMp">New</label><input id="newMp" type="password" autocomplete="new-password" /></div>
      <button type="button" class="btn btn--ghost" data-act="change-mp">Update password</button>

      <div class="modal__actions" style="flex-wrap:wrap">
        <button type="button" class="btn btn--ghost" data-act="export">Export encrypted</button>
        <button type="button" class="btn btn--ghost" data-act="import">Import encrypted</button>
        <button type="button" class="btn btn--ghost" data-act="import-csv">Import CSV</button>
        <button type="button" class="btn btn--danger" data-act="lock">Lock</button>
        <button type="button" class="btn btn--primary" data-act="save">Save</button>
        <button type="button" class="btn btn--ghost" data-act="close">Close</button>
      </div>
      <input type="file" id="import-file" accept="application/json,.enc,.json" hidden />
      <input type="file" id="import-csv" accept=".csv,text/csv" hidden />
    </div>
  `;

  host.appendChild(backdrop);

  backdrop.querySelector('#theme').value = settings.theme;
  backdrop.querySelector('#storageMode').value = settings.storageMode;
  backdrop.querySelector('#autoLock').value = String(settings.autoLockMinutes);
  backdrop.querySelector('#clipClear').value = String(settings.clipboardClearSeconds);
  backdrop.querySelector('#clientId').value = settings.googleClientId || '';

  const close = () => {
    backdrop.remove();
    onClose?.();
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  backdrop.querySelector('[data-act="close"]').addEventListener('click', close);

  backdrop.querySelector('[data-act="save"]').addEventListener('click', async () => {
    const next = {
      theme: backdrop.querySelector('#theme').value,
      storageMode: backdrop.querySelector('#storageMode').value,
      autoLockMinutes: Number(backdrop.querySelector('#autoLock').value) || 0,
      clipboardClearSeconds: Number(backdrop.querySelector('#clipClear').value) || 0,
      googleClientId: backdrop.querySelector('#clientId').value.trim(),
    };
    await saveSettings(next);
    await setThemePreference(next.theme);
    toast('Settings saved');
    close();
  });

  backdrop.querySelector('[data-act="lock"]').addEventListener('click', () => {
    close();
    onLock?.();
  });

  backdrop.querySelector('[data-act="connect"]').addEventListener('click', async () => {
    const clientId = backdrop.querySelector('#clientId').value.trim();
    await saveSettings({ googleClientId: clientId });
    try {
      await connectGoogle(clientId);
      toast('Connected to Google');
    } catch (err) {
      toast(err.message || COPY.noClientId, 'error');
    }
  });

  backdrop.querySelector('[data-act="push"]').addEventListener('click', async () => {
    const clientId = backdrop.querySelector('#clientId').value.trim();
    await saveSettings({ googleClientId: clientId });
    const res = await pushSync();
    toast(res.ok ? COPY.synced : getSyncState().message, res.ok ? 'info' : 'error');
    backdrop.querySelector('#sync-status').textContent = getSyncState().message;
  });

  backdrop.querySelector('[data-act="pull"]').addEventListener('click', async () => {
    const clientId = backdrop.querySelector('#clientId').value.trim();
    await saveSettings({ googleClientId: clientId });
    const res = await pullSync({ force: true });
    backdrop.querySelector('#sync-status').textContent = getSyncState().message;
    if (res.imported) {
      toast('Imported encrypted vault. Please unlock again.');
      close();
      onImported?.();
    } else {
      toast(getSyncState().message, res.ok ? 'info' : 'error');
    }
  });

  backdrop.querySelector('[data-act="disconnect"]').addEventListener('click', async () => {
    await disconnectDrive();
    toast('Disconnected');
  });

  backdrop.querySelector('[data-act="change-mp"]').addEventListener('click', async () => {
    const oldMp = backdrop.querySelector('#oldMp').value;
    const newMp = backdrop.querySelector('#newMp').value;
    if (!oldMp || newMp.length < 8) {
      toast('Enter current password and a new password (8+ chars)', 'error');
      return;
    }
    try {
      await updateMasterPassword(oldMp, newMp);
      toast('Master Password updated');
      backdrop.querySelector('#oldMp').value = '';
      backdrop.querySelector('#newMp').value = '';
    } catch {
      toast(COPY.unlockFailed, 'error');
    }
  });

  backdrop.querySelector('[data-act="export"]').addEventListener('click', async () => {
    const { exportEncryptedEnvelope } = await import('../services/vaultService.js');
    const envelope = await exportEncryptedEnvelope();
    const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `namb-vault-${Date.now()}.enc.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Encrypted export downloaded');
  });

  const fileInput = backdrop.querySelector('#import-file');
  backdrop.querySelector('[data-act="import"]').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const envelope = JSON.parse(text);
      const { importEncryptedEnvelope } = await import('../services/vaultService.js');
      await importEncryptedEnvelope(envelope);
      toast('Import complete. Unlock with that vault’s Master Password.');
      close();
      onImported?.();
    } catch {
      toast('Could not import that file.', 'error');
    }
  });

  const csvInput = backdrop.querySelector('#import-csv');
  backdrop.querySelector('[data-act="import-csv"]').addEventListener('click', () => csvInput.click());
  csvInput.addEventListener('change', async () => {
    const file = csvInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const { importSimpleCsv } = await import('../services/importExport.js');
      const count = await importSimpleCsv(text);
      toast(`Imported ${count} item(s) from CSV`);
      close();
    } catch {
      toast('Could not import that CSV. Use headers: type,title,username,password,url,notes', 'error');
    }
  });
}
