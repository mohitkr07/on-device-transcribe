import type { ModelCacheInterface } from './types';

const DIR_NAME = 'model-cache';

async function digestKey(request: string): Promise<string> {
  const bytes = new TextEncoder().encode(request);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function getCacheDir(): Promise<FileSystemDirectoryHandle> {
  const root = await navigator.storage.getDirectory();
  return root.getDirectoryHandle(DIR_NAME, { create: true });
}

export const opfsCache: ModelCacheInterface = {
  async match(request) {
    try {
      const dir = await getCacheDir();
      const fileHandle = await dir.getFileHandle(await digestKey(request));
      const file = await fileHandle.getFile();
      return new Response(file);
    } catch {
      return undefined;
    }
  },

  async put(request, response, progress_callback) {
    const dir = await getCacheDir();
    const fileHandle = await dir.getFileHandle(await digestKey(request), { create: true });
    const writable = await fileHandle.createWritable();

    const total = Number(response.headers.get('content-length') ?? 0);
    let loaded = 0;

    try {
      if (response.body) {
        const reader = response.body.getReader();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          await writable.write(value);
          loaded += value.byteLength;
          progress_callback?.({ progress: total ? (loaded / total) * 100 : 0, loaded, total });
        }
      } else {
        await writable.write(await response.arrayBuffer());
      }
    } finally {
      await writable.close();
    }
  },

  async delete(request) {
    try {
      const dir = await getCacheDir();
      await dir.removeEntry(await digestKey(request));
      return true;
    } catch {
      return false;
    }
  },
};
