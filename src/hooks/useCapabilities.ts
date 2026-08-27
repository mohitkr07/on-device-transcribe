import { useEffect, useState } from 'react';
import { detectCacheBackend } from '../cache/capability';
import { detectWebGPU } from '../lib/webgpu';
import type { CacheBackend } from '../worker/workerTypes';

export interface Capabilities {
  /** False until detection finishes — avoid rendering gates/badges on stale defaults. */
  checked: boolean;
  webAssembly: boolean;
  webAssemblySimd: boolean;
  webgpu: boolean;
  cacheBackend: CacheBackend;
}

const initialCapabilities: Capabilities = {
  checked: false,
  webAssembly: false,
  webAssemblySimd: false,
  webgpu: false,
  cacheBackend: 'none',
};

/** Minimal wasm module exercising a SIMD opcode (i8x16.splat + i8x16.all_true) —
 * the standard feature-detection snippet used by tools like wasm-feature-detect. */
const SIMD_TEST_MODULE = new Uint8Array([
  0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11,
]);

/** Runs once at startup on the main thread so the UI can gate on / display real
 * capabilities (unsupported browser, no SIMD, which cache backend) instead of
 * only finding out after a failed load. See CLAUDE.md's useCapabilities entry. */
export function useCapabilities(): Capabilities {
  const [capabilities, setCapabilities] = useState<Capabilities>(initialCapabilities);

  useEffect(() => {
    let cancelled = false;

    async function detect() {
      const webAssembly = typeof WebAssembly !== 'undefined';
      const webAssemblySimd = webAssembly && WebAssembly.validate(SIMD_TEST_MODULE);
      const [webgpu, cache] = await Promise.all([detectWebGPU(), detectCacheBackend()]);

      if (cancelled) return;
      setCapabilities({ checked: true, webAssembly, webAssemblySimd, webgpu, cacheBackend: cache.backend });
    }

    void detect();
    return () => {
      cancelled = true;
    };
  }, []);

  return capabilities;
}
