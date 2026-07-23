/**
 * Google Identity Services token client for Drive (drive.file scope).
 * Client ID is user-configured in Settings — never hardcode secrets.
 */

let tokenClient = null;
let accessToken = null;
let tokenExpiry = 0;

const SCOPE = 'https://www.googleapis.com/auth/drive.file';

function loadGisScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve();
      return;
    }
    const existing = document.querySelector('script[data-gis]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.gis = '1';
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export function getAccessToken() {
  if (accessToken && Date.now() < tokenExpiry - 60_000) return accessToken;
  return null;
}

export function clearGoogleAuth() {
  accessToken = null;
  tokenExpiry = 0;
  tokenClient = null;
}

export async function connectGoogle(clientId) {
  if (!clientId) {
    const err = new Error('Missing Google OAuth Client ID');
    err.code = 'NO_CLIENT_ID';
    throw err;
  }
  await loadGisScript();
  return new Promise((resolve, reject) => {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPE,
      callback: (resp) => {
        if (resp.error) {
          reject(Object.assign(new Error(resp.error), { code: 'AUTH_ERROR' }));
          return;
        }
        accessToken = resp.access_token;
        const expiresIn = Number(resp.expires_in || 3600);
        tokenExpiry = Date.now() + expiresIn * 1000;
        resolve(accessToken);
      },
    });
    tokenClient.requestAccessToken({ prompt: '' });
  });
}

export async function ensureGoogleToken(clientId) {
  const existing = getAccessToken();
  if (existing) return existing;
  return connectGoogle(clientId);
}
