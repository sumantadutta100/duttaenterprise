/**
 * js/supabase-sync.js
 * Offline-first IndexedDB persistence + navigator.storage.persist() + Supabase REST Cloud Sync
 * For M/S DUTTA ENTERPRISE GST Billing & Stock Control Panel
 */

(function (global) {
  const DB_NAME = 'DuttaEnterpriseDB';
  const DB_VERSION = 1;
  const STORES = [
    'shop_settings',
    'products',
    'customers',
    'invoices',
    'warranties',
    'purchases',
    'sync_queue'
  ];

  const CONFIG_KEY = 'dutta_supabase_config';
  const DEFAULT_SUPABASE = {
    url: 'https://ruxxavjsnlcpxvdhiiok.supabase.co',
    anonKey: 'sb_publishable_FImQMKcPjynfUBzK1IxhDA_s_pWcf5-'
  };

  let dbInstance = null;

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        STORES.forEach((storeName) => {
          if (!db.objectStoreNames.contains(storeName)) {
            db.createObjectStore(storeName, { keyPath: 'id' });
          }
        });
      };
      req.onsuccess = (e) => {
        dbInstance = e.target.result;
        resolve(dbInstance);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGetAll(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbPut(storeName, item) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.put(item);
      req.onsuccess = () => resolve(item);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbPutMany(storeName, items) {
    if (!items || !items.length) return;
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      items.forEach((item) => store.put(item));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function idbDelete(storeName, id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async function idbClear(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  function getSupabaseConfig() {
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (!raw) return { ...DEFAULT_SUPABASE };
      const parsed = JSON.parse(raw);
      return {
        url: (parsed.url || DEFAULT_SUPABASE.url).trim().replace(/\/+$/, ''),
        anonKey: (parsed.anonKey || DEFAULT_SUPABASE.anonKey).trim()
      };
    } catch {
      return { ...DEFAULT_SUPABASE };
    }
  }

  function saveSupabaseConfig(url, anonKey) {
    const clean = {
      url: (url || '').trim().replace(/\/+$/, ''),
      anonKey: (anonKey || '').trim()
    };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(clean));
    return clean;
  }

  function isSupabaseConfigured() {
    const cfg = getSupabaseConfig();
    return Boolean(cfg.url && cfg.anonKey);
  }

  async function supabaseRequest(table, method = 'GET', body = null, query = '') {
    const cfg = getSupabaseConfig();
    if (!cfg.url || !cfg.anonKey) {
      throw new Error('Supabase not configured');
    }
    const endpoint = `${cfg.url}/rest/v1/${table}${query}`;
    const headers = {
      apikey: cfg.anonKey,
      'Content-Type': 'application/json'
    };
    if (cfg.anonKey.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${cfg.anonKey}`;
    }
    if (method === 'POST') {
      headers['Prefer'] = 'resolution=merge-duplicates,return=representation';
    } else if (method === 'PATCH') {
      headers['Prefer'] = 'return=representation';
    }

    const res = await fetch(endpoint, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Supabase ${method} ${table} failed (${res.status}): ${errText}`);
    }
    if (res.status === 204) return [];
    return res.json();
  }

  async function enqueueMutation(table, action, record) {
    const item = {
      id: `${table}:${record.id}:${Date.now()}`,
      table,
      action,
      record,
      created_at: new Date().toISOString()
    };
    await idbPut('sync_queue', item);
  }

  function sanitizeForSupabase(table, record) {
    if (table === 'customers' && record) {
      return {
        ...record,
        email: record.email && String(record.email).trim() ? String(record.email).trim().toLowerCase() : null
      };
    }
    return record;
  }

  async function saveRecord(table, record) {
    const stamped = {
      ...record,
      updated_at: new Date().toISOString()
    };
    await idbPut(table, stamped);

    if (navigator.onLine && isSupabaseConfigured()) {
      try {
        await supabaseRequest(table, 'POST', sanitizeForSupabase(table, stamped));
        return { synced: true, record: stamped };
      } catch (err) {
        console.warn('Cloud sync failed, queued offline:', err.message);
        await enqueueMutation(table, 'upsert', stamped);
        return { synced: false, queued: true, record: stamped };
      }
    } else if (isSupabaseConfigured()) {
      await enqueueMutation(table, 'upsert', stamped);
      return { synced: false, queued: true, record: stamped };
    }
    return { synced: false, offlineOnly: true, record: stamped };
  }

  async function deleteRecord(table, id) {
    await idbDelete(table, id);
    if (navigator.onLine && isSupabaseConfigured()) {
      try {
        await supabaseRequest(table, 'DELETE', null, `?id=eq.${encodeURIComponent(id)}`);
        return { synced: true };
      } catch (err) {
        console.warn('Cloud delete failed, queued offline:', err.message);
        await enqueueMutation(table, 'delete', { id });
        return { synced: false, queued: true };
      }
    } else if (isSupabaseConfigured()) {
      await enqueueMutation(table, 'delete', { id });
      return { synced: false, queued: true };
    }
    return { synced: false, offlineOnly: true };
  }

  async function flushSyncQueue() {
    if (!navigator.onLine || !isSupabaseConfigured()) {
      return { flushed: 0, remaining: (await idbGetAll('sync_queue')).length };
    }
    const queue = await idbGetAll('sync_queue');
    queue.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    let flushed = 0;

    for (const item of queue) {
      try {
        if (item.action === 'delete') {
          await supabaseRequest(item.table, 'DELETE', null, `?id=eq.${encodeURIComponent(item.record.id)}`);
        } else {
          await supabaseRequest(item.table, 'POST', sanitizeForSupabase(item.table, item.record));
        }
        await idbDelete('sync_queue', item.id);
        flushed++;
      } catch (err) {
        console.warn('Queue flush paused on error:', err.message);
        break;
      }
    }
    const remaining = (await idbGetAll('sync_queue')).length;
    return { flushed, remaining };
  }

  async function pullFromSupabase() {
    if (!navigator.onLine || !isSupabaseConfigured()) {
      return { ok: false, reason: 'Offline or unconfigured' };
    }
    await flushSyncQueue();
    const tables = ['shop_settings', 'products', 'customers', 'invoices', 'warranties', 'purchases'];
    for (const table of tables) {
      const remoteRows = await supabaseRequest(table, 'GET', null, '?select=*');
      if (Array.isArray(remoteRows) && remoteRows.length > 0) {
        const localRows = await idbGetAll(table);
        const mergedMap = new Map(localRows.map((r) => [r.id, r]));
        remoteRows.forEach((remote) => {
          const local = mergedMap.get(remote.id);
          if (!local || new Date(remote.updated_at || 0) >= new Date(local.updated_at || 0)) {
            mergedMap.set(remote.id, remote);
          }
        });
        await idbPutMany(table, Array.from(mergedMap.values()));
      }
    }
    return { ok: true };
  }

  async function pushAllToSupabase() {
    if (!navigator.onLine || !isSupabaseConfigured()) {
      return { ok: false, reason: 'Offline or unconfigured' };
    }
    const tables = ['shop_settings', 'products', 'customers', 'invoices', 'warranties', 'purchases'];
    for (const table of tables) {
      const rows = await idbGetAll(table);
      if (rows.length > 0) {
        await supabaseRequest(table, 'POST', rows.map((r) => sanitizeForSupabase(table, r)));
      }
    }
    await idbClear('sync_queue');
    return { ok: true };
  }

  async function requestPersistentStorage() {
    if (!navigator.storage || !navigator.storage.persist) {
      return { supported: false, persisted: false };
    }
    const already = await navigator.storage.persisted();
    if (already) return { supported: true, persisted: true };
    const granted = await navigator.storage.persist();
    return { supported: true, persisted: granted };
  }

  async function getStorageEstimate() {
    if (!navigator.storage || !navigator.storage.estimate) {
      return { supported: false, usage: 0, quota: 0, persisted: false };
    }
    const est = await navigator.storage.estimate();
    const persisted = navigator.storage.persisted ? await navigator.storage.persisted() : false;
    return {
      supported: true,
      usage: est.usage || 0,
      quota: est.quota || 0,
      persisted
    };
  }

  async function exportAllData() {
    const data = {};
    const tables = ['shop_settings', 'products', 'customers', 'invoices', 'warranties', 'purchases'];
    for (const t of tables) {
      data[t] = await idbGetAll(t);
    }
    return {
      app: 'M/S DUTTA ENTERPRISE POS',
      version: 1,
      exported_at: new Date().toISOString(),
      data
    };
  }

  async function importAllData(payload) {
    if (!payload || !payload.data) {
      throw new Error('Invalid backup JSON format');
    }
    const tables = ['shop_settings', 'products', 'customers', 'invoices', 'warranties', 'purchases'];
    for (const t of tables) {
      if (Array.isArray(payload.data[t])) {
        await idbClear(t);
        await idbPutMany(t, payload.data[t]);
      }
    }
    if (navigator.onLine && isSupabaseConfigured()) {
      await pushAllToSupabase().catch((e) => console.warn('Post-import push failed:', e));
    }
  }

  global.DuttaSync = {
    openDB,
    idbGetAll,
    idbPut,
    idbPutMany,
    idbDelete,
    idbClear,
    getSupabaseConfig,
    saveSupabaseConfig,
    isSupabaseConfigured,
    saveRecord,
    deleteRecord,
    flushSyncQueue,
    pullFromSupabase,
    pushAllToSupabase,
    requestPersistentStorage,
    getStorageEstimate,
    exportAllData,
    importAllData
  };
})(window);
