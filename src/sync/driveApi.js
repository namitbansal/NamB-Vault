import { ensureGoogleToken, getAccessToken } from '../auth/googleAuth.js';

const DRIVE = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
const APP_FOLDER = 'NamB Vault';

async function authHeaders(clientId, json = true) {
  const token = getAccessToken() || (await ensureGoogleToken(clientId));
  const headers = { Authorization: `Bearer ${token}` };
  if (json) headers['Content-Type'] = 'application/json';
  return headers;
}

async function driveFetch(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    const err = new Error(`Drive API ${res.status}: ${text.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return null;
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text();
}

export async function findOrCreateAppFolder(clientId) {
  const headers = await authHeaders(clientId);
  const q = encodeURIComponent(
    `name='${APP_FOLDER}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
  );
  const found = await driveFetch(`${DRIVE}/files?q=${q}&spaces=drive&fields=files(id,name)`, {
    headers,
  });
  if (found.files?.length) return found.files[0].id;

  const created = await driveFetch(`${DRIVE}/files?fields=id,name`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: APP_FOLDER,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });
  return created.id;
}

async function ensureChildFolder(clientId, parentId, name) {
  const headers = await authHeaders(clientId);
  const q = encodeURIComponent(
    `name='${name}' and '${parentId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
  );
  const found = await driveFetch(`${DRIVE}/files?q=${q}&fields=files(id,name)`, { headers });
  if (found.files?.length) return found.files[0].id;
  const created = await driveFetch(`${DRIVE}/files?fields=id,name`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId],
    }),
  });
  return created.id;
}

export async function ensureDriveLayout(clientId) {
  const rootId = await findOrCreateAppFolder(clientId);
  const attachmentsId = await ensureChildFolder(clientId, rootId, 'attachments');
  const backupsId = await ensureChildFolder(clientId, rootId, 'backups');
  return { rootId, attachmentsId, backupsId };
}

async function findFileInFolder(clientId, parentId, name) {
  const headers = await authHeaders(clientId);
  const q = encodeURIComponent(`name='${name}' and '${parentId}' in parents and trashed=false`);
  const found = await driveFetch(`${DRIVE}/files?q=${q}&fields=files(id,name,modifiedTime)`, {
    headers,
  });
  return found.files?.[0] || null;
}

export async function uploadJsonFile(clientId, parentId, name, object) {
  const existing = await findFileInFolder(clientId, parentId, name);
  const metadata = { name, parents: existing ? undefined : [parentId] };
  const boundary = 'nambvault';
  const body =
    `--${boundary}\r\n` +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    `${JSON.stringify(existing ? { name } : metadata)}\r\n` +
    `--${boundary}\r\n` +
    'Content-Type: application/json\r\n\r\n' +
    `${JSON.stringify(object)}\r\n` +
    `--${boundary}--`;

  const token = getAccessToken() || (await ensureGoogleToken(clientId));
  const url = existing
    ? `${UPLOAD}/files/${existing.id}?uploadType=multipart`
    : `${UPLOAD}/files?uploadType=multipart`;
  const method = existing ? 'PATCH' : 'POST';

  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body,
  });
  if (!res.ok) throw new Error(`Upload failed ${res.status}`);
  return res.json();
}

export async function downloadJsonFile(clientId, parentId, name) {
  const file = await findFileInFolder(clientId, parentId, name);
  if (!file) return null;
  const headers = await authHeaders(clientId, false);
  const text = await driveFetch(`${DRIVE}/files/${file.id}?alt=media`, { headers });
  return typeof text === 'string' ? JSON.parse(text) : text;
}

export async function uploadVaultEnc(clientId, parentId, envelope) {
  return uploadJsonFile(clientId, parentId, 'vault.enc', envelope);
}

export async function downloadVaultEnc(clientId, parentId) {
  return downloadJsonFile(clientId, parentId, 'vault.enc');
}

export async function writeConfig(clientId, parentId, config) {
  return uploadJsonFile(clientId, parentId, 'config.json', config);
}

export async function readConfig(clientId, parentId) {
  return downloadJsonFile(clientId, parentId, 'config.json');
}

export async function backupEnvelope(clientId, backupsFolderId, envelope, label) {
  const name = `vault-backup-${label || Date.now()}.enc`;
  return uploadJsonFile(clientId, backupsFolderId, name, envelope);
}
