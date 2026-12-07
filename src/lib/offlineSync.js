/**
 * Google Docs-style Offline Persistence & Auto-Sync Engine (IndexedDB + localStorage fallback).
 * - Persists app datasets locally so the ERP works seamlessly offline.
 * - Queues Supabase & R2 mutations when offline or on network failure.
 * - Automatically flushes the queue when `online` event fires.
 */

import { isSupabaseConfigured, supabaseInsert, supabaseUpsert, supabaseUpdate, supabaseDelete } from './supabase.js';

const DB_NAME = 'edusphere_offline_db';
const DB_VERSION = 1;
const CACHE_STORE = 'cache';
const QUEUE_STORE = 'sync_queue';

function openOfflineDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(CACHE_STORE)) {
        db.createObjectStore(CACHE_STORE);
      }
      if (!db.objectStoreNames.contains(QUEUE_STORE)) {
        db.createObjectStore(QUEUE_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveOfflineCache(key, value) {
  try {
    const db = await openOfflineDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(CACHE_STORE, 'readwrite');
      tx.objectStore(CACHE_STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      localStorage.setItem(`edusphere_cache_${key}`, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }
}

export async function loadOfflineCache(key) {
  try {
    const db = await openOfflineDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(CACHE_STORE, 'readonly');
      const req = tx.objectStore(CACHE_STORE).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(`edusphere_cache_${key}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}

export async function getSyncQueue() {
  try {
    const db = await openOfflineDb();
    const items = await new Promise((resolve, reject) => {
      const tx = db.transaction(QUEUE_STORE, 'readonly');
      const req = tx.objectStore(QUEUE_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    return items.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  } catch {
    try {
      const raw = localStorage.getItem('edusphere_sync_queue');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}

export async function enqueueSyncTask(task) {
  const item = {
    id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
    ...task,
  };
  try {
    const db = await openOfflineDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(QUEUE_STORE, 'readwrite');
      tx.objectStore(QUEUE_STORE).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      const current = await getSyncQueue();
      localStorage.setItem('edusphere_sync_queue', JSON.stringify([...current, item]));
    } catch {
      // Ignore storage errors
    }
  }
  return item;
}

async function removeSyncTask(id) {
  try {
    const db = await openOfflineDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(QUEUE_STORE, 'readwrite');
      tx.objectStore(QUEUE_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      const current = await getSyncQueue();
      localStorage.setItem(
        'edusphere_sync_queue',
        JSON.stringify(current.filter((item) => item.id !== id))
      );
    } catch {
      // Ignore
    }
  }
}

/**
 * Flush all queued offline operations to R2 and Supabase when online.
 * Returns { syncedCount, remainingCount, uploadedPhotos }.
 */
export async function flushSyncQueue({ uploadDataUrlToR2, onPhotoSynced, resolveTaskPayload } = {}) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const queue = await getSyncQueue();
    return { syncedCount: 0, remainingCount: queue.length, uploadedPhotos: [] };
  }

  const queue = await getSyncQueue();
  let syncedCount = 0;
  const uploadedPhotos = [];

  for (const task of queue) {
    try {
      if (task.type === 'r2_upload' && uploadDataUrlToR2) {
        const result = await uploadDataUrlToR2(task.dataUrl, task.folder || 'students');
        if (result?.url) {
          uploadedPhotos.push({ localId: task.localRefId, field: task.field, url: result.url });
          if (onPhotoSynced) {
            onPhotoSynced({ localRefId: task.localRefId, field: task.field, url: result.url });
          }
          await removeSyncTask(task.id);
          syncedCount++;
        }
      } else if (task.type === 'supabase_insert' && isSupabaseConfigured()) {
        const payload = resolveTaskPayload ? await resolveTaskPayload(task) : task.payload;
        await supabaseInsert(task.table, payload);
        await removeSyncTask(task.id);
        syncedCount++;
      } else if (task.type === 'supabase_upsert' && isSupabaseConfigured()) {
        const payload = resolveTaskPayload ? await resolveTaskPayload(task) : task.payload;
        await supabaseUpsert(task.table, payload, task.onConflict);
        await removeSyncTask(task.id);
        syncedCount++;
      } else if (task.type === 'supabase_update' && isSupabaseConfigured()) {
        await supabaseUpdate(task.table, task.matchQuery, task.payload);
        await removeSyncTask(task.id);
        syncedCount++;
      } else if (task.type === 'supabase_delete' && isSupabaseConfigured()) {
        await supabaseDelete(task.table, task.matchQuery);
        await removeSyncTask(task.id);
        syncedCount++;
      } else if (!isSupabaseConfigured() && task.type !== 'r2_upload') {
        // Nothing remote configured for this task; clear local-only item
        await removeSyncTask(task.id);
        syncedCount++;
      }
    } catch {
      // Stop on network/auth failure and retry on next online event
      break;
    }
  }

  const remaining = await getSyncQueue();
  return { syncedCount, remainingCount: remaining.length, uploadedPhotos };
}
