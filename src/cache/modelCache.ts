import { detectCacheBackend, type CacheSelection } from './capability';

let selection: Promise<CacheSelection> | null = null;

/** Detected once per worker lifetime; every load call after the first reuses it. */
export function getModelCache(): Promise<CacheSelection> {
  if (!selection) selection = detectCacheBackend();
  return selection;
}
