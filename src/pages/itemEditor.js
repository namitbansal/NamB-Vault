import { getItemType, listItemTypes } from '../items/registry.js';
import { emptyFieldsForType } from '../items/registry.js';
import { openGeneratorModal } from './generator.js';

/**
 * Modal to create/edit an item.
 * @returns {Promise<object|null>}
 */
export function openItemEditor(host, { item = null, collections = [] } = {}) {
  return new Promise((resolve) => {
    const isEdit = Boolean(item);
    const types = listItemTypes();
    const typeId = item?.type || 'password';
    const typeDef = getItemType(typeId);

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" style="width:min(560px,100%)">
        <h2>${isEdit ? 'Edit item' : 'New item'}</h2>
        <p class="hint">Stored encrypted in your Digital Memory.</p>
        <form id="item-form">
          <div class="field">
            <label for="type">Type</label>
            <select id="type" name="type" ${isEdit ? 'disabled' : ''}>
              ${types.map((t) => `<option value="${t.id}" ${t.id === typeId ? 'selected' : ''}>${t.label}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="title">Title</label>
            <input id="title" name="title" required value="${escapeAttr(item?.title || '')}" />
          </div>
          <div class="field">
            <label for="description">Description</label>
            <input id="description" name="description" value="${escapeAttr(item?.description || '')}" />
          </div>
          <div class="field">
            <label for="tags">Tags (comma-separated)</label>
            <input id="tags" name="tags" value="${escapeAttr((item?.tags || []).join(', '))}" />
          </div>
          <div class="field">
            <label for="collections">Collections</label>
            <select id="collections" name="collections" multiple size="${Math.min(5, Math.max(3, collections.length))}">
              ${collections
                .map(
                  (c) =>
                    `<option value="${c.id}" ${(item?.collectionIds || []).includes(c.id) ? 'selected' : ''}>${escapeHtml(c.name)}</option>`,
                )
                .join('')}
            </select>
          </div>
          <div class="field"><label><input type="checkbox" id="favorite" ${item?.favorite ? 'checked' : ''}/> Favorite</label></div>
          <div id="fields"></div>
          <div class="modal__actions">
            <button type="button" class="btn btn--ghost" data-act="cancel">Cancel</button>
            <button type="submit" class="btn btn--primary">${isEdit ? 'Save' : 'Create'}</button>
          </div>
        </form>
      </div>
    `;
    host.appendChild(backdrop);

    const fieldsRoot = backdrop.querySelector('#fields');
    const typeSelect = backdrop.querySelector('#type');

    function renderFields(tid, values) {
      const def = getItemType(tid);
      fieldsRoot.innerHTML = def.fields
        .map((f) => {
          const val = values?.[f.name] ?? '';
          const mono = f.monospaced ? 'field--mono' : '';
          if (f.type === 'textarea' || f.type === 'multiline-secret') {
            return `<div class="field ${mono}"><label for="f-${f.name}">${f.label}</label>
              <textarea id="f-${f.name}" name="f-${f.name}" ${f.required ? 'required' : ''}>${escapeHtml(val)}</textarea></div>`;
          }
          if (f.type === 'select' && f.options) {
            return `<div class="field"><label for="f-${f.name}">${f.label}</label>
              <select id="f-${f.name}" name="f-${f.name}">
                ${f.options
                  .map((o) => `<option value="${o.value}" ${o.value === val ? 'selected' : ''}>${o.label}</option>`)
                  .join('')}
              </select></div>`;
          }
          const inputType = f.type === 'password' ? 'password' : f.type === 'number' ? 'number' : f.type === 'email' ? 'email' : f.type === 'url' ? 'url' : f.type === 'date' ? 'date' : 'text';
          const genBtn =
            f.type === 'password' && f.name === 'password'
              ? `<button type="button" class="btn btn--ghost" data-gen="${f.name}">Generate</button>`
              : '';
          return `<div class="field ${mono}"><label for="f-${f.name}">${f.label}</label>
            <div class="input-row">
              <input id="f-${f.name}" name="f-${f.name}" type="${inputType}" value="${escapeAttr(val)}" ${f.required ? 'required' : ''} placeholder="${escapeAttr(f.placeholder || '')}" />
              ${genBtn}
            </div></div>`;
        })
        .join('');

      fieldsRoot.querySelectorAll('[data-gen]').forEach((btn) => {
        btn.addEventListener('click', () => {
          openGeneratorModal(host, {
            onUse: (pwd) => {
              const input = fieldsRoot.querySelector(`#f-${btn.dataset.gen}`);
              if (input) input.value = pwd;
            },
          });
        });
      });
    }

    renderFields(typeId, item?.fields || emptyFieldsForType(typeId));

    typeSelect.addEventListener('change', () => {
      renderFields(typeSelect.value, emptyFieldsForType(typeSelect.value));
    });

    const finish = (value) => {
      backdrop.remove();
      resolve(value);
    };

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) finish(null);
    });
    backdrop.querySelector('[data-act="cancel"]').addEventListener('click', () => finish(null));

    backdrop.querySelector('#item-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const tid = typeSelect.value;
      const def = getItemType(tid);
      const fields = {};
      for (const f of def.fields) {
        const el = backdrop.querySelector(`#f-${f.name}`);
        fields[f.name] = el ? el.value : '';
      }
      const colSelect = backdrop.querySelector('#collections');
      const collectionIds = [...colSelect.selectedOptions].map((o) => o.value);
      const tags = backdrop
        .querySelector('#tags')
        .value.split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      finish({
        id: item?.id,
        type: tid,
        title: backdrop.querySelector('#title').value.trim(),
        description: backdrop.querySelector('#description').value.trim(),
        tags,
        collectionIds,
        favorite: backdrop.querySelector('#favorite').checked,
        fields,
        customFields: item?.customFields || [],
        attachmentIds: item?.attachmentIds || [],
      });
    });
  });
}

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function escapeAttr(s) {
  return escapeHtml(s).replaceAll("'", '&#39;');
}
