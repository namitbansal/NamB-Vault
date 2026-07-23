import { field } from './schemas.js';

/**
 * Extensible item-type registry.
 * Add a new type here (+ icon mapping in UI) without touching vault core.
 */

const types = [
  {
    id: 'password',
    label: 'Password',
    icon: 'key-round',
    fields: [
      field('username', 'Username', 'text', { required: true }),
      field('password', 'Password', 'password', { required: true }),
      field('url', 'Website', 'url'),
      field('totp', 'One-time password (TOTP secret)', 'password', { monospaced: true }),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'secureNote',
    label: 'Secure Note',
    icon: 'file-text',
    fields: [field('body', 'Note', 'textarea', { required: true })],
  },
  {
    id: 'creditCard',
    label: 'Credit / Debit Card',
    icon: 'credit-card',
    fields: [
      field('cardholder', 'Cardholder', 'text', { required: true }),
      field('number', 'Card number', 'password', { required: true, monospaced: true }),
      field('brand', 'Brand', 'text'),
      field('expiry', 'Expiry (MM/YY)', 'text'),
      field('cvv', 'CVV', 'password'),
      field('pin', 'PIN', 'password'),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'bankAccount',
    label: 'Bank Account',
    icon: 'landmark',
    fields: [
      field('bankName', 'Bank', 'text', { required: true }),
      field('accountHolder', 'Account holder', 'text'),
      field('accountNumber', 'Account number', 'password', { monospaced: true }),
      field('routingNumber', 'Routing / sort code', 'text', { monospaced: true }),
      field('iban', 'IBAN', 'text', { monospaced: true }),
      field('swift', 'SWIFT / BIC', 'text', { monospaced: true }),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'identity',
    label: 'Identity',
    icon: 'id-card',
    fields: [
      field('fullName', 'Full name', 'text', { required: true }),
      field('email', 'Email', 'email'),
      field('phone', 'Phone', 'text'),
      field('address', 'Address', 'textarea'),
      field('company', 'Company', 'text'),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'passport',
    label: 'Passport',
    icon: 'book-user',
    fields: [
      field('fullName', 'Full name', 'text', { required: true }),
      field('number', 'Passport number', 'password', { monospaced: true }),
      field('nationality', 'Nationality', 'text'),
      field('issued', 'Issued', 'date'),
      field('expires', 'Expires', 'date'),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'drivingLicense',
    label: 'Driving License',
    icon: 'car',
    fields: [
      field('fullName', 'Full name', 'text', { required: true }),
      field('number', 'License number', 'password', { monospaced: true }),
      field('class', 'Class', 'text'),
      field('issued', 'Issued', 'date'),
      field('expires', 'Expires', 'date'),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'softwareLicense',
    label: 'Software License',
    icon: 'badge-check',
    fields: [
      field('product', 'Product', 'text', { required: true }),
      field('licenseKey', 'License key', 'multiline-secret', { required: true, monospaced: true }),
      field('licensedTo', 'Licensed to', 'text'),
      field('url', 'Publisher / URL', 'url'),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'sshKey',
    label: 'SSH Key',
    icon: 'terminal',
    fields: [
      field('label', 'Label', 'text'),
      field('publicKey', 'Public key', 'textarea', { monospaced: true }),
      field('privateKey', 'Private key', 'multiline-secret', { monospaced: true }),
      field('passphrase', 'Passphrase', 'password'),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'apiKey',
    label: 'API Key',
    icon: 'braces',
    fields: [
      field('service', 'Service', 'text', { required: true }),
      field('key', 'API key', 'password', { required: true, monospaced: true }),
      field('secret', 'API secret', 'password', { monospaced: true }),
      field('url', 'Docs / console', 'url'),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'recoveryCodes',
    label: 'Recovery Codes',
    icon: 'shield',
    fields: [
      field('service', 'Service', 'text', { required: true }),
      field('codes', 'Codes', 'multiline-secret', { required: true, monospaced: true }),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'wifi',
    label: 'Wi‑Fi',
    icon: 'wifi',
    fields: [
      field('ssid', 'Network name (SSID)', 'text', { required: true }),
      field('password', 'Password', 'password', { required: true }),
      field('security', 'Security', 'select', {
        options: [
          { value: 'wpa2', label: 'WPA2' },
          { value: 'wpa3', label: 'WPA3' },
          { value: 'wep', label: 'WEP' },
          { value: 'none', label: 'None' },
        ],
      }),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'server',
    label: 'Server',
    icon: 'server',
    fields: [
      field('host', 'Host', 'text', { required: true }),
      field('port', 'Port', 'number'),
      field('username', 'Username', 'text'),
      field('password', 'Password', 'password'),
      field('protocol', 'Protocol', 'text', { placeholder: 'ssh / rdp / ftp' }),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'document',
    label: 'Document',
    icon: 'file',
    fields: [
      field('summary', 'Summary', 'textarea'),
      field('reference', 'Reference', 'text'),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'attachment',
    label: 'Attachment',
    icon: 'paperclip',
    fields: [
      field('fileName', 'File name', 'text'),
      field('notes', 'Notes', 'textarea'),
    ],
  },
  {
    id: 'custom',
    label: 'Custom Item',
    icon: 'sparkles',
    fields: [
      field('value', 'Primary value', 'textarea'),
      field('notes', 'Notes', 'textarea'),
    ],
  },
];

const byId = Object.fromEntries(types.map((t) => [t.id, t]));

export function listItemTypes() {
  return types.slice();
}

export function getItemType(id) {
  return byId[id] || byId.custom;
}

export function emptyFieldsForType(typeId) {
  const def = getItemType(typeId);
  const fields = {};
  for (const f of def.fields) fields[f.name] = '';
  return fields;
}
