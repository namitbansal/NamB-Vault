import { randomId } from '../crypto/random.js';

export function createId(prefix) {
  return randomId(prefix);
}

export function nowIso() {
  return new Date().toISOString();
}
