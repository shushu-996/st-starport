const DB_NAME = 'StarNavStudioDB';
const STORE_NAME = 'kv';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase | null> | null = null;
const memFallback = new Map<string, unknown>();

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  if (typeof indexedDB === 'undefined') {
    dbPromise = Promise.resolve(null);
    return dbPromise;
  }
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDb();
  if (!db) {
    if (memFallback.has(key)) return memFallback.get(key) as T;
    try {
      const raw = localStorage.getItem(`stm_idb_${key}`);
      return raw ? (JSON.parse(raw) as T) : undefined;
    } catch {
      return undefined;
    }
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

export async function idbSet<T>(key: string, value: T, check?: (stored: T | undefined) => void): Promise<void> {
  const db = await openDb();
  if (!db) {
    if (check) {
      // 受保护的写入不能把超出本机容量的临时副本当作备份成功。
      const raw = localStorage.getItem(`stm_idb_${key}`);
      check(raw === null ? undefined : JSON.parse(raw));
      localStorage.setItem(`stm_idb_${key}`, JSON.stringify(value));
      memFallback.delete(key);
      return;
    }
    memFallback.set(key, value);
    try {
      localStorage.setItem(`stm_idb_${key}`, JSON.stringify(value));
    } catch { /* ignore */ }
    return;
  }
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      if (check) {
        const read = store.get(key);
        read.onsuccess = () => {
          try {
            check(read.result);
            store.put(value, key);
          } catch (error) {
            tx.abort();
            reject(error);
          }
        };
        tx.onabort = () => reject(tx.error);
      } else store.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => check ? reject(tx.error) : resolve();
    } catch (error) {
      if (check) reject(error);
      else resolve();
    }
  });
}

export async function idbDel(key: string): Promise<void> {
  const db = await openDb();
  if (!db) {
    memFallback.delete(key);
    try { localStorage.removeItem(`stm_idb_${key}`); } catch { /* ignore */ }
    return;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
