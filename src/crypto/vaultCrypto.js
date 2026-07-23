import { encryptString, decryptString } from './aes.js';
import { createKdfParams, deriveKeyFromPassword, parseKdfParams } from './kdf.js';

/**
 * Create a new encrypted vault envelope from plaintext vault object.
 */
export async function sealVault(password, vaultObject) {
  const kdf = createKdfParams();
  const key = await deriveKeyFromPassword(password, kdf.saltBytes, kdf.iterations);
  const payload = JSON.stringify(vaultObject);
  const { iv, ciphertext } = await encryptString(key, payload);
  return {
    envelope: {
      version: 1,
      kdf: {
        algo: kdf.algo,
        hash: kdf.hash,
        iterations: kdf.iterations,
        salt: kdf.salt,
      },
      cipher: { algo: 'AES-GCM', iv, ciphertext },
    },
    key,
  };
}

/**
 * Unlock envelope → { vault, key }. Throws on wrong password / corrupt data.
 */
export async function openVault(password, envelope) {
  const kdf = parseKdfParams(envelope.kdf);
  const key = await deriveKeyFromPassword(password, kdf.saltBytes, kdf.iterations);
  try {
    const json = await decryptString(key, envelope.cipher.iv, envelope.cipher.ciphertext);
    return { vault: JSON.parse(json), key };
  } catch {
    const err = new Error('UNLOCK_FAILED');
    err.code = 'UNLOCK_FAILED';
    throw err;
  }
}

/** Re-encrypt vault with existing CryptoKey (same KDF params). */
export async function resealVault(key, envelope, vaultObject) {
  const payload = JSON.stringify(vaultObject);
  const { iv, ciphertext } = await encryptString(key, payload);
  return {
    ...envelope,
    version: envelope.version || 1,
    cipher: { algo: 'AES-GCM', iv, ciphertext },
  };
}

/** Change master password: decrypt with old, seal with new. */
export async function changeMasterPassword(oldPassword, newPassword, envelope) {
  const { vault } = await openVault(oldPassword, envelope);
  const { envelope: next, key } = await sealVault(newPassword, vault);
  return { envelope: next, vault, key };
}
