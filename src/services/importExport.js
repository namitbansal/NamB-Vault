import { emptyFieldsForType } from '../items/registry.js';
import { createId, nowIso } from '../utils/id.js';
import { getVault, persistVault, upsertItem } from './vaultService.js';

/**
 * Import a simple CSV: type,title,username,password,url,notes
 * Future adapters (Bitwarden, 1Password, …) can plug in beside this.
 */
export async function importSimpleCsv(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) throw new Error('CSV is empty');
  const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  let count = 0;
  for (let i = 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i]);
    const row = Object.fromEntries(header.map((h, idx) => [h, cols[idx] || '']));
    const type = row.type || 'password';
    const fields = emptyFieldsForType(type);
    if ('username' in fields) fields.username = row.username || row.login || '';
    if ('password' in fields) fields.password = row.password || '';
    if ('url' in fields) fields.url = row.url || row.website || '';
    if ('notes' in fields) fields.notes = row.notes || '';
    if ('body' in fields) fields.body = row.notes || row.body || '';
    await upsertItem({
      type,
      title: row.title || row.name || 'Imported item',
      description: row.description || '',
      tags: row.tags ? row.tags.split(';').map((t) => t.trim()).filter(Boolean) : ['imported'],
      fields,
    });
    count += 1;
  }
  return count;
}

/**
 * Export unlocked vault items as JSON (sensitive — user must keep file safe).
 * Prefer encrypted envelope export for backups.
 */
export async function exportPlainJson() {
  const vault = await getVault();
  if (!vault) throw new Error('LOCKED');
  return {
    app: 'NamB Vault',
    exportedAt: nowIso(),
    warning: 'This file contains plaintext secrets. Prefer encrypted export.',
    items: vault.items,
    collections: vault.collections,
  };
}

export async function importNamBJson(data) {
  const vault = await getVault();
  if (!vault) throw new Error('LOCKED');
  const items = data.items || [];
  for (const raw of items) {
    await upsertItem({
      id: createId('item'),
      type: raw.type || 'custom',
      title: raw.title || 'Imported',
      description: raw.description || '',
      tags: raw.tags || ['imported'],
      collectionIds: [],
      favorite: Boolean(raw.favorite),
      fields: raw.fields || emptyFieldsForType(raw.type || 'custom'),
      customFields: raw.customFields || [],
    });
  }
  await persistVault();
  return items.length;
}

function splitCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
}
