import { loadSettings, saveSettings } from '../storage/settingsStore.js';

function systemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveTheme(preference) {
  if (preference === 'light' || preference === 'dark') return preference;
  return systemTheme();
}

export async function applyTheme(preference) {
  const pref = preference || (await loadSettings()).theme || 'system';
  document.documentElement.dataset.theme = resolveTheme(pref);
  document.documentElement.dataset.themePref = pref;
}

export async function setThemePreference(preference) {
  await saveSettings({ theme: preference });
  await applyTheme(preference);
}

export function watchSystemTheme() {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', async () => {
    const settings = await loadSettings();
    if (settings.theme === 'system') await applyTheme('system');
  });
}
