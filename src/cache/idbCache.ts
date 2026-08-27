import type { ModelCacheInterface } from './types';

const DB_NAME = 'on-device-transcribe-model-cache';
const STORE_NAME = 'files';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function withStore<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, mode);
      const req = fn(tx.objectStore(STORE_NAME));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export const idbCache: ModelCacheInterface = {
  async match(request) {
    const blob = await withStore<Blob | undefined>('readonly', (store) => store.get(request));
    return blob ? new Response(blob) : undefined;
  },

  async put(request, response, progress_callback) {
    const total = Number(response.headers.get('content-length') ?? 0);
    let loaded = 0;
    let blob: Blob;

    if (response.body) {
      const reader = response.body.getReader();
      const chunks: BlobPart[] = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        loaded += value.byteLength;
        progress_callback?.({ progress: total ? (loaded / total) * 100 : 0, loaded, total });
      }
      blob = new Blob(chunks);
    } else {
      blob = await response.blob();
    }

    await withStore<IDBValidKey>('readwrite', (store) => store.put(blob, request));
  },

  async delete(request) {
    try {
      await withStore<undefined>('readwrite', (store) => store.delete(request));
      return true;
    } catch {
      return false;
    }
  },
};
