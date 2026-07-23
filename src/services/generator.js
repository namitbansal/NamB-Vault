import { randomBytes } from '../crypto/random.js';

const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?/';

const WORDS = [
  'alpha', 'amber', 'anchor', 'apex', 'arcade', 'arctic', 'atlas', 'aurora',
  'beacon', 'cedar', 'cipher', 'comet', 'copper', 'coral', 'cosmos', 'crystal',
  'delta', 'ember', 'falcon', 'forest', 'glacier', 'harbor', 'horizon', 'ivory',
  'jade', 'karma', 'lagoon', 'lunar', 'maple', 'meadow', 'nebula', 'nova',
  'ocean', 'orchid', 'pebble', 'phoenix', 'pixel', 'quartz', 'river', 'sable',
  'shadow', 'silver', 'solar', 'summit', 'thunder', 'tidal', 'velvet', 'violet',
  'willow', 'zephyr',
];

function pick(charset, count) {
  const out = [];
  const bytes = randomBytes(count);
  for (let i = 0; i < count; i += 1) {
    out.push(charset[bytes[i] % charset.length]);
  }
  return out;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const bytes = randomBytes(1);
    const j = bytes[0] % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * @param {{ length?: number, lower?: boolean, upper?: boolean, numbers?: boolean, symbols?: boolean, pronounceable?: boolean, passphrase?: boolean, wordCount?: number, separator?: string }} opts
 */
export function generatePassword(opts = {}) {
  if (opts.passphrase) {
    const count = Math.max(3, opts.wordCount || 5);
    const sep = opts.separator ?? '-';
    const bytes = randomBytes(count);
    const words = [];
    for (let i = 0; i < count; i += 1) {
      words.push(WORDS[bytes[i] % WORDS.length]);
    }
    if (opts.numbers) {
      const n = randomBytes(1)[0] % 100;
      words.push(String(n));
    }
    return words.join(sep);
  }

  let charset = '';
  if (opts.lower !== false) charset += LOWER;
  if (opts.upper !== false) charset += UPPER;
  if (opts.numbers !== false) charset += NUMBERS;
  if (opts.symbols) charset += SYMBOLS;
  if (!charset) charset = LOWER;

  const length = Math.min(128, Math.max(4, opts.length || 20));

  if (opts.pronounceable) {
    const vowels = 'aeiou';
    const consonants = 'bcdfghjklmnpqrstvwxyz';
    let out = '';
    for (let i = 0; i < length; i += 1) {
      const set = i % 2 === 0 ? consonants : vowels;
      out += set[randomBytes(1)[0] % set.length];
    }
    if (opts.upper !== false) out = out.replace(/^[a-z]/, (c) => c.toUpperCase());
    if (opts.numbers !== false && length > 4) {
      const idx = randomBytes(1)[0] % length;
      out = `${out.slice(0, idx)}${NUMBERS[randomBytes(1)[0] % 10]}${out.slice(idx + 1)}`;
    }
    return out;
  }

  // Guarantee at least one from each selected class
  const required = [];
  if (opts.lower !== false) required.push(...pick(LOWER, 1));
  if (opts.upper !== false) required.push(...pick(UPPER, 1));
  if (opts.numbers !== false) required.push(...pick(NUMBERS, 1));
  if (opts.symbols) required.push(...pick(SYMBOLS, 1));

  const rest = pick(charset, Math.max(0, length - required.length));
  return shuffle([...required, ...rest]).join('').slice(0, length);
}
