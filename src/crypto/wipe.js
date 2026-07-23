/** Best-effort memory cleanup helpers (JS cannot guarantee wipe). */

export function wipeBytes(view) {
  if (!view) return;
  if (view instanceof Uint8Array) {
    view.fill(0);
    return;
  }
  if (ArrayBuffer.isView(view)) {
    new Uint8Array(view.buffer, view.byteOffset, view.byteLength).fill(0);
  }
}

export function wipeObjectStrings(obj) {
  if (!obj || typeof obj !== 'object') return;
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (typeof val === 'string') obj[key] = '';
    else if (Array.isArray(val)) val.length = 0;
    else if (val && typeof val === 'object') wipeObjectStrings(val);
  }
}
