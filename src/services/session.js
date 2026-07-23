import { wipeObjectStrings } from '../crypto/wipe.js';

/**
 * In-memory unlocked session. Never persisted.
 */
const state = {
  unlocked: false,
  key: null,
  vault: null,
  envelope: null,
  lastActivity: 0,
};

export function getSession() {
  return state;
}

export function setSession({ key, vault, envelope }) {
  state.unlocked = true;
  state.key = key;
  state.vault = vault;
  state.envelope = envelope;
  state.lastActivity = Date.now();
}

export function touchSession() {
  if (state.unlocked) state.lastActivity = Date.now();
}

export function clearSession() {
  if (state.vault) wipeObjectStrings(state.vault);
  state.unlocked = false;
  state.key = null;
  state.vault = null;
  state.envelope = null;
  state.lastActivity = 0;
}

export function isUnlocked() {
  return state.unlocked && Boolean(state.key) && Boolean(state.vault);
}
