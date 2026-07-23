import { loadSettings } from '../storage/settingsStore.js';

let clearTimer = null;

export async function copyText(text, { autoClear = true } = {}) {
  await navigator.clipboard.writeText(text);
  if (!autoClear) return;
  const settings = await loadSettings();
  const seconds = settings.clipboardClearSeconds ?? 30;
  if (clearTimer) clearTimeout(clearTimer);
  if (seconds > 0) {
    clearTimer = setTimeout(async () => {
      try {
        const current = await navigator.clipboard.readText();
        if (current === text) await navigator.clipboard.writeText('');
      } catch {
        // Clipboard read may be blocked; ignore.
      }
    }, seconds * 1000);
  }
}
