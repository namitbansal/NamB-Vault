import { base64ToBytes, bytesToBase64, bytesToUtf8, utf8ToBytes } from './encoding.js';
import { randomBytes } from './random.js';

/**
 * Encrypt UTF-8 JSON/text with AES-256-GCM.
 * @returns {{ iv: string, ciphertext: string }} base64 fields
 */
export async function encryptString(key, plaintext) {
  const iv = randomBytes(12);
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    utf8ToBytes(plaintext),
  );
  return {
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuf)),
  };
}

export async function decryptString(key, ivB64, ciphertextB64) {
  const iv = base64ToBytes(ivB64);
  const data = base64ToBytes(ciphertextB64);
  const plainBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    data,
  );
  return bytesToUtf8(new Uint8Array(plainBuf));
}

export async function encryptBytes(key, bytes) {
  const iv = randomBytes(12);
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    bytes,
  );
  return {
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuf)),
  };
}

export async function decryptBytes(key, ivB64, ciphertextB64) {
  const iv = base64ToBytes(ivB64);
  const data = base64ToBytes(ciphertextB64);
  const plainBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    data,
  );
  return new Uint8Array(plainBuf);
}
