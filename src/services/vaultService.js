import { changeMasterPassword, openVault, resealVault, sealVault } from '../crypto/vaultCrypto.js';
import { emptyFieldsForType } from '../items/registry.js';
import { loadSettings, saveSettings } from '../storage/settingsStore.js';
import { hasVault, loadEnvelope, saveEnvelope } from '../storage/vaultStore.js';
import { createId, nowIso } from '../utils/id.js';
import { clearSession, getSession, isUnlocked, setSession, touchSession } from './session.js';

function defaultVault() {
  const ts = nowIso();
  return {
    meta: {
      name: 'NamB Vault',
      createdAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    collections: [
      { id: 'col_personal', name: 'Personal', icon: 'user', createdAt: ts },
      { id: 'col_work', name: 'Work', icon: 'briefcase', createdAt: ts },
      { id: 'col_finance', name: 'Finance', icon: 'wallet', createdAt: ts },
    ],
    items: [],
    tags: [],
  };
}

export async function vaultExists() {
  return hasVault();
}

export async function createVault({ password, storageMode = 'hybrid' }) {
  const vault = defaultVault();
  const { envelope, key } = await sealVault(password, vault);
  await saveEnvelope(envelope);
  await saveSettings({
    storageMode,
    installedAt: nowIso(),
    vaultRevision: 1,
  });
  setSession({ key, vault, envelope });
  return vault;
}

export async function unlockVault(password) {
  const envelope = await loadEnvelope();
  if (!envelope) {
    const err = new Error('NO_VAULT');
    err.code = 'NO_VAULT';
    throw err;
  }
  const { vault, key } = await openVault(password, envelope);
  setSession({ key, vault, envelope });
  return vault;
}

export function lockVault() {
  clearSession();
}

async function persist() {
  if (!isUnlocked()) throw new Error('LOCKED');
  const session = getSession();
  session.vault.meta.updatedAt = nowIso();
  session.vault.meta.revision = (session.vault.meta.revision || 0) + 1;
  const envelope = await resealVault(session.key, session.envelope, session.vault);
  await saveEnvelope(envelope);
  session.envelope = envelope;
  await saveSettings({ vaultRevision: session.vault.meta.revision });
  touchSession();
  return envelope;
}

export async function getVault() {
  if (!isUnlocked()) return null;
  touchSession();
  return getSession().vault;
}

export async function listItems() {
  const vault = await getVault();
  return vault ? vault.items.slice() : [];
}

export async function getItem(id) {
  const vault = await getVault();
  return vault?.items.find((i) => i.id === id) || null;
}

export async function upsertItem(input) {
  const vault = await getVault();
  if (!vault) throw new Error('LOCKED');
  const ts = nowIso();
  let item = vault.items.find((i) => i.id === input.id);
  if (item) {
    Object.assign(item, {
      ...input,
      updatedAt: ts,
    });
  } else {
    item = {
      id: input.id || createId('item'),
      type: input.type || 'password',
      title: input.title || 'Untitled',
      description: input.description || '',
      favorite: Boolean(input.favorite),
      tags: input.tags || [],
      collectionIds: input.collectionIds || [],
      fields: input.fields || emptyFieldsForType(input.type || 'password'),
      customFields: input.customFields || [],
      attachmentIds: input.attachmentIds || [],
      createdAt: ts,
      updatedAt: ts,
    };
    vault.items.push(item);
  }
  await persist();
  return item;
}

export async function deleteItem(id) {
  const vault = await getVault();
  if (!vault) throw new Error('LOCKED');
  vault.items = vault.items.filter((i) => i.id !== id);
  await persist();
}

export async function listCollections() {
  const vault = await getVault();
  return vault ? vault.collections.slice() : [];
}

export async function upsertCollection({ id, name, icon }) {
  const vault = await getVault();
  if (!vault) throw new Error('LOCKED');
  const ts = nowIso();
  let col = vault.collections.find((c) => c.id === id);
  if (col) {
    col.name = name;
    if (icon) col.icon = icon;
    col.updatedAt = ts;
  } else {
    col = { id: id || createId('col'), name, icon: icon || 'folder', createdAt: ts };
    vault.collections.push(col);
  }
  await persist();
  return col;
}

export async function deleteCollection(id) {
  const vault = await getVault();
  if (!vault) throw new Error('LOCKED');
  vault.collections = vault.collections.filter((c) => c.id !== id);
  for (const item of vault.items) {
    item.collectionIds = (item.collectionIds || []).filter((cid) => cid !== id);
  }
  await persist();
}

export async function exportEncryptedEnvelope() {
  return loadEnvelope();
}

export async function importEncryptedEnvelope(envelope) {
  if (!envelope?.kdf || !envelope?.cipher) throw new Error('INVALID_EXPORT');
  await saveEnvelope(envelope);
  lockVault();
}

export async function updateMasterPassword(oldPassword, newPassword) {
  const envelope = await loadEnvelope();
  const { envelope: next, vault, key } = await changeMasterPassword(oldPassword, newPassword, envelope);
  await saveEnvelope(next);
  setSession({ key, vault, envelope: next });
}

export async function replaceUnlockedVault(vaultObject) {
  if (!isUnlocked()) throw new Error('LOCKED');
  const session = getSession();
  session.vault = vaultObject;
  await persist();
}

export { persist as persistVault, loadSettings };
