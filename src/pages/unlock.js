import { COPY } from '../ui/copy.js';
import { icon } from '../ui/icons.js';

export function renderUnlock(root, { onSubmit, onBack }) {
  root.innerHTML = `
    <section class="auth-screen">
      <form class="auth-panel" id="unlock-form" autocomplete="off">
        <div class="brand-mark">
          <div class="brand-mark__logo">${icon('lock')}</div>
          <div class="brand-mark__name">${COPY.brand}</div>
        </div>
        <h1>${COPY.headline}</h1>
        <p class="tagline">${COPY.locked}</p>
        <p class="support">Enter your Master Password to continue.</p>
        <div class="field">
          <label for="mp">Master Password</label>
          <input id="mp" name="password" type="password" required autocomplete="current-password" autofocus />
        </div>
        <p class="auth-error" id="err" hidden></p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn--primary" type="submit">Unlock</button>
          <button class="btn btn--ghost" type="button" data-back>Back</button>
        </div>
        <p class="trust">${COPY.trust}</p>
      </form>
    </section>
  `;

  const form = root.querySelector('#unlock-form');
  const err = root.querySelector('#err');
  root.querySelector('[data-back]').addEventListener('click', onBack);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true;
    const password = new FormData(form).get('password');
    try {
      await onSubmit(String(password || ''));
    } catch {
      err.hidden = false;
      err.textContent = COPY.unlockFailed;
    }
  });
}
