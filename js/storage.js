/**
 * AURIC GEMS — Local Vault Storage (IndexedDB + localStorage)
 * Allows Vault Manager (admin.html) changes—including adding photos/videos
 * and toggling Available / SOLD status—to persist seamlessly across pages.
 */

window.AuricStorage = (function () {
  const DB_NAME = 'auric_gems_vault_db';
  const DB_VERSION = 1;
  const STORE_NAME = 'vault_state';
  const ITEMS_KEY = 'catalog_items';
  const CONFIG_KEY = 'site_config';

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGet(key) {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }

  async function idbSet(key, value) {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(value, key);
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return false;
    }
  }

  async function idbDelete(key) {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(key);
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return false;
    }
  }

  async function getItems() {
    const saved = await idbGet(ITEMS_KEY);
    if (Array.isArray(saved) && saved.length > 0) {
      return saved;
    }
    try {
      const ls = localStorage.getItem('auric_items_fallback');
      if (ls) {
        const parsed = JSON.parse(ls);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return JSON.parse(JSON.stringify(window.AURIC_DEFAULT_ITEMS || []));
  }

  async function saveItems(items) {
    const ok = await idbSet(ITEMS_KEY, items);
    try {
      localStorage.setItem('auric_items_fallback', JSON.stringify(items));
    } catch {}
    return ok;
  }

  async function resetItems() {
    await idbDelete(ITEMS_KEY);
    try {
      localStorage.removeItem('auric_items_fallback');
    } catch {}
    return JSON.parse(JSON.stringify(window.AURIC_DEFAULT_ITEMS || []));
  }

  async function getConfig() {
    const saved = await idbGet(CONFIG_KEY);
    return Object.assign({}, window.AURIC_CONFIG || {}, saved || {});
  }

  async function saveConfig(cfg) {
    return await idbSet(CONFIG_KEY, cfg);
  }

  function exportDataJS(items, config) {
    const cfgJson = JSON.stringify(config, null, 2);
    // Strip ultra-large data URLs notice or preserve clean paths
    const itemsJson = JSON.stringify(items, null, 2);
    return `/**
 * AURIC GEMS — Master Storefront Configuration & Catalog Data
 * Generated via Auric Vault Manager
 */

window.AURIC_CONFIG = ${cfgJson};

window.AURIC_DEFAULT_ITEMS = ${itemsJson};
`;
  }

  return {
    getItems,
    saveItems,
    resetItems,
    getConfig,
    saveConfig,
    exportDataJS,
  };
})();
