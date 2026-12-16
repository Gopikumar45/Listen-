import { format } from 'date-fns';
import { MemoryItem } from '../types';

const DB_NAME = 'liston_memories_db';
const DB_VERSION = 1;
const STORE_NAME = 'memories';

export function formatDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

function openMemoriesDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('userEmail', 'userEmail', { unique: false });
        store.createIndex('dateKey', 'dateKey', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open memories database.'));
  });
}

export async function getMemoriesByUser(userEmail: string): Promise<MemoryItem[]> {
  const db = await openMemoriesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const index = store.index('userEmail');
    const request = index.getAll(IDBKeyRange.only(userEmail));

    request.onsuccess = () => {
      const items = (request.result as MemoryItem[]) || [];
      items.sort((a, b) => b.createdAt - a.createdAt);
      resolve(items);
    };
    request.onerror = () => reject(request.error || new Error('Failed to load memories.'));
  });
}

export async function addMemories(items: MemoryItem[]): Promise<void> {
  const db = await openMemoriesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    items.forEach((item) => store.put(item));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to save memory.'));
  });
}

export async function deleteMemory(id: string): Promise<void> {
  const db = await openMemoriesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to delete memory.'));
  });
}
