import { generatePassword } from '../services/generator.js';
import { scorePassword } from '../utils/passwordStrength.js';
import { copyText } from '../services/clipboard.js';
import { toast } from '../ui/toast.js';

export function openGeneratorModal(host, { onUse } = {}) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="gen-title">
      <h2 id="gen-title">Password Generator</h2>
      <p class="hint">Secure random passwords & passphrases — generated locally.</p>
      <div class="field">
        <label>Result</label>
        <div class="input-row">
          <input id="out" type="text" readonly class="secret-value" />
          <button type="button" class="btn btn--ghost" data-act="copy">Copy</button>
        </div>
        <div class="strength" data-score="0" id="strength"><span></span><span></span><span></span><span></span></div>
      </div>
      <div class="field"><label><input type="checkbox" id="passphrase" /> Passphrase mode</label></div>
      <div class="field"><label for="length">Length</label><input id="length" type="range" min="8" max="64" value="20" /><span id="len-val">20</span></div>
      <div class="field"><label><input type="checkbox" id="lower" checked /> Lowercase</label></div>
      <div class="field"><label><input type="checkbox" id="upper" checked /> Uppercase</label></div>
      <div class="field"><label><input type="checkbox" id="numbers" checked /> Numbers</label></div>
      <div class="field"><label><input type="checkbox" id="symbols" /> Symbols</label></div>
      <div class="field"><label><input type="checkbox" id="pronounceable" /> Pronounceable</label></div>
      <div class="modal__actions">
        <button type="button" class="btn btn--ghost" data-act="close">Close</button>
        <button type="button" class="btn btn--ghost" data-act="regen">Regenerate</button>
        <button type="button" class="btn btn--primary" data-act="use">Use</button>
      </div>
    </div>
  `;
  host.appendChild(backdrop);

  const out = backdrop.querySelector('#out');
  const strength = backdrop.querySelector('#strength');
  const len = backdrop.querySelector('#length');
  const lenVal = backdrop.querySelector('#len-val');

  const regen = () => {
    const value = generatePassword({
      length: Number(len.value),
      lower: backdrop.querySelector('#lower').checked,
      upper: backdrop.querySelector('#upper').checked,
      numbers: backdrop.querySelector('#numbers').checked,
      symbols: backdrop.querySelector('#symbols').checked,
      pronounceable: backdrop.querySelector('#pronounceable').checked,
      passphrase: backdrop.querySelector('#passphrase').checked,
      wordCount: 5,
    });
    out.value = value;
    const s = scorePassword(value);
    strength.dataset.score = String(s.score);
  };

  len.addEventListener('input', () => {
    lenVal.textContent = len.value;
    regen();
  });
  ['lower', 'upper', 'numbers', 'symbols', 'pronounceable', 'passphrase'].forEach((id) => {
    backdrop.querySelector(`#${id}`).addEventListener('change', regen);
  });

  regen();

  const close = () => backdrop.remove();
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('[data-act="close"]').addEventListener('click', close);
  backdrop.querySelector('[data-act="regen"]').addEventListener('click', regen);
  backdrop.querySelector('[data-act="copy"]').addEventListener('click', async () => {
    await copyText(out.value);
    toast('Copied — clipboard will clear automatically');
  });
  backdrop.querySelector('[data-act="use"]').addEventListener('click', () => {
    onUse?.(out.value);
    close();
  });
}
