import { kvDelete, kvGet, kvSet } from './db.js';

const ENVELOPE_KEY = 'vaultEnvelope';
const HAS_VAULT_KEY = 'hasVault';

export async function hasVault() {
  const flag = await kvGet(HAS_VAULT_KEY);
  if (flag) return true;
  const env = await kvGet(ENVELOPE_KEY);
  return Boolean(env);
}

export async function loadEnvelope() {
  return kvGet(ENVELOPE_KEY);
}

export async function saveEnvelope(envelope) {
  await kvSet(ENVELOPE_KEY, envelope);
  await kvSet(HAS_VAULT_KEY, true);
}

export async function clearVaultStorage() {
  await kvDelete(ENVELOPE_KEY);
  await kvDelete(HAS_VAULT_KEY);
}
