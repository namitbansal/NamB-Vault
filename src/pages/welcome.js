import { COPY } from '../ui/copy.js';
import { icon } from '../ui/icons.js';

export function renderWelcome(root, { onCreate, onUnlock, hasVault }) {
  root.innerHTML = `
    <section class="auth-screen">
      <div class="auth-panel">
        <div class="brand-mark">
          <div class="brand-mark__logo">${icon('shield')}</div>
          <div class="brand-mark__name">${COPY.brand}</div>
        </div>
        <h1>${COPY.headline}</h1>
        <p class="tagline">${COPY.tagline}</p>
        <p class="support">${COPY.support}</p>
        <div style="display:flex;flex-direction:column;gap:10px">
          ${
            hasVault
              ? `<button class="btn btn--primary" type="button" data-action="unlock">Unlock Vault</button>
                 <button class="btn btn--ghost" type="button" data-action="create">Create new vault</button>`
              : `<button class="btn btn--primary" type="button" data-action="create">Create My Vault</button>`
          }
        </div>
        <p class="trust">${COPY.trust}</p>
      </div>
    </section>
  `;

  root.querySelector('[data-action="create"]')?.addEventListener('click', onCreate);
  root.querySelector('[data-action="unlock"]')?.addEventListener('click', onUnlock);
}
