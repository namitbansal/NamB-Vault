/** Field schema helpers for item types. */

export function field(name, label, type = 'text', options = {}) {
  return {
    name,
    label,
    type, // text | password | textarea | email | url | number | date | select | multiline-secret
    required: Boolean(options.required),
    placeholder: options.placeholder || '',
    options: options.options || null,
    monospaced: Boolean(options.monospaced),
    copyable: options.copyable !== false,
  };
}
