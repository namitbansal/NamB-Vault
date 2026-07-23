import { base64ToBytes, bytesToBase64 } from './encoding.js';
import { randomBytes } from './random.js';

export const DEFAULT_PBKDF2_ITERATIONS = 600_000;

/**
 * Derive an AES-GCM CryptoKey from the master password.
 * Password is used as UTF-8; caller should discard the string after unlock.
 */
export async function deriveKeyFromPassword(password, saltBytes, iterations = DEFAULT_PBKDF2_ITERATIONS) {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations,
      hash: 'SHA-256',
    },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export function createKdfParams(iterations = DEFAULT_PBKDF2_ITERATIONS) {
  const salt = randomBytes(16);
  return {
    algo: 'PBKDF2',
    hash: 'SHA-256',
    iterations,
    salt: bytesToBase64(salt),
    saltBytes: salt,
  };
}

export function parseKdfParams(kdf) {
  return {
    ...kdf,
    saltBytes: base64ToBytes(kdf.salt),
  };
}
