import { loadSettings } from '../storage/settingsStore.js';
import { getSession, isUnlocked } from './session.js';
import { lockVault } from './vaultService.js';

let timer = null;
let onLock = null;

export function initAutoLock(callback) {
  onLock = callback;
  const bump = () => {
    if (!isUnlocked()) return;
    getSession().lastActivity = Date.now();
  };
  ['pointerdown', 'keydown', 'mousemove', 'touchstart', 'scroll'].forEach((evt) => {
    window.addEventListener(evt, bump, { passive: true });
  });
  if (timer) clearInterval(timer);
  timer = setInterval(async () => {
    if (!isUnlocked()) return;
    const settings = await loadSettings();
    const minutes = settings.autoLockMinutes ?? 5;
    if (minutes <= 0) return;
    const idle = Date.now() - getSession().lastActivity;
    if (idle >= minutes * 60 * 1000) {
      lockVault();
      onLock?.();
    }
  }, 5000);
}
