import { scorePassword } from '../utils/passwordStrength.js';
import { COPY } from '../ui/copy.js';
import { icon } from '../ui/icons.js';

export function renderCreateVault(root, { onSubmit, onBack }) {
  root.innerHTML = `
    <section class="auth-screen">
      <form class="auth-panel" id="create-form" autocomplete="off">
        <div class="brand-mark">
          <div class="brand-mark__logo">${icon('lock')}</div>
          <div class="brand-mark__name">${COPY.brand}</div>
        </div>
        <h1>Create your vault</h1>
        <p class="support">Choose a strong Master Password. It never leaves this device.</p>
        <div class="field">
          <label for="mp">Master Password</label>
          <input id="mp" name="password" type="password" required minlength="8" autocomplete="new-password" />
          <div class="strength" data-score="0" id="strength"><span></span><span></span><span></span><span></span></div>
          <small id="strength-label" style="color:var(--text-muted)">Enter a password</small>
        </div>
        <div class="field">
          <label for="mp2">Confirm Master Password</label>
          <input id="mp2" name="confirm" type="password" required minlength="8" autocomplete="new-password" />
        </div>
        <div class="field">
          <label for="mode">Storage mode</label>
          <select id="mode" name="storageMode">
            <option value="hybrid" selected>Hybrid (Recommended)</option>
            <option value="device">Device Only</option>
            <option value="drive">Google Drive Only</option>
          </select>
        </div>
        <p class="auth-error" id="err" hidden></p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn--primary" type="submit">Create My Vault</button>
          <button class="btn btn--ghost" type="button" data-back>Back</button>
        </div>
        <p class="trust">${COPY.trust}</p>
      </form>
    </section>
  `;

  const form = root.querySelector('#create-form');
  const mp = root.querySelector('#mp');
  const strength = root.querySelector('#strength');
  const strengthLabel = root.querySelector('#strength-label');
  const err = root.querySelector('#err');

  mp.addEventListener('input', () => {
    const { score, label } = scorePassword(mp.value);
    strength.dataset.score = String(score);
    strengthLabel.textContent = label;
  });

  root.querySelector('[data-back]').addEventListener('click', onBack);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true;
    const fd = new FormData(form);
    const password = String(fd.get('password') || '');
    const confirm = String(fd.get('confirm') || '');
    const storageMode = String(fd.get('storageMode') || 'hybrid');
    if (password !== confirm) {
      err.hidden = false;
      err.textContent = 'Passwords do not match.';
      return;
    }
    if (password.length < 8) {
      err.hidden = false;
      err.textContent = 'Use at least 8 characters for your Master Password.';
      return;
    }
    try {
      await onSubmit({ password, storageMode });
    } catch (ex) {
      err.hidden = false;
      err.textContent = ex.message || 'Could not create vault.';
    }
  });
}
