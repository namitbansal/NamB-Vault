const DB_NAME = 'namb-vault';
const DB_VERSION = 1;

/** @type {Promise<IDBDatabase> | null} */
let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('kv')) {
        db.createObjectStore('kv', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('attachments')) {
        db.createObjectStore('attachments', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('syncQueue')) {
        db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
  });
}

export async function kvGet(key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', 'readonly');
    const req = tx.objectStore('kv').get(key);
    req.onsuccess = () => resolve(req.result?.value);
    req.onerror = () => reject(req.error);
  });
}

export async function kvSet(key, value) {
  const db = await openDb();
  const tx = db.transaction('kv', 'readwrite');
  tx.objectStore('kv').put({ key, value });
  await txDone(tx);
}

export async function kvDelete(key) {
  const db = await openDb();
  const tx = db.transaction('kv', 'readwrite');
  tx.objectStore('kv').delete(key);
  await txDone(tx);
}

export async function attachmentPut(record) {
  const db = await openDb();
  const tx = db.transaction('attachments', 'readwrite');
  tx.objectStore('attachments').put(record);
  await txDone(tx);
}

export async function attachmentGet(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('attachments', 'readonly');
    const req = tx.objectStore('attachments').get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function attachmentDelete(id) {
  const db = await openDb();
  const tx = db.transaction('attachments', 'readwrite');
  tx.objectStore('attachments').delete(id);
  await txDone(tx);
}

export async function queuePush(entry) {
  const db = await openDb();
  const tx = db.transaction('syncQueue', 'readwrite');
  tx.objectStore('syncQueue').add({ ...entry, createdAt: Date.now() });
  await txDone(tx);
}

export async function queueList() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('syncQueue', 'readonly');
    const req = tx.objectStore('syncQueue').getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function queueClear() {
  const db = await openDb();
  const tx = db.transaction('syncQueue', 'readwrite');
  tx.objectStore('syncQueue').clear();
  await txDone(tx);
}
