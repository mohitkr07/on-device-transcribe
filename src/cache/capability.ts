import type { CacheBackend } from '../worker/workerTypes';
import type { ModelCacheInterface } from './types';
import { opfsCache } from './opfsCache';
import { idbCache } from './idbCache';

export interface CacheSelection {
  backend: CacheBackend;
  cache: ModelCacheInterface | null;
}

/** Feature-detects once: OPFS preferred, IndexedDB fallback, no silent third option. */
export async function detectCacheBackend(): Promise<CacheSelection> {
  if (typeof navigator !== 'undefined' && 'storage' in navigator && typeof navigator.storage.getDirectory === 'function') {
    try {
      const root = await navigator.storage.getDirectory();
      // Confirm write access actually works, not just that the API exists.
      const probe = await root.getDirectoryHandle('model-cache', { create: true });
      void probe;
      return { backend: 'opfs', cache: opfsCache };
    } catch {
      // fall through to IndexedDB
    }
  }

  if (typeof indexedDB !== 'undefined') {
    return { backend: 'idb', cache: idbCache };
  }

  return { backend: 'none', cache: null };
}
